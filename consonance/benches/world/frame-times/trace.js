'use strict';
/* trace.js: the first minute as it is met, the page and the browser's drawing process side by side.
 *
 * The hub is opened and left alone: no hand on it, so the car turns on its table, the places come in and the idle cameras start by themselves. A trace of
 * the browser's processes runs from the blank page on, beside opening.js's recorder and its profile of the page's thread. Two things come out:
 *   THE STOPS    the longest frames after the hub is first shown. For each: which thread of the browser was busy, with what (the browser's own names, each
 *                with its own time, what it called taken out), how much of that it had a processor for, the page's side in the hub's own words, and what
 *                the page had in flight (bytes sent to the card, pipelines made in a frame, the place coming in)
 *   THE MIDDLE   what one frame takes on each thread, by name, while the places come in, and after the last one stands when the run is that long
 *   THE OPENING  second by second from the blank page: what the page was at, in the hub's own words, beside how long the drawing process's threads were busy and with what
 * A frame is the time between two animation frames of the page. The card's own clock is not in a trace: lanes.js reads it, at a place, with everything in.
 * The trace's clock is the profile's (the browser's own), set to the page's by opening.js's beacon; a mark the page sets when the hub is shown checks it.
 * The arithmetic is at the head, with no browser in it; trace.test.js holds it. */
const fs = require('fs');
const path = require('path');
const { RECORDER, looksOf, shiftOf, classesOf, sheetOf: openingSheet } = require('./opening.js');
const felt = require('./felt.js');

// every thread's tasks, each with its length and its time on a processor: the one category a whole opening has been handed over with (opening.js). The browser turns a trace into
// text in its own memory and hands over nothing when it is too large: with gpu and disabled-by-default-gpu.dawn (the drawing process's work by name) 77 s was too much, with toplevel,
// viz, v8 and devtools.timeline as well 110 s was. Those are for a few seconds at a time, through trace-categories
const CATS = ['__metadata', 'disabled-by-default-devtools.timeline'];
const UNCAPPED = ['--disable-gpu-vsync', '--disable-frame-rate-limit'], MARKED = 'zz-trace-shown';
const LEAST = 5, NEAR = 150, END = 345000;   // µs under which a slice is not kept; ms before a stop in which a send or a pipeline counts as its; the run's own end, ms
const LANES = ['the page', "the page's other threads", "the drawing process's main thread", "the drawing process's compositor", "the drawing process's other threads", 'the browser itself'];

// ---- the trace file, read without holding it whole ----
/** every event of a trace file, one after another: on(event). The file is { "traceEvents": [ ... ] } or a bare list */
function eachEvent(file, on) {
  const fd = fs.openSync(file, 'r'), buf = Buffer.allocUnsafe(1 << 23); let rest = null, top = 0, depth = 0, str = false, esc = false, start = -1, n;
  try { while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
    const chunk = rest ? Buffer.concat([rest, buf.subarray(0, n)]) : buf.subarray(0, n);
    for (let i = rest ? rest.length : 0; i < chunk.length; i++) { const c = chunk[i];
      if (str) { if (esc) esc = false; else if (c === 92) esc = true; else if (c === 34) str = false; continue; }
      if (c === 34) str = true;
      else if (c === 91 && !top) top = 1;   // a bare list: its events are the outermost braces
      else if (c === 123) { if (!top) top = 2; if (++depth === top) start = i; }
      else if (c === 125 && --depth === top - 1 && start >= 0) { on(JSON.parse(chunk.toString('utf8', start, i + 1))); start = -1; } }
    rest = start >= 0 ? Buffer.from(chunk.subarray(start)) : null; if (rest) start = 0;
  } } finally { fs.closeSync(fd); }
}
const HINTS = ['functionName', 'function_name', 'src_func', 'label', 'url', 'file_name', 'src_file'];
/** what an event was about, where its arguments say: a function, a file, a label */
function hintOf(o, depth = 0) {
  if (!o || typeof o !== 'object' || depth > 3) return ''; const got = [];
  for (const k of HINTS) if (typeof o[k] === 'string' && o[k]) got.push(k === 'url' || /file/.test(k) ? o[k].split('?')[0].split(/[\\/]/).pop() : o[k]);
  if (got.length) return got.slice(0, 2).join(' ');
  for (const v of Object.values(o)) { const h = hintOf(v, depth + 1); if (h) return h; } return '';
}
const nameOf = (e) => { const h = e.args ? hintOf(e.args) : ''; return h ? `${e.name} (${h.slice(0, 70)})` : e.name; };
/** a thread's slices put in order of their start, the longer first where two start together, and which of them are outermost */
function order(t) {
  const n = t.ts.length, ix = Array.from({ length: n }, (_, i) => i).sort((a, b) => t.ts[a] - t.ts[b] || t.dur[b] - t.dur[a]);
  for (const k of ['ts', 'dur', 'cpu', 'id']) { const was = t[k]; t[k] = ix.map((i) => was[i]); }
  t.top = []; let end = -Infinity; for (let i = 0; i < n; i++) if (t.ts[i] >= end) { t.top.push(i); end = t.ts[i] + t.dur[i]; }
  return t;
}
/** a trace file as threads: { threads: Map 'pid tid' -> { pid, tid, name, ts, dur, cpu, id, top } in µs, names, marks, events } */
function read(file) {
  const threads = new Map(), names = [], ids = new Map(), open = new Map(), marks = []; let events = 0;
  const th = (e) => { const k = e.pid + ' ' + e.tid; let t = threads.get(k); if (!t) threads.set(k, t = { pid: e.pid, tid: e.tid, name: '', ts: [], dur: [], cpu: [], id: [] }); return t; };
  const idOf = (w) => { let i = ids.get(w); if (i === undefined) { i = names.length; names.push(w); ids.set(w, i); } return i; };
  const put = (t, ts, dur, cpu, w) => { if (dur >= LEAST) { t.ts.push(ts); t.dur.push(dur); t.cpu.push(cpu); t.id.push(idOf(w)); } };
  eachEvent(file, (e) => { events++;
    if (e.ph === 'M') { if (e.name === 'thread_name' && e.args) th(e).name = e.args.name; return; }
    if (e.ph === 'X') return put(th(e), e.ts, e.dur || 0, e.tdur === undefined ? -1 : e.tdur, nameOf(e));
    if (e.ph === 'B') { const k = e.pid + ' ' + e.tid; if (!open.has(k)) open.set(k, []); open.get(k).push(e); return; }
    if (e.ph === 'E') { const s = open.get(e.pid + ' ' + e.tid), b = s && s.pop(); if (b) put(th(b), b.ts, e.ts - b.ts, b.tts !== undefined && e.tts !== undefined ? e.tts - b.tts : -1, nameOf(b)); return; }
    if (e.name === MARKED || (e.name === 'TimeStamp' && e.args && e.args.data && e.args.data.message === MARKED)) marks.push(e.ts);
  });
  for (const t of threads.values()) order(t);
  return { threads, names, marks, events };
}

// ---- the arithmetic ----
/** what one thread was in between a and b (µs): busy (its outermost slices, cut to the window), cpu (the processor's share of them, null where the trace does
 * not say) and, added into own, each name's own time there: what it called is taken out */
function within(t, a, b, own = new Map()) {
  let busy = 0, cpu = 0, known = true, lo = 0, hi = t.top.length;
  while (lo < hi) { const m = (lo + hi) >> 1, i = t.top[m]; if (t.ts[i] + t.dur[i] <= a) lo = m + 1; else hi = m; }
  for (let k = lo; k < t.top.length; k++) { const T = t.top[k], s0 = t.ts[T], e0 = s0 + t.dur[T]; if (s0 >= b) break;
    const c0 = Math.min(e0, b) - Math.max(s0, a); busy += c0; if (t.cpu[T] < 0) known = false; else if (t.dur[T]) cpu += t.cpu[T] * c0 / t.dur[T];
    const stack = [], close = () => { const x = stack.pop(); if (x.own > 0) own.set(x.id, (own.get(x.id) || 0) + x.own); };
    for (let i = T, n = t.ts.length; i < n && t.ts[i] < e0; i++) { const s = t.ts[i], e = s + t.dur[i]; while (stack.length && stack[stack.length - 1].end <= s) close();
      const c = Math.max(0, Math.min(e, b) - Math.max(s, a)); if (stack.length) stack[stack.length - 1].own -= c; stack.push({ end: e, id: t.id[i], own: c }); }
    while (stack.length) close(); }
  return { busy, cpu: known ? cpu : null, own };
}
/** the threads sorted into lanes: the page (the busiest page thread), the drawing process's main thread, its compositor, and the rest of each */
function lanesOf(threads) {
  const all = [...threads.values()], sum = (t) => t.top.reduce((s, i) => s + t.dur[i], 0);
  const page = all.filter((t) => t.name === 'CrRendererMain').sort((a, b) => sum(b) - sum(a))[0], card = all.find((t) => t.name === 'CrGpuMain'), browser = all.find((t) => t.name === 'CrBrowserMain');
  const of = (t) => (!t.ts.length ? null : t === page ? 0 : page && t.pid === page.pid ? 1 : t === card ? 2 : card && t.pid === card.pid ? (/^VizCompositor/.test(t.name) ? 3 : 4) : browser && t.pid === browser.pid ? 5 : null);
  const lanes = LANES.map((name) => ({ name, threads: [] })); for (const t of all) { const k = of(t); if (k !== null) lanes[k].threads.push(t); }
  return lanes;
}
/** one lane between a and b (µs): ms busy, ms on a processor, and its names by their own time, in ms, longest first */
function laneIn(lane, names, a, b) {
  const own = new Map(); let busy = 0, cpu = 0, known = lane.threads.length > 0; for (const t of lane.threads) { const r = within(t, a, b, own); busy += r.busy; if (r.cpu === null) known = false; else cpu += r.cpu; }
  return { busy: busy / 1000, cpu: known ? cpu / 1000 : null, names: [...own].sort((x, y) => y[1] - x[1]).map(([i, v]) => [names[i], v / 1000]) };
}
const r1 = (x) => (x == null ? null : +x.toFixed(1)), r2 = (x) => (x == null ? null : +x.toFixed(2));
/** rec: { frames: [[at, ms]], shown, end, settled, areas: [[name, at]], spans, sends: [[at, ms, bytes]], buffers, made, looks } in the page's ms; lanes and names from
 * the trace, in its µs; shift: the page's clock less the trace's, ms. -> the sheet */
/** what was coming in at a moment: the next place to stand after it. areas: [[name, at]] */
const comingOf = (areas, settled) => (t) => { const a = areas.filter((x) => x[1] > t).sort((x, y) => x[1] - y[1])[0]; return a ? a[0] + ' coming in' : settled !== null && t >= settled ? 'every place in' : 'after the last place seen'; };
/** the frames over a mark as one thing, since a list of the ten longest hides the many just under the tenth: how many and how long in all, by spells of `bin` s after
 * the hub is shown, by the place then coming in, and, where the page's looks are given, what the page was at in them, in the hub's own words and by file. rec as for
 * sheetOf; a finished run read again has no looks, and says only when and during what. -> rows of [name, frames, ms], the most ms first */
function longOf(rec, mark = 25, bin = 30) {
  const { frames, shown, end, settled = null, areas = [], looks = [], spans = [] } = rec, long = frames.filter(([t, d]) => t - d >= shown && t <= end && d > mark), coming = comingOf(areas, settled);
  const add = (m, k, ms) => { const x = m.get(k) || { n: 0, ms: 0 }; x.n++; x.ms += ms; m.set(k, x); }, rows = (m) => [...m].sort((a, b) => b[1].ms - a[1].ms).map(([k, v]) => [k, v.n, Math.round(v.ms)]);
  const spells = []; for (let a = 0; a * 1000 < end - shown; a += bin) spells.push({ from: a, n: 0, ms: 0 });
  const during = new Map(), most = new Map(), part = new Map(), file = new Map();
  for (const [t, d] of long) { const a = t - d, s = spells[Math.min(spells.length - 1, Math.floor((a - shown) / 1000 / bin))]; s.n++; s.ms += d; add(during, coming(a), d);
    if (!looks.length) continue; const P = Object.entries(felt.doing({ end: t, ms: d }, looks, spans).parts); if (P.length) add(most, P[0][0], d); for (const [k, v] of P) add(part, k, v);
    const by = new Map(); for (const l of looks) { if (l.idle || !l.file) continue; const o = Math.min(t, l.from + l.ms) - Math.max(a, l.from); if (o > 0) by.set(l.what + ': ' + l.file, (by.get(l.what + ': ' + l.file) || 0) + o); }
    for (const [k, v] of by) if (v >= 1) add(file, k, v); }
  return { mark, frames: long.length, ms: Math.round(long.reduce((s, f) => s + f[1], 0)), spells: spells.map((s) => [s.from, s.n, Math.round(s.ms)]), during: rows(during), most: rows(most), parts: rows(part), files: rows(file).slice(0, 30), read: looks.length > 0 };
}
/** the frames over the mark, as lines */
function longLines(G) {
  const L = [`THE FRAMES OVER ${G.mark} MS: ${G.frames}, ${(G.ms / 1000).toFixed(1)} s in all`, '  when, from so many s after the hub was shown: ' + G.spells.map(([a, n, ms]) => `${a}: ${n} (${ms} ms)`).join(' · '),
    '  what was coming in: ' + G.during.map(([k, n, ms]) => `${k.replace(/ coming in$/, '')} ${n} (${ms} ms)`).join(' · ')];
  if (!G.read) return L.concat('  what the page was at in them: not kept by a finished run; a new run says');
  return L.concat('  what the page was at in them, ms in all: ' + G.parts.map(([k, n, ms]) => `${k} ${ms} (in ${n})`).join(' · '), '  the largest part of a frame: ' + G.most.map(([k, n, ms]) => `${k} in ${n} (${ms} ms of frames)`).join(' · '),
    '  by file, ms in all: ' + G.files.map(([k, n, ms]) => `${k} ${ms} (in ${n})`).join(' · '));
}
function sheetOf(rec) {
  const { frames, shown, end, settled = null, areas = [], lanes, names, shift, looks = [], spans = [], sends = [], buffers = [], made = {} } = rec, us = (pageMs) => (pageMs - shift) * 1000;
  const after = frames.filter(([t, d]) => t - d >= shown && t <= end);
  const named = (label) => { const m = /_(\d+)$/.exec(label || ''), n = m && made[m[1]]; return n || (label || 'a pipeline').replace(/^renderPipeline_/, '').replace(/_\d+$/, ''); };
  const coming = comingOf(areas, settled);
  const short = (u) => { const p = String(u).replace(/^[a-z]+:\/\/[^/]+/, '').split('?')[0]; return /^\/__real\//.test(p) ? 'a file of a car' : p.replace(/^\/app\/home\/world\//, ''); };   // a car's file is never named
  const stops = [...after].sort((x, y) => y[1] - x[1]).slice(0, rec.stops || 10).map(([t, d]) => { const a = t - d, near = (x) => x >= a - NEAR && x <= t;
    const L = lanes.map((l) => ({ name: l.name, ...laneIn(l, names, us(a), us(t)) })), most = [...L].sort((x, y) => y.busy - x.busy)[0];
    const inFrame = spans.filter((s) => s.kind === 'pipeline in a frame' && near(s.from)), flying = spans.filter((s) => s.kind === 'pipeline' && s.from < t && (s.to === null || s.to > a));
    return { at: r1((a - shown) / 1000), ms: r1(d), during: coming(a), sat: most && most.busy >= 0.4 * d ? most.name : 'no thread of the browser',
      lanes: L.filter((l) => l.busy >= 1).map((l) => ({ name: l.name, busy: r1(l.busy), cpu: r1(l.cpu), names: l.names.slice(0, 5).filter(([, v]) => v >= 0.5).map(([w, v]) => [w, r1(v)]) })),
      page: felt.doing({ end: t, ms: d }, looks, spans).text, sentMB: r1(sends.filter((s) => near(s[0])).reduce((x, s) => x + s[2], 0) / 1e6), pictures: [...new Set(buffers.filter((b) => b.sent != null && near(b.sent)).map((b) => short(b.name)))].slice(0, 4),
      made: [...new Set(inFrame.map((s) => named(s.name)))].slice(0, 4), madeCount: inFrame.length, inFlight: flying.length }; });
  const stat = (list) => { const a = list.map((f) => f[1]).sort((x, y) => x - y), at = (q) => (a.length ? r1(a[Math.min(a.length - 1, Math.floor(q * a.length))]) : null); return { frames: a.length, median: at(0.5), p95: at(0.95), longest: at(1), over25: a.filter((x) => x > 25).length, over50: a.filter((x) => x > 50).length, over100: a.filter((x) => x > 100).length }; };
  const span = (what, a, b) => { const fr = after.filter(([t]) => t > a && t <= b), n = fr.length; if (n < 20) return null;
    return { what, from: r1((a - shown) / 1000), to: r1((b - shown) / 1000), ...stat(fr), lanes: lanes.map((l) => { const r = laneIn(l, names, us(a), us(b));
      return { name: l.name, busy: r2(r.busy / n), cpu: r.cpu === null ? null : r2(r.cpu / n), share: r2(r.busy / (b - a)), names: r.names.slice(0, 10).map(([w, v]) => [w, +(v / n).toFixed(3)]).filter(([, v]) => v >= 0.02) }; }) }; };
  const cut = settled !== null && settled > shown && settled < end ? settled : null;
  const middle = [span('while the places come in', shown, cut === null ? end : cut), cut !== null && end - cut >= 3000 ? span('after the last place stands', cut, end) : null].filter(Boolean);
  return { shown: Math.round(shown), end: Math.round(end), settled: settled === null ? null : Math.round(settled), places: areas.length, all: stat(after), stops, long: longOf(rec, rec.over || 25), middle };
}
const f1 = (x) => (x == null ? 'not said' : x.toFixed(1)), f2 = (x) => (x == null ? 'not said' : x.toFixed(2));
/** the opening by the second until `after` s past the first picture, then by ten: the page's thread by what it did (opening.js) beside the drawing process's threads, ms busy each. rec as for
 * sheetOf, and files, the page's reads. Several threads run at once, so `others` may pass a second's thousand */
function secondsOf(rec, after = 3) {
  const { shown, end, lanes, names, shift } = rec, S = openingSheet({ ...rec, opened: shown }), us = (ms) => (ms - shift) * 1000, rows = [], edge = Math.min(end, 1000 * Math.ceil(shown / 1000 + after));
  for (let a = 0; a < end;) { const b = Math.min(end, a + (a < edge ? 1000 : 10000)), n = b - a, page = {}, most = new Map(), during = new Map(), secs = S.seconds.slice(Math.floor(a / 1000), Math.ceil(b / 1000));
    for (const s of secs) { for (const [k, v] of Object.entries(s.ms)) page[k] = (page[k] || 0) + v; for (const x of s.names) most.set(x.name, (most.get(x.name) || 0) + x.ms); for (const x of s.during) during.set(x.name, (during.get(x.name) || 0) + x.ms); }
    const top = (m, k) => [...m].sort((x, y) => y[1] - x[1]).slice(0, k), card = [2, 3, 4].map((i) => (lanes[i] && lanes[i].threads.length ? laneIn(lanes[i], names, us(a), us(b)) : null)), made = rec.spans.filter((s) => s.kind === 'pipeline'), frames = rec.frames.filter(([t]) => t > a && t <= b).length;
    rows.push({ from: r1(a / 1000), s: r1(n / 1000), during: (top(during, 1)[0] || [''])[0], page: Object.fromEntries(Object.entries(page).map(([k, v]) => [k, Math.round(v)])), most: top(most, 4).map(([k, v]) => [k.trim(), Math.round(v)]), frames, making: made.filter((s) => s.from < b && (s.to === null || s.to > a)).length,
      card: card.map((c) => c && { busy: Math.round(c.busy), cpu: c.cpu === null ? null : Math.round(c.cpu), names: c.names.slice(0, 3).filter(([, v]) => v >= 20).map(([w, v]) => [w, Math.round(v)]) }) }); a = b; }
  return { rows, steps: S.steps.filter((x) => x.ms >= 200), pipelines: S.pipelines.slowest.slice(0, 6), made: S.pipelines.made };
}
function secondLines(G, shown) {
  const p = (x, n) => String(x).padStart(n), L = [`THE OPENING, second by second (first picture at ${(shown / 1000).toFixed(1)} s): ms of the page's thread that worked, that waited for a file, a shader, the card or nothing; ms busy of the drawing process`, '      s  worked   file shader   card  pause | main  comp others | pictures, shaders being made; during; the page mostly at; the drawing process at'];
  for (const r of G.rows) { const g = r.page, w = (g.unpacking || 0) + (g.building || 0) + (g.sending || 0) + (g.drawing || 0) + (g.browser || 0) + (g.memory || 0);
    L.push(`  ${p(r.from, 5)} ${p(w, 7)} ${p(g.reading || 0, 6)} ${p(g.shaders || 0, 6)} ${p(g.card || 0, 6)} ${p(g.pause || 0, 6)} |${r.card.map((c) => p(c ? c.busy : '-', 6)).join('')} | ${r.frames}, ${r.making}; ${r.during}; ${r.most.map(([k, v]) => k + ' ' + v).join(' · ')}; ${r.card.flatMap((c) => (c ? c.names : [])).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([k, v]) => k + ' ' + v).join(' · ')}`); }
  L.push('  (shader: writing them and waiting for them; the page\'s own column in the .json tells building, unpacking and sending apart)', '  the steps: ' + G.steps.map((x) => `${x.name} ${(x.ms / 1000).toFixed(1)} s at ${(x.from / 1000).toFixed(1)}, a shader in flight ${(x.shaderInFlight / 1000).toFixed(1)} (${x.made} made)`).join(' · '), `  ${G.made} pipelines; the slowest: ` + G.pipelines.map((x) => `${x.name} ${x.ms} ms at ${(x.at / 1000).toFixed(1)} s`).join(' · '));
  return L;
}
/** the sheet as lines, for a log */
function text(S) {
  const A = S.all, L = [`the first ${((S.end - S.shown) / 1000).toFixed(0)} s after the hub was first shown (shown ${(S.shown / 1000).toFixed(1)} s after the blank page; ${S.settled === null ? 'the places were still coming in at the end' : 'every place in after ' + ((S.settled - S.shown) / 1000).toFixed(1) + ' s'}; ${S.places} places seen)`,
    `  ${A.frames} frames: median ${f1(A.median)}  p95 ${f1(A.p95)}  longest ${f1(A.longest)} ms; ${A.over25} over 25, ${A.over50} over 50, ${A.over100} over 100`, `THE STOPS: the ${S.stops.length} longest frames`];
  for (const s of S.stops) { L.push(`  ${f1(s.ms).padStart(6)} ms at ${f1(s.at).padStart(5)} s, ${s.during}: it sat in ${s.sat}`);
    for (const l of s.lanes) L.push(`      ${l.name}: ${f1(l.busy)} ms busy, ${f1(l.cpu)} on a processor${l.names.length ? ': ' + l.names.map(([w, v]) => `${w} ${f1(v)}`).join(' · ') : ''}`);
    L.push(`      the page, in the hub's own words: ${s.page}`, `      in flight: ${f1(s.sentMB)} MB sent to the card${s.pictures.length ? ' (' + s.pictures.join(', ') + ')' : ''}; ${s.madeCount} pipelines made in a frame${s.made.length ? ' (' + s.made.join(', ') + ')' : ''}; ${s.inFlight} being made beside it`); }
  if (S.long) L.push(...longLines(S.long));
  for (const m of S.middle) { L.push(`THE MIDDLE FRAME, ${m.what} (${f1(m.from)} to ${f1(m.to)} s): a frame every ${f1(m.median)} ms (p95 ${f1(m.p95)}, longest ${f1(m.longest)}; ${m.frames} frames; ${m.over25} over 25 ms)`);
    for (const l of m.lanes) if (l.busy >= 0.02) L.push(`      ${l.name}: ${f2(l.busy)} ms a frame busy, ${f2(l.cpu)} on a processor (busy ${Math.round(100 * l.share)} % of the time)${l.names.length ? ': ' + l.names.map(([w, v]) => `${w} ${f2(v)}`).join(' · ') : ''}`); }
  return L;
}

/** the hub's own record of its frames (walk/record.js, the lines the installed hub writes in its log), as lines: its longest frames with its own word for each */
function ownLines(own) {
  if (!own.length) return ['THE HUB\'S OWN RECORD of these frames: none was written in this time'];
  const L = ['THE HUB\'S OWN RECORD of these frames, as the installed hub writes it in its log (at: s since the hub opened):'];
  for (const o of own) L.push(`  from ${o.at} s for ${o.s} s${o.shot ? ', idle shots' : ''}: ${o.n} frames, median ${o.median}, longest ${o.longest}, steps ${(o.steps || []).join(' ')}; ` + (o.long || []).slice(0, 8).map((f) => `${f.ms} ms at ${f.at} s "${f.why}" (tick ${f.tick}, render ${f.render}, held ${f.held})`).join(' · '));
  return L;
}

// ---- in the page: the moment the hub is shown, and the moment every place is in. Nothing is touched ----
const MARK = `(() => { const T = window.__trace = { shown: null, settled: null, log: [], eye: [] }, nap = (ms) => new Promise((r) => setTimeout(r, ms));
  // the hub writes its own record of its frames into the app's log: the lines are caught as they are written, so its words for a stop can be set beside the trace's
  window.__openingLines = [];   // and what the page writes of its own opening (app/home/opening.js)
  let demo; try { Object.defineProperty(window, 'T180HomeDemo', { configurable: true, get: () => demo && ((...a) => { const b = demo(...a), was = b.invoke; b.invoke = (cmd, args) => { if (cmd === 'append_input_log' && args) T.log.push(String(args.text)); return was.call(b, cmd, args); }; return b; }), set: (f) => { demo = f; } }); } catch (e) { T.log = null; }
  (async () => { while (!(window.__W && window.__home && window.__W.drawnWhole)) await nap(5);
    const home = window.__home; home.selectCar = () => home.state;   // the bench's own choice of a car would be a change of car nobody made
    await window.__W.drawnWhole; T.shown = performance.now(); performance.mark('${MARKED}'); console.timeStamp('${MARKED}');
    while (!(window.__desert && window.__desert.areas && window.__desert.areas.settled)) await nap(50);
    T.came = []; const seen = new Set(), look = setInterval(() => { const D = window.__desert.areas; for (const l of [D.info && D.info(), D.stops && D.stops()]) for (const n in (l && l.areas) || {}) if (!seen.has(n)) { seen.add(n); T.came.push([n, performance.now()]); } if (T.settled !== null) clearInterval(look); }, 100);
    await window.__desert.areas.settled(); T.settled = performance.now(); })().catch((e) => { T.fault = String((e && e.stack) || e); }); })();`;
// a hand on the hub: AT ms looking round, AT ms at rest, by turns, from the moment it is shown
const HAND = `(async () => { const T = window.__trace, nap = (ms) => new Promise((r) => setTimeout(r, ms)), frame = () => new Promise((r) => requestAnimationFrame(r)); while (T.shown === null) await nap(20);
  const el = document.querySelector('t180-world'), fire = (type, x, buttons) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, button: type === 'pointermove' ? -1 : 0, buttons, clientX: x, clientY: 500 }));
  for (;;) { const t0 = performance.now(); let x = 1200; fire('pointerdown', x, 1); for (;;) { await frame(); const t = performance.now() - t0; if (t >= 8000) break; x = 1200 + 420 * Math.sin(t / 1000 * 1.9); fire('pointermove', x, 1); } fire('pointerup', x, 0); T.eye.push([t0, performance.now()]); await nap(8000); } })();`;
/** the frames told apart by whether the eye turned, while places came in and after -> lines */
function eyeLines({ frames, eye, shown, end, settled }) { const mid = (a) => a.slice().sort((x, y) => x - y), L = [], turns = (t) => eye.some(([a, b]) => t >= a && t <= b), last = eye.length ? eye[eye.length - 1][1] : 0;
  for (const [when, a, b] of [['while places came in', shown, settled || end], ['after', settled || end, end]]) for (const on of [true, false]) { const q = mid(frames.filter(([t]) => t > a && t <= b && t <= last + 8000 && turns(t) === on).map(([, d]) => d)); if (!q.length) continue; const over = (n) => q.filter((d) => d > n).length;
    L.push(`  the eye ${on ? 'turning' : 'at rest'}, ${when}: ${q.length} frames, median ${f1(q[q.length >> 1])}, p95 ${f1(q[Math.floor(q.length * 0.95)])}, longest ${f1(q[q.length - 1])} ms; over 8 ms ${over(8)}, over 16 ${over(16)}, over 50 ${over(50)}`); }
  return L; }
// the same opening with nothing listening in: every frame's moment and length, and no more. A trace and a profile make the page's own work half as long again or worse, so a mark in ms is judged here
const BEATS = `(() => { const F = window.__beats = []; let was = 0; requestAnimationFrame(function beat(t) { requestAnimationFrame(beat); if (was) F.push([t, t - was]); was = t; }); })();`;
/** what those say -> lines. The first seconds count from the blank page */
function bareLines({ frames, shown, settled, end, eye, opened, own, areas }, name) { const after = frames.filter(([t]) => t > shown), before = frames.filter(([t]) => t <= shown), long = (l, n) => l.slice().sort((x, y) => y[1] - x[1]).slice(0, n), d = after.map(([, x]) => x).sort((x, y) => x - y), over = (n) => d.filter((x) => x > n).length;
  return [`${name}, nothing listening in: shown ${(shown / 1000).toFixed(1)} s after the blank page; ${settled === null ? 'the places were still coming in at the end' : `every place in ${((settled - shown) / 1000).toFixed(1)} s later`}`, `  before it was shown, the longest waits of the page: ${long(before, 8).map(([t, x]) => `${x.toFixed(0)} at ${(t / 1000).toFixed(1)}`).join(' · ')}`,
    `  the ${((end - shown) / 1000).toFixed(0)} s after: ${d.length} frames, median ${f1(d[d.length >> 1])}, p95 ${f1(d[Math.floor(d.length * 0.95)])}, longest ${f1(d[d.length - 1])} ms; over 16 ms ${over(16)}, over 25 ${over(25)}, over 50 ${over(50)}`, `  the longest: ${long(after, 16).map(([t, x]) => `${x.toFixed(1)} at ${((t - shown) / 1000).toFixed(1)}`).join(' · ')}`,
    ...(areas && areas.length ? [`  the places, s after the hub: ${areas.map(([n, t]) => `${n} ${((t - shown) / 1000).toFixed(0)}`).join(' · ')}`] : []), ...(eye.length ? eyeLines({ frames, eye, shown, end, settled }) : []), ...opened.map((l) => '  the page\'s own word of its opening: ' + l.trim()), ...ownLines(own)]; }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** one opening with its trace -> the sheet, its lines, and the faults the page said. The first opening in an empty browser folder, or the second in the same */
/** the switches the program itself opens its browser with for a large shader store (src-tauri/src/store.rs LARGE), or '' for a checkout without them. With the browser's own small store a second opening builds again what a used
 * program finds ready, and the hub looked half as fast as it is */
function storeOf(root) { const f = path.join(root, 'src-tauri/src/store.rs'), m = fs.existsSync(f) && /const LARGE: &str = "([^"]*)"/.exec(fs.readFileSync(f, 'utf8')); return m ? m[1] : ''; }
async function trace(root, { openHub, inputs, out, log, keep = null }) {   // keep: { port }, for two traces after each other in one browser folder at one address: 'both'
  if (inputs['trace-opening'] === 'both') { const at = { port: 0, first: true }, all = []; for (const which of ['first', 'second']) { const to = path.join(out, which); fs.mkdirSync(to, { recursive: true }); at.folder = path.join(out, 'browser-trace'); at.last = which === 'second';
      const r = await trace(root, { openHub, inputs: { ...inputs, 'trace-opening': which }, out: to, log, keep: at }); r.said.forEach((l) => log(l)); all.push(r); at.first = false; await sleep(2000); }
    return { ...all[1], about: { ...all[1].about, lost: all.some((r) => r.about.lost) }, said: [], errors: all.flatMap((r) => r.errors) }; }
  const [w, h] = inputs.window.split('x').map(Number), seconds = Number(inputs['trace-seconds']), cats = inputs['trace-categories'] ? inputs['trace-categories'].split(',').map((c) => c.trim()).filter(Boolean) : CATS;
  const folder = keep ? keep.folder : path.join(out, 'browser-trace'), file = path.join(out, 'trace_raw.json'), flags = [...(inputs.rate === 'uncapped' ? UNCAPPED : []), ...(inputs['trace-switches'] === 'none' ? [] : String(inputs['trace-switches'] || storeOf(root)).split(' ').filter(Boolean)), '--user-data-dir=' + folder];
  const base = { root, ac: inputs['cars-from'], cars: Number(inputs.cars), px: [w, h], scale: Number(inputs.scale), date: inputs.clock === 'now' ? '' : inputs.clock, still: false, flags };
  if (!keep || keep.first) fs.rmSync(folder, { recursive: true, force: true }); let hub = null, cdp = null, port = keep ? keep.port : 0;
  const kill = setTimeout(() => { log('STOPPED: the run reached its own end'); process.exit(3); }, END);
  try {
    if (!keep && inputs['trace-opening'] === 'second') {   // an opening nobody looks at, so the browser's own stores hold what a second start finds
      const first = await openHub({ ...base, inject: MARK }); port = first.port; try { await first.page.waitForFunction(() => window.__trace.settled !== null || window.__trace.fault, { timeout: 150000, polling: 1000 }).catch(() => log('note: the first opening was closed before every place was in')); } finally { await first.close(); }
      await sleep(1500); log('  the first opening is over; the second is the one traced');
    }
    if (inputs['trace-bare'] === 'yes') {
      hub = await openHub({ ...base, port, inject: BEATS + '\n' + MARK + (inputs['trace-eye'] === 'turning' ? '\n' + HAND : '') }); if (keep) keep.port = hub.port;
      await hub.page.waitForFunction(() => window.__trace.shown !== null || window.__trace.fault, { timeout: 120000, polling: 250 });
      const rest = await hub.page.evaluate((s) => s * 1000 - (performance.now() - window.__trace.shown), seconds); if (rest > 0) await sleep(rest);
      const B = JSON.parse(await hub.page.evaluate(() => { const T = window.__trace; return JSON.stringify({ frames: window.__beats, shown: T.shown, settled: T.settled, end: performance.now(), eye: T.eye, fault: T.fault || '', log: T.log, opened: window.__openingLines || [], areas: T.came || null }); }));
      if (B.fault) throw new Error('the page\'s own watch stopped: ' + B.fault); const own = (B.log || []).flatMap((t) => t.split('\n')).filter((l) => l.startsWith('{')).map((l) => { try { return JSON.parse(l); } catch (e) { return null; } }).filter((o) => o && o.what === 'frames');
      const errors = hub.errors.filter((e) => !/^warn/.test(e)).map((e) => (inputs['cars-from'] ? e.replace(/[A-Z]:[\\/][^\s"')]+/gi, '<a file>').slice(0, 160) : e)), said = bareLines({ ...B, own }, `${path.basename(root)}, the ${inputs['trace-opening']} opening`);
      fs.writeFileSync(path.join(out, 'bare.json'), JSON.stringify({ settings: inputs, checkout: root, at: new Date().toISOString(), ...B, own })); fs.writeFileSync(path.join(out, 'bare.txt'), said.join('\n') + '\n'); return { sheet: null, about: { opening: inputs['trace-opening'], lost: false }, said, errors }; }
    hub = await openHub({ ...base, port, inject: RECORDER + '\n' + MARK + (inputs['trace-eye'] === 'turning' ? '\n' + HAND : ''), before: async (page) => { cdp = await page.createCDPSession();
      await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 1000 }); await cdp.send('Profiler.start');
      if (inputs['trace-alloc'] === 'yes') { await cdp.send('HeapProfiler.enable'); await cdp.send('HeapProfiler.startSampling', { samplingInterval: 65536, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true }); }
      await cdp.send('Tracing.start', { transferMode: 'ReturnAsStream', streamFormat: 'json', traceConfig: { excludedCategories: ['*'], includedCategories: cats } }); } });
    if (keep) keep.port = hub.port;
    await hub.page.waitForFunction(() => window.__trace.shown !== null || window.__trace.fault, { timeout: 120000, polling: 250 });
    const left = await hub.page.evaluate((s) => s * 1000 - (performance.now() - window.__trace.shown), seconds); if (left > 0) await sleep(left);
    // (every small send of every frame is too much to hand over: the big ones go one by one, the rest as a sum)
    const R = JSON.parse(await hub.page.evaluate(() => { const O = window.__opening, T = window.__trace, i = window.__W.renderer.info.render, out = {}, S = window.__W.scene;
      if (S && S.traverse) S.traverse((o) => { for (const m of [].concat(o.material || [])) { if (out[m.id]) continue; const p = []; for (let x = o; x; x = x.parent) if (x.name) p.unshift(x.name); out[m.id] = p.slice(-2).join('/') || m.name || m.type; } });
      const files = performance.getEntriesByType('resource').map((e) => ({ name: /__real/.test(e.name) ? 'a file of a car' : e.name, from: e.startTime, to: e.responseEnd, bytes: e.decodedBodySize })), kept = window.__W.solar && window.__W.solar.made ? window.__W.solar.made() : null;
      return JSON.stringify({ files, kept, end: performance.now(), shown: T.shown, settled: T.settled, fault: T.fault || '', log: T.log, eye: T.eye, opened: window.__openingLines || [], frames: O.frames, spans: O.spans, sends: O.sends.filter((s) => s[2] >= 65536), sentAll: O.sends.reduce((s, x) => s + x[2], 0), areas: O.areas, buffers: O.buffers, beacon: O.beacon, made: out, draws: i.drawCalls, triangles: i.triangles, cars: window.__W.n }); }));
    if (R.fault) throw new Error('the page\'s own watch stopped: ' + R.fault);
    const heap = inputs['trace-alloc'] === 'yes' ? (await cdp.send('HeapProfiler.stopSampling')).profile : null;
    const { profile } = await cdp.send('Profiler.stop'), done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); const ended = await done;
    // a trace too big for the browser to hand over fails at its first read: the stops are then given from the page's side alone, and the run says so
    let unread = ''; const fd = fs.openSync(file, 'w'); try { for (;;) { const r = await cdp.send('IO.read', { handle: ended.stream, size: 1 << 22 }); fs.writeSync(fd, r.base64Encoded ? Buffer.from(r.data, 'base64') : r.data); if (r.eof) break; } } catch (e) { unread = e.message; } finally { fs.closeSync(fd); }
    await cdp.send('IO.close', { handle: ended.stream }).catch(() => {}); const errors = hub.errors.filter((e) => !/^warn/.test(e)).map((e) => (inputs['cars-from'] ? e.replace(/[A-Z]:[\\/][^\s"')]+/gi, '<a file>').slice(0, 160) : e));
    await hub.close(); hub = null;
    const V = path.join(root, 'app/vendor/three'), classes = {}; for (const f of ['build/three.webgpu.js', 'build/three.core.js', 'build/three.tsl.js', 'addons/loaders/GLTFLoader.js']) if (fs.existsSync(path.join(V, f))) classes[path.basename(f)] = classesOf(fs.readFileSync(path.join(V, f), 'utf8'));
    const shift = shiftOf(profile, R.beacon), T = unread ? { threads: new Map(), names: [], marks: [], events: 0 } : read(file), lanes = lanesOf(T.threads), size = fs.statSync(file).size;
    const looks = looksOf(profile, shift, classes), sheet = sheetOf({ ...R, lanes, names: T.names, shift, looks, stops: Number(inputs['trace-stops']), over: Number(inputs['trace-over']) || 25 }), seconds2 = secondsOf({ ...R, lanes, names: T.names, shift, looks });
    const own = (R.log || []).flatMap((t) => t.split('\n')).filter((l) => l.startsWith('{')).map((l) => { try { return JSON.parse(l); } catch (e) { return null; } }).filter((o) => o && o.what === 'frames');
    const about = { opening: inputs['trace-opening'], cars: R.cars, draws: R.draws, triangles: R.triangles, sentMB: Math.round(R.sentAll / 1e6), events: T.events, traceMB: Math.round(size / 1e6), lost: !!ended.dataLossOccurred || !!unread, unread, clocksApartMs: T.marks.length ? r2(T.marks[0] / 1000 + shift - R.shown) : null, categories: cats,
      threads: lanes.map((l) => ({ name: l.name, threads: l.threads.map((t) => t.name || 'unnamed'), slices: l.threads.reduce((s, t) => s + t.ts.length, 0) })) };
    const said = [`${path.basename(root)}, the ${inputs['trace-opening']} opening, ${R.cars} cars, ${w}x${h}, ${inputs.rate}; ${R.draws} draws and ${(R.triangles / 1e6).toFixed(2)} M triangles in the last frame; ${about.sentMB} MB sent to the card in all`,
      `  the trace: ${T.events} events, ${about.traceMB} MB${unread ? ', AND THE BROWSER COULD NOT HAND IT OVER (' + unread + '): too big, so fewer seconds or fewer categories. What follows is the page\'s side alone' : about.lost ? ', AND IT LOST EVENTS: its room in the browser was too small' : ''}; the page's clock and the trace's ${about.clocksApartMs === null ? 'could not be checked against the mark' : 'stand ' + about.clocksApartMs + ' ms apart at the mark'}`,
      ...lanes.filter((l) => !l.threads.length).map((l) => `  NOT IN THE TRACE: ${l.name}`), `  the desert: ${R.kept ? `its first part ${R.kept.first}, its roadsides ${R.kept.sides}` : 'the hub does not say'}`, ...secondLines(seconds2, R.shown), ...text(sheet), ...(R.eye.length ? eyeLines(R) : []), ...R.opened.map((l) => '  the page\'s own word of its opening: ' + l.trim()), ...ownLines(own), ...(heap ? allocLines(heap) : [])];
    fs.writeFileSync(path.join(out, 'trace.json'), JSON.stringify({ settings: inputs, checkout: root, at: new Date().toISOString(), about, seconds: seconds2, sheet, own, areas: R.areas, frames: R.frames.map(([t, d]) => [+t.toFixed(1), +d.toFixed(2)]) }, null, 1)); fs.writeFileSync(path.join(out, 'trace.txt'), said.join('\n') + '\n');
    if (inputs['trace-keep'] === 'yes') { fs.writeFileSync(path.join(out, 'trace_page.json'), JSON.stringify({ shift, shown: R.shown, end: R.end, settled: R.settled, spans: R.spans, sends: R.sends, buffers: R.buffers.map((b) => ({ ...b, name: /__real/.test(b.name) ? 'a file of a car' : b.name })), made: R.made })); fs.writeFileSync(path.join(out, 'page.cpuprofile'), JSON.stringify(profile)); said.push(`  kept: trace_raw.json (${about.traceMB} MB, the browser's own trace), page.cpuprofile (the page's thread, a look every ms) and trace_page.json (what the page had in flight; add ${r2(-shift)} ms to the page's clock for the trace's)`); }
    else fs.rmSync(file, { force: true });
    return { sheet, about, said, errors };
  } finally { clearTimeout(kill); if (hub) await hub.close().catch(() => {}); await sleep(1000); if (!keep || keep.last) fs.rmSync(folder, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); }
}
/** who made the script's memory (HeapProfiler's samples, what was thrown away since included): by the hub's own file and function nearest the making, three's named where the hub has none on the stack -> lines.
 * Script objects only: what lies in ArrayBuffers is not in it */
function allocLines(heap, most = 30) {
  const by = new Map(); let all = 0; const three = new Map();
  const walk = (n, own, lib) => { const c = n.callFrame, u = c.url || ''; if (/\/vendor\//.test(u)) lib = lib || c.functionName; else if (/\/home\//.test(u)) { own = u.replace(/.*\/(?:world|home)\//, '') + ' ' + (c.functionName || 'line ' + (c.lineNumber + 1)); lib = ''; }
    const b = n.selfSize || 0; if (b) { all += b; const k = own || c.functionName || 'the browser'; by.set(k, (by.get(k) || 0) + b); if (/\/vendor\//.test(u)) { const f = c.functionName || 'line ' + (c.lineNumber + 1); three.set(f, (three.get(f) || 0) + b); } } for (const k of n.children || []) walk(k, own, lib); };
  walk(heap.head, '', ''); const top = (m, n) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${k} ${(v / 1e6).toFixed(1)}`).join(' · ');
  return [`THE SCRIPT'S MEMORY, made since the blank page, thrown away or not (MB): ${(all / 1e6).toFixed(0)} in all`, '  by the hub\'s own function: ' + top(by, most), '  of it made in three itself, by its function: ' + top(three, most)];
}
/** finished runs read again, with no browser: for each folder its trace.json's frames over the mark, by when and by what was coming in -> lines */
function again(folders, mark = 25) {
  const L = []; for (const f of folders) { const J = JSON.parse(fs.readFileSync(path.join(f, 'trace.json'), 'utf8')), S = J.sheet, A = S.all;
    L.push(`${path.basename(f)}: ${path.basename(J.checkout)}, run ${J.at}; the first ${((S.end - S.shown) / 1000).toFixed(0)} s after the hub was shown: ${A.frames} frames, median ${f1(A.median)}, p95 ${f1(A.p95)}, longest ${f1(A.longest)} ms`,
      ...longLines(longOf({ frames: J.frames, shown: S.shown, end: S.end, settled: S.settled, areas: J.areas }, mark))); }
  return L;
}
module.exports = { trace, again, eachEvent, read, order, within, lanesOf, laneIn, sheetOf, longOf, longLines, secondsOf, secondLines, text, ownLines, eyeLines, bareLines, hintOf, CATS, LANES, BEATS, MARK, UNCAPPED, storeOf };

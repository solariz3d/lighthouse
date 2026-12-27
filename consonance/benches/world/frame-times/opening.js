'use strict';
/* opening.js: the opening of the hub second by second, from the blank page until the last area stands: what the page was doing, and for which file or area.
 *
 *   const { rows } = await opening({ root, inputs, out, log })   the first opening and the second (the same browser folder opened again), each a sheet
 *   sheetOf(record)      the arithmetic: a record in, the sheet out. No browser. opening.test.js holds it.
 *   linesOf(sheet)       the sheet as lines
 *
 * Every millisecond of the page's own thread falls in one column, so a second adds up to a second:
 *   reading    nothing to do but wait for a file            unpacking  a file's bytes made into shapes, pictures or land
 *   building   the hub's own script making things           shaders    writing a shader, or waiting for the card's driver to make it
 *   sending    bytes handed to the card                     card       waiting for the card to finish what it was sent
 *   drawing    a frame's own work                           pause      nothing was in flight: a loader waiting for the next frame, or a timer
 *   browser    the browser's own work, and what no script name covers      memory     the script engine tidying up
 * Two instruments: a profile of the page's thread (a look every millisecond) and a recorder put in before the page's own scripts, which times the files, the
 * pipelines and the uploads. Nothing in the checkout is changed; the planted delay is put in as the file is served. */
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const { promisify } = require('util');
const T = require('../../lib/tree.js');

const WHATS = ['reading', 'unpacking', 'building', 'shaders', 'sending', 'card', 'drawing', 'pause', 'browser', 'memory'];
const WORLD = '/app/home/world/', LONG = 50;

// ---- in the page, before its own scripts ----
const RECORDER = `(() => {
  const now = () => performance.now(), R = window.__opening = { spans: [], sends: [], frames: [], areas: [], stands: [], asked: 0 };
  performance.setResourceTimingBufferSize(20000);
  const span = (kind, name, p) => { const s = { kind, name, from: now(), to: null }; R.spans.push(s); const end = () => { s.to = now(); }; p.then(end, end); return p; };
  const wrap = (proto, name, make) => { if (proto && typeof proto[name] === 'function') { const was = proto[name]; proto[name] = make(was); } };
  const D = window.GPUDevice && GPUDevice.prototype, Q = window.GPUQueue && GPUQueue.prototype;
  for (const n of ['createRenderPipelineAsync', 'createComputePipelineAsync']) wrap(D, n, (was) => function (d) { return span('pipeline', (d && d.label) || '', was.call(this, d)); });
  for (const n of ['createRenderPipeline', 'createComputePipeline']) wrap(D, n, (was) => function (d) { R.spans.push({ kind: 'pipeline in a frame', name: (d && d.label) || '', from: now(), to: now() }); return was.call(this, d); });
  wrap(Q, 'onSubmittedWorkDone', (was) => function () { return span('card', '', was.call(this)); });
  const from = new WeakMap(); wrap(window.Response && Response.prototype, 'arrayBuffer', (was) => function () { const u = this.url; return was.call(this).then((b) => { const x = { name: u, at: now(), sent: null }; from.set(b, x); R.buffers.push(x); return b; }); });
  R.buffers = []; const sentFor = (d) => { const x = d && d.buffer && from.get(d.buffer); if (x) x.sent = now(); };
  R.shape = (name, f) => span('shape', name, f());
  const send = (bytes, was, self, a) => { const t = now(), r = was.apply(self, a); R.sends.push([t, now() - t, bytes]); return r; };
  wrap(Q, 'writeTexture', (was) => function (...a) { sentFor(a[1]); return send((a[1] && a[1].byteLength) || 0, was, this, a); });
  wrap(Q, 'writeBuffer', (was) => function (...a) { const d = a[2], el = d && d.BYTES_PER_ELEMENT || 1; return send(a[4] !== undefined ? a[4] * el : (d && d.byteLength) || 0, was, this, a); });
  wrap(Q, 'copyExternalImageToTexture', (was) => function (...a) { const s = a[2] || {}; return send(4 * (s.width || s[0] || 0) * (s.height || s[1] || 0), was, this, a); });
  wrap(D, 'createBuffer', (was) => function (...a) { return send(a[0] && a[0].mappedAtCreation ? a[0].size : 0, was, this, a); });
  wrap(window, 'createImageBitmap', (was) => function (...a) { return span('picture', '', was.apply(window, a)); });
  const W = window.Worker; if (W) window.Worker = class extends W { constructor(...a) { super(...a); const asks = new Map(); this.__asks = asks;
    this.addEventListener('message', (e) => { const s = e.data && asks.get(e.data.id); if (s) { s.to = now(); asks.delete(e.data.id); } }); }
    postMessage(m, ...r) { if (m && m.id !== undefined) { const s = { kind: 'worker', name: String(m.kind || ''), from: now(), to: null }; R.spans.push(s); this.__asks.set(m.id, s); } return super.postMessage(m, ...r); } };
  // the hub names its own steps (world.js _step): the same names, with their beginnings
  const define = customElements.define; customElements.define = function (name, C, o) { const P = C.prototype;
    if (name === 't180-world' && typeof P._step === 'function') { const was = P._step; P._step = function (n, f) { return span('step', n, was.call(this, n, f)); }; }
    return define.call(customElements, name, C, o); };
  const seen = new Set(); let last = 0;
  const tick = (t) => { if (last) R.frames.push([t, t - last]); last = t; const A = window.__desert && window.__desert.areas, i = A && A.info && A.info();
    for (const n of Object.keys((i && i.areas) || {})) if (!seen.has(n)) { seen.add(n); R.areas.push([n, now()]); } if (t - looked > 200) { looked = t; standing(); } requestAnimationFrame(tick); };
  // what is no area: the cars' light copies (farcars.js), the ring before the hub and its green (roadside/ring), each the first time it is there, looked for five times a second
  let looked = 0, copies = 0; const there = new Set(), standing = () => { const W = window.__W, far = W && W.farCars, n = far ? far.state().made : 0; while (copies < n) R.stands.push(['light copy ' + (++copies), now()]);
    const ring = W && W.scene && W.scene.getObjectByName && W.scene.getObjectByName('desert-ring'); for (const o of (ring && ring.children) || []) if (!there.has(o.name)) { there.add(o.name); R.stands.push([o.name || 'a part of the ring', now()]); } };
  requestAnimationFrame(tick);
  // the same moment on both clocks, the page's and the profile's: a short stall with a name of its own
  window.__openingBeacon = function openingBeacon() { const t = now(); while (now() - t < 40); return t; }; R.beacon = window.__openingBeacon();
})();`;

// ---- which part of the hub a file is, and what a script was doing: read from the names on the stack ----
/** app/home/world/areas/farms/layout.js -> farms. null for the shared parts: whoever called them is meant. */
function placeOf(file) {
  const m = /\/areas\/([^/]+)\//.exec(file); if (m) return m[1];
  const a = /\/assets\/([^/]+)\//.exec(file); if (a) return ['kit', 'rock', 'ground', 'real'].includes(a[1]) ? null : a[1];
  if (/\/world\/hub\//.test(file)) return 'hub'; if (/\/world\/outside\//.test(file)) return 'land'; return null;
}
/** [{ from, to, name }] of the classes in a script's text, by line (counted from 0, as a profile does). */
function classesOf(text) {
  const out = []; let open = null;
  text.split('\n').forEach((l, i) => { const m = /^(?:export )?class (\w+)/.exec(l); if (m) { open = { name: m[1], from: i, to: i }; out.push(open); } else if (open && /^}/.test(l)) { open.to = i; open = null; } });
  return out;
}
const SEND = /^(writeTexture|writeBuffer|copyExternalImageToTexture|createBuffer|getMappedRange|unmap|createTexture)$/, MAKE = /^create(ShaderModule|RenderPipeline|ComputePipeline)(Async)?$/;
const UNPACK = /^(readShapes|parseAsync|readDds|fetchDds|parseLand|parse|plain|json|arrayBuffer|createImageBitmap)$/;
/** frames: [{ fn, file, cls }] from the innermost out. -> { what, file, fn, place } */
function doing(frames) {
  const own = frames.find((f) => f.file.includes(WORLD)), place = frames.map((f) => placeOf(f.file)).find(Boolean) || null;
  const as = (what) => ({ what, place, file: own ? own.file.split(WORLD)[1] : '', fn: own ? own.fn : '' });
  for (const f of frames) {
    if (SEND.test(f.fn) && !f.file.includes('/three/')) return as('sending');
    if (MAKE.test(f.fn)) return as('shaders');
    if (f.cls) {
      if (/^(NodeBuilder|WGSLNodeBuilder|WebGPUPipelineUtils|Pipelines)$/.test(f.cls) || (f.cls === 'NodeManager' && /^(getForRender|getForCompute|_createNodeBuilder)/.test(f.fn))) return as('shaders');
      if (/^(WebGPUTextureUtils|WebGPUTexturePassUtils|WebGPUAttributeUtils|Textures|Attributes|Geometries)$/.test(f.cls)) return as('sending');
      if (f.cls === 'GLTFParser' || f.cls === 'GLTFLoader') return as('unpacking');
      if (f.cls === 'Renderer' && /compile|rehearse|precompil/i.test(f.fn)) return as('shaders');
      if (f.cls === 'Renderer' && /^_?render/.test(f.fn)) return as('drawing');
    }
    if (UNPACK.test(f.fn) && (f.file.includes(WORLD) || !f.file)) return as('unpacking');
    if (f.fn === 'tick' && /\/world\/world\.js$/.test(f.file)) return as('drawing');
  }
  return as(own ? 'building' : 'browser');
}

// ---- the profile, as a list of looks: [from, ms, stack number], and each stack's meaning once ----
function looksOf(profile, shift, classes = {}) {
  const by = new Map(profile.nodes.map((n) => [n.id, n])), up = new Map(); for (const n of profile.nodes) for (const c of n.children || []) up.set(c, n.id);
  const memo = new Map(), frame = (n) => { const c = n.callFrame, file = c.url.replace(/^[a-z]+:\/\/[^/]+/, '').split('?')[0], cs = classes[path.posix.basename(file)], k = cs && cs.find((x) => c.lineNumber >= x.from && c.lineNumber <= x.to); return { fn: c.functionName || (file.includes(WORLD) ? 'line ' + (c.lineNumber + 1) : ''), file, cls: k ? k.name : '' }; };
  const mean = (id) => { let m = memo.get(id); if (m) return m; const top = by.get(id).callFrame.functionName;
    if (top === '(idle)') m = { idle: true }; else if (top === '(garbage collector)') m = { what: 'memory', file: '', fn: '', place: null }; else if (top === '(program)' || top === '(root)') m = { what: 'browser', file: '', fn: '', place: null };
    else { const st = []; for (let i = id; i !== undefined; i = up.get(i)) if (by.get(i).callFrame.functionName !== '(root)') st.push(frame(by.get(i))); m = doing(st);
      m.under = [...new Set(st.filter((f) => f.file.includes(WORLD) && f.fn).map((f) => f.file.split(WORLD)[1] + ' ' + f.fn))]; m.beacon = st.some((f) => f.fn === 'openingBeacon'); if (!by.get(id).callFrame.url && top) m.call = top; }   // call: the browser's own function it stood in, where it was one
    memo.set(id, m); return m; };
  const out = []; let t = profile.startTime; const S = profile.samples, dt = profile.timeDeltas;
  for (let i = 0; i < S.length; i++) { t += dt[i]; const next = i + 1 < S.length ? dt[i + 1] : 0; if (next > 0) out.push({ from: t / 1000 + shift, ms: next / 1000, ...mean(S[i]) }); }
  return out;
}
/** the long tasks of the page's thread and of the card's thread in the browser, out of a trace: what each took, and how much of it the thread really had a processor. Same clock as the profile */
function tasksOf(events, pagePid, shift, least = 20) {
  const who = new Map(); for (const e of events) if (e.name === 'thread_name') { if (e.args.name === 'CrRendererMain' && e.pid === pagePid) who.set(e.pid + ' ' + e.tid, 'page'); if (e.args.name === 'CrGpuMain') who.set(e.pid + ' ' + e.tid, 'card'); }
  return events.filter((e) => e.name === 'RunTask' && e.dur >= least * 1000 && who.has(e.pid + ' ' + e.tid)).map((e) => ({ who: who.get(e.pid + ' ' + e.tid), from: e.ts / 1000 + shift, ms: +(e.dur / 1000).toFixed(1), cpu: e.tdur === undefined ? null : +(e.tdur / 1000).toFixed(1) }));
}
/** how far the profile's clock is from the page's: the beacon is a stall the page timed itself */
function shiftOf(profile, beacon) {
  const at = looksOf(profile, 0).find((l) => l.beacon); if (!at) throw new Error('the profile does not hold the beacon, so its clock cannot be set to the page\'s');
  return beacon - at.from;
}

// ---- the sheet ----
const add = (m, k, ms) => m.set(k, (m.get(k) || 0) + ms), top = (m, n) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n).map(([name, ms]) => ({ name, ms: Math.round(ms) }));
const short = (u) => u.replace(/^[a-z]+:\/\/[^/]+/, '').split('?')[0].replace(/^\/app\/home\/world\//, '').replace(/^\/app\//, '');
/** what an idle page was waiting for at a moment: the first of these that is in flight */
const WAITS = [['pipeline', 'shaders'], ['file', 'reading'], ['picture', 'unpacking'], ['worker', 'unpacking'], ['card', 'card']];

/** record: { looks, spans: [{ kind, name, from, to }], files: [{ name, from, to, bytes }], frames: [[at, ms]], areas: [[name, at]], opened, end, sends } , all in ms of the page's clock */
function sheetOf(record) {
  const { looks, frames = [], areas = [], stands = [], opened, end, sends = [] } = record, spans = record.spans.map((s) => ({ ...s, to: s.to === null ? end : s.to })), files = (record.files || []).map((f) => ({ ...f, name: short(f.name) }));
  const flights = [...spans, ...files.map((f) => ({ kind: 'file', name: f.name, from: f.from, to: f.to }))].filter((f) => WAITS.some(([k]) => k === f.kind)).sort((a, b) => a.from - b.from);
  const steps = spans.filter((s) => s.kind === 'step'), asked = (files.find((f) => f.name === 'world.js') || { from: 0 }).from, made = record.made || {};
  const named = (label) => { const m = /_(\d+)$/.exec(label), n = m && made[m[1]]; return n ? n : (label || 'a pipeline').replace(/^renderPipeline_/, '').replace(/_\d+$/, ''); };
  const readyAt = (f) => { const s = spans.find((x) => x.kind === 'shape' && f.name.endsWith('assets/' + x.name)), same = files.filter((x) => x.name === f.name).sort((a, b) => a.to - b.to).indexOf(f), u = (record.buffers || []).filter((b) => short(b.name) === f.name).sort((a, b) => a.at - b.at)[same]; return s ? s.to : u ? u.sent : null; };   // a file read twice has two buffers, in the same order
  // the areas come in one after another: each has the time from the one before it to its own arrival
  const turns = areas.map(([name, at], i) => ({ name, from: i ? areas[i - 1][1] : opened, to: at }));
  const during = (t) => { const s = steps.filter((x) => t >= x.from && t < x.to).at(-1); if (s) return s.name; if (t < asked) return 'before the world'; if (t < opened) return 'between steps'; const a = turns.find((x) => t >= x.from && t < x.to); return a ? a.name : 'after the areas'; };
  const N = Math.ceil(end / 1000), seconds = Array.from({ length: N }, (_, s) => ({ s, ms: Object.fromEntries(WHATS.map((w) => [w, 0])), during: new Map(), names: new Map() }));
  const total = Object.fromEntries(WHATS.map((w) => [w, 0])), places = new Map(), scripts = new Map(), under = new Map(), waited = new Map(), bits = [];
  let open = [], next = 0, covered = 0;
  const put = (from, ms, what, name, place, u, call = '') => {
    for (let a = from, b = from + ms; a < b - 1e-9;) { const s = Math.floor(a / 1000), z = Math.min(b, (s + 1) * 1000), row = seconds[s]; if (row) { row.ms[what] += z - a; add(row.names, what + ' ' + name, z - a); add(row.during, place, z - a); } a = z; }
    total[what] += ms; covered += ms; if (!places.has(place)) places.set(place, Object.fromEntries(WHATS.map((w) => [w, 0]))); places.get(place)[what] += ms; bits.push([from, ms, what, name + (call ? ' > ' + call : '')]);
    if (what === 'building' || what === 'unpacking') { if (u) for (const f of u) add(under, f, ms); if (u) add(scripts, name, ms); }
  };
  // an idle look is cut where something in flight begins or ends, so a wait is never judged by its first moment alone
  const edges = [...new Set(flights.flatMap((f) => [f.from, f.to]))].sort((a, b) => a - b); let edge = 0;
  const cut = function* () { for (const l of looks) { if (!l.idle) { yield l; continue; } let a = l.from; const z = l.from + l.ms; while (edge < edges.length && edges[edge] <= a) edge++; for (let e = edge; e < edges.length && edges[e] < z; e++) { yield { from: a, ms: edges[e] - a, idle: true }; a = edges[e]; } yield { from: a, ms: z - a, idle: true }; } };
  for (const l of cut()) {
    let { from, ms } = l; if (from < 0) { ms += from; from = 0; } if (from + ms > end) ms = end - from; if (!(ms > 0)) continue;
    while (next < flights.length && flights[next].from <= from) open.push(flights[next++]); if (open.length) open = open.filter((f) => f.to > from);
    if (!l.idle) { const d = during(from); put(from, ms, l.what, l.file ? `${l.file} ${l.fn}`.trim() : l.what === 'shaders' ? 'three' : l.what === 'browser' || l.what === 'memory' ? '' : 'three', l.place && from >= opened ? l.place : d, l.under || [], l.call); continue; }
    const w = WAITS.find(([k]) => open.some((f) => f.kind === k));
    if (!w) { put(from, ms, 'pause', '', during(from)); continue; }
    const on = open.filter((f) => f.kind === w[0]).sort((a, b) => b.to - a.to)[0], name = w[0] === 'file' ? on.name : w[0] === 'pipeline' ? 'waiting for ' + named(on.name) : on.name;   // the one that ends last is the one waited for
    add(waited, w[0] + ' ' + name, ms); put(from, ms, w[1], name, during(from));
  }
  // how much of a stretch had something of a kind in flight, whatever the page did meanwhile: a page that draws frames while a shader is made still waits for the shader
  const air = (kind, a, b) => { let sum = 0, e = a; for (const f of flights) { if (f.kind !== kind || f.to <= e || f.from >= b) continue; const z = Math.min(b, f.to); sum += z - Math.max(e, f.from); e = z; } return Math.round(sum); };
  const held = (a, b) => ({ shaderInFlight: air('pipeline', a, b), fileInFlight: air('file', a, b), made: flights.filter((f) => f.kind === 'pipeline' && f.from >= a && f.from < b).length });
  const inside = (a, b) => { const m = new Map(); for (const [f, ms, what, name] of bits) { const o = Math.min(b, f + ms) - Math.max(a, f); if (o > 0) add(m, (what + ' ' + name).trim(), o); } return top(m, 5); };
  const late = frames.filter(([t, d]) => t > opened && t <= end && d > 25).sort((a, b) => b[1] - a[1]);
  // the first minute after the picture: its middle frame, and the one that one in twenty is slower than
  const minute = frames.filter(([t]) => t > opened && t <= Math.min(end, opened + 60000)).map(([, d]) => d).sort((a, b) => a - b), at = (q) => (minute.length ? +minute[Math.min(minute.length - 1, Math.floor(minute.length * q))].toFixed(1) : null);
  return { stands: stands.map(([name, t]) => ({ name, after: Math.round(t - opened) })), minute: { frames: minute.length, middle: at(0.5), slow: at(0.95) }, load: record.load ?? null, asked: Math.round(asked), opened: Math.round(opened), end: Math.round(end), covered: Math.round(covered), total: round(total),
    seconds: seconds.map((r) => ({ s: r.s, ms: round(r.ms), during: top(r.during, 3), names: top(r.names, 5) })),
    steps: steps.map((s) => ({ name: s.name, from: Math.round(s.from), ms: Math.round(s.to - s.from), ...held(s.from, s.to) })), whole: { opening: held(0, opened), areas: held(opened, end) }, areas: turns.map((a) => ({ name: a.name, from: Math.round(a.from), ms: Math.round(a.to - a.from), ...held(a.from, a.to), ...round(places.get(a.name) || {}) })),
    places: [...places].map(([name, ms]) => ({ name, all: Math.round(WHATS.reduce((s, w) => s + ms[w], 0)), ...round(ms) })).sort((a, b) => b.all - a.all),
    scripts: top(scripts, 40), under: top(under, 80), waited: top(waited, 20), files: files.map((f) => { const r = readyAt(f); return { name: f.name, bytes: f.bytes, from: Math.round(f.from), ms: Math.round(f.to - f.from), ready: r === null ? null : Math.round(r - f.from) }; }).sort((a, b) => b.bytes - a.bytes),
    pipelines: { made: spans.filter((s) => s.kind === 'pipeline').length, inFrame: spans.filter((s) => s.kind === 'pipeline in a frame').map((s) => ({ name: named(s.name), at: Math.round(s.from) })), slowest: spans.filter((s) => s.kind === 'pipeline').sort((a, b) => b.to - b.from - a.to + a.from).slice(0, 12).map((s) => ({ name: named(s.name), at: Math.round(s.from), ms: Math.round(s.to - s.from) })) },
    again: [...files.reduce((m, f) => m.set(f.name, [...(m.get(f.name) || []), f.bytes]), new Map())].filter(([, b]) => b.length > 1).map(([name, b]) => ({ name, times: b.length, bytes: b.slice(1).reduce((x, y) => x + y, 0) })).sort((a, b) => b.bytes - a.bytes),
    sent: { bytes: sends.reduce((s, x) => s + x[2], 0), opening: sends.filter((x) => x[0] < opened).reduce((s, x) => s + x[2], 0) },
    late: { over: late.filter((f) => f[1] > LONG).length, longest: late.length ? +late[0][1].toFixed(1) : 0, frames: late.slice(0, 8).map(([t, d]) => ({ at: Math.round(t - d), ms: +d.toFixed(1), during: during(t - d), held: inside(t - d, t), ...(record.tasks ? { tasks: record.tasks.filter((k) => k.from < t && k.from + k.ms > t - d) } : {}) })) } };
}
const round = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v) : v]));

/** What the planted delay shows as: { shown, of, off, second, right } . truth: { name, ms, at } as the page itself timed it; clean: the same opening with nothing planted. */
function plantIn(sheet, truth, clean = null) {
  const file = truth.name, held = !/\.js$/.test(file), find = (S) => (held ? (S.files.find((f) => f.name === file) || { ms: 0 }).ms : S.scripts.filter((x) => x.name.startsWith(file + ' ')).reduce((s, x) => s + x.ms, 0));
  const shown = find(sheet) - (clean ? find(clean) : 0), s = Math.floor(truth.at / 1000), word = held ? 'reading ' + file : 'building ' + file, row = sheet.seconds.slice(s, s + Math.ceil(truth.ms / 1000) + 1).filter((r) => r.names.some((n) => n.name.startsWith(word)));
  return { name: file, of: truth.ms, shown, off: +(100 * (shown - truth.ms) / truth.ms).toFixed(1), second: s, named: row.map((r) => r.s), right: row.length > 0 && row[0].s === s, ok: Math.abs(shown - truth.ms) <= 0.2 * truth.ms && row.length > 0 && row[0].s === s };
}

const pad = (x, n) => String(x).padStart(n);
function linesOf(S, name = '') {
  const L = [`${name}: whole after ${(S.opened / 1000).toFixed(1)} s, the last area after ${(S.end / 1000).toFixed(1)} s; the world was first asked for at ${(S.asked / 1000).toFixed(1)} s (the bench's stand-in for the car scan answers after 0.9 s)${S.load === null ? '' : `; the machine's processors were ${S.load} % busy while it opened`}`];
  L.push('   s ' + WHATS.map((w) => pad(w, 10)).join('') + '   during; most of it');
  for (const r of S.seconds) L.push(pad(r.s, 4) + ' ' + WHATS.map((w) => pad(r.ms[w] || '.', 10)).join('') + `   ${(r.during[0] || { name: '' }).name}; ${r.names.slice(0, 3).map((n) => `${n.name} ${n.ms}`).join(' · ')}`);
  L.push(' all ' + WHATS.map((w) => pad(S.total[w], 10)).join(''));
  const h = (x) => `${(x.ms / 1000).toFixed(1)} s, a shader in flight ${(x.shaderInFlight / 1000).toFixed(1)} (${x.made} made)`, big = S.steps.filter((x) => x.ms >= 300);
  if (big.length) L.push('the steps: ' + big.map((x) => `${x.name} ${h(x)}`).join(' · ')); if (S.areas.length) L.push('the areas: ' + S.areas.map((x) => `${x.name} ${h(x)}`).join(' · '));
  if (S.stands.length) L.push('after the picture: ' + S.stands.map((x) => `${x.name} ${(x.after / 1000).toFixed(1)} s`).join(' · '));
  if (S.minute.frames) L.push(`the first minute after the picture, ${S.minute.frames} frames: the middle one ${S.minute.middle} ms, one in twenty over ${S.minute.slow}`);
  if (S.pipelines.slowest.length) L.push(`${S.pipelines.made} pipelines; the slowest: ` + S.pipelines.slowest.slice(0, 6).map((p) => `${p.name} ${p.ms} ms at ${(p.at / 1000).toFixed(1)} s`).join(' · '));
  if (S.again.length) L.push(`read more than once: ${S.again.length} files, ${(S.again.reduce((s, a) => s + a.bytes, 0) / 1e6).toFixed(1)} MB over; ` + S.again.slice(0, 6).map((a) => `${a.name} ${a.times} times`).join(' · '));
  if (S.late.frames.length) L.push(`frames after the opening: longest ${S.late.longest} ms, ${S.late.over} over ${LONG}; ` + S.late.frames.slice(0, 3).map((f) => `${f.ms} ms at ${(f.at / 1000).toFixed(1)} s (${f.during}: ${f.held.slice(0, 2).map((h) => h.name + ' ' + h.ms).join(', ')})`).join(' | '));
  for (const f of S.late.frames) if (f.tasks) L.push(`  ${f.ms} ms at ${(f.at / 1000).toFixed(1)} s, ${f.during}: ${f.held.slice(0, 3).map((h) => h.name + ' ' + h.ms).join(', ')}; ` + f.tasks.map((k) => `${k.who} thread ${k.ms} ms at ${(k.from / 1000).toFixed(2)}, ${k.cpu} of them on a processor`).join('; '));
  return L;
}

// ---- the opening itself ----
/** plant: "areas/farms/index.js:700" stalls that script's build(), or its first exported function where it has none; "outside/land.bin:900" holds that file back. */
function plantOf(words) { if (!words) return null; const m = /^([\w./-]+):(\d+)$/.exec(words); if (!m || !(Number(m[2]) > 0)) throw T.refuse('a planted delay is like areas/farms/index.js:700 or outside/land.bin:900'); return { name: m[1], ms: Number(m[2]) }; }
function stalled(text, ms) {
  const m = /export (?:async )?function build\([^\n]*\) \{[^\n]*\n/.exec(text) || /export (?:async )?function \w+\([^\n]*\) \{[^\n]*\n/.exec(text); if (!m) throw T.refuse('no exported function there to plant a stall in'); const at = m.index + m[0].indexOf(') {') + 3;
  return text.slice(0, at) + ` { const t = performance.now(); window.__planted = t; while (performance.now() - t < ${ms}); }` + text.slice(at);
}
const KIT = 'kit/index.js', SHAPES = 'readShapes(b, rel)';   // the kit's one line that makes a file's shapes: timed under the file's own name where it is there
async function serve(cdp, root, p, note) {
  const names = [...new Set([KIT, ...(p ? [p.name] : [])])]; await cdp.send('Fetch.enable', { patterns: names.map((n) => ({ urlPattern: '*' + WORLD + n })) });
  cdp.on('Fetch.requestPaused', async (e) => { try { const name = names.find((n) => e.request.url.split('?')[0].endsWith(WORLD + n)), own = path.join(root, WORLD, name);
    if (!fs.existsSync(own)) return await cdp.send('Fetch.continueRequest', { requestId: e.requestId });
    if (!/\.js$/.test(name)) { note.at = Date.now(); await new Promise((r) => setTimeout(r, p.ms)); return await cdp.send('Fetch.continueRequest', { requestId: e.requestId }); }
    let body = fs.readFileSync(own, 'utf8'); if (p && name === p.name) body = stalled(body, p.ms); if (name === KIT && body.split(SHAPES).length === 2) body = body.replace(SHAPES, () => `(window.__opening ? window.__opening.shape(rel, () => ${SHAPES}) : ${SHAPES})`);
    await cdp.send('Fetch.fulfillRequest', { requestId: e.requestId, responseCode: 200, responseHeaders: [{ name: 'content-type', value: 'text/javascript' }], body: Buffer.from(body).toString('base64') });
  } catch (x) { note.fault = x.message; await cdp.send('Fetch.continueRequest', { requestId: e.requestId }).catch(() => {}); } });
}

/** how busy the whole machine was between two looks at its processors, 0 to 100: an opening is mostly shaders being compiled, so a busy machine makes a slow one */
const busy = (a, b) => { const sum = (l, k) => l.reduce((s, c) => s + (k ? c.times[k] : Object.values(c.times).reduce((x, y) => x + y, 0)), 0), all = sum(b) - sum(a); return all > 0 ? Math.round(100 * (1 - (sum(b, 'idle') - sum(a, 'idle')) / all)) : null; };

/** one opening -> a record for sheetOf, and what was planted as the page or the server timed it. folder: the browser's own, kept between a first and a second opening */
const SLICE = 8e6;   // letters of a record in one answer
async function record({ openHub, root, inputs, folder, planted = null, port = 0, stay = false }) {
  const [w, h] = inputs.window.split('x').map(Number), note = {}, cpus = os.cpus(); let cdp = null;
  const hub = await openHub({ root, port, ac: inputs['cars-from'], cars: Number(inputs.cars), px: [w, h], scale: Number(inputs.scale), date: inputs.clock, still: false, inject: RECORDER, flags: [...(folder ? ['--user-data-dir=' + folder] : []), ...String(inputs.browser || '').split(' ').filter(Boolean)],
    before: async (page) => { cdp = await page.createCDPSession(); await serve(cdp, root, planted, note); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 1000 }); await cdp.send('Profiler.start'); if (inputs['opening-cpu'] === 'yes') await page.tracing.start({ categories: ['-*', 'disabled-by-default-devtools.timeline', '__metadata'] }); } });
  const load = busy(cpus, os.cpus());
  try {
    // the record of a hub with real cars is too large for one answer: written out in the page and fetched a slice at a time
    const long = await hub.page.evaluate(async (areas) => { const D = window.__desert; if (areas && D && D.areas && D.areas.settled) await D.areas.settled(); const end = performance.now(), R = window.__opening; if (areas && window.__W && window.__W.shadersKept) R.kept = await window.__W.shadersKept;
      const files = performance.getEntriesByType('resource').map((e) => ({ name: e.name, from: e.startTime, to: e.responseEnd, bytes: e.decodedBodySize }));
      window.__record = JSON.stringify({ kept: R.kept, keptBy: performance.now(), spans: R.spans, sends: R.sends, frames: R.frames, areas: R.areas, stands: R.stands, beacon: R.beacon, files, opened: window.__openMs, end, planted: window.__planted, origin: performance.timeOrigin, buffers: R.buffers, made: names() }); return window.__record.length;
      function names() { const out = {}, S = window.__W.scene; if (S && S.traverse) S.traverse((o) => { for (const m of [].concat(o.material || [])) { if (out[m.id]) continue; const p = []; for (let x = o; x; x = x.parent) if (x.name) p.unshift(x.name); out[m.id] = p.slice(-2).join('/') || m.name || m.type; } }); return out; }
    }, inputs.until !== 'open' && !(planted && !/^areas\//.test(planted.name)));
    let text = ''; for (let i = 0; i < long; i += SLICE) text += await hub.page.evaluate((a, b) => window.__record.slice(a, b), i, i + SLICE); const R = JSON.parse(text);
    const { profile } = await cdp.send('Profiler.stop'), trace = inputs['opening-cpu'] === 'yes' ? JSON.parse(Buffer.from(await hub.page.tracing.stop()).toString('utf8')).traceEvents : null; if (note.fault) throw new Error('a file could not be served with its change: ' + note.fault); if (inputs.raw) fs.writeFileSync(inputs.raw, JSON.stringify(profile));
    if (stay) await hub.page.evaluate(async () => { const A = window.__desert && window.__desert.areas; if (A && A.settled) await A.settled(); await new Promise((r) => setTimeout(r, 3000)); });
    const V = path.join(root, 'app/vendor/three'), classes = {}; for (const f of ['build/three.webgpu.js', 'build/three.core.js', 'build/three.tsl.js', 'addons/loaders/GLTFLoader.js']) if (fs.existsSync(path.join(V, f))) classes[path.basename(f)] = classesOf(fs.readFileSync(path.join(V, f), 'utf8'));
    const looks = looksOf(profile, shiftOf(profile, R.beacon), classes), at = planted ? (/\.js$/.test(planted.name) ? R.planted : note.at - R.origin) : null;
    if (planted && !Number.isFinite(at)) throw new Error('the delay was planted in ' + planted.name + ', and the opening never ran it');
    const starts = trace && trace.filter((e) => e.name === 'thread_name' && e.args.name === 'CrRendererMain').map((e) => e.pid), sum = (pid) => trace.reduce((s, e) => s + (e.pid === pid && e.name === 'RunTask' ? e.dur || 0 : 0), 0), pid = starts && starts.sort((a, b) => sum(b) - sum(a))[0];   // the page is the busiest of them
    return { ...R, port: hub.port, looks, ...(trace ? { tasks: tasksOf(trace, pid, shiftOf(profile, R.beacon)) } : {}), load, truth: planted ? { ...planted, at } : null, errors: hub.errors.filter((e) => !/^warn/.test(e)) };
  } finally { await hub.close(); }
}

/** each big file as the program carries it: packed the way its packer does (brotli, quality 9; Tauri's codegen), and how long it takes to unpack, here and by node */
async function packed(root, files, least = 500000) {
  const big = files.filter((f) => f.bytes >= least && fs.existsSync(path.join(root, WORLD, f.name))), pack = promisify(zlib.brotliCompress), done = await Promise.all(big.map((f) => pack(fs.readFileSync(path.join(root, WORLD, f.name)), { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } })));
  return big.map((f, i) => { const t = performance.now(); zlib.brotliDecompressSync(done[i]); return { ...f, packed: done[i].length, unpackMs: +(performance.now() - t).toFixed(1) }; });
}

async function opening({ openHub, root, inputs, out, log }) {
  const planted = plantOf(inputs.plant), rows = [], times = Number(inputs.times || 1), save = (files) => fs.writeFileSync(path.join(out, 'opening.json'), JSON.stringify({ settings: inputs, rows, files }, null, 1));   // after every opening: a later fault never costs the ones already taken
  for (let k = 0; k < times; k++) { const folder = path.join(out, 'browser-' + (k + 1)); fs.rmSync(folder, { recursive: true, force: true }); let port = 0;   // the second opening at the first one's address: only there does the browser find what it kept
    try { for (const which of inputs.second === 'no' ? ['first'] : ['first', 'second']) {
      if (which === 'second' && inputs.lost === 'desert') fs.rmSync(path.join(folder, 'Default', 'File System'), { recursive: true });   // as a new build finds it: the browser's shaders there, the kept desert of no use
      const rec = await record({ openHub, root, inputs: { ...inputs, raw: inputs.profile === 'yes' ? path.join(out, `profile_${k + 1}_${which}.cpuprofile`) : '' }, folder, port, stay: which === 'first' && inputs.until === 'open' && inputs.second !== 'no' }), sheet = sheetOf(rec);   // (a first opening closed early leaves the second no kept desert, and few shaders)
      port = rec.port; rows.push({ round: k + 1, which, sheet, errors: rec.errors }); save();
      if (inputs.keep === 'yes') fs.writeFileSync(path.join(out, `record_${k + 1}_${which}.json`), JSON.stringify(rec));
      linesOf(sheet, `round ${k + 1}, the ${which} opening`).forEach((l) => log(l)); }
      if (planted) { const rec = await record({ openHub, root, inputs, folder, planted, port }), sheet = sheetOf(rec), r = plantIn(sheet, rec.truth, rows.at(-1).sheet); rows.push({ round: k + 1, which: 'planted', sheet, plant: r, errors: rec.errors });
        log(`planted ${r.of} ms in ${r.name} at second ${r.second}: the sheet shows ${r.shown} ms (${r.off > 0 ? '+' : ''}${r.off} %) in second ${r.named.join(', ') || 'none'}${r.ok ? '' : '. NOT WITHIN 20 %, OR NOT IN ITS SECOND'}`); }
    } finally { fs.rmSync(folder, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); } }
  const files = rows.length ? await packed(root, rows[0].sheet.files) : []; save(files);
  if (files.length) { log(`the big files, first opening: MB, MB packed, ms to unpack, asked for at s, read in ms, ready after ms`); for (const f of files) log(`  ${pad((f.bytes / 1e6).toFixed(1), 5)} ${pad((f.packed / 1e6).toFixed(1), 5)} ${pad(f.unpackMs.toFixed(0), 5)} ${pad((f.from / 1000).toFixed(1), 6)} ${pad(f.ms, 5)} ${pad(f.ready === null ? '-' : f.ready, 6)}  ${f.name}`); }
  return { files, rows, ok: rows.every((r) => !r.errors.length && (!r.plant || r.plant.ok)) };
}
module.exports = { opening, tasksOf, record, sheetOf, linesOf, looksOf, shiftOf, classesOf, doing, placeOf, plantIn, plantOf, stalled, busy, RECORDER, WHATS };

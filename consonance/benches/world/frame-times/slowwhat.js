'use strict';
/* slowwhat.js: WHAT THE SLOW FRAMES ARE. One opening; in each idle shot named, the draws from records (replay.js) by turns as they are, with another round, with none, and switched off,
 * and every frame's own figures beside its length: what went the plain way, what was sent, how long the page stood waiting for the card, whether memory was cleared up in it, the card's own time.
 * If the round makes the slow frames, their beat goes with the round: 16 to 23. If it does not, the beat stays.
 *
 *   node slowwhat.js --hub <checkout> --out <folder> [--cars-from <game folder>] [--name slow] [--only "hub;name;name"] [--ways "16;23;none;off;16"] [--fast 4] [--seconds 0] [--bare yes] [--end 285]
 *   node slowwhat.js --from <file>.json    the table again out of a run's file
 *   --only   the shots, by name; "hub": the hub's own camera
 *   --ways   a number: things go the plain way once in so many frames; none: never; off: no draws from records; checkout: the code untouched by a way (a tree without records, or its own setting)
 *   --profile yes: after a shot's spells, the page's profile with every frame's turn marked: which function the dearest turn spends its time in
 *   --bare   yes: without the far places: a rehearsal, no figure to report
 * It ends itself after --end and at once when a game or the builder is opened. */
const fs = require('fs'), path = require('path'), T = require('./tour.js');
const nap = (ms) => new Promise((r) => setTimeout(r, ms)), r2 = (x) => Math.round(x * 100) / 100, at = (l, q) => { const a = [...l].sort((x, y) => x - y); return a.length ? r2(a[Math.min(a.length - 1, Math.floor(a.length * q))]) : null; }, mean = (l) => (l.length ? r2(l.reduce((s, x) => s + x, 0) / l.length) : null);
const VIEW = { id: 'view', file: '/world/world.js', from: 'const ip = view.on() ? view.frame(dt)', to: 'window.__view = view; const ip = view.on() ? view.frame(dt * (window.__fast || 1))' };
const RP = '/world/replay.js', RECORDS = [
  { id: 'turn', file: RP, from: 'turn: turn++ % SWEEP', to: 'turn: turn++' },
  { id: 'round', file: RP, from: 'if (r.turn === frame % SWEEP ||', to: 'if (r.turn % (window.__round || SWEEP) === frame % (window.__round || SWEEP) ||' },
  { id: 'counts', file: RP, from: 'writes = 0; last = { ...n };', to: 'writes = 0; last = { ...n }; window.__rframe = frame; window.__rn = n;' },
  { id: 'who', file: RP, from: 'one[0] = item; plain.call(renderer, one, camera, scene, lightsNode, passId); n.plain++; };', to: 'one[0] = item; const w0 = window.__who ? performance.now() : 0; plain.call(renderer, one, camera, scene, lightsNode, passId); n.plain++; if (w0) window.__who.push([frame, item.object.name || (item.object.parent && item.object.parent.name) || item.object.type, item.material.name || item.material.type, performance.now() - w0, window.__steps && window.__steps()]); };' },
  { id: 'long', file: RP, from: 'return draws(list, lightsNode, passId); };', to: 'const t0 = performance.now(); draws(list, lightsNode, passId); window.__rms = (window.__rms || 0) + performance.now() - t0; };' }];
const TURNS = { id: 'marks', file: '/world/world.js', from: 'try { pp.render(); }', to: 'try { if (window.__marks) window.__marks[((window.__rframe || 0) + 1) % 16](() => pp.render()); else pp.render(); }' };
const MARKS = 'window.__allMarks = [' + Array.from({ length: 16 }, (_, k) => `function turn_${k}(f) { return f(); }`).join(', ') + '];';
const COLS = ['ms', 'tick', 'render', 'end', 'rframe', 'plain', 'written', 'sent', 'calls', 'list', 'wait', 'submit', 'heap', 'frame', 'bytes', 'write'];
/** in the page: every frame's figures, taken where the frame-times bench is told of a frame */
function install() {
  const told = window.__told, info = window.__W.renderer.info; let wait = 0, submit = 0, bytes = 0, write = 0, last = 0, rows = null;
  const timed = (P, k, add) => { const f = P[k]; P[k] = function (...a) { const t = performance.now(), r = f.apply(this, a); add(performance.now() - t, a); return r; }; };
  timed(GPUCanvasContext.prototype, 'getCurrentTexture', (d) => { wait += d; }); timed(GPUQueue.prototype, 'submit', (d) => { submit += d; });
  const Q = window.__W.renderer.backend.device.queue, wb = Q.writeBuffer; Q.writeBuffer = function (b, o, d, from, n) { bytes += n === undefined ? d.byteLength : n * (d.BYTES_PER_ELEMENT || 1); const t = performance.now(), r = wb.apply(this, arguments); write += performance.now() - t; return r; };   // (the world's own pool of buffers stands in the queue's place)
  window.__told = (fr) => { told(fr); const t = performance.now(), n = window.__rn || {}; if (rows && last) rows.push([t - last, fr.tick, fr.render, t, window.__rframe || 0, n.plain || 0, n.written || 0, n.sent || 0, n.calls || 0, window.__rms || 0, wait, submit, performance.memory.usedJSHeapSize, info.frame, bytes, write]); last = t; wait = submit = bytes = write = 0; window.__rms = 0; };
  window.__slow = { begin: () => { rows = []; last = 0; }, end: () => { const r = rows; rows = null; return r; } };
}
/** the beat among the slow frames: of all rounds from 5 to 60 frames, the one with a turn that stands out most. { every, share: of that turn's frames so many are slow, out: how far beyond chance } */
function beat(slow) {
  const n = slow.length, all = slow.filter(Boolean).length / n; if (!all || all === 1) return null; let best = null;
  for (let p = 5; p <= 60; p++) for (let k = 0; k < p; k++) { let c = 0, s = 0; for (let i = k; i < n; i += p) { c++; if (slow[i]) s++; } const out = (s / c - all) * Math.sqrt(c / (all * (1 - all))); if (!best || out > best.out) best = { every: p, turn: k, share: r2(s / c), out: r2(out) }; }
  return best;
}
/** a spell's rows into its figures: the frames, the slow ones (over 1.3 of the middle) beside the others, and their beat */
function tell(rows, spans = []) {
  const I = Object.fromEntries(COLS.map((c, i) => [c, i])), ms = rows.map((r) => r[0]), m = at(ms, 0.5), isSlow = ms.map((x) => x > 1.3 * m), card = new Map(); for (const [a, b, f] of spans) if (b > a) { const c = card.get(f) || [a, b]; card.set(f, [Math.min(a, c[0]), Math.max(b, c[1])]); }
  const cleared = rows.map((r, i) => i > 0 && r[I.heap] < rows[i - 1][I.heap] - 2e5), side = (yes) => { const l = rows.filter((_, i) => isSlow[i] === yes), of = (c) => mean(l.map((r) => r[I[c]])); return { n: l.length, ms: of('ms'), render: of('render'), wait: of('wait'), submit: of('submit'), list: of('list'), plain: of('plain'), written: of('written'), sent: of('sent'), calls: of('calls'), kb: r2(of('bytes') / 1024), write: of('write'), card: mean(l.map((r) => card.get(r[I.frame])).filter(Boolean).map(([a, b]) => b - a)), cleared: r2(rows.filter((_, i) => isSlow[i] === yes && cleared[i]).length / Math.max(1, l.length)) }; };
  // the card's own beat: from the end of one picture to the end of the next, and how much of that it worked; a picture whose neighbour was not clocked is left out
  const fr = [...card].sort((x, y) => x[0] - y[0]), ends = [], work = []; for (let i = 1; i < fr.length; i++) if (fr[i][0] === fr[i - 1][0] + 1) { ends.push(fr[i][1][1] - fr[i - 1][1][1]); work.push(fr[i][1][1] - Math.max(fr[i][1][0], fr[i - 1][1][1])); }
  return { ends: { n: ends.length, middle: at(ends, 0.5), p95: at(ends, 0.95), p99: at(ends, 0.99), work: at(work, 0.5) }, n: rows.length, middle: m, p95: at(ms, 0.95), p99: at(ms, 0.99), beat: beat(isSlow), slow: side(true), rest: side(false), clears: cleared.filter(Boolean).length };
}
/** the things that went the plain way, the dearest first: what each took of the page, by its middle time. who: [frame, thing, material, ms] */
function dear(who, most = 8) { const by = new Map(); const in_ = new Map(); for (const [, o, m, ms, steps] of who) { const k = o + ' / ' + m; if (!by.has(k)) { by.set(k, []); in_.set(k, {}); } by.get(k).push(ms); const t = in_.get(k); for (const s in steps || {}) t[s] = (t[s] || 0) + steps[s]; } return [...by].map(([k, l]) => [k, at(l, 0.5), r2(Math.max(...l)), l.length, Object.entries(in_.get(k)).map(([s, t]) => [s, r2(t / l.length)]).filter((x) => x[1] >= 0.02).sort((a, b) => b[1] - a[1]).map((x) => x.join(' ')).join(', ')]).sort((a, b) => b[1] - a[1]).slice(0, most).map(([k, m, x, n, st]) => `plain: ${k}: ${m} ms, longest ${x}, ${n} times; in it: ${st}`); }
/** a page's profile by the turn its frames were in: the dearest turn against the middle of the others, function by function, ms a frame */
function byTurn(p, most = 14) {
  const node = new Map(p.nodes.map((n) => [n.id, n])), turn = new Map(), name = (n) => `${n.callFrame.functionName || '(no name)'} ${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber + 1}`; for (const n of p.nodes) for (const c of n.children || []) node.get(c).up = n.id;
  const turnOf = (id) => { if (turn.has(id)) return turn.get(id); const n = node.get(id), m = /^turn_(\d+)$/.exec(n.callFrame.functionName), t = m ? Number(m[1]) : n.up === undefined ? -1 : turnOf(n.up); turn.set(id, t); return t; };
  const T = Array.from({ length: 16 }, () => ({ all: 0, frames: 0, by: new Map() })); let was = -1, dt = 0;
  p.samples.forEach((id, i) => { dt = (p.timeDeltas[i + 1] || 0) / 1000; const k = turnOf(id); if (k < 0) { return; } const t = T[k]; if (k !== was) t.frames++; was = k; t.all += dt; const n = name(node.get(id)); t.by.set(n, (t.by.get(n) || 0) + dt); });
  const per = T.map((t, k) => ({ k, ms: t.all / Math.max(1, t.frames), t })), top = [...per].sort((a, b) => b.ms - a.ms)[0], others = per.filter((x) => x.k !== top.k), diff = [...top.t.by].map(([n, ms]) => { const o = others.map((x) => (x.t.by.get(n) || 0) / Math.max(1, x.t.frames)).sort((a, b) => a - b); return [n, ms / top.t.frames, o[o.length >> 1]]; }).sort((a, b) => (b[1] - b[2]) - (a[1] - a[2]));
  return [`profile, ms a frame by turn: ${per.map((x) => `${x.k}: ${r2(x.ms)}`).join(', ')}`, `turn ${top.k} against the others:`, ...diff.slice(0, most).map(([n, a, b]) => `  ${n}: ${r2(a)} against ${r2(b)}`)];
}
const line = (s) => `  ${s.view.slice(0, 30).padEnd(30)} | ${String(s.way).padEnd(8)} | middle ${s.middle} p95 ${s.p95} p99 ${s.p99}, ${s.n} frames | the card's pictures end: middle ${s.ends.middle} p95 ${s.ends.p95} p99 ${s.ends.p99}, its work ${s.ends.work} (${s.ends.n}) | beat every ${s.beat ? `${s.beat.every} (${s.beat.share}, ${s.beat.out})` : '-'}\n` + ['slow', 'rest'].map((k) => `      ${k} ${Object.entries(s[k]).map(([a, b]) => `${a} ${b}`).join(' ')}`).join('\n');

async function main(a) {
  const arg = (n, d = '') => { const i = a.indexOf('--' + n); return i < 0 ? d : a[i + 1]; }, list = (s) => s.split(';').map((x) => x.trim()).filter(Boolean);
  if (arg('from')) { for (const s of JSON.parse(fs.readFileSync(arg('from'), 'utf8')).spells) console.log(line({ ...s, ...tell(s.rows, s.spans) })); return; }
  const { openHub } = require('../../lib/hubworld.js'), root = path.resolve(arg('hub')), out = path.resolve(arg('out')), name = arg('name', 'slow'), bare = arg('bare') === 'yes', ways = list(arg('ways', '16;23;none;off;16')), views = list(arg('only', 'hub')), fast = Number(arg('fast', '4')), profile = arg('profile') === 'yes', plainTree = ways.every((w) => w === 'checkout');
  if (T.his().length) throw new Error(T.his().join(' and ') + ' is open: not now'); fs.mkdirSync(out, { recursive: true }); let hub = null, over = false; const res = { name, root, bare, fast, cols: COLS, spells: [] };
  const stop = async (why, c) => { if (over) return; over = true; console.log(why); fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify(res)); if (hub) await hub.close().catch(() => {}); process.exit(c); };
  setTimeout(() => stop('ended by its own clock', 3), Number(arg('end', '285')) * 1000); setInterval(() => { const o = T.his(); if (o.length) stop(o.join(' and ') + ' was opened: stopped', 4); }, 4000);
  const patches = [...T.PATCH, VIEW, ...(plainTree ? [] : RECORDS), ...(profile ? [TURNS] : []), ...(bare ? [{ id: 'bare', file: '/world/areas/index.js', from: 'const left = [...order]; while (left.length) {', to: 'const left = []; while (left.length) {' }] : [])];
  hub = await openHub({ root, ac: arg('cars-from'), cars: 14, px: [2560, 1440], scale: 1, date: '2026-12-21T12:00:00', hold: true, still: false, inject: MARKS + 'window.__T180_WORLD_TIMING__ = true;' + T.OPENING, flags: ['--disable-gpu-vsync', '--disable-frame-rate-limit', '--enable-webgpu-developer-features', '--enable-precise-memory-info'], patches });
  for (const p of patches) if (!hub.applied().includes(p.id)) return stop('this hub has no such line: ' + p.id, 1);
  const pg = hub.page; for (;;) { const s = await pg.evaluate(() => window.__open.fault || window.__open.settled); if (typeof s === 'string') return stop('the hub did not come in whole: ' + s, 1); if (s) break; await nap(500); }
  const o = T.openingOf(await pg.evaluate(() => window.__open)); console.log(`${name}: hub shown ${o.shown} s, every place ${o.settled} s`); await pg.evaluate(T.install); await pg.evaluate(install); await nap(4000);
  const say = () => pg.evaluate(() => window.__view.line()), shown = (s) => { const m = /^\d+ of \d+ · (.+?) · [\d.]+ s/.exec(s); return m && m[1]; }, dur = await pg.evaluate(() => Object.fromEntries(window.T180IdleShots.SHOTS.map((s) => [s.name, s.dur])));
  const wear = (w) => pg.evaluate((w) => { const R = window.__W.replay; if (w === 'checkout') return; if (R) R.on(w !== 'off'); window.__round = w === 'none' ? 1e9 : Number(w) || 0; }, w); let looking = false;
  for (const v of views) {
    if (v !== 'hub') { if (!dur[v]) return stop('no such view: ' + v, 1); if (!looking) { looking = true; await pg.evaluate((f) => { window.__fast = f; window.__view.open(window.__W.renderer.toneMappingExposure); }, fast); }
      let k = 0; for (; k < 90 && shown(await say()) !== v; k++) { await pg.evaluate(() => window.__view.key('ArrowRight')); const e = Date.now() + 9000; do await nap(60); while (!shown(await say()) && Date.now() < e); } if (shown(await say()) !== v) { console.log('NOT READY: ' + v); continue; } }
    for (const w of ways) { await wear(w); await nap(700); await pg.evaluate(() => { window.__tour.begin(); window.__slow.begin(); }); await nap(Math.max(Number(arg('seconds', '0')) * 1000, v === 'hub' ? 3000 : 1000 * dur[v] / fast));
      const rows = await pg.evaluate(() => window.__slow.end()), raw = await pg.evaluate(() => window.__tour.end()), s = { view: v, way: w, ...tell(rows, raw.spans), rows: rows.map((r) => r.map(r2)), spans: raw.spans.map((x) => x.map((y) => Math.round(y * 1000) / 1000)) }; res.spells.push(s); console.log(line(s)); }
    if (profile && !plainTree) { await wear('16'); await nap(500); const c = await pg.target().createCDPSession(); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 100 }); await pg.evaluate(() => { window.__marks = window.__allMarks; }); await c.send('Profiler.start'); await nap(6000); const { profile: p } = await c.send('Profiler.stop'); await pg.evaluate(() => { window.__marks = null; }); fs.writeFileSync(path.join(out, `${name}-${v.replace(/\W+/g, '-')}.cpuprofile`), JSON.stringify(p)); byTurn(p).forEach((l) => console.log('      ' + l)); }
    if (!plainTree) { await wear('16'); await nap(300); const who = await pg.evaluate(async () => { const R = window.__W.renderer, ms = {}, undo = []; for (const [o, k] of [[R._objects, 'get'], [R._nodes, 'needsRefresh'], [R._nodes, 'updateBefore'], [R._geometries, 'updateForRender'], [R._nodes, 'updateForRender'], [R._bindings, 'updateForRender'], [R._pipelines, 'updateForRender'], [R.backend, '_draw']]) { const n = (o === R._geometries ? 'shape.' : o === R._nodes ? 'numbers.' : o === R._bindings ? 'lists.' : o === R._pipelines ? 'pipeline.' : '') + k, was = o[k], own = Object.hasOwn(o, k); o[k] = function (...a) { const t = performance.now(), r = was.apply(this, a); ms[n] = (ms[n] || 0) + performance.now() - t; return r; }; undo.push(() => { if (own) o[k] = was; else delete o[k]; }); } window.__steps = () => { const r = { ...ms }; for (const k in ms) delete ms[k]; return r; }; window.__who = []; await new Promise((r) => setTimeout(r, 1200)); const w = window.__who; window.__who = null; window.__steps = null; undo.forEach((f) => f()); return w; }); (res.who = res.who || {})[v] = who; dear(who).forEach((l) => console.log('      ' + l)); }
  }
  const bad = hub.errors.filter((e) => !/^warn|not a file of the cars|status of 403/.test(e)); if (bad.length) console.log(`FAULTS ${bad.length}: ${bad[0].slice(0, 300)}`); await stop('done', bad.length ? 5 : 0);
}
module.exports = { beat, tell, dear, byTurn };
if (require.main === module) main(process.argv.slice(2)).catch((e) => { console.error(e); process.exit(1); });

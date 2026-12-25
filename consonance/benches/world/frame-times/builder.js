'use strict';
/* builder.js: frame-times with the track builder's page in place of the hub's: page builder. What drawing costs with the world under the road, and without it.
 *   while places come in   the length handle of a road dragged DRAG s, again and again, until all stands or MOST s
 *   all in                 the camera still; the camera turning; the same drag
 *   without the world      the same three on a page opened without it
 * With opening yes only the opening, nobody touching it: second by second what the page did or waited for (opening.js), until every place's far version stands. rate paced waits for a
 * frame of the headless screen (60 a second), uncapped hardly waits at all: the two beside each other say what waiting for frames costs.
 * Each row: the page's own script a frame (only frames that worked, over 1 ms), the gap from frame to frame, and how many times the world was drawn. */
const path = require('path'), T = require('../../lib/tree.js'), { openBuilder } = require('../map-stills/builderworld.js');
const DRAG = 3, MOST = 240, EYE = [[230, 90, -880], [300, 45, -760]], sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const at = (l, q) => { const a = [...l].sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(q * a.length))] : 0; };
const says = (rec) => { const work = rec.map((r) => r[1]).filter((x) => x > 1), gaps = rec.slice(1).map((r, i) => r[0] - rec[i][0]); return { frames: rec.length, work: work.length, p50: at(work, 0.5), p95: at(work, 0.95), most: Math.max(0, ...work), gap50: at(gaps, 0.5), gap95: at(gaps, 0.95), gapMost: Math.max(0, ...gaps), draws: rec.length ? rec.at(-1)[2] - rec[0][2] : 0 }; };
const line = (name, s) => `${name.padEnd(34)} script p50 ${s.p50.toFixed(1)} p95 ${s.p95.toFixed(1)} most ${s.most.toFixed(0)} ms | gap p50 ${s.gap50.toFixed(1)} p95 ${s.gap95.toFixed(1)} most ${s.gapMost.toFixed(0)} ms | ${s.frames} frames, world drawn ${s.draws} times`;
async function timed(b, f) { await b.page.evaluate(() => { window.__rec = []; }); await f(); const rec = await b.page.evaluate(() => { const r = window.__rec; window.__rec = null; return r; }); return says(rec.slice(2)); }
async function drag(b) {
  let h = null; for (const t0 = Date.now(); !h && Date.now() - t0 < 10000; await sleep(100)) h = await b.page.evaluate(() => { let l = null; document.dispatchEvent(new CustomEvent('t180:handles-request', { detail: { reply: (x) => { l = x; } } })); const r = document.getElementById('stage').getBoundingClientRect(), q = (l || []).find((x) => x.kind === 'length') || (l || [])[0]; return q && { x: q.x + r.left, y: q.y + r.top, dx: q.dx, dy: q.dy }; });
  if (!h) throw new Error('no handle to drag is on the screen');
  const k = Math.hypot(h.dx, h.dy) || 1, m = b.page.mouse; await m.move(h.x, h.y); await m.down();
  try { return await timed(b, async () => { for (const t0 = Date.now(); Date.now() - t0 < DRAG * 1000;) { const d = Math.sin((Date.now() - t0) / 1000 * Math.PI) * 120; await m.move(h.x + h.dx / k * d, h.y + h.dy / k * d); await sleep(4); } }); } finally { await m.move(h.x, h.y); await m.up(); }
}
const turn = (b) => timed(b, () => b.page.evaluate((s) => new Promise((done) => { const f = window.__pv.rig.free, t0 = performance.now(); let k = 0; const go = () => { f.look(k++ % 120 < 60 ? 0.006 : -0.006, 0); if (performance.now() - t0 < s * 1000) requestAnimationFrame(go); else done(); }; requestAnimationFrame(go); }), DRAG));
// the recorder of opening.js asks the hub for its places; here the builder's world answers, the stops with them
const PLACES = "Object.defineProperty(window, '__desert', { configurable: true, get() { const v = window.__view; if (!v || !v.state) return undefined; const s = v.state(); return { areas: { info: () => ({ areas: { ...(s.areas && s.areas.areas), ...(s.stops && s.stops.areas) } }) } }; } });";
async function opened(root, { inputs, out, log, flags, px }) {
  const O = require('./opening.js'), fs = require('fs'); let cdp = null;
  const b = await openBuilder({ root, px, flags, log, inject: O.RECORDER + PLACES, before: async (page) => { cdp = await page.createCDPSession(); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 1000 }); await cdp.send('Profiler.start'); } });
  try {
    const R = await b.page.evaluate(async (most) => { const said = await Promise.race([window.__view.whole.then(() => null, (e) => e.message), new Promise((r) => setTimeout(() => r('not whole after ' + most + ' s'), most * 1000))]), end = performance.now(), R = window.__opening, S = window.__view.state();
      return { said, spans: R.spans, sends: R.sends, frames: R.frames, areas: R.areas, beacon: R.beacon, buffers: R.buffers, opened: window.__viewAt, end, calls: S.calls, files: performance.getEntriesByType('resource').map((e) => ({ name: e.name, from: e.startTime, to: e.responseEnd, bytes: e.decodedBodySize })) }; }, MOST);
    const { profile } = await cdp.send('Profiler.stop'), V = path.join(root, 'app/vendor/three'), classes = {}; for (const f of ['build/three.webgpu.js', 'build/three.core.js', 'build/three.tsl.js', 'addons/loaders/GLTFLoader.js']) if (fs.existsSync(path.join(V, f))) classes[path.basename(f)] = O.classesOf(fs.readFileSync(path.join(V, f), 'utf8'));
    const sheet = O.sheetOf({ ...R, looks: O.looksOf(profile, O.shiftOf(profile, R.beacon), classes) }), name = 'builder-' + path.basename(root) + '-' + inputs.rate, errors = [...new Set(b.errors)].filter((e) => !/^warn/.test(e)); if (R.said) errors.unshift(R.said);
    if (out) { await b.page.screenshot({ path: path.join(out, name + '.jpg'), quality: 88 }); fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify({ settings: inputs, sheet, errors })); }
    O.linesOf(sheet, name).forEach((l) => log(l)); const sum = Object.values(sheet.total).reduce((x, y) => x + y, 0); log('in all: ' + Object.entries(sheet.total).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${(v / 1000).toFixed(1)} s (${Math.round(100 * v / sum)} %)`).join(' · ')); errors.forEach((e) => log('FAULT ' + e)); return errors.length ? 1 : 0;
  } finally { await b.close(); }
}
async function builder(root, { inputs, out, log }) {
  const flags = inputs.rate === 'uncapped' ? ['--disable-frame-rate-limit', '--disable-gpu-vsync'] : [], px = inputs.window.split('x').map(Number); let bad = 0;
  if (inputs.opening === 'yes') return opened(root, { inputs, out, log, flags, px });
  const away = Number(inputs['leave-at'] || 0);
  if (away > 0) {   // taken away while places come in, as opening a plain track does; then the plain builder must work on
    const b = await openBuilder({ root, px, log }); try { await b.road(); await b.look(...EYE); await sleep(away * 1000); const S = await b.state(), n = S && S.areas ? Object.keys(S.areas.areas).length : 0;
      const said = await b.page.evaluate(() => { const v = window.__view, p = v.whole ? v.whole.then(() => 'stood', (e) => e.message) : null; window.__pv.setWorld(null); return Promise.race([p, new Promise((r) => setTimeout(() => r('no word in 10 s'), 10000))]); });
      await sleep(5000); const d = await drag(b), wrong = [...new Set(b.errors)].filter((e) => !/^warn/.test(e)); log(`taken away after ${away} s with ${n} places in; whole said: ${said}`); log(line('drag after it went', d)); wrong.forEach((e) => log('FAULT ' + e)); return wrong.length ? 1 : 0; } finally { await b.close(); } }
  for (const world of [true, false]) {
    const b = await openBuilder({ root, px, world, flags, log });
    try {
      log(world ? `${path.basename(root)}: he can draw after ${b.drawS.toFixed(1)} s, the land stands after ${b.landS.toFixed(1)} s` : 'without the world:');
      await b.road(); await b.look(...EYE); await sleep(1000);
      if (world) { let n = 0; for (;;) { const S = await b.state(); if (!S || S.settled) { log(`all stands after ${((Date.now() - b.t0) / 1000).toFixed(0)} s, ${n} drags on the way`); break; }
        if (Date.now() - b.t0 > MOST * 1000) { bad = 1; log(`FAULT not all in after ${MOST} s`); break; } const s = await drag(b); log(line(`drag ${++n} at ${((Date.now() - b.t0) / 1000).toFixed(0)} s, places coming in`, s)); await sleep(Number(inputs['drag-rest'] || 4) * 1000); } }
      { const s = await drag(b); if (!world) log(line('first drag of the page', s)); } await sleep(4000); if (world) await b.whole(20);
      log(line('nothing moves', await timed(b, () => sleep(DRAG * 1000)))); log(line('drag', await drag(b))); await sleep(500); log(line('drag again', await drag(b))); log(line('camera turns', await turn(b))); { const S = await b.state(); if (S) log(`the world is ${S.calls} draw calls here`); }
      for (const e of new Set(b.errors)) if (!/^warn/.test(e)) { if (world) bad = 1; log('FAULT ' + e); }
    } finally { await b.close(); }
  }
  return bad;
}
module.exports = { builder, says };

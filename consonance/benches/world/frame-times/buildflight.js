'use strict';
/* buildflight.js: free flight in the track builder, opened from the hub as he opens it: page builder, phases flight. The hub's own page is opened, Build is pressed, the builder lies over the hub and
 * draws the world that stands there from its own camera; a road is laid, then one path is flown twice by flight.js, with the hub's clock, its records and its figures, so the two pages can be laid side by side.
 *   first pass    begun at once, while the places still come in, as it is for who opens the builder and sets off. What came in on the way is told with how far off it was, and whether it stood before the eye
 *   second pass   after every place stands
 * On the way, in both, W is held down (its repeats are real key events, for the builder's loader listens to the hand) and a piece of road is laid a third of the way along. */
const path = require('path'), T = require('../../lib/tree.js'), { launch } = require('../../lib/hubworld.js'), { serve } = require('../../pictures/app-page/run.js'), flight = require('./flight.js');
const OPENS = 100, LAY_AT = 0.33, REPEAT = 33, sleep = (ms) => new Promise((r) => setTimeout(r, ms));   // s; part of a pass; ms between two repeats of a held key

// from the hub low up the river road, over the farms and round the dam, down and hard round into the town, the north store, up to 450 m and across the hub to the west store, back low over the plain to the store by
// the river, hard round to the south one, and home along the rim. x, y, z in the world's metres
const LINE = [[-260, 45, 260], [100, 40, 700], [500, 60, 1300], [995, 60, 1723], [1300, 120, 2150], [1600, 160, 2600], [1200, 140, 2750], [1050, 90, 2300], [600, 50, 1500], [150, 35, 1220], [-150, 35, 1500], [-500, 35, 2150], [-726, 30, 2433],
  [-1000, 60, 2500], [-900, 160, 2100], [-200, 350, 1300], [1000, 450, 600], [2600, 350, 500], [3700, 80, 560], [4096, 35, 586], [4250, 60, 350], [3900, 60, 150], [2400, 40, -200], [800, 40, -700], [-900, 40, -1500], [-2500, 40, -2350], [-3071, 32, -2562],
  [-3250, 60, -2800], [-2900, 60, -3100], [-1700, 40, -4000], [-760, 32, -4713], [-450, 60, -4600], [-450, 200, -3600], [-300, 120, -1500], [-200, 60, -300]];

/** the changes to files as they are served: what the benches of the builder and of the hub show themselves, and the loader's own words on near versions */
const SHOWN = [
  { file: '/app/index.html', from: 'closeDirty = () => !!shell.getState().dirty;', to: 'window.__shell = shell; closeDirty = () => !!shell.getState().dirty;', needed: true },
  { file: '/app/preview/index.js', from: 'return { preview: p, unmount()', to: 'win.__pv = p; return { preview: p, unmount()', needed: true },
  { file: '/app/preview/index.js', from: 'preview.setWorld(view, COMING);', to: 'window.__view = view; preview.setWorld(view, COMING);', needed: true },
  { file: '/world/outside/desert.js', from: '  return { group, areas, land,', to: "  if (typeof window !== 'undefined') window.__desert = { areas, land };\n  return { group, areas, land,", needed: true },
  ...flight.PATCHES,
];
const changer = (seen) => (url, b) => { for (const c of SHOWN) if (url.endsWith(c.file)) { const t = b.toString().replace(/\r\n/g, '\n'); if (t.split(c.from).length === 2) { seen.add(c.from); b = Buffer.from(t.replace(c.from, () => c.to)); } } return b; };

/** Runs in the builder's page once it is up: what flight.js asks of the hub's page is answered here from the hub that lies under it, its times turned into this page's own. */
function bridge() {
  const up = window.parent, off = up.performance.timeOrigin - performance.timeOrigin, pv = window.__pv;
  Object.defineProperty(window, '__desert', { configurable: true, get: () => up.__desert });
  Object.defineProperty(window, '__nearLog', { configurable: true, get: () => (up.__nearLog || []).map(([n, what, t]) => [n, what, t + off]) });
  Object.defineProperty(window, '__pipes', { configurable: true, get: () => (up.__pipes || []).map(([a, b, c]) => [a + off, b + off, c]) });
  pv.setMode('free'); const aim = () => { requestAnimationFrame(aim); const s = window.__still && window.__still.pose; if (s) pv.rig.free.lookFrom(s.pos, s.pos.map((v, i) => v + s.dir[i] * 100)); }; requestAnimationFrame(aim);
}

async function open(root, { inputs, log }) {
  const seen = new Set(), errors = new Set(), [w, h] = inputs.window.split('x').map(Number), srv = await serve(root, null, changer(seen)); let browser = null;
  const close = async () => { try { if (browser) await browser.close(); } finally { srv.close(); srv.closeAllConnections(); } };
  try {
    browser = await launch([w, h], inputs.rate === 'uncapped' ? ['--disable-gpu-vsync', '--disable-frame-rate-limit'] : []); const page = await browser.newPage(), t0 = Date.now();
    page.on('pageerror', (e) => errors.add('threw: ' + String((e && e.message) || e).slice(0, 300))); page.on('console', (m) => { if (m.type() === 'error' && !/favicon|^Failed to load resource/.test(m.text())) errors.add(m.text().slice(0, 300)); });
    await page.setViewport({ width: w, height: h, deviceScaleFactor: Number(inputs.scale) }); await page.evaluateOnNewDocument(`document.title = 'zz-headless-test'; try { localStorage.setItem('t180.guide.done', '1'); } catch (e) {}\n` + flight.PIPES);
    await page.goto(`http://127.0.0.1:${srv.address().port}/app/home/index.html?demo=ok`, { waitUntil: 'load' }); await page.evaluate(() => { document.title = 'zz-headless-test'; });
    const up = await page.evaluate((s) => Promise.race([(async () => { for (;;) { const e = document.querySelector('#drive-world t180-world'); if (e && e.W && e.W.drawnWhole) { await e.W.drawnWhole; return true; } await new Promise((r) => setTimeout(r, 100)); } })(), new Promise((r) => setTimeout(() => r(false), s * 1000))]), OPENS);
    if (!up) throw new Error(`the hub did not open in ${OPENS} s: ${[...errors].slice(0, 5).join('; ')}`);
    const hubS = (Date.now() - t0) / 1000, t1 = Date.now();
    await page.evaluate(() => { const H = window.T180Home; if (!/world=1/.test(H.BUILDER_FROM_HUB)) H.BUILDER_FROM_HUB += '&world=1'; document.querySelector('[data-tab="build"]').click(); });   // Build, on a new track in the desert
    let frame = null; for (const end = Date.now() + 60000; ; await sleep(50)) { frame = page.frames().find((f) => /\/app\/index\.html/.test(f.url())); if (frame && await frame.evaluate(() => !!(window.__pv && window.__shell && window.__view)).catch(() => false)) break; if (Date.now() > end) throw new Error('the builder did not come up with the world; lines not found as served: ' + (SHOWN.filter((c) => c.needed && !seen.has(c.from)).map((c) => c.from).join(' | ') || 'none') + '; ' + [...errors].slice(0, 5).join('; ')); }
    if (!await frame.evaluate(() => !!(window.parent !== window && window.parent.__desert))) throw new Error('the builder made a world of its own: it does not draw the hub\'s');
    const landS = (Date.now() - t1) / 1000; log(`${path.basename(root)}: the hub stands after ${hubS.toFixed(1)} s; Build pressed, the world under the builder after ${landS.toFixed(1)} s`);
    return { page, frame, errors, hubS, landS, close };
  } catch (e) { await close(); throw e; }
}

/** what came in during a pass, the nearest first, those that stood before the eye told apart */
const cameText = (came) => { const seen = came.filter((c) => c.ahead); return [`      came in on the way: ${came.length}, of them ${seen.length} before the eye`, ...seen.sort((a, b) => b.degrees - a.degrees).slice(0, 12).map((c) => `        ${c.name} at ${c.at} s, ${c.metres} m off, ${c.degrees} degrees wide`)]; };

async function buildflight(root, { inputs, out, log }) {
  const b = await open(root, { inputs, log }), fs = require('fs'), name = 'buildflight-' + path.basename(root);
  try {
    const { page, frame } = b;
    await frame.evaluate((start) => { const s = window.__shell, d = structuredClone(s.getState().history.present); d.start = start; s.adopt(d); for (let i = 0; i < 12; i++) s.extend({ length: 250 }); }, { pos: [-500, 45, -760], heading: Math.PI / 2, pitch: 0 });
    await frame.evaluate(bridge); await frame.evaluate(() => window.focus());
    const drawn = [], laid = [], seconds = (line, speed) => flight.path(line, 10).length * 10 / speed; let hand = null;
    const line = inputs['flight-path'] ? inputs['flight-path'].split(';').map((p) => p.trim()).filter(Boolean).map((p) => p.split(',').map(Number)) : LINE, speed = Number(inputs['flight-speed']), whole = seconds(line, speed);
    const setPhase = async (p) => { if (hand) { hand.on = false; await hand.done; hand = null; await page.keyboard.up('KeyW'); }
      drawn.push([p, await frame.evaluate(() => window.__view.state().draws)]);
      if (/^flight/.test(p)) { const mine = hand = { on: true }, t0 = Date.now(); let piece = false; mine.done = (async () => { while (mine.on) { await page.keyboard.down('KeyW'); if (!piece && Date.now() - t0 > whole * LAY_AT * 1000) { piece = true; laid.push(await frame.evaluate(() => { const t = performance.now(); window.__shell.extend({ length: 250 }); return +(performance.now() - t).toFixed(1); })); } await sleep(REPEAT); } })(); mine.done.catch(() => {}); } };
    const host = { evaluate: (...a) => frame.evaluate(...a), createCDPSession: () => page.createCDPSession() };
    const f = await flight.fly(host, { root, speed, stall: Number(inputs.spike), pace: Number(inputs['flight-pace']), rate: inputs.rate, setPhase, line, cold: true });
    const drew = (k) => { const i = drawn.findIndex(([p]) => p === 'flight' + k); return drawn[i + 1][1] - drawn[i][1]; };
    flight.text(f, (p) => cameText(p.came)).forEach((l) => log(l)); log(`  the world was drawn ${drew(1)} and ${drew(2)} times in the two passes; the piece laid on the way took ${laid.join(' and ')} ms in its own call`);
    await page.screenshot({ path: path.join(out, name + '.jpg'), quality: 88 }); const errors = [...b.errors]; errors.forEach((e) => log('  FAULT ' + e));
    fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify({ settings: inputs, checkout: root, at: new Date().toISOString(), hubS: b.hubS, landS: b.landS, laid, drawn, flight: f, errors }, null, 1));
    const bad = flight.over(f, Number(inputs['flight-bar'])); [1, 2].forEach((k) => { if (drew(k) < 0.9 * f.passes[k - 1].frames) bad.push(`flight, pass ${k}: the world was drawn in ${drew(k)} of ${f.passes[k - 1].frames} frames: no flight over it`); });
    bad.forEach((l) => log('OVER THE BAR ' + path.basename(root) + ' ' + l)); return bad.length || errors.length ? 1 : 0;
  } finally { await b.close(); }
}
module.exports = { buildflight, LINE, cameText };

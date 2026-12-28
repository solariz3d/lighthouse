'use strict';
/* buildflight.js: free flight in the track builder over the desert under its road, timed. One path is flown twice by the clock and not by the frame, so a slow frame is followed by a longer step, as under a hand on the keys; a piece of road
 * is laid a third of the way along. The builder is opened by itself, or from the hub as he opens it (Build is pressed, and it lies over the hub's page).
 *
 *   node buildflight.js --checkout <T-180 checkout> --out <folder> [--from alone|hub] [--window 2560x1440] [--speed 400] [--pace 2.77] [--stall 0] [--stills yes]
 *       --stall ms     one stop is planted in the second pass: the figures must show it
 *       --stills yes   a picture at each of STILLS, for the eye; no flight then
 *
 * A FLIGHT IS VOID, and ends in an error, when the camera did not go the whole way, when the world was not drawn anew in nearly every frame, or when the hub under it was still showing its idle cameras. The frames start no sooner than `pace`
 * after one another (flight.js says why), so a median says nothing under it; KEPT is the share of them no more than SLACK over it. */
const path = require('path'), fs = require('fs'), { launch } = require('../../lib/hubworld.js'), { serve } = require('../../pictures/app-page/run.js'), flight = require('./flight.js');
const LAY_AT = 0.33, SLACK = 0.3, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// from the hub low up the river road, over the farms and round the dam, down and hard round into the town, the north store, up to 450 m and across the hub to the west store, back low over the plain to the store by
// the needles and the south one, and home. The heights are the world's own, and flight.js lifts the way clear where the ground rises
const LINE = [[-260, 45, 260], [100, 40, 700], [500, 60, 1300], [995, 60, 1723], [1300, 120, 2150], [1600, 160, 2600], [1200, 140, 2750], [1050, 90, 2300], [600, 50, 1500], [150, 35, 1220], [-150, 35, 1500], [-500, 35, 2150], [-726, 30, 2433],
  [-1000, 60, 2500], [-900, 160, 2100], [-200, 350, 1300], [1000, 450, 600], [2600, 350, 500], [3700, 80, 560], [4096, 35, 586], [4250, 60, 350], [3900, 60, 150], [2400, 40, -200], [800, 40, -700], [-900, 40, -1500], [-2500, 40, -2350], [-3071, 32, -2562],
  [-3250, 60, -2800], [-2900, 60, -3100], [-1700, 40, -4000], [-760, 32, -4713], [-450, 60, -4600], [-450, 200, -3600], [-300, 120, -1500], [-200, 60, -300]];
// what he looks from and at, the world's metres; the eye's height is over the ground there
const STILLS = { over: [[-2300, 1500, 3900], [150, 0, 300]], hub: [[-260, 60, 330], [0, 10, 0]], dam: [[1250, 120, 2150], [1700, 40, 2700]], town: [[-560, 25, 2230], [-726, 5, 2433]], tower: [[-2300, 260, -200], [-3300, 40, -900]], road: [[300, 6, 900], [520, 4, 1320]] };
// what the page has to show of itself, put into its files as they are served
const SHOWN = [['/app/index.html', 'closeDirty = () => !!shell.getState().dirty;', 'window.__shell = shell; closeDirty = () => !!shell.getState().dirty;'], ['/app/preview/index.js', 'return { preview: p, unmount()', 'win.__pv = p; return { preview: p, unmount()'],
  ['/app/preview/index.js', 'preview.setWorld(view);', 'window.__view = view; preview.setWorld(view);']];

async function open(root, { from, px, log }) {
  const seen = new Set(), errors = new Set(), change = (url, b) => { for (const [file, a, c] of SHOWN) if (url.endsWith(file)) { const t = b.toString().replace(/\r\n/g, '\n'); if (t.split(a).length === 2) { seen.add(a); b = Buffer.from(t.replace(a, () => c)); } } return b; }, srv = await serve(root, null, change); let browser = null;
  const close = async () => { try { if (browser) await browser.close(); } finally { srv.close(); srv.closeAllConnections(); } };
  try {
    browser = await launch(px, ['--disable-gpu-vsync', '--disable-frame-rate-limit']); const page = await browser.newPage(), at = `http://127.0.0.1:${srv.address().port}/app/`; page.on('pageerror', (e) => errors.add('threw: ' + String((e && e.message) || e).slice(0, 300))); page.on('console', (m) => { if (m.type() === 'error' && !/favicon|^Failed to load resource/.test(m.text())) errors.add(m.text().slice(0, 300)); });
    await page.setViewport({ width: px[0], height: px[1] }); await page.evaluateOnNewDocument("document.title = 'zz-headless-test'; try { localStorage.setItem('t180.guide.done', '1'); } catch (e) {}"); let frame = page, t0 = Date.now();
    if (from === 'hub') { await page.goto(at + 'home/index.html?demo=ok', { waitUntil: 'load' }); await page.waitForFunction(() => { const e = document.querySelector('#drive-world t180-world'); return !!(e && e.W && e.W.drawnWhole); }, { timeout: 100000, polling: 100 }); await page.evaluate(() => document.querySelector('#drive-world t180-world').W.drawnWhole); log(`the hub stands after ${((Date.now() - t0) / 1000).toFixed(1)} s`); t0 = Date.now();
      await page.evaluate(() => { const H = window.T180Home; if (!/world=1/.test(H.BUILDER_FROM_HUB)) H.BUILDER_FROM_HUB += '&world=1'; document.querySelector('[data-tab="build"]').click(); }); for (const end = Date.now() + 60000; !(frame = page.frames().find((f) => /\/app\/index\.html/.test(f.url()))); await sleep(50)) if (Date.now() > end) throw new Error('the builder did not open over the hub');
    } else await page.goto(at + 'index.html?world=1', { waitUntil: 'load' });
    for (const end = Date.now() + 60000; !await frame.evaluate(() => !!(window.__pv && window.__shell && window.__view && window.__view.state)).catch(() => false); await sleep(30)) if (Date.now() > end) throw new Error(`the desert did not come up under the builder; not found as served: ${SHOWN.filter((c) => !seen.has(c[1])).map((c) => c[1]).join(' | ') || 'none'}; ${[...errors].slice(0, 4).join('; ')}`);
    log(`the desert stands under the builder ${((Date.now() - t0) / 1000).toFixed(1)} s after it was asked for`); await frame.waitForFunction(() => window.__view.land(), { timeout: 20000 }); await frame.evaluate(() => { window.__pv.setMode('free'); window.focus(); }); return { page, frame, errors, close };
  } catch (e) { await close(); throw e; }
}

/** Runs in the page: the way flown once, a look along it eight steps ahead; each frame with when it began. */
async function pass({ places, step, speed, pace, stall, layAt }) {
  const V = window.__view, P = window.__pv, wait = () => new Promise((r) => requestAnimationFrame(r)), N = places.length, all = (N - 1) * step / speed * 1000, frames = [], long = [], eyes = []; let laid = null, planted = !stall, most = { triangles: 0, calls: 0 };
  const at = (m) => { const s = Math.min(N - 1.001, Math.max(0, m / step)), i = Math.floor(s), u = s - i; return places[i].map((v, k) => v + (places[i + 1][k] - v) * u); }, put = (m) => { const e = at(m), f = at(Math.min((N - 1.001) * step, m + 8 * step)), g = at(Math.max(0, Math.min((N - 1.001) * step, m + 8 * step) - 8 * step)); P.rig.free.lookFrom(e, e.map((v, k) => v + (f[k] - g[k]) - (k === 1 ? step : 0))); return e; };
  const seen = typeof PerformanceObserver === 'function' ? new PerformanceObserver((l) => { for (const e of l.getEntries()) long.push({ at: e.startTime, ms: e.duration, scripts: e.scripts.map((q) => `${(q.sourceURL || '').replace(/^.*\/app\//, '')} ${q.sourceFunctionName || q.invoker} ${Math.round(q.duration)}`) }); }) : null; if (seen) seen.observe({ type: 'long-animation-frame' });
  put(0); for (let k = 0; k < 60; k++) await wait(); await new Promise((r) => setTimeout(r, 1000)); const t0 = await wait(), first = V.state().draws; let was = t0, due = 0;
  for (;;) { while (performance.now() < due); due = performance.now() + pace; const t = await wait(), gone = t - t0; frames.push([gone, t - was]); was = t; if (gone >= all) break; put(gone / 1000 * speed); const s = V.state(); if (s.triangles > most.triangles) most = { triangles: s.triangles, calls: s.calls }; if (frames.length % 50 === 0) eyes.push([...P.view().pose.eye]);
    if (laid === null && gone > all * layAt) { const a = performance.now(); window.__shell.extend({ length: 250 }); laid = performance.now() - a; } if (!planted && gone > all / 2) { planted = true; const a = performance.now(); while (performance.now() - a < stall); } }
  if (seen) { await new Promise((r) => setTimeout(r, 200)); seen.disconnect(); } let way = 0; for (let i = 1; i < eyes.length; i++) way += Math.hypot(...eyes[i].map((v, k) => v - eyes[i - 1][k])); const idle = window.parent !== window && window.parent.__W && window.parent.__W.idle ? window.parent.__W.idle.state().state : 'none';
  return { frames, long: long.map((l) => ({ ...l, at: l.at - t0 })), draws: V.state().draws - first, way, all: (N - 1) * step, laid, most, idle, megabytes: V.state().megabytes };
}
/** a pass's figures. Pure, for a test */
function figures(p, pace) {
  const ms = p.frames.slice(1).map((f) => f[1]), o = [...ms].sort((a, b) => a - b), at = (q) => o[Math.min(o.length - 1, Math.floor(q * o.length))], kept = ms.filter((v) => v <= pace + SLACK).length, bad = [];
  if (p.way < 0.9 * p.all) bad.push(`the camera went ${Math.round(p.way)} of ${Math.round(p.all)} m`); if (p.draws < 0.9 * ms.length) bad.push(`the world was drawn ${p.draws} times in ${ms.length} frames`); if (p.idle === 'run') bad.push('the hub was showing its idle cameras');
  return { frames: ms.length, kept: +(100 * kept / ms.length).toFixed(1), median: +at(0.5).toFixed(2), p95: +at(0.95).toFixed(2), p999: +at(0.999).toFixed(2), longest: o.slice(-5).reverse().map((v) => +v.toFixed(1)), over: [8.3, 16, 25].map((v) => ms.filter((q) => q > v).length), worst: p.frames.slice(1).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([t, v]) => ({ s: +(t / 1000).toFixed(1), ms: +v.toFixed(1) })), void: bad };
}
async function buildflight(root, { out, from = 'alone', window: size = '2560x1440', speed = 400, pace = 2.77, stall = 0, stills = false, log = console.log }) {
  fs.mkdirSync(out, { recursive: true }); const px = size.split('x').map(Number), b = await open(root, { from, px, log }), step = 10;
  try {
    const over = (l) => b.frame.evaluate((ps) => ps.map(([x, y, z]) => [x, y + window.__view.land().at(x, z), z]), l);
    if (stills) { for (const [name, [e, a]] of Object.entries(STILLS)) { const [eye, look] = name === 'over' ? [e, a] : await over([e, a]); await b.frame.evaluate((q, w) => { window.__pv.rig.free.lookFrom(q, w); }, eye, look); await sleep(500); await b.page.screenshot({ path: path.join(out, `${name}.png`) }); log(`${name}: ${JSON.stringify(await b.frame.evaluate(() => window.__view.state()))}`); } return b.errors.size ? 1 : 0; }
    const ground = await b.frame.evaluate((ps) => ps.map(([x, , z]) => window.__view.land().at(x, z)), flight.path(LINE, step)), places = flight.lifted(flight.path(LINE, step), ground), rows = [], first = await b.frame.evaluate(() => { const t = performance.now(); window.__shell.extend({ length: 250 }); return performance.now() - t; }); log(`the first piece of road took ${first.toFixed(0)} ms, before the flight: the road's own picture is made then`);
    for (const n of [1, 2]) { const p = await b.frame.evaluate(pass, { places, step, speed, pace, stall: n === 2 ? stall : 0, layAt: LAY_AT }), f = figures(p, pace); rows.push({ ...f, long: p.long, laid: p.laid, most: p.most, megabytes: p.megabytes });
      log(`pass ${n}: ${(p.all / 1000).toFixed(1)} km at ${speed} m/s, ${size}: ${f.frames} frames, ${f.kept} of 100 kept ${pace} ms; median ${f.median}, p95 ${f.p95}, 999 of 1000 under ${f.p999}, longest ${f.longest.join(' ')} ms; over 8.3, 16, 25 ms: ${f.over.join(', ')}; at most ${(p.most.triangles / 1e6).toFixed(1)} M triangles in ${p.most.calls} draws; the piece of road took ${p.laid && p.laid.toFixed(0)} ms`); for (const w of f.worst) log(`   ${w.ms} ms at ${w.s} s: ${(p.long.find((l) => Math.abs(l.at / 1000 - w.s) < 0.15) || { scripts: ['nothing on the page\'s own record'] }).scripts.join(', ')}`); for (const v of f.void) log(`   VOID: ${v}`); }
    fs.writeFileSync(path.join(out, `buildflight-${from}.json`), JSON.stringify({ root, from, size, speed, pace, stall, first, rows, errors: [...b.errors] }, null, 1)); for (const e of b.errors) log(`   FAULT ${e}`); return rows.some((r) => r.void.length) || b.errors.size ? 1 : 0;
  } finally { await b.close(); }
}
module.exports = { buildflight, open, figures, LINE, STILLS };
if (require.main === module) { const say = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; }; if (!say('checkout') || !say('out')) { console.error('buildflight: --checkout <T-180 checkout> --out <folder>'); process.exit(2); }
  buildflight(path.resolve(say('checkout')), { out: path.resolve(say('out')), from: say('from', 'alone'), window: say('window', '2560x1440'), speed: Number(say('speed', 400)), pace: Number(say('pace', 2.77)), stall: Number(say('stall', 0)), stills: say('stills') === 'yes' }).then((c) => process.exit(c), (e) => { console.error(e.stack); process.exit(1); }); }

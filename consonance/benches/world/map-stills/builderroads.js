'use strict';
/* builderroads.js: the same cameras on the track builder's page, with a road standing in the world. What the road's canvas and the world's canvas make of each other is seen here and
 * nowhere else: is a road behind a tower behind it, does it flicker along a wall, does a place cut into a road that stands clear.
 *
 *   run({ root, was, eyes, tracks, hides, some, px, out, log }) -> exit code
 *     tracks   <x,z,up> <heading> <length> [<length> ...], with ; between them: where a straight road begins (up over the ground there, or @ and its height in the world), its bearing in degrees (0 is +z, 90 is +x)
 *              and the length of each piece. An eye named <track>-<anything> goes with that track, any other with all of them
 *     hides    yes: as it is; both: beside it the same view with the world's things hiding nothing (only the land), as it was before 2026-12-24
 * FLICKER: the eye is moved NUDGES times by a hair and what the road covers is read each time, near things and only the land by turns. A road that comes and goes along a wall
 * gives many pixels where only the land gives few; an edge that moves gives some in both.
 * Each view's cost is read twice each way, in turn: the card's end of a frame is waited for, so other work on the machine is in it */
const fs = require('fs');
const http = require('http');
const path = require('path');
const { launch } = require('../../lib/hubworld.js');
const T = require('../../lib/tree.js');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.wasm': 'application/wasm' };
const NUDGES = 6;
const NUM = '-?\\d+(?:\\.\\d+)?';
function tracksOf(words) {
  const list = String(words || '').split(';').map((x) => x.trim()).filter(Boolean); if (!list.length) throw T.refuse('the builder\'s page needs tracks: x,z,up heading length [length ...]');
  return list.map((says, i) => { const m = new RegExp(`^(?:([A-Za-z][\\w-]*)\\s*:\\s*)?(${NUM}),(${NUM}),(@?)(${NUM})\\s+(${NUM})((?:\\s+${NUM})+)$`).exec(says); if (!m) throw T.refuse(`${says}: a track is [name:] x,z,up heading length [length ...]`);
    const pieces = m[7].trim().split(/\s+/).map(Number); if (pieces.some((l) => !(l > 0 && l <= 500))) throw T.refuse(`${says}: a piece is over 0 and at most 500 m`);
    return { name: m[1] || `track${i + 1}`, x: +m[2], z: +m[3], up: +m[5], sea: !!m[4], heading: +m[6], pieces }; });
}
// what the page shows this bench, in the served copy only. A line that is not there once is a fault that names it
const SHOWS = (some) => [
  { file: '/app/index.html', from: 'closeDirty = () =>', to: 'window.__shell = shell; closeDirty = () =>' },
  { file: '/app/preview/index.js', from: 'return { preview: p, unmount()', to: 'win.__pv = p; return { preview: p, unmount()' },
  { file: '/app/preview/worldview.js', from: 'desert = made;', to: 'desert = made; window.__desert = made; window.__scene = scene; window.__device = renderer.backend.device;' },
  { file: '/app/preview/worldview.js', from: 'areas: false', to: 'areas: true', maybe: true },
  { file: '/app/preview/preview.js', from: 'picture: world.depthPicture()', to: 'picture: window.__bare ? null : world.depthPicture()', maybe: true },
  ...(some ? [{ file: some.file, from: some.from, to: some.to, ends: true }] : []),
];
async function open({ root, some, px, log }) {
  const errors = [], missing = [], faults = [], shows = SHOWS(some);
  const srv = http.createServer((q, s) => { const url = decodeURIComponent(q.url.split('?')[0]), p = path.resolve(root, '.' + url), rel = path.relative(root, p), send = (c, t, b) => { s.writeHead(c, { 'content-type': t, 'cache-control': 'no-store' }); s.end(b); };
    if (rel.startsWith('..') || path.isAbsolute(rel)) return send(403, 'text/plain', '');
    fs.readFile(p, (e, b) => { if (e) { if (!/favicon/.test(url)) missing.push(url); return send(404, 'text/plain', ''); }
      for (const c of shows) if (c.ends ? url.endsWith(c.file) : url === c.file) { const t = b.toString().replace(/\r\n/g, '\n'), n = t.split(c.from).length - 1; if (n === 1) b = Buffer.from(t.replace(c.from, () => c.to)); else if (!c.maybe) faults.push(`${c.file} has "${c.from}" ${n} times and not once`); }
      send(200, TYPES[path.extname(p).toLowerCase()] || 'application/octet-stream', b); }); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); let browser = null;
  const close = async () => { try { if (browser) await browser.close(); } finally { srv.close(); srv.closeAllConnections(); } };
  try {
    browser = await launch(px); const page = await browser.newPage(); await page.setViewport({ width: px[0], height: px[1], deviceScaleFactor: 1 });
    page.on('pageerror', (e) => errors.push(String((e && e.message) || e).slice(0, 500))); page.on('console', (m) => { if (['error', 'warn', 'warning'].includes(m.type())) errors.push(`${m.type()}: ${m.text().slice(0, 500)}`); });
    await page.evaluateOnNewDocument("document.title = 'zz-headless-test'; try { localStorage.setItem('t180.guide.done', '1'); } catch (e) {}");
    const t0 = Date.now(); await page.goto(`http://127.0.0.1:${srv.address().port}/app/index.html?world=1`, { waitUntil: 'load' }); await page.evaluate(() => { document.title = 'zz-headless-test'; });
    const up = await page.waitForFunction(() => { const h = document.querySelector('.preview-hud'), t = h ? h.textContent : ''; return /could not be shown|world stopped/.test(t) ? t : window.__pv && window.__shell && window.__desert && !/loading the world/.test(t) ? 'up' : ''; }, { timeout: 120000, polling: 200 }).then((h) => h.jsonValue()).catch(() => 'the world was not up in 120 s');
    if (up !== 'up' || faults.length) throw new Error([up, ...faults, ...errors].slice(0, 8).join('\n'));
    log(`the builder shows the world after ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    return { page, browser, errors, missing, close };
  } catch (e) { await close(); throw e; }
}
// every place in, and the near version of whatever is near the eye; as map-stills waits in the hub
const settle = (page, ms) => page.evaluate(async (limit) => { const D = window.__desert, end = performance.now() + limit, frame = () => new Promise((r) => requestAnimationFrame(() => r())); for (let k = 0; k < 6; k++) await frame();
  if (D.areas && D.areas.settled) await Promise.race([D.areas.settled(), new Promise((r) => setTimeout(r, limit))]); for (let k = 0; k < 30; k++) await frame(); return performance.now() < end; }, ms);
const hold = (page, on) => page.evaluate(async (bare) => { window.__bare = bare; for (let k = 0; k < 4; k++) await new Promise((r) => requestAnimationFrame(() => r())); }, !on);

async function run({ root, eyes, tracks, hides, some, px, out, log, sheet }) {
  const roads = tracksOf(tracks); if (!eyes.length) throw T.refuse('the builder\'s page needs eyes'); if (!['yes', 'both'].includes(hides)) throw T.refuse('hides is yes or both');
  const faults = [], rows = [], record = {}; let B = null; const t0 = Date.now();
  try {
    B = await open({ root, some, px, log }); const { page } = B, cdp = await page.createCDPSession();
    const snap = async (f, bare) => { if (bare) await page.addStyleTag({ content: 'body * { visibility: hidden } #preview > canvas { visibility: visible }' }).then((h) => h.evaluate((n) => { n.id = 'zz-only'; }));
      fs.writeFileSync(path.join(out, f), Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png' })).data, 'base64')); if (bare) await page.evaluate(() => document.getElementById('zz-only').remove()); };
    if (!await settle(page, 300000)) faults.push('the places were not all in after 300 s'); log(`the places are in, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    for (const r of roads) {
      const got = await page.evaluate(async (k) => { const s = window.__shell, d = structuredClone(s.getState().history.present), L = window.__desert.land, y = (k.sea ? 0 : L.at(k.x, k.z)) + k.up; d.start = { pos: [k.x, y, k.z], heading: k.heading * Math.PI / 180, pitch: 0 }; d.pieces = []; s.adopt(d); for (const l of k.pieces) s.extend({ length: l });
        window.__pv.setGuides({ grid: 'off' }); await new Promise((q) => setTimeout(q, 800)); return { y, pieces: s.getState().history.present.pieces.length }; }, r); log(`${r.name}: begins ${got.y.toFixed(1)} m up, ${got.pieces} pieces`);
      for (const e of eyes.filter((x) => { const own = roads.find((q) => x.name.startsWith(q.name + '-')); return !own || own === r; })) {
        const name = `${r.name}_${e.name}`;   // through the builder's own lens: an eye's is not used
        const pose = await page.evaluate(async ([a, b]) => { const L = window.__desert.land, at = ([x, z, up]) => [x, L.at(x, z) + up, z], p = window.__pv; p.setMode('free'); p.rig.free.lookFrom(at(a), at(b)); await new Promise((q) => setTimeout(q, 600)); return p.view().pose; }, [e.eye, e.at]);
        if (!await settle(page, 60000)) faults.push(`${name}: what is near was not in after 60 s`); await hold(page, true); await snap(`builder_${name}.png`, true);
        const cells = [path.join(out, `builder_${name}.png`)]; if (hides === 'both') { await hold(page, false); await snap(`builder_${name}_land-only.png`, true); await hold(page, true); cells.unshift(path.join(out, `builder_${name}_land-only.png`)); }
        // what a frame costs: the world drawn, its depth taken and laid down, the road drawn, and the card's end of both waited for
        const cost = await page.evaluate(async () => { const p = window.__pv, c = document.querySelector('#preview canvas:not(.preview-world)'), gl = c.getContext('webgl2'), R = p.renderer, was = R.draw, one = new Uint8Array(4); let t = null, out = {};
          for (const bare of [false, true, false, true]) { window.__bare = bare; const a = []; R.draw = function (...x) { const b = performance.now(); was.apply(this, x); const js = performance.now() - b; gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one); a.push([js, performance.now() - b]); }; for (let k = 0; k < 40; k++) await new Promise((r) => requestAnimationFrame(() => r()));
            const mid = (i) => a.slice(10).map((x) => x[i]).sort((x, y) => x - y)[Math.floor((a.length - 10) / 2)]; (out[bare ? 'land' : 'all'] = out[bare ? 'land' : 'all'] || []).push([+mid(0).toFixed(2), +mid(1).toFixed(2)]); }
          R.draw = was; window.__bare = false; return out; });
        const flick = await page.evaluate(async (n) => { const p = window.__pv, c = document.querySelector('#preview canvas:not(.preview-world)'), gl = c.getContext('webgl2'), R = p.renderer, was = R.draw, W = c.width, H = c.height, F = p.rig.free, out = {}; let got = null, want = false;
          R.draw = function (...x) { was.apply(this, x); if (want) { got = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, got); want = false; } };
          for (const bare of [true, false]) { window.__bare = bare; let before = null, flips = 0, on = 0; for (let i = 0; i <= n; i++) { F.look(i % 2 ? 2e-5 : -2e-5, i % 3 ? 1e-5 : -2e-5); for (let k = 0; k < 2; k++) await new Promise((r) => requestAnimationFrame(() => r())); want = true; while (want) await new Promise((r) => requestAnimationFrame(() => r()));
            if (before) for (let o = 3; o < got.length; o += 4) { const a = got[o] > 127, b = before[o] > 127; if (a !== b) flips++; if (a) on++; } before = got; } out[bare ? 'land' : 'all'] = { road: Math.round(on / n), flips: Math.round(flips / n) }; }
          R.draw = was; window.__bare = false; return out; }, NUDGES);
        record[name] = { pose, cost, flick }; log(`${name}: pixels of road, and those that come and go at a hair's move of the eye: all ${flick.all.road} ${flick.all.flips}, land only ${flick.land.road} ${flick.land.flips}`); log(`${name}: the road's canvas, script and to the card's end, ms: all ${JSON.stringify(cost.all)}, land only ${JSON.stringify(cost.land)}`); rows.push([name, cells]);
        for (const x of B.errors.splice(0)) (/^warn|status of 404/.test(x) ? log : (m) => faults.push(m))(`${name}: ${x}`);
      }
    }
    for (const m of new Set(B.missing)) log('note not found: ' + m);   // the page's own loader asks for names it reads in comments
    fs.writeFileSync(path.join(out, 'builder.json'), JSON.stringify({ root, tracks: roads, views: record, faults }, null, 1));
    const f = path.join(out, 'sheet_builder.jpg'); await sheet(B.browser, f, 'the builder, ' + path.basename(root), hides === 'both' ? ['only the land hides', 'everything hides'] : ['everything hides'], rows, 1240); log('sheet: ' + f);
  } finally { if (B) await B.close(); }
  for (const x of [...new Set(faults)].slice(0, 20)) log('FAULT ' + x);
  return faults.length ? 1 : 0;
}
module.exports = { run, tracksOf };

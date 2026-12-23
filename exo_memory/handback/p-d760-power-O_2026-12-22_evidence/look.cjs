#!/usr/bin/env node
'use strict';
// node stills.cjs <checkout> <out folder> [shot names] [--clock noon|low|night|all|<date>] [--gate <deg>] [--cars 14] [--scale 1.2]
// Draws the checkout's own Showroom, headless and muted, and saves <out>/<clock>_<shot>.png and <out>/stills.json.
// Shots: shot01..shot12 (the idle shots, each at its start) and out, top, in, sand, path. Groups: idle, outside. No names: all of them.
// Cars are plain grey boxes. It takes a heavy-run slot by itself (BelowNormal, one run per checkout) and waits if none is free.
const http = require('http'), fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const HEAVY = 'C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js', PUP = 'C:/consonance-scratch/e-l362-pp/node_modules/puppeteer-core';
const CLOCKS = { noon: '2026-12-21T12:00:00', low: '2026-12-21T15:00:00', dusk: '2026-12-21T16:10:00', summer: '2026-06-21T13:00:00', night: '2026-12-21T22:00:00' };   // the sun 21.6 deg up, 10.2 deg up, and a near-full moon 66 deg up

const pos = [], opt = {}; { const a = process.argv.slice(2); for (let i = 0; i < a.length; i++) { if (a[i].startsWith('--')) opt[a[i].slice(2)] = a[++i]; else pos.push(a[i]); } }
const usage = (why) => { console.error(`${why}\nusage: node stills.cjs <checkout> <out folder> [shot names] [--clock noon|low|night|all|<date>] [--gate <deg>] [--cars 14] [--scale 1.2]`); process.exit(2); };
for (const k of Object.keys(opt)) if (!['clock', 'gate', 'cars', 'scale'].includes(k) || opt[k] === undefined) usage(`--${k}: not an option, or no value`);
if (pos.length < 2) usage('a checkout and an out folder are needed');
const ROOT = path.resolve(pos[0]), OUT = path.resolve(pos[1]);
if (!fs.existsSync(path.join(ROOT, 'app/home/world/world.js'))) usage(`${ROOT}: no app/home/world/world.js there`);
const IDLE = Array.from({ length: 12 }, (_, i) => 'shot' + String(i + 1).padStart(2, '0')), OUTSIDE = ['out', 'top', 'in', 'sand', 'path', 'gate', 'east', 'air', 'plant', 'low2', 'gap'], P3 = require(path.join(ROOT, 'app/home/world/areas/plan.js')), AREA = [];
const AP = {}; for (const n of P3.NAMES) { const a = P3.AREAS[n], f = a.footprint, D = f.r || Math.max(f.w, f.d) / 2, w = (x, y, z) => { const q = P3.toWorld(a, x, z); return [q[0], a.y + y, q[1]]; }, R = Math.min(D, 700); AP[n + '-air'] = { cam: w(R * 0.9, R * 0.75, R * 1.7), look: w(0, 0, 0), lens: 24 }; AP[n + '-front'] = { cam: w(R * 0.12, 0, Math.min(R, 420) + (f.cz || 0) * 0.3), above: 2, look: w(0, 30, 0), lens: 24 }; const l = Math.hypot(a.x, a.z); AP[n + '-hub'] = { cam: [a.x / l * 90, 18, a.z / l * 90], look: [a.x, a.y + 40, a.z], lens: 50 }; AREA.push(n + '-air', n + '-front', n + '-hub'); }
const V3 = require('C:/consonance-scratch/o-d760-power-ev/views.cjs'); for (const [n, v] of Object.entries(V3)) { const a = P3.AREAS[v.area], w = (p) => { const q = P3.toWorld(a, p[0], p[2]); return [q[0], a.y + p[1], q[1]]; }; AP[n] = { cam: w(v.cam), look: w(v.look), lens: v.lens || 26, ev: v.ev, raw: !v.above, above: v.above }; AREA.push(n); }
AP.map = { cam: [0, 9500, -10], look: [0, 0, 0], lens: 24 }; AP.over = { cam: [-3600, 2300, -5200], look: [300, 0, 600], lens: 24 }; AREA.push('map', 'over'); OUTSIDE.push(...AREA);
const names = pos.slice(2).flatMap((x) => x.split(',')).filter(Boolean).flatMap((x) => (x === 'areas' ? AREA : x === 'idle' ? IDLE : x === 'outside' ? OUTSIDE : /^\d+$/.test(x) ? ['shot' + x.padStart(2, '0')] : [x]));
for (const n of names) if (![...IDLE, ...OUTSIDE].includes(n)) usage(`${n}: no such shot (${[...IDLE, ...OUTSIDE].join(' ')})`);
const SHOTS = names.length ? [...new Set(names)] : [...IDLE, ...OUTSIDE];
const clocks = (opt.clock === 'all' ? 'noon,low,night' : opt.clock || 'noon').split(',').map((c) => { const d = CLOCKS[c] || c; if (Number.isNaN(new Date(d).getTime())) usage(`--clock ${c}: not a clock`); return [CLOCKS[c] ? c : c.replace(/[^0-9]/g, ''), d]; });
const NCARS = +(opt.cars || 14), DPR = +(opt.scale || 1.2), GATE = opt.gate === undefined ? null : +opt.gate;
if (!(NCARS > 0) || !(DPR > 0) || (GATE !== null && !Number.isFinite(GATE))) usage('--cars, --scale and --gate are numbers');

if (!process.env.CONSONANCE_HEAVY_RUN_TOKEN) {   // take a slot, then run this again inside it
  const r = spawnSync(process.execPath, [HEAVY, '--run', '--priority', 'belownormal', '--cmd', `stills ${path.basename(ROOT)}`, '--', process.execPath, __filename, ...process.argv.slice(2).map((a, i) => (a === pos[0] ? ROOT : a === pos[1] ? OUT : a))], { cwd: ROOT, stdio: 'inherit', windowsHide: true });
  process.exit(r.status === null ? 1 : r.status);
}

const puppeteer = require(PUP), CAR = require('C:/consonance-scratch/e-d760-eyes/boxcar.cjs')(require(path.join(ROOT, 'src/export/kn5write.js')).writeKn5);
const STAND = process.env.STANDIN ? require("./standin.cjs") : {};
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary' };
const W_CSS = 1600, H_CSS = 900, sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The outside poses, hub frame (x, y up, z), written for a gateway at bearing 105 deg (atan2(z, x)), the concept's; turned with the gateway if it stands elsewhere.
// out, top, in: hub.py's cameras (Blender x, y, z -> hub x, z, -y; its 36 mm wide frame is the hub's too). above: metres over the sand under the camera.
const POSES = {
 gate:{cam:[-17,5,64],look:[-60,12,420],lens:26}, east:{cam:[70,6,20],look:[900,60,420],lens:24}, air:{cam:[-900,1500,3300],look:[0,0,-300],lens:24}, plant:{cam:[-30,14,-75],look:[-900,60,-1840],lens:30}, low2:{cam:[-110,0,60],above:2,look:[-700,60,-60],lens:24}, gap:{cam:[-420,45,1150],look:[-800,40,2600],lens:26},
  out: { cam: [-62, 30, 150], look: [4, 9, 0], lens: 32 }, top: { cam: [-40, 120, 105], look: [0, 0, -4], lens: 35 },
  in: { cam: [41.5 * Math.cos(1.95), 2.1, 41.5 * Math.sin(1.95)], look: [30 * Math.cos(0.35), 3.0, 30 * Math.sin(0.35)], lens: 21 },
  sand: { cam: [-88, 0, 86], above: 2, look: [0, 7, 0], lens: 26 },
  path: { cam: [115 * Math.cos(105 * Math.PI / 180), 0, 115 * Math.sin(105 * Math.PI / 180)], above: 1.6, look: [0, 5, 0], lens: 30 },
};
Object.assign(POSES, AP);
const HEAD = '  const frame = (dt, hub, exposure) => {\n';
const FORCE = HEAD + `    const F = typeof window !== 'undefined' ? window.__still : null;   // the stills tool: a held pose, no dip
    if (F) { if (window.__stillBase === undefined) window.__stillBase = exposure;
      let pose, ev = F.ev || 0;
      if (F.pose) pose = F.pose; else { const mm = measuresOf(room()), cx = ctxNow(), s = shots[F.k]; pose = poseOf(s, 0, cx, mm); ev = evOf(s); F.name = s.name; }
      F.drawn = (F.drawn || 0) + 1; return { ...pose, exposure: window.__stillBase * Math.pow(2, ev) }; }
`;
const PAGE = `<!doctype html><html lang="en" data-theme="hub"><head><meta charset="utf-8"><link rel="icon" href="data:,"><title>zz-headless-test</title>
<style>html, body { margin: 0; height: 100%; background: #000; } #slot { position: fixed; inset: 0; } t180-world { display: block; width: 100%; height: 100%; }</style></head>
<body data-tab="drive"><div id="slot"></div><script src="/app/home/controller.js"></script><script src="/app/home/demo.js"></script>
<script>
const base = window.T180HomeDemo('ok'), NC = ${NCARS};
const invoke = async (cmd, args) => {
  if (cmd === 'home_scan') { const d = await base.invoke(cmd, args), a = d.cars[0], own = () => d.cars.filter((c) => !/_active$/.test(c.id)).length; for (let k = 0; own() < NC; k++) d.cars.push({ ...a, id: 't180_car_x' + k, name: 'T-180, car X' + k }); return d; }
  if (cmd === 'world_car') return { kn5: args.path + '\\\\box.kn5', skins: {} };
  if (cmd === 'world_read') return (await fetch('/__car.kn5')).arrayBuffer();
  return base.invoke(cmd, args);
};
const store = { m: new Map([['t180.home.v1', '{}']]), getItem(k) { return this.m.has(k) ? this.m.get(k) : null; }, setItem(k, v) { this.m.set(k, String(v)); } };
const home = window.__home = window.T180Home.createHomeController({ invoke, store });
home.scan().then(() => import('/app/home/world/world.js')).then(async () => {
  const el = document.createElement('t180-world'); document.getElementById('slot').append(el);
  await el.connect({ home, invoke, active: () => true, world: 'og' }); window.__W = el.W; await el.W.restDone; await el.W.drawnWhole; window.__ready = true;
}).catch((e) => { window.__failed = (e && e.stack) || String(e); });
</script></body></html>`;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  let patchFault = null; const missing = [], errors = [], rows = [], t0 = Date.now();
  const srv = http.createServer((q, s) => {
    const url = decodeURIComponent(q.url.split('?')[0]), send = (c, t, b) => { s.writeHead(c, { 'content-type': t, 'cache-control': 'no-store' }); s.end(b); };
    if (url === '/__page.html') return send(200, 'text/html', PAGE);
    if (url === '/__car.kn5') return send(200, 'application/octet-stream', CAR);
    const p = path.resolve(ROOT, '.' + url), rel = path.relative(ROOT, p); if (rel.startsWith('..') || path.isAbsolute(rel)) return send(403, 'text/plain', '');
    fs.readFile(p, (e, b) => { if (e && STAND[url]) { console.log("STAND-IN "+url); return send(200, "model/gltf-binary", STAND[url]); } if (e) { missing.push(url); return send(404, 'text/plain', ''); }
      if (url.endsWith('/world/idlecam.js')) { const t = b.toString().replace(/\r\n/g, '\n'); if (t.split(HEAD).length !== 2) patchFault = 'idlecam.js: the line "const frame = (dt, hub, exposure) => {" is not there once, so the cameras cannot be held'; else b = Buffer.from(t.replace(HEAD, () => FORCE)); }
      if (url.endsWith('/outside/desert.js')) { const s = b.toString(), k = '  const areas = { get done()'; if (s.split(k).length !== 2) patchFault = 'desert.js: no areas line'; else b = Buffer.from(s.replace(k, '  const areas = window.__areas = { get done()')); }
      if (process.env.ONLY && url.endsWith('/areas/index.js')) b = Buffer.from(b.toString().replace(/export const ORDER = \[[^\]]*\]/, 'export const ORDER = ' + JSON.stringify(process.env.ONLY.split(','))));
      send(200, TYPES[path.extname(p).toLowerCase()] || 'application/octet-stream', b); });
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--mute-audio', '--enable-unsafe-webgpu', '--hide-scrollbars', '--no-first-run', `--window-size=${W_CSS},${H_CSS}`] });
  try {
    for (const [clock, date] of clocks) {
      const page = await browser.newPage();
      page.on('pageerror', (e) => errors.push(`${clock}: ${String(e && e.message || e).slice(0, 400)}`));
      page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warn' || m.type() === 'warning') errors.push(`${clock}: ${m.type()}: ${m.text().slice(0, 400)}`); });
      await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);   // no glide, no slow turn: the boxes stand still
      await page.setViewport({ width: W_CSS, height: H_CSS, deviceScaleFactor: DPR });
      await page.goto(`http://127.0.0.1:${srv.address().port}/__page.html?solarClock=${encodeURIComponent(date)}`, { waitUntil: 'load' });
      await page.waitForFunction(() => window.__ready || window.__failed, { timeout: 240000, polling: 200 }).catch(() => { throw new Error(`the hub did not open in 240 s\n${patchFault || ''}\n${errors.join('\n')}`); });
      const failed = await page.evaluate(() => window.__failed); if (failed || patchFault) throw new Error(`the hub did not open: ${patchFault || failed}\n${errors.join('\n')}`);
      const world = await page.evaluate(() => { window.__home.selectCar(window.__home.state.cars[0].id); const W = window.__W, i = W.solar.info(); return { n: W.n, sky: W.solar.sky && W.solar.sky(), info: JSON.parse(JSON.stringify(i)) }; });
      const AR = await page.evaluate(async () => { const T = await Promise.race([window.__areas ? window.__areas.settled().then(() => 'settled') : Promise.resolve('no areas handle'), new Promise((r) => setTimeout(() => r('NOT SETTLED in 90 s'), 90000))]); return [T, window.__areas && window.__areas.info()]; }); console.log(JSON.stringify(AR).slice(0, 1200));
      await sleep(1500);
      const own = world.info.gate, gate = GATE !== null ? GATE : Number.isFinite(own) ? own * 180 / Math.PI : own && Number.isFinite(own.a) ? own.a * 180 / Math.PI : 105;   // info().gate: a bearing in radians, or { a }
      console.log(`${clock} (${date}): open, ${world.n} cars, ring ${world.info.rr} m, gateway at ${gate.toFixed(1)} deg${GATE === null && own === undefined ? ' (the concept\'s: info() names none)' : ''}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
      for (const name of SHOTS) {
        let F = { k: IDLE.indexOf(name) }, sand = null;
        if (F.k < 0) {
          const P = POSES[name], d = (gate - 105) * Math.PI / 180, rot = ([x, y, z]) => [x * Math.cos(d) - z * Math.sin(d), y, x * Math.sin(d) + z * Math.cos(d)], cam = rot(P.cam), look = rot(P.look);
          if (name !== 'in') { sand = await page.evaluate(async ([x, z]) => { const T3 = await import('/app/vendor/three/build/three.webgpu.js'), g = []; window.__W.scene.updateMatrixWorld(true);
            window.__W.scene.traverse((o) => { if (o.isMesh && /ground|sand|terrain|land|dune|canyon/i.test(o.name)) g.push(o); });
            const h = new T3.Raycaster(new T3.Vector3(x, 900, z), new T3.Vector3(0, -1, 0)).intersectObjects(g, false); return h.length ? +h[0].point.y.toFixed(3) : null; }, [cam[0], cam[2]]);
            const y0 = sand === null ? -0.3 : sand; if (P.above) cam[1] = y0 + P.above; else if (!P.raw && cam[1] < y0 + 1.5) cam[1] = y0 + 1.5; }
          const v = look.map((c, i) => c - cam[i]), L = Math.hypot(...v); F = { pose: { pos: cam, dir: v.map((c) => c / L), fov: 2 * Math.atan(20.25 / 2 / P.lens) * 180 / Math.PI }, ev: P.ev !== undefined ? P.ev : name === 'in' || clock === 'night' ? 0 : -1 };
        }
        await page.evaluate((f) => { window.__still = f; }, F);
        await page.waitForFunction(() => window.__still && window.__still.drawn >= 30, { timeout: 60000, polling: 50 });
        await page.evaluate(async () => { if (window.__areas) await window.__areas.settled(); }); await sleep(900);   // the temporal passes settle on a camera held still
        const cdp = await page.createCDPSession(), png = Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'); await cdp.detach();
        const file = `${clock}_${name}.png`; fs.writeFileSync(path.join(OUT, file), png);
        const r = await page.evaluate(() => { const W = window.__W, c = W.camera; return { pos: c.position.toArray().map((x) => +x.toFixed(3)), fov: +c.fov.toFixed(3), exposure: +W.renderer.toneMappingExposure.toFixed(3), idleName: window.__still.name }; });
        rows.push({ clock, shot: name, file, sand, ...r }); console.log(`  ${file}  cam ${r.pos.join(', ')}${sand === null ? '' : `  sand ${sand}`}`);
      }
      rows.world = { ...(rows.world || {}), [clock]: world }; await page.close();
    }
    fs.writeFileSync(path.join(OUT, 'stills.json'), JSON.stringify({ checkout: ROOT, cars: NCARS, px: [W_CSS * DPR, H_CSS * DPR], world: rows.world, shots: rows, errors, missing }, null, 1));
    if (missing.length) console.log('NOT FOUND', [...new Set(missing)].join(' '));
    if (errors.length) console.log(`PAGE ERRORS ${errors.length}\n  ${[...new Set(errors)].slice(0, 8).join('\n  ')}`);
    console.log(`DONE ${rows.length} pictures in ${OUT}, ${((Date.now() - t0) / 1000).toFixed(0)} s`); if (errors.some((e) => !/warn/.test(e))) process.exitCode = 1;
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error('FAILED', (e && e.stack) || e); process.exitCode = 1; });

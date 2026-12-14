// L361 E, scratch: the Reflection Point's GPU cost, pass by pass (the chair 09:06Z, his 03:06 "144 frames on most people's PCs").
// Built on C's headless bench (c-l361s/run/smoke.cjs: its server, ring.html/ring.js, the frame driven as tick + render + the GPU done).
// Headless Chrome only, never a window; car folder names never leave this process (counts and slot indexes only).
//   MODE=probe  the scene's tree and one frame's render contexts, labelled; no timing
//   MODE=time   WebGPU timestamp queries (three's trackTimestamp, window.__T180_WORLD_TIMING__) per render context, per frame;
//               HIDE=<set,...> takes pieces out of the scene pass, so a piece's cost is the scene pass with it less without it
//   BENCH_APP the build's app folder; AC_ROOT the AC folder (env only, never written out); TAG the row.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { execSync } = require('child_process');
const puppeteer = require('C:/consonance-scratch/e-l362-pp/node_modules/puppeteer-core');
const APP = process.env.BENCH_APP || 'C:/consonance-scratch/e-l362-heliostat/wt/app', HERE = __dirname, AC = process.env.AC_ROOT;
if (!AC) { console.log('NOT RUN: AC_ROOT is not set'); process.exit(2); }
const CARS = path.join(AC, 'content', 'cars'), CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.css': 'text/css' };
const CSP = "default-src 'self'; script-src 'self' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; worker-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'self'";
const PICS = new Set(['.dds', '.png', '.jpg', '.jpeg']);
const ids = fs.readdirSync(CARS).filter((d) => /t180/i.test(d) && !new RegExp(process.env.OWN_CAR || '^$', 'i').test(d)).sort();
const cars = ids.map((id) => ({ id, name: id, brand: 'T-180', skins: (fs.existsSync(path.join(CARS, id, 'skins')) ? fs.readdirSync(path.join(CARS, id, 'skins'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => ({ id: e.name, name: e.name })) : []) }));
const redact = (s) => { let t = String(s); ids.forEach((id, i) => { t = t.split(id).join(`car#${i}`); }); return t.split(AC).join('[AC]').split(AC.replace(/\//g, '\\')).join('[AC]'); };
const under = (p) => { const r = path.relative(fs.realpathSync(CARS), fs.realpathSync(p)); return r && !r.startsWith('..') && !path.isAbsolute(r) ? r.split(path.sep) : null; };
function worldCar(p) {
  const parts = under(p); if (!parts || parts.length !== 1) throw new Error('refused: not a car folder');
  const kn5 = fs.readdirSync(p).filter((f) => f.toLowerCase().endsWith('.kn5') && f.toLowerCase() !== 'collider.kn5');
  if (kn5.length !== 1) throw new Error(`${kn5.length} car kn5 files`);
  const skins = {}, sd = path.join(p, 'skins');
  if (fs.existsSync(sd)) for (const e of fs.readdirSync(sd, { withFileTypes: true })) if (e.isDirectory())
    skins[e.name] = fs.readdirSync(path.join(sd, e.name)).filter((f) => PICS.has(path.extname(f).toLowerCase())).sort().map((f) => path.join(sd, e.name, f));
  return { kn5: path.join(p, kn5[0]), skins };
}
function readable(p) {
  const parts = under(p); if (!parts) throw new Error('refused: not inside cars');
  const ok = (parts.length === 2 && /\.kn5$/i.test(parts[1]) && parts[1].toLowerCase() !== 'collider.kn5') || (parts.length === 4 && parts[1].toLowerCase() === 'skins' && PICS.has(path.extname(parts[3]).toLowerCase()))
    || (parts.length === 3 && parts[1].toLowerCase() === 'extension' && parts[2].toLowerCase() === 'car_coordinates.lua');   // as world.rs world_read admits (L361 turbine); C's bench refused it, so its rows drew no plumes
  if (!ok) throw new Error('refused: not a kn5, a skin picture or extension/car_coordinates.lua');
  return p;
}
function serve() {
  return new Promise((res) => {
    const s = http.createServer((q, r) => {
      const url = decodeURIComponent(q.url.split('?')[0]);
      const send = (code, type, body) => { r.writeHead(code, { 'Content-Type': type, 'Content-Security-Policy': CSP }); r.end(body); };
      if (url.startsWith('/__bench/invoke/')) {
        let body = ''; q.on('data', (c) => { body += c; }); q.on('end', () => {
          try {
            const a = JSON.parse(body || '{}'), cmd = url.slice('/__bench/invoke/'.length);
            if (cmd === 'home_scan') return send(200, 'application/json', JSON.stringify({ ac_root: AC.replace(/\//g, '\\'), cars, tracks: [] }));
            if (cmd === 'home_media') return send(200, 'application/json', JSON.stringify({ replays: [], screenshots: [] }));
            if (cmd === 'world_car') return send(200, 'application/json', JSON.stringify(worldCar(a.path)));
            if (cmd === 'world_read') { const p = readable(a.path), b = fs.readFileSync(p); r.writeHead(200, { 'Content-Type': 'application/octet-stream' }); return r.end(b); }
            send(404, 'text/plain', 'no such command');
          } catch (e) { send(500, 'text/plain', e.message); }
        });
        return;
      }
      const p = url.startsWith('/__bench/') ? path.join(HERE, url.slice(9)) : url.startsWith('/app/') ? path.join(APP, url.slice(5)) : null;
      if (!p || !fs.existsSync(p) || fs.statSync(p).isDirectory()) return send(404, 'text/plain', 'not found');
      r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream', 'Content-Security-Policy': CSP }); fs.createReadStream(p).pipe(r);
    });
    s.listen(0, '127.0.0.1', () => res(s));
  });
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const acsRunning = () => /acs\.exe/i.test(execSync('tasklist /FI "IMAGENAME eq acs.exe" /NH').toString());


(async () => {
  if (acsRunning()) { console.log('NOT RUN: acs.exe is running'); process.exit(2); }
  const MODE = process.env.MODE || 'probe', TAG = process.env.TAG || MODE, HIDE = (process.env.HIDE || '').split(',').filter(Boolean);
  const SECS = +(process.env.SECS || 6), W_ = +(process.env.VW || 1692), H_ = +(process.env.VH || 889), DSF = +(process.env.DSF || 1.5);
  const server = await serve(), port = server.address().port;
  const args = ['--mute-audio', '--enable-unsafe-webgpu', '--enable-webgpu-developer-features', '--enable-gpu', '--use-angle=d3d11', '--force_high_performance_gpu', '--no-first-run', '--no-default-browser-check', `--window-size=${W_},${H_}`,
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-gpu-vsync', '--disable-frame-rate-limit'];
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'e-l362-heliostat-prof-'));
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args, userDataDir: prof, defaultViewport: { width: W_, height: H_, deviceScaleFactor: DSF } });
  const out = { tag: TAG, mode: MODE, hide: HIDE, viewport: [W_, H_, DSF], errors: [] }; globalThis.OUT = out;
  try {
    const page = await browser.newPage();
    await page.evaluateOnNewDocument((timing) => { document.title = 'zz-headless-test'; if (timing) window.__T180_WORLD_TIMING__ = true; }, MODE === 'time' && !process.env.NOTS);
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') out.errors.push(m.type() + ': ' + redact(m.text()).slice(0, 300)); });
    page.on('pageerror', (e) => out.errors.push('pageerror: ' + redact(e).slice(0, 400)));
    await page.goto(`http://127.0.0.1:${port}/__bench/ring.html?world=${process.env.WORLD || 'reflection'}`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.BENCH && window.BENCH.ok !== undefined, { timeout: 180000 });
    out.ready = await page.evaluate(() => ({ ok: window.BENCH.ok, error: window.BENCH.error || null }));
    if (!out.ready.ok) throw new Error('the world did not start: ' + out.ready.error);
    await page.evaluate(async () => { const W = window.BENCH.el.W; await W.restDone; await W.looksWarm; });
    await sleep(10000);   // the trail fills (C's bench: 7.5 s of past and a margin)
    // the pieces: tagged once, by handle or shape, so HIDE and the probe name the same things
    out.pieces = await page.evaluate(() => {
      const W = window.BENCH.el.W, r = W.reflection, R = W.renderer, cv = R.domElement;
      const scene = (() => { let s = null; for (const k of Object.keys(W)) { const v = W[k]; if (v && v.isScene) { s = v; break; } } return s; })();
      window.__SCENE = scene;
      const tag = {}, add = (name, o) => { if (!o) return; (tag[name] = tag[name] || []).push(o); };
      const rec = r && r.S ? r.S[r.at()] : null, mir = rec && rec.mir;   /* E L362 heliostat: og and the Heliostat have no W.reflection */
      // by shape: the instanced meshes, named by their size (smoke.js CAP 1600 the billows; reflection.js MOTE_N 600 the motes)
      const smk = new Set(mir && mir.smoke ? mir.smoke.strips.flatMap((x) => x.meshes) : []), aura = new Set(mir && mir.auraMeshes ? mir.auraMeshes : []);
      scene.traverse((o) => { if (o.isInstancedMesh) { const n = o.instanceMatrix.count; if ((n === 600 || n === 1600) && (o.renderOrder === 12 || o.renderOrder === 2)) add('billows', o); else if (n === 600 && (o.renderOrder === 7 || o.renderOrder === 3)) add('motes', o);   /* smoke.js:115 up 12, dn 2; reflection.js:249-250 motes 7, twin 3 (train 33 made the billows' CAP 600, the motes' MOTE_N) */ else if (mir && n === r.info().K) add('echoes', o); else add('instanced' + n, o); } });
      smk.forEach((m) => add('smokeSheets', m)); aura.forEach((m) => add('aura', m));
      if (r && r.__turb) for (const t of r.__turb.rec.values()) { add('turbine', t.up); add('turbine', t.mirror); }
      
      window.__TAG = tag;
      const desc = (o, d) => { const kids = o.children || []; let meshes = 0; o.traverse((x) => { if (x.isMesh) meshes++; }); return { t: o.type, name: o.name || '', n: o.isInstancedMesh ? o.instanceMatrix.count : undefined, mat: o.material ? (o.material.type || '') : undefined, vis: o.visible, kids: kids.length, meshes, sub: d > 0 ? kids.slice(0, 24).map((k) => desc(k, d - 1)) : undefined }; };
      return { canvas: [cv.width, cv.height], pr: R.getPixelRatio(), sceneKey: Object.keys(W).find((k) => W[k] === scene), tags: Object.fromEntries(Object.entries(tag).map(([k, v]) => [k, v.length])), mirKeys: mir ? Object.keys(mir) : null, recKeys: rec ? Object.keys(rec) : null, tree: desc(scene, 2) };
    });
    // one frame's render contexts, labelled: the inspector is told each one's uid, scene, camera and target as it begins
    await page.evaluate(() => { const R = window.BENCH.el.W.renderer, I = R._inspector, orig = I.beginRender.bind(I); window.__CTX = new Map();
      I.beginRender = (uid, scene, camera, target) => { const key = String(uid).replace(/:f-?\d+$/, '');
        if (!window.__CTX.has(key)) window.__CTX.set(key, { scene: scene ? (scene === window.__SCENE ? 'world scene' : (scene.name || scene.type) + '/' + (scene.children || []).length) : '-', camera: camera ? camera.type : '-',
          target: target ? (target.texture && target.texture.name ? target.texture.name : '') + ' ' + target.width + 'x' + target.height + (target.textures && target.textures.length > 1 ? ' mrt' + target.textures.length : '') : 'canvas' });
        window.__CTX.get(key).n = (window.__CTX.get(key).n || 0) + 1; return orig(uid, scene, camera, target); }; });
    await page.evaluate(() => window.BENCH.el._stopLoop());
    if (HIDE.length) out.hidden = await page.evaluate((hide) => { const T = window.__TAG, n = {};
      window.__HIDDEN = []; for (const h of hide) { if (h === 'wake') { window.__NOWAKE = true; n.wake = 1; continue; } if (!T[h]) throw new Error('no such piece: ' + h); for (const o of T[h]) { window.__HIDDEN.push(o); n[h] = (n[h] || 0) + 1; } }
      return n; }, HIDE);
    const sample = (secs, timed) => page.evaluate(async (secs, timed) => {
      const W = window.BENCH.el.W, R = W.renderer, pool = timed ? R.backend.timestampQueryPool.render : null, rows = [], end = performance.now() + secs * 1000; let last = performance.now();
      
      while (performance.now() < end) { const t = performance.now(), dt = Math.min(0.05, (t - last) / 1000); last = t;
        R._nodes.nodeFrame.update();   /* each drawn frame a new frameId, as the app's browser frames give it: three advances it only in its own rAF, and the scene PassNode renders once a frameId (a bench driving frames back to back otherwise skips the scene pass on most of them) */
        const tickT0 = performance.now(); W.tick(dt); const tickMs = performance.now() - tickT0; if (window.__HIDDEN) for (const o of window.__HIDDEN) o.visible = false;   /* after tick: the turbine's sync sets its own visibility each tick */
        if (window.__NOWAKE) { const u = W.reflection.__uWake; if (!u) throw new Error('no wake handle'); u.value = 0; }   /* the wake's strength is set in tick; zeroed after it */
        const encT0 = performance.now(); W.render(); const encMs = performance.now() - encT0; await W.done(); const wall = performance.now() - t, waitMs = performance.now() - encT0 - encMs;
        if (!timed) { rows.push({ wall, tickMs, encMs, waitMs }); continue; }
        await R.resolveTimestampsAsync('render'); const per = {}; for (const [uid, ms] of pool.timestamps) { const k = String(uid).replace(/:f-?\d+$/, ''); per[k] = (per[k] || 0) + ms; }
        rows.push({ wall, per, tickMs, encMs, waitMs }); }
      return rows; }, secs, timed);
    /* throughput, as the app runs: tick + render back to back, the GPU queue awaited once every 4 frames only (the app's loop never awaits it); ms a frame per batch of 4 */
    const thru = (secs) => page.evaluate(async (secs) => { const W = window.BENCH.el.W, R = W.renderer, out = [], end = performance.now() + secs * 1000; let last = performance.now();
      while (performance.now() < end) { const b0 = performance.now(); for (let f = 0; f < 4; f++) { const t = performance.now(), dt = Math.min(0.05, (t - last) / 1000); last = t; R._nodes.nodeFrame.update(); W.tick(dt);
          if (window.__HIDDEN) for (const o of window.__HIDDEN) o.visible = false; if (window.__NOWAKE) W.reflection.__uWake.value = 0; W.render(); } await W.done(); out.push({ wall: (performance.now() - b0) / 4 }); } return out; }, secs);
    if (MODE === 'wall') {   // no timestamps (the page built without trackTimestamp): the frame's own wall time, tick + render + the GPU done, as C's bench
      await sample(2, false); const w = (await sample(SECS, false)).concat(await sample(SECS, false)).map((r) => r.wall); const q = (p) => { const t = w.slice().sort((x, y) => x - y); return +t[Math.min(t.length - 1, Math.floor(p * t.length))].toFixed(3); };
      out.n = w.length; out.wall = { p50: q(0.5), p95: q(0.95), max: q(1) }; const rs = (await sample(SECS, false)); const qq = (a, p) => { const t = a.slice().sort((x, y) => x - y); return +t[Math.min(t.length - 1, Math.floor(p * t.length))].toFixed(3); };
      out.cpu = Object.fromEntries(['tickMs', 'encMs', 'waitMs', 'wall'].map((k) => [k, { p50: qq(rs.map((r) => r[k]), 0.5), p95: qq(rs.map((r) => r[k]), 0.95) }])); out.bill = await page.evaluate(() => import('/app/home/world/themes/smoke.js').then((m) => m.current()));
    } else if (MODE === 'probe') { out.frames = await sample(1, false); out.ctx = await page.evaluate(() => [...window.__CTX.entries()]); out.frames = out.frames.length; }
    else if (process.env.SHOTS) {   /* the look: one set, a fixed step of 1/144 s, stills at the named frame counts, so each setting is seen at the same simulated moments */
      const set = process.env.SETS || 'none', at = process.env.SHOTS.split(',').map(Number); out.shots = [];
      await page.evaluate((set) => { const R = window.BENCH.el.W.renderer; window.__FB_SHIFT = 0; window.__FB_STEPS = 0; window.__NOFB = false; for (const kv of set.split('+').filter((h) => h.includes('='))) { const [k, v] = kv.split('='); if (k === 'pr') { const cv = R.domElement; R.setPixelRatio(+v); R.setSize(cv.clientWidth, cv.clientHeight, false); } else if (k === 'fb') window.__FB_SHIFT = +v; else if (k === 'st') window.__FB_STEPS = +v; else if (k === 'nofb') window.__NOFB = !!+v; else throw new Error('no such knob: ' + k); } }, set);
      let f = 0; for (const n of at) { await page.evaluate(async (k) => { const W = window.BENCH.el.W, R = W.renderer; for (let i = 0; i < k; i++) { R._nodes.nodeFrame.update(); W.tick(1 / 144); W.render(); if (i % 8 === 7) await W.done(); } await W.done(); }, n - f); f = n;
        const file = TAG + '_f' + n + '.png'; fs.writeFileSync(path.join(HERE, 'shots', file), await page.screenshot()); out.shots.push(file); }
    }
    else if (process.env.SETS) {   // the pieces' marginal costs: hide sets taken in turn, ROUNDS times, BLOCK s each, so the car's wander falls on every set alike
      const SETS = process.env.SETS.split(';'), ROUNDS = +(process.env.ROUNDS || 4), BLOCK = +(process.env.BLOCK || 2);
      await page.evaluate(() => { for (const os of Object.values(window.__TAG)) for (const o of os) o.__vis0 = o.visible; });
      const use = (set) => page.evaluate((set) => { const T = window.__TAG, R = window.BENCH.el.W.renderer; for (const o of (window.__HIDDEN || [])) o.visible = o.__vis0; window.__HIDDEN = []; window.__NOWAKE = false;
        window.__FB_SHIFT = 0; window.__FB_STEPS = 0; window.__NOFB = false; if (window.__PR0 === undefined) window.__PR0 = R.getPixelRatio(); if (R.getPixelRatio() !== window.__PR0) { const cv = R.domElement; R.setPixelRatio(window.__PR0); R.setSize(cv.clientWidth, cv.clientHeight, false); }
        const knobs = set.split('+').filter((h) => h.includes('=')); for (const kv of knobs) { const [k, v] = kv.split('='); if (k === 'pr') { const cv = R.domElement; R.setPixelRatio(+v); R.setSize(cv.clientWidth, cv.clientHeight, false); } else if (k === 'fb') window.__FB_SHIFT = +v; else if (k === 'st') window.__FB_STEPS = +v; else if (k === 'nofb') window.__NOFB = !!+v; else throw new Error('no such knob: ' + k); }
        set = set.split('+').filter((h) => !h.includes('=')).join('+') || 'none';
        const hs = set === 'none' ? [] : set === 'all' ? Object.keys(T).concat('wake') : set.split('+');
        for (const h of hs) { if (h === 'wake') { window.__NOWAKE = true; continue; } if (!T[h]) throw new Error('no such piece: ' + h); window.__HIDDEN.push(...T[h]); } }, set);
      const TS = !process.env.NOTS; await sample(2, TS);   // warm-up, discarded
      const C0 = () => page.evaluate(() => [...window.__CTX.entries()]); const per = Object.fromEntries(SETS.map((s) => [s, []]));
      for (let k = 0; k < ROUNDS; k++) for (const set of SETS) { await use(set); await sample(0.25, TS); per[set].push(...(await (process.env.THRU ? thru(BLOCK) : sample(BLOCK, TS)))); if (process.env.STILLS && k === 0) fs.writeFileSync(path.join(HERE, 'shots', TAG + '_' + set.replace(/[^a-z+]/gi, '') + '.png'), await page.screenshot()); }
      await use('none'); out.ctx = await C0();
      const C = new Map(out.ctx), kind = (k) => { const c = C.get(k); if (!c) return 'unlabelled'; if (c.scene === 'world scene') return 'scene'; if (c.target === 'canvas') return 'output'; if (/^Mesh\//.test(c.scene) && c.camera === 'OrthographicCamera') return 'feedback'; return 'other'; };
      const mean = (v) => +(v.reduce((x, y) => x + y, 0) / v.length).toFixed(3), q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return +s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(3); };
      out.sets = Object.fromEntries(SETS.map((set) => { const rows = per[set], by = rows.map((r) => { const o = { gpu: 0 }; for (const [k, ms] of Object.entries(r.per || {})) { const kk = kind(k); o[kk] = (o[kk] || 0) + ms; o.gpu += ms; } return o; });
        return [set, { n: rows.length, gpu: { mean: mean(by.map((o) => o.gpu)), p50: q(by.map((o) => o.gpu), 0.5), p95: q(by.map((o) => o.gpu), 0.95) }, scene: { mean: mean(by.map((o) => o.scene || 0)), p50: q(by.map((o) => o.scene || 0), 0.5), p95: q(by.map((o) => o.scene || 0), 0.95) },
          feedback: { mean: mean(by.map((o) => o.feedback || 0)) }, output: { mean: mean(by.map((o) => o.output || 0)) }, cpu: rows[0] && rows[0].tickMs !== undefined ? { tick: q(rows.map((r) => r.tickMs), 0.5), encode: q(rows.map((r) => r.encMs), 0.5), wait: q(rows.map((r) => r.waitMs), 0.5) } : null, wall: { p50: q(rows.map((r) => r.wall), 0.5), p95: q(rows.map((r) => r.wall), 0.95), mean: mean(rows.map((r) => r.wall)) } }]; }));
      out.bill = await page.evaluate(() => import('/app/home/world/themes/smoke.js').then((m) => m.current()));
    }
    else {
      await sample(2, true);   // warm-up, discarded
      const rows = (await sample(SECS, true)).concat(await sample(SECS, true));
      out.ctx = await page.evaluate(() => [...window.__CTX.entries()]);
      const q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return +s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(3); };
      const keys = [...new Set(rows.flatMap((r) => Object.keys(r.per)))], gpu = rows.map((r) => Object.values(r.per).reduce((a, b) => a + b, 0));
      out.n = rows.length; out.wall = { p50: q(rows.map((r) => r.wall), 0.5), p95: q(rows.map((r) => r.wall), 0.95) }; out.gpu = { p50: q(gpu, 0.5), p95: q(gpu, 0.95), max: q(gpu, 1) };
      out.per = Object.fromEntries(keys.map((k) => { const v = rows.map((r) => r.per[k] || 0); return [k, { p50: q(v, 0.5), p95: q(v, 0.95), mean: +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(3), present: rows.filter((r) => k in r.per).length }]; }));
      out.bill = await page.evaluate(() => import('/app/home/world/themes/smoke.js').then((m) => m.current()));
      // by what each context is: the world scene's pass, MIRROR's feedback steps (the half-size quad), the output to the canvas
      const C = new Map(out.ctx), kind = (k) => { const c = C.get(k); if (!c) return 'unlabelled'; if (c.scene === 'world scene') return 'scene'; if (c.target === 'canvas') return 'output'; if (/^Mesh\//.test(c.scene) && c.camera === 'OrthographicCamera') return 'feedback'; return 'other:' + c.scene + '@' + c.target; };
      const kinds = [...new Set(keys.map(kind))]; const byKind = rows.map((r) => { const o = {}; for (const [k, ms] of Object.entries(r.per)) { const kk = kind(k); o[kk] = (o[kk] || 0) + ms; } o.feedbackSteps = Object.keys(r.per).filter((k) => kind(k) === 'feedback').length; return o; });
      out.kinds = Object.fromEntries(kinds.concat('feedbackSteps').map((kk) => { const v = byKind.map((o) => o[kk] || 0); return [kk, { p50: q(v, 0.5), p95: q(v, 0.95), mean: +(v.reduce((x, y) => x + y, 0) / v.length).toFixed(3) }]; }));
      delete out.per;
    }
  } finally { await browser.close(); await new Promise((r) => server.close(r)); }
  fs.writeFileSync(path.join(HERE, `gc_${TAG}.json`), JSON.stringify(out, null, 1));
  console.log(TAG, MODE, JSON.stringify({ pieces: out.pieces && out.pieces.tags, hidden: out.hidden, canvas: out.pieces && out.pieces.canvas, n: out.n, gpu: out.gpu, wall: out.wall, kinds: out.kinds, sets: out.sets, cpu: out.cpu, puffs: out.bill && out.bill.puffs, errors: out.errors.length }));
})().catch((e) => { console.log('FAILED', redact(String(e && e.message || e)).slice(0, 300)); if (globalThis.OUT) console.log('ERRORS', JSON.stringify(globalThis.OUT.errors.slice(0, 6))); process.exit(1); });

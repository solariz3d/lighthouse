// L361 O, scratch (from A's trail.cjs pattern): the Reflection Point's turbine FX, headless Chrome only (never a window on his screen).
//   MODE=sheet  every car shown in turn: idle and boost, from behind and three-quarter -> shots/sheet_*.png, then one contact sheet; per-car nozzle counts
//   MODE=strip  the shown car on the running loop: waits for a boost the drive fires itself (forces one after LIMIT s), shots through it
//   MODE=time   the loop stopped, frames driven here (tick + render + GPU done) with the shown car's plumes held at full; p50/p95 ms
// BENCH_APP names the build's app folder. Car folder names never leave this process: car#N only. Stills stay in this scratch folder.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { execSync } = require('child_process');
const puppeteer = require('C:/consonance-scratch/e-l362-pp/node_modules/puppeteer-core');
const APP = process.env.BENCH_APP || 'C:/consonance-scratch/e-l362-outlets/wt/app', HERE = __dirname, AC = process.env.AC_ROOT; if (!AC) { console.log('NOT RUN: AC_ROOT is not set'); process.exit(2); }
const CARS = path.join(AC, 'content', 'cars'), CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.css': 'text/css' };
const CSP = "default-src 'self'; script-src 'self' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; worker-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'self'";
const PICS = new Set(['.dds', '.png', '.jpg', '.jpeg']);

// home.rs's rule (roughly): the id says t180, or ui/ui_car.json says T-180
const ui = (d) => { try { return fs.readFileSync(path.join(CARS, d, 'ui', 'ui_car.json'), 'utf8'); } catch (e) { return ''; } };
const ids = fs.readdirSync(CARS).filter((d) => (/t180/i.test(d) || /t-?180/i.test(ui(d))) && !(process.env.EXCLUDE && new RegExp(process.env.EXCLUDE, 'i').test(d))).sort();   // home.rs's rule (O's), less his own car
const cars = ids.map((id) => ({ id, name: id, brand: 'T-180', skins: (fs.existsSync(path.join(CARS, id, 'skins')) ? fs.readdirSync(path.join(CARS, id, 'skins'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => ({ id: e.name, name: e.name })) : []) }));
const redact = (s) => { let t = String(s); [...ids].sort((a, b) => b.length - a.length).forEach((id) => { t = t.split(id).join(`car#${ids.indexOf(id)}`); }); return t.replace(new RegExp((process.env.EXCLUDE || "(?!)") + "[A-Za-z0-9_]*", "gi"), '[his car]'); };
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
const COORDS = [];
function readable(p) {   // world.rs readable(), with this branch's car_coordinates.lua
  if (!fs.existsSync(p)) throw new Error('not found');
  const parts = under(p); if (!parts) throw new Error('refused: not inside cars');
  const coords = parts.length === 3 && parts[1].toLowerCase() === 'extension' && parts[2].toLowerCase() === 'car_coordinates.lua';
  const ok = (parts.length === 2 && /\.kn5$/i.test(parts[1]) && parts[1].toLowerCase() !== 'collider.kn5') || (parts.length === 4 && parts[1].toLowerCase() === 'skins' && PICS.has(path.extname(parts[3]).toLowerCase())) || coords;
  if (!ok) throw new Error('refused: not a kn5, a skin picture or car_coordinates.lua');
  if (coords) COORDS.push(parts[0]);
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
            if (cmd === 'world_read') { const b = fs.readFileSync(readable(a.path)); r.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Security-Policy': CSP }); return r.end(b); }
            send(404, 'text/plain', 'no such command');
          } catch (e) { send(500, 'text/plain', e.message); }
        });
        return;
      }
      if (url.startsWith('/__shots/')) { const f = path.join(HERE, 'shots', path.basename(url)); if (!fs.existsSync(f)) return send(404, 'text/plain', 'no'); r.writeHead(200, { 'Content-Type': 'image/png', 'Content-Security-Policy': CSP }); return fs.createReadStream(f).pipe(r); }
      const p = url.startsWith('/__bench/') ? path.join(HERE, url.slice(9)) : url.startsWith('/app/') ? path.join(APP, url.slice(5)) : null;
      if (!p || !fs.existsSync(p) || fs.statSync(p).isDirectory()) return send(404, 'text/plain', 'not found');
      r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream', 'Content-Security-Policy': CSP }); fs.createReadStream(p).pipe(r);
    });
    s.listen(0, '127.0.0.1', () => res(s));
  });
}
function chromePids() {
  const ps = "Get-CimInstance Win32_Process -Filter \"Name='chrome.exe'\" | Where-Object { $_.CommandLine -like '*e-l362-outlets*ev*' } | ForEach-Object { $_.ProcessId }";
  return execSync('powershell -NoProfile -Command "' + ps.replace(/"/g, '\\"') + '"').toString().split(/\s+/).filter(Boolean).map(Number);
}
const lower = (pids) => pids.filter((p) => { try { os.setPriority(p, os.constants.priority.PRIORITY_BELOW_NORMAL); return true; } catch (e) { return false; } }).length;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const acsRunning = () => /acs\.exe/i.test(execSync('tasklist /FI "IMAGENAME eq acs.exe" /NH').toString());

// in the page: frames driven by hand (the loop stopped)
const FRAMES = async (n, dt) => { const W = window.BENCH.el.W; for (let k = 0; k < n; k++) { W.tick(dt); W.render(); await W.done(); } };
// in the page: the shown car's state, its nozzles against its own body's box (group-local), and the screen box of car + plumes
const LOOK = () => {
  const W = window.BENCH.el.W, r = W.reflection, i = r.at(), rec = r.S[i], T = W.turbine, t = T.rec.get(i), THREE = W.camera.position.constructor;
  const out = { i, chosen: W.chosen(), nozzles: t && t.nozzles ? t.nozzles.length : null, sprites: t ? t.sprites.length : 0, fallback: !!(t && t.nozzles && t.nozzles.some((n) => n.fallback)) };
  if (!rec.group) return out;
  let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const o of rec.group.children) if (o.isMesh) { o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], b.min.getComponent(k) + o.position.getComponent(k)); hi[k] = Math.max(hi[k], b.max.getComponent(k) + o.position.getComponent(k)); } }
  if (t && t.nozzles) out.noz = t.nozzles.map((n) => ({ yShare: +((n.p[1] - lo[1]) / (hi[1] - lo[1])).toFixed(2), xMid: +(n.p[0] - (lo[0] + hi[0]) / 2).toFixed(2), outside: +Math.max(0, lo[0] - n.p[0], n.p[0] - hi[0], lo[1] - n.p[1], n.p[1] - hi[1], lo[2] - n.p[2], n.p[2] - hi[2]).toFixed(3), fromRear: +(n.p[2] - lo[2]).toFixed(3), dir: n.d.map((x) => +x.toFixed(2)), group: n.group }));
  // the screen box: the body's 8 corners and each plume's tip at full length
  const V = new THREE(), pts = [];
  for (const x of [lo[0], hi[0]]) for (const y of [lo[1], hi[1]]) for (const z of [lo[2], hi[2]]) pts.push([x, y, z]);
  if (t && t.nozzles) for (const n of t.nozzles) pts.push([n.p[0] + n.d[0] * 1.6, n.p[1] + n.d[1] * 1.6, n.p[2] + n.d[2] * 1.6]);
  rec.group.updateMatrixWorld(true);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of pts) { V.set(p[0], p[1], p[2]); rec.group.localToWorld(V); V.project(W.camera); const sx = (V.x + 1) * 960, sy = (1 - V.y) * 540; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); }
  out.clip = [x0, y0, x1, y1].map(Math.round);
  // the camera's azimuth in the car's frame: pi = straight behind
  const C = W.camera.position.clone(); rec.group.worldToLocal(C); out.az = Math.atan2(C.x - (lo[0] + hi[0]) / 2, C.z - (lo[2] + hi[2]) / 2);
  return out;
};

(async () => {
  if (acsRunning()) { console.log('NOT RUN: acs.exe is running'); process.exit(2); }
  const MODE = process.env.MODE || 'sheet', TAG = process.env.TAG || 'o', LIMIT = +(process.env.LIMIT || 120);
  fs.mkdirSync(path.join(HERE, 'shots'), { recursive: true });
  const server = await serve(), port = server.address().port;
  const args = ['--mute-audio', '--enable-unsafe-webgpu', '--enable-gpu', '--use-angle=d3d11', '--force_high_performance_gpu', '--no-first-run', '--no-default-browser-check', '--window-size=1920,1080'];
  if (MODE === 'time') args.push('--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-gpu-vsync', '--disable-frame-rate-limit');
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args, userDataDir: path.join(HERE, '.chrome-profile'), defaultViewport: { width: 1920, height: 1080, deviceScaleFactor: 1 } });
  const out = { tag: TAG, mode: MODE, cars: ids.length, errors: [] };
  const shot = async (page, name, clip) => { const f = path.join(HERE, 'shots', `${TAG}_${name}.png`);
    const c = clip ? (() => { const m = 50, x = Math.max(0, clip[0] - m), y = Math.max(0, clip[1] - m); return { x, y, width: Math.min(1920, clip[2] + m) - x, height: Math.min(1080, clip[3] + m) - y }; })() : undefined;
    fs.writeFileSync(f, await page.screenshot(c && c.width > 20 && c.height > 20 ? { clip: c } : {})); (out.shots = out.shots || []).push(path.basename(f)); return path.basename(f); };
  let timer = null;
  try {
    const page = await browser.newPage();
    await page.evaluateOnNewDocument(() => { document.title = 'zz-headless-test'; });
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') out.errors.push(m.type() + ': ' + redact(m.text()).slice(0, 300)); });
    page.on('pageerror', (e) => out.errors.push('pageerror: ' + redact(e).slice(0, 400)));
    timer = setInterval(() => lower(chromePids()), 3000);
    await page.goto(`http://127.0.0.1:${port}/__bench/ring.html?world=reflection`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.BENCH && window.BENCH.ok !== undefined, { timeout: 180000 });
    out.ready = await page.evaluate(() => ({ ok: window.BENCH.ok, error: window.BENCH.error || null, scanned: window.BENCH.scanned }));
    if (!out.ready.ok) throw new Error('the world did not start: ' + out.ready.error);
    await page.evaluate(async () => { const W = window.BENCH.el.W; await W.restDone; await W.looksWarm; });
    out.n = await page.evaluate(() => window.BENCH.el.W.n);
    if (MODE === 'sheet') {
      await page.evaluate(() => window.BENCH.el._stopLoop());
      out.per = [];
      const only = process.env.ONLY ? process.env.ONLY.split(',').map(Number) : null;
      for (let i = 0; i < out.n; i++) {
        if (only && !only.includes(i)) continue;
        await page.evaluate(async (i, F) => { const W = window.BENCH.el.W; W.go(i); const f = eval(F); for (let k = 0; k < 900 && (W.moving() || W.chosen() !== i); k++) await f(1, 1 / 60); await f(200, 1 / 60); }, i, `(${FRAMES})`);
        await page.waitForFunction(() => { const W = window.BENCH.el.W, t = W.turbine.rec.get(W.reflection.at()); return t && t.nozzles !== null; }, { timeout: 60000 }).catch(() => {});
        await page.evaluate(async (F) => { await eval(F)(30, 1 / 60); }, `(${FRAMES})`);
        const row = { i, views: {} };
        for (const [view, target] of [['behind', Math.PI], ['quarter', Math.PI - 0.75], ['side', Math.PI / 2]]) {
          const L0 = await page.evaluate(`(${LOOK})()`);
          await page.evaluate(async (d, F) => { const W = window.BENCH.el.W, s = W.reflection.S[W.reflection.at()]; W.turn(window.BENCH.el.W.chosen() >= 0 ? (s.group.parent ? s.group.parent.rotation.y : 0) + d : d); W.tick(1e-4); W.render(); await W.done(); }, L0.az - target, `(${FRAMES})`);
          for (const [lv, name] of [[0.2, 'idle'], [1, 'boost']]) {
            const L = await page.evaluate(async (lv) => { const W = window.BENCH.el.W, t = W.turbine.rec.get(W.reflection.at()); if (t && t.u) t.u.level.value = lv; W.render(); await W.done(); W.render(); await W.done(); return null; }, lv);
            const look = await page.evaluate(`(${LOOK})()`);
            row.views[`${view}_${name}`] = await shot(page, `sheet_c${String(i).padStart(2, '0')}_${view}_${name}`, look.clip);
            if (name === 'idle') Object.assign(row, { nozzles: look.nozzles, sprites: look.sprites, fallback: look.fallback, noz: look.noz, [`az_${view}`]: +look.az.toFixed(2) });
            void L;
          }
        }
        out.per.push(row);
        console.log(redact(`car slot ${i}: nozzles ${row.nozzles} sprites ${row.sprites} fallback ${row.fallback} az ${row.az_behind}/${row.az_quarter} noz ${JSON.stringify(row.noz)}`));
      }
      // the contact sheet: one page of every tile, screenshotted
      const tiles = out.per.map((r) => `<div class="row"><b>slot ${r.i}<br>${r.nozzles} nozzle${r.nozzles === 1 ? '' : 's'}${r.fallback ? '<br>(turbine pos)' : ''}</b>${['behind_idle', 'behind_boost', 'quarter_idle', 'quarter_boost'].map((k) => `<figure><img src="/__shots/${r.views[k]}"><figcaption>${k.replace('_', ' ')}</figcaption></figure>`).join('')}</div>`).join('');
      const html = `<!doctype html><html><head><style>body{margin:0;background:#111;color:#ddd;font:14px system-ui}.row{display:grid;grid-template-columns:90px repeat(4,1fr);gap:4px;padding:3px}figure{margin:0;background:#000;height:210px;display:flex;flex-direction:column}img{flex:1;min-height:0;object-fit:contain}figcaption{font-size:11px;text-align:center}</style></head><body>${tiles}</body></html>`;
      fs.writeFileSync(path.join(HERE, 'sheet.html'), html);
      const sp = await browser.newPage(); await sp.setViewport({ width: 1600, height: 220 * out.per.length + 10 });
      await sp.goto(`http://127.0.0.1:${port}/__bench/sheet.html`, { waitUntil: 'networkidle0' });
      const half = Math.ceil(out.per.length / 2);
      for (const [a, b] of [[0, half], [half, out.per.length]]) { if (b <= a) continue; fs.writeFileSync(path.join(HERE, 'shots', `${TAG}_contact_${a}-${b - 1}.png`), await sp.screenshot({ clip: { x: 0, y: 220 * a, width: 1600, height: 220 * (b - a) } })); }
      out.contact = true;
    } else if (MODE === 'probe') {
      out.probe = await page.evaluate(() => { const T = window.BENCH.el.W.turbine; return [...T.rec.entries()].map(([i, r]) => ({ i, id: r.id, n: r.nozzles && r.nozzles.length })); });
      console.log(redact(JSON.stringify(out.probe)));
    } else if (MODE === 'trace') {   // the shown car's angle every frame on the running loop for DUR s, and the boost's own phase and fired count
      if (process.env.AT) { await page.evaluate((i) => window.BENCH.el.W.go(i), +process.env.AT); await page.waitForFunction((i) => { const W = window.BENCH.el.W; return W.chosen() === i && !W.moving(); }, { timeout: 60000 }, +process.env.AT); await sleep(4000); }
      out.reduced = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
      out.at = await page.evaluate(() => window.BENCH.el.W.reflection.at());
      await page.evaluate((ms) => { const W = window.BENCH.el.W, o = [], t0 = performance.now(); window.__TRACE = null;
        const f = () => { const at = W.reflection.at(), r = W.turbine.rec.get(at), s = W.turbine.state(at); o.push([+(performance.now() - t0).toFixed(1), at, r ? r.lastAngle : null, s ? s.phase : null, s ? s.fired : null]);
          if (performance.now() - t0 < ms) requestAnimationFrame(f); else window.__TRACE = o; }; requestAnimationFrame(f); }, +(process.env.DUR || 600) * 1000);
      { const tw = Date.now(), lim = (+(process.env.DUR || 600) + 120) * 1000;
        while (!(await page.evaluate(() => window.__TRACE !== null))) { if (Date.now() - tw > lim) throw new Error('trace: never finished'); await sleep(2000); } }
      out.trace = await page.evaluate(() => window.__TRACE);
      fs.writeFileSync(path.join(HERE, `tb_${TAG}_trace_rows.json`), JSON.stringify(out.trace));
      const tr = out.trace; out.traceN = tr.length; out.firedEnd = tr[tr.length - 1][4]; out.atChanged = tr.some((x) => x[1] !== out.at); delete out.trace;
    } else if (MODE === 'strip') {
      if (process.env.AT) { await page.evaluate((i) => window.BENCH.el.W.go(i), +process.env.AT); await page.waitForFunction((i) => { const W = window.BENCH.el.W; return W.chosen() === i && !W.moving(); }, { timeout: 60000 }, +process.env.AT); await sleep(4000); }
      out.reduced = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
      const at = await page.evaluate(() => window.BENCH.el.W.reflection.at());
      out.at = at;
      const t0 = Date.now(); let st = null;
      while (Date.now() - t0 < LIMIT * 1000) { st = await page.evaluate(() => { const W = window.BENCH.el.W; return W.turbine.state(W.reflection.at()); }); if (st && st.phase === 'ramp') break; await sleep(40); }
      out.natural = !!(st && st.phase === 'ramp'); out.waited = +((Date.now() - t0) / 1000).toFixed(1);
      if (!out.natural) await page.evaluate(() => { const W = window.BENCH.el.W; W.turbine.force(W.reflection.at()); });
      const ts = Date.now(), seq = [];
      for (const ms of [0, 100, 200, 300, 600, 1200]) { while (Date.now() - ts < ms) await sleep(5); const look = await page.evaluate(`(${LOOK})()`); const s = await page.evaluate(() => { const W = window.BENCH.el.W; return W.turbine.state(W.reflection.at()); }); seq.push({ ms: Date.now() - ts, ...s, shot: await shot(page, `strip_${String(ms).padStart(4, '0')}`, look.clip) }); }
      for (const want of ['fall', 'idle']) { const tw = Date.now(); let s; while (Date.now() - tw < 6000) { s = await page.evaluate(() => { const W = window.BENCH.el.W; return W.turbine.state(W.reflection.at()); }); if (s.phase === want) break; await sleep(20); }
        const look = await page.evaluate(`(${LOOK})()`); seq.push({ ms: Date.now() - ts, ...s, shot: await shot(page, `strip_${want}`, look.clip) }); if (want === 'fall') await sleep(300); }
      out.seq = seq;
    } else {
      if (process.env.AT) { await page.evaluate((i) => window.BENCH.el.W.go(i), +process.env.AT); await page.waitForFunction((i) => { const W = window.BENCH.el.W; return W.chosen() === i && !W.moving(); }, { timeout: 60000 }, +process.env.AT); await sleep(4000); }
      await page.evaluate(() => window.BENCH.el._stopLoop());
      const sample = (ms) => page.evaluate(async (ms) => { const W = window.BENCH.el.W, t = W.turbine.rec.get(W.reflection.at()), o = [], end = performance.now() + ms; let last = performance.now();
        while (performance.now() < end) { const s = performance.now(), dt = Math.min(0.05, (s - last) / 1000); last = s; W.tick(dt); if (t && t.u) t.u.level.value = 1; W.render(); await W.done(); o.push(performance.now() - s); } return o; }, ms);
      out.look = await page.evaluate(`(${LOOK})()`);
      await sample(1500);   // warm-up, discarded
      const iv = (await sample(4000)).concat(await sample(4000)).sort((a, b) => a - b), q = (p) => +iv[Math.min(iv.length - 1, Math.floor(p * iv.length))].toFixed(3);
      out.frames = { n: iv.length, p50: q(0.5), p95: q(0.95), max: +iv[iv.length - 1].toFixed(3) };
    }
    out.info = await page.evaluate(() => window.BENCH.el.W.turbine.info());
  } catch (e) { console.log(redact('page errors: ' + JSON.stringify(out.errors))); throw e; } finally { if (timer) clearInterval(timer); await browser.close(); await new Promise((r) => server.close(r)); }
  out.coordsRead = new Set(COORDS).size;
  fs.writeFileSync(path.join(HERE, `tb_${TAG}_${MODE}.json`), redact(JSON.stringify(out, null, 1)));
  console.log(redact(`${TAG} ${MODE} ` + JSON.stringify({ n: out.n, ready: out.ready, info: out.info, coordsRead: out.coordsRead, natural: out.natural, waited: out.waited, at: out.at, traceN: out.traceN, firedEnd: out.firedEnd, atChanged: out.atChanged, reduced: out.reduced, seq: out.seq && out.seq.map((s) => [s.ms, s.phase, s.level]), frames: out.frames, shots: (out.shots || []).length, errors: out.errors })));
})().catch((e) => { console.log('FAILED', redact(e && e.stack || e)); process.exit(1); });

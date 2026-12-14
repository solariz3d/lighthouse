// L362 E, scratch: the Heliostat Atrium concept's four stills on his canvas (1692x889 at 1.5), headless Chrome only (never a window on his screen).
//   shots/<TAG>_1_hub.png the hub view on the chosen bay; _2_glide.png the glide at its middle; _3_wide.png the room, the ring and an unlit bay; _4_close.png the
//   car in its bay light. Car folder names never leave this process. Stills stay in this scratch folder.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { execSync } = require('child_process');
const puppeteer = require('C:/consonance-scratch/e-l362-pp/node_modules/puppeteer-core');
const APP = process.env.BENCH_APP || 'C:/consonance-scratch/e-l362-heliostat/wt/app', HERE = __dirname, AC = process.env.AC_ROOT; if (!AC) { console.log('NOT RUN: AC_ROOT is not set'); process.exit(2); }
const CARS = path.join(AC, 'content', 'cars'), CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.css': 'text/css' };
const CSP = "default-src 'self'; script-src 'self' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; worker-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'self'";
const PICS = new Set(['.dds', '.png', '.jpg', '.jpeg']);

// home.rs's rule (roughly): the id says t180, or ui/ui_car.json says T-180
const ui = (d) => { try { return fs.readFileSync(path.join(CARS, d, 'ui', 'ui_car.json'), 'utf8'); } catch (e) { return ''; } };
const ids = fs.readdirSync(CARS).filter((d) => (/t180/i.test(d) || /t-?180/i.test(ui(d))) && !new RegExp(process.env.OWN_CAR || '^$', 'i').test(d)).sort();   // home.rs's rule (O's), less his own car
const cars = ids.map((id) => ({ id, name: id, brand: 'T-180', skins: (fs.existsSync(path.join(CARS, id, 'skins')) ? fs.readdirSync(path.join(CARS, id, 'skins'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => ({ id: e.name, name: e.name })) : []) }));
const redact = (s) => { let t = String(s); [...ids].sort((a, b) => b.length - a.length).forEach((id) => { t = t.split(id).join(`car#${ids.indexOf(id)}`); }); return t.replace(new RegExp((process.env.OWN_CAR || '^$') + '[A-Za-z0-9_]*', 'gi'), '[his car]'); };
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
  const ps = "Get-CimInstance Win32_Process -Filter \"Name='chrome.exe'\" | Where-Object { $_.CommandLine -like '*e-l362-heliostat*ev*' } | ForEach-Object { $_.ProcessId }";
  return execSync('powershell -NoProfile -Command "' + ps.replace(/"/g, '\\"') + '"').toString().split(/\s+/).filter(Boolean).map(Number);
}
const lower = (pids) => pids.filter((p) => { try { os.setPriority(p, os.constants.priority.PRIORITY_BELOW_NORMAL); return true; } catch (e) { return false; } }).length;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const acsRunning = () => /acs\.exe/i.test(execSync('tasklist /FI "IMAGENAME eq acs.exe" /NH').toString());

// in the page: frames driven by hand (the loop stopped)
const FRAMES = async (n, dt) => { const W = window.BENCH.el.W; for (let k = 0; k < n; k++) { W.tick(dt); W.render(); await W.done(); } };
// in the page: the shown car's state, its nozzles against its own body's box (group-local), and the screen box of car + plumes

(async () => {
  if (acsRunning()) { console.log('NOT RUN: acs.exe is running'); process.exit(2); }
  const TAG = process.env.TAG || 'hs', WORLD = process.env.WORLD || 'solar_heliostat', W_ = 1692, H_ = 889, DSF = 1.5;
  const server = await serve(), port = server.address().port;
  const args = ['--mute-audio', '--enable-unsafe-webgpu', '--enable-gpu', '--use-angle=d3d11', '--force_high_performance_gpu', '--no-first-run', '--no-default-browser-check', `--window-size=${W_},${H_}`];
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args, userDataDir: path.join(HERE, '.chrome-profile'), defaultViewport: { width: W_, height: H_, deviceScaleFactor: DSF } });
  const out = { tag: TAG, world: WORLD, cars: ids.length, errors: [], shots: [] };
  const shot = async (page, name) => { const f = path.join(HERE, 'shots', `${TAG}_${name}.png`); fs.writeFileSync(f, await page.screenshot()); out.shots.push(path.basename(f)); };
  let timer = null;
  try {
    const page = await browser.newPage();
    await page.evaluateOnNewDocument(() => { document.title = 'zz-headless-test'; });
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') out.errors.push(m.type() + ': ' + redact(m.text()).slice(0, 300)); });
    page.on('pageerror', (e) => out.errors.push('pageerror: ' + redact(e).slice(0, 400)));
    timer = setInterval(() => lower(chromePids()), 3000);
    await page.goto(`http://127.0.0.1:${port}/__bench/ring.html?world=${WORLD}`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.BENCH && window.BENCH.ok !== undefined, { timeout: 180000 });
    out.ready = await page.evaluate(() => ({ ok: window.BENCH.ok, error: window.BENCH.error || null }));
    if (!out.ready.ok) throw new Error('the world did not start: ' + out.ready.error);
    await page.evaluate(async () => { const W = window.BENCH.el.W; await W.restDone; await W.looksWarm; });
    out.n = await page.evaluate(() => window.BENCH.el.W.n);
    await page.evaluate(() => window.BENCH.el._stopLoop());
    const F = `(${FRAMES})`;
    await page.evaluate(async (F) => { await eval(F)(90, 1 / 60); }, F);
    await shot(page, '1_hub');
    // the glide to the next bay, stopped at its middle (GLIDE.T1 1.0 s, one slot), then let land
    await page.evaluate(async (F) => { const W = window.BENCH.el.W; W.go(W.chosen() + 1); await eval(F)(30, 1 / 60); }, F);
    await shot(page, '2_glide');
    await page.evaluate(async (F) => { const W = window.BENCH.el.W; const f = eval(F); for (let k = 0; k < 600 && W.moving(); k++) await f(1, 1 / 60); await f(60, 1 / 60); }, F);
    // the wide: from inside the drum behind the camera's place, up, the whole ring and the room (the core's camera moved for this still only)
    out.wide = await page.evaluate(async () => { const W = window.BENCH.el.W, c = W.camera, a = Math.atan2(c.position.z, c.position.x) + 0.35;
      const { ringRadius } = await import('/app/home/world/ringlayout.js'); const rr = ringRadius(W.n);
      c.position.set(Math.cos(a) * (rr + 13), 6.5, Math.sin(a) * (rr + 13)); c.fov = 62; c.updateProjectionMatrix(); c.lookAt(0, 4.2, 0); W.render(); await W.done(); W.render(); await W.done(); return { rr: +rr.toFixed(2) }; });
    await shot(page, '3_wide');
    // the close: the chosen car from its front quarter, low, the overhead bars in its paint
    await page.evaluate(async () => { const W = window.BENCH.el.W, c = W.camera, { ringRadius, slotPhi } = await import('/app/home/world/ringlayout.js'), rr = ringRadius(W.n), p = slotPhi(W.chosen(), W.n);
      const x = Math.cos(p) * rr, z = Math.sin(p) * rr, ox = Math.cos(p + 0.32) * (rr + 4.2), oz = Math.sin(p + 0.32) * (rr + 4.2);
      c.position.set(ox, 2.3, oz); c.fov = 34; c.updateProjectionMatrix(); c.lookAt(x, 0.7, z); W.render(); await W.done(); W.render(); await W.done(); });
    await shot(page, '4_close');
    // (scratch, not one of the 4) a planted wall near, for the planting's own look: the panel nearest the camera's angle, from 4.5 m off it
    await page.evaluate(async () => { const W = window.BENCH.el.W, c = W.camera, { ringRadius } = await import('/app/home/world/ringlayout.js'), RS = ringRadius(W.n) + 16;
      const ca = Math.atan2(c.position.z, c.position.x); let best = 0; for (let k = 0; k < 14; k++) { const ap = (2 * Math.PI * (k + 0.5)) / 14 + Math.PI / 28; if (Math.abs(Math.atan2(Math.sin(ap - ca), Math.cos(ap - ca))) < Math.abs(Math.atan2(Math.sin(best - ca), Math.cos(best - ca)))) best = ap; }
      c.position.set(Math.cos(best + 0.06) * (RS - 4.5), 2.6, Math.sin(best + 0.06) * (RS - 4.5)); c.fov = 52; c.updateProjectionMatrix(); c.lookAt(Math.cos(best) * RS, 3.8, Math.sin(best) * RS); W.render(); await W.done(); W.render(); await W.done(); });
    await shot(page, '5_wall');
  } catch (e) { out.failed = redact(e && e.message || e); }
  finally { clearInterval(timer); await browser.close().catch(() => {}); server.close(); }
  fs.writeFileSync(path.join(HERE, `${TAG}.json`), JSON.stringify(out, null, 1));
  console.log(JSON.stringify({ tag: out.tag, n: out.n, shots: out.shots.length, errors: out.errors.length, failed: out.failed || null, first: out.errors.slice(0, 3) }));
})();

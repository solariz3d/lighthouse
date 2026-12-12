// E L327 bench (scratch; its server, gate and browser launch taken from A's L325 bench.cjs, A's files untouched): where the world's frame goes.
//   node bench.cjs <label> <cssW>x<cssH> <ratio> <offs comma list or -> [sustainHz,...]   -> out/<label>_<stamp>.json
// One fresh page per configuration. In each: the timing table's frames (turning 300, 4 glides; rAF start -> GPU work done) with the GPU's own
// time per frame (WebGPU timestamps), then the app's loop shape paced at each Hz for 9 s (turning, then moving) while nvidia-smi samples the GPU
// every 250 ms (utilization %, board power W, graphics clock MHz). Gated as A's: no acs.exe, GPU at 15 % or under, before every page.
// The caller holds the heavy-run EXCLUSIVE hold (run.cjs), so no other seat's render shares the GPU.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { execSync, spawn } = require('child_process');
const puppeteer = require('C:/consonance-scratch/a-l318/node_modules/puppeteer-core');
const AC = 'C:\\Program Files (x86)\\Steam\\steamapps\\common\\assettocorsa', CARS = path.join(AC, 'content', 'cars');
const TREE = 'C:/consonance-scratch/a-l337/tree';   // L337 A: E's L327 bench (itself from A's L325), serving A's tree
const HERE = __dirname, OUT = path.join(HERE, 'out');
const CSP = "default-src 'self'; script-src 'self' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; worker-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'self'";
const PIC = new Set(['.dds', '.png', '.jpg', '.jpeg']);
function carList() {
  const ids = fs.readdirSync(CARS).filter((d) => /^ma_t180_/i.test(d)).sort();
  return ids.map((id) => ({ id, skins: fs.readdirSync(path.join(CARS, id, 'skins'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => ({ id: e.name })).sort((a, b) => (a.id < b.id ? -1 : 1)) }));
}
function inCars(p) { const r = path.resolve(p), rel = path.relative(CARS, r); if (rel.startsWith('..') || path.isAbsolute(rel)) return null; if (!/^ma_t180_/i.test(rel.split(path.sep)[0])) return null; return r; }
function carFiles(dir) {
  const kn5 = fs.readdirSync(dir).filter((f) => /\.kn5$/i.test(f) && f.toLowerCase() !== 'collider.kn5');
  if (kn5.length !== 1) throw new Error(`${dir}: ${kn5.length} car kn5 files`);
  const skins = {}; const sd = path.join(dir, 'skins');
  for (const e of fs.readdirSync(sd, { withFileTypes: true })) if (e.isDirectory()) skins[e.name] = fs.readdirSync(path.join(sd, e.name)).filter((f) => PIC.has(path.extname(f).toLowerCase())).sort().map((f) => path.join(sd, e.name, f));
  return { kn5: path.join(dir, kn5[0]), skins };
}
const TYPES = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.css': 'text/css', '.wasm': 'application/wasm' };
function serve(tree) {
  return new Promise((res) => {
    const srv = http.createServer((req, rsp) => {
      const u = new URL(req.url, 'http://x'); const send = (code, body, type) => { rsp.writeHead(code, { 'Content-Type': type || 'text/plain', 'Content-Security-Policy': CSP, 'Cache-Control': 'no-store' }); rsp.end(body); };
      try {
        if (u.pathname === '/ac/cars') return send(200, JSON.stringify({ acRoot: AC, list: carList() }), 'application/json');
        if (u.pathname === '/ac/world_car') { const d = inCars(u.searchParams.get('path')); if (!d) return send(403, 'refused: not a car folder'); return send(200, JSON.stringify(carFiles(d)), 'application/json'); }
        if (u.pathname === '/ac/world_read') { const f = inCars(u.searchParams.get('path')); if (!f) return send(403, 'refused: not a car file'); return send(200, fs.readFileSync(f), 'application/octet-stream'); }
        const root = u.pathname.startsWith('/bench/') ? HERE : tree, rel = u.pathname.startsWith('/bench/') ? u.pathname.slice(7) : u.pathname.slice(1);
        const f = path.resolve(root, decodeURIComponent(rel)); if (path.relative(root, f).startsWith('..')) return send(403, 'no');
        if (!fs.existsSync(f) || !fs.statSync(f).isFile()) return send(404, 'not found');
        return send(200, fs.readFileSync(f), TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream');
      } catch (e) { return send(500, String(e && e.message)); }
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}
const Q = 'utilization.gpu,power.draw,clocks.gr,memory.used,pstate';
function state() {
  const acs = execSync('tasklist /FI "IMAGENAME eq acs.exe" /NH', { encoding: 'utf8' }).includes('acs.exe');
  const [gpu, watts, clock, mem, pstate] = execSync(`nvidia-smi --query-gpu=${Q} --format=csv,noheader,nounits`, { encoding: 'utf8' }).trim().split(',').map((x) => x.trim());
  return { at: new Date().toISOString(), acs, gpu: +gpu, watts: +watts, clockMHz: +clock, memMiB: +mem, pstate };
}
async function idle() {
  const t = Date.now(); let s;
  for (;;) { s = state(); if (s.acs) throw new Error('acs.exe is running: no figure while his game runs');
    if (s.gpu <= 15) { await new Promise((r) => setTimeout(r, 1500)); const s2 = state(); if (!s2.acs && s2.gpu <= 15) return s2; }
    if (Date.now() - t > 600000) throw new Error(`not idle for 10 min: ${JSON.stringify(s)}`); await new Promise((r) => setTimeout(r, 3000)); }
}
// nvidia-smi sampling every 250 ms for the length of f(); the first 1 s of samples dropped (the loop settling)
async function sampled(f) {
  const rows = []; const t0 = Date.now();
  const p = spawn('nvidia-smi', [`--query-gpu=${Q}`, '--format=csv,noheader,nounits', '-lms', '250']);
  let buf = ''; p.stdout.on('data', (d) => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (l) { const [g, w, c] = l.split(',').map((x) => +x.trim()); rows.push({ t: Date.now() - t0, g, w, c }); } } });
  const r = await f(); p.kill();
  const keep = rows.filter((x) => x.t >= 1000), m = (k) => +(keep.reduce((a, x) => a + x[k], 0) / Math.max(1, keep.length)).toFixed(1);
  return { ...r, samples: keep.length, gpuPct: m('g'), watts: m('w'), clockMHz: m('c'), gpuPctMax: Math.max(...keep.map((x) => x.g)), gs: keep.map((x) => x.g) };   // L351 B: E's change, the raw samples
}
async function open(w, h, ratio, pageName = 'page.html', worldRatio = ratio, query = '') {
  const srv = await serve(TREE); const port = srv.address().port;
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new',
    args: ['--mute-audio', '--enable-unsafe-webgpu', '--enable-webgpu-developer-features', '--enable-gpu', '--use-angle=d3d11', '--force_high_performance_gpu', '--hide-scrollbars', `--window-size=${w},${h}`] });
  try { execSync(`powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \\"Name='chrome.exe'\\" | ? { $_.CommandLine -like '*puppeteer_dev_chrome_profile*' } | % { try { (Get-Process -Id $_.ProcessId).PriorityClass = 'BelowNormal' } catch {} }"`); } catch (e) { console.error(`priority not set: ${e.message}`); }
  const page = await browser.newPage(); await page.setViewport({ width: w, height: h, deviceScaleFactor: ratio });
  const errs = []; page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 300)); }); page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(`http://127.0.0.1:${port}/bench/${pageName}?car=ma_t180_typee&ratio=${worldRatio}${query}`);
  await page.waitForFunction(() => window.B && (window.B.isReady || window.B.failed), { timeout: 120000, polling: 200 });
  const failed = await page.evaluate(() => window.B.failed ? window.B.err.join('\n') : null);
  if (failed) throw new Error(`the world failed: ${failed}\n${errs.join('\n')}`);
  return { page, errs, close: async () => { await browser.close(); srv.close(); } };
}
async function one(label, w, h, ratio, offs, hzs) {
  const s0 = await idle(); const o = await open(w, h, ratio);
  try {
    await o.page.evaluate(() => window.B.settle());
    const applied = await o.page.evaluate((x) => window.B.apply(x), offs);
    const t = await o.page.evaluate(() => window.B.time({ turnFrames: 300, moves: 4 }));
    const sustain = [];
    for (const hz of hzs) for (const moving of [false, true]) sustain.push(await sampled(() => o.page.evaluate((a) => window.B.sustain(a), { hz, ms: 9000, moving })));
    // the pause: the page open, the world drawing nothing (as show(false) under a mode: no frame asked), 9 s
    const paused = await sampled(() => new Promise((r) => setTimeout(() => r({ what: 'page open, no frame drawn' }), 9000)));
    return { label, offs: applied, before: s0, ...t, sustain, paused, consoleErrors: o.errs };
  } finally { await o.close(); }
}
module.exports = { one, state, idle, sampled, open };
if (require.main === module) (async () => {
  const [label, size, ratioS, offsS, hzS] = process.argv.slice(2); const [w, h] = size.split('x').map(Number);
  const r = await one(label, w, h, +ratioS, offsS && offsS !== '-' ? offsS.split(',') : [], (hzS || '240').split(',').map(Number));
  fs.mkdirSync(OUT, { recursive: true }); const f = path.join(OUT, `${label}_${new Date().toISOString().replace(/[:.]/g, '-')}.json`); fs.writeFileSync(f, JSON.stringify(r, null, 1));
  console.log(JSON.stringify({ f, turning: r.turning, turningGpu: r.turningGpu, glideGpu: r.glideGpu, sustain: r.sustain.map((s) => [s.hz, s.moving, s.fps, s.gpuPct, s.watts]), paused: [r.paused.gpuPct, r.paused.watts], errs: r.consoleErrors.length }));
})().catch((e) => { console.error(e && e.stack || e); process.exit(1); });

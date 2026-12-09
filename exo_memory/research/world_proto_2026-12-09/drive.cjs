// drive.cjs (L318, A, scratch): serves this folder on 127.0.0.1 and drives world.html in HEADLESS Chrome (no window on his screen).
//   node drive.cjs smoke                 -> loads one look, prints the adapter and the log
//   node drive.cjs shots <look,...>      -> raster + traced pictures per look into shots/
//   node drive.cjs bench                 -> frame times (raster) and path tracer cost, as JSON into bench/
// Before any timing it records acs.exe's absence and the GPU load (nvidia-smi); with acs.exe running it refuses to time.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const puppeteer = require('puppeteer-core');
const ROOT = __dirname, CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.bin': 'application/octet-stream' };

function serve() {
  return new Promise((res) => {
    const s = http.createServer((q, r) => {
      const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
      if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); r.end(); return; }
      r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r);
    });
    s.listen(0, '127.0.0.1', () => res(s));
  });
}
function state() {
  const acs = /acs\.exe/i.test(execSync('tasklist /FI "IMAGENAME eq acs.exe" /NH').toString());
  const gpu = execSync('nvidia-smi --query-gpu=name,utilization.gpu,memory.used,temperature.gpu,clocks.gr,power.draw --format=csv,noheader').toString().trim();
  return { at: new Date().toISOString(), acsRunning: acs, gpu };
}
async function open(w = 1920, h = 1080) {
  const server = await serve(), port = server.address().port;
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new',
    args: ['--mute-audio', '--enable-unsafe-webgpu', '--enable-gpu', '--use-angle=d3d11', '--force_high_performance_gpu', '--no-first-run', '--no-default-browser-check',
      '--disable-background-timer-throttling', '--disable-renderer-backgrounding', `--window-size=${w},${h}`],
    userDataDir: path.join(ROOT, '.chrome-profile'), defaultViewport: { width: w, height: h, deviceScaleFactor: 1 } });
  const page = await browser.newPage();
  page.on('console', (m) => { const t = m.text(); if (!/^\[/.test(t)) console.log('  page:', t.slice(0, 400)); });
  page.on('pageerror', (e) => console.log('  pageerror:', String(e).slice(0, 600)));
  return { server, port, browser, page, close: async () => { await browser.close(); server.close(); } };
}
async function load(page, port, q) {
  await page.goto(`http://127.0.0.1:${port}/world.html?${new URLSearchParams(q)}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.W && window.W.ready, { timeout: 60000 });
  await page.evaluate(() => window.W.ready);
}
module.exports = { open, load, state };
// the path tracer, run in the page until the AVERAGE samples per pixel reaches spp; wall time from the first sample (setScene excluded,
// reported apart), the tracer's own GPU frameTime when the device has timestamp queries
async function traceTo(page, spp) {
  return page.evaluate(async (spp) => {
    const t = await W.tracer(); if (!W.traceStart) { W.traceStart = performance.now(); W.calls = 0; W.ft = []; }
    let avg = 0;
    for (;;) {
      for (let k = 0; k < 8; k++) { t.renderSample(); W.calls++; }
      await W.done(); if (t.frameTime) W.ft.push(t.frameTime);
      if (W.calls % 32 === 0 || W.calls < 64) { const c = await t.getSampleCountsAsync(); avg = c.avg; if (avg >= spp) break; }
      if (performance.now() - W.traceStart > 600000) break;
    }
    const ft = W.ft.slice(-20).sort((a, b) => a - b);
    return { spp: avg, wallMs: performance.now() - W.traceStart, calls: W.calls, setSceneMs: W.setSceneMs, gpuMsPerCall: ft.length ? ft[ft.length >> 1] : null };
  }, spp);
}
module.exports.traceTo = traceTo;
// raster frame times while the turntable turns: per frame, the time from render() to the GPU queue finishing (CPU and GPU in series, an upper
// bound on a frame) and the GPU time of the render from timestamp queries; median and p95 over n frames after 30 warm-up frames
async function rasterBench(page, n = 300) {
  return page.evaluate(async (n) => {
    const lat = [], gpu = [];
    for (let i = 0; i < n + 30; i++) {
      W.turn.rotation.y += 0.01; const t = performance.now(); W.raster(); await W.done(); const dt = performance.now() - t;
      let g = null; try { g = await W.renderer.resolveTimestampsAsync('render'); } catch (e) {}
      if (i >= 30) { lat.push(dt); if (typeof g === 'number' && g > 0) gpu.push(g); }
    }
    const q = (a, p) => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[Math.min(b.length - 1, Math.floor(p * b.length))] : null; };
    return { frames: n, latencyMs: { p50: q(lat, 0.5), p95: q(lat, 0.95) }, gpuMs: { p50: q(gpu, 0.5), p95: q(gpu, 0.95), n: gpu.length } };
  }, n);
}
module.exports.rasterBench = rasterBench;
const LOOKS = ['sigil', 'skyline', 'skyline-night', 'aqua', 'aurora', 'glass'];
function idle(st) { const u = +(st.gpu.split(',')[1] || '100').replace('%', ''); return !st.acsRunning && u <= 15; }



if (require.main === module) (async () => {
  const cmd = process.argv[2];
  if (cmd === 'shots') {
    const looks = (process.argv[3] || LOOKS.join(',')).split(','), spp = +(process.argv[4] || 512), [w, h] = (process.argv[5] || '1920x1080').split('x').map(Number);
    fs.mkdirSync(path.join(ROOT, 'shots'), { recursive: true });
    for (const look of looks) {
      const o = await open(w, h); try { await load(o.page, o.port, { look });
        await o.page.evaluate(() => { W.turn.rotation.y = 0; W.raster(); return W.done(); });
        await o.page.screenshot({ path: path.join(ROOT, 'shots', `${look}_raster_${w}x${h}.png`) });
        const r = await traceTo(o.page, spp); await o.page.screenshot({ path: path.join(ROOT, 'shots', `${look}_traced_${spp}spp_${w}x${h}.png`) });
        console.log(look, JSON.stringify(r));
      } finally { await o.close(); }
    }
  }
  if (cmd === 'bench') {
    const out = { runs: [] }; fs.mkdirSync(path.join(ROOT, 'bench'), { recursive: true });
    for (const [w, h] of [[1920, 1080], [2560, 1600]]) for (const look of ['sigil', 'skyline']) {
      const before = state(); if (!idle(before)) { console.log('NOT TIMED, not idle:', JSON.stringify(before)); out.runs.push({ w, h, look, skipped: before }); continue; }
      const o = await open(w, h); try { await load(o.page, o.port, { look });
        const raster = await rasterBench(o.page, 300);
        const traced = []; for (const spp of [64, 256, 1024]) traced.push(await traceTo(o.page, spp));
        const after = state(); const run = { w, h, look, before, raster, traced, after }; out.runs.push(run); console.log(JSON.stringify(run));
      } finally { await o.close(); }
      await new Promise((r) => setTimeout(r, 8000));   // let the GPU settle before the next idle check
    }
    fs.writeFileSync(path.join(ROOT, 'bench', 'bench_' + new Date().toISOString().replace(/[:.]/g, '-') + '.json'), JSON.stringify(out, null, 1));
  }
  if (cmd === 'trace1') {
    const look = process.argv[3] || 'sigil'; console.log(JSON.stringify(state()));
    const o = await open(); try { await load(o.page, o.port, { look });
      console.log(JSON.stringify(await o.page.evaluate(() => ({ backend: W.backend, adapter: W.adapter, timestamp: W.timestamp }))));
      for (const spp of [32, 128, 512, 1024]) { const r = await traceTo(o.page, spp); console.log(JSON.stringify(r)); await o.page.screenshot({ path: path.join(ROOT, 'shots', `trace1_${look}_${spp}.png`) }); }
    } finally { await o.close(); }
  }
  if (cmd === 'smoke') {
    console.log(JSON.stringify(state()));
    const o = await open(); try { await load(o.page, o.port, { look: process.argv[3] || 'sigil' });
      console.log(JSON.stringify(await o.page.evaluate(() => ({ backend: W.backend, adapter: W.adapter, timestamp: W.timestamp, car: W.car, skyMs: W.skyMs, log: W.log }))));
      fs.mkdirSync(path.join(ROOT, 'shots'), { recursive: true }); await o.page.screenshot({ path: path.join(ROOT, 'shots', 'smoke.png') });
    } finally { await o.close(); }
  }
})().catch((e) => { console.error(e); process.exit(1); });

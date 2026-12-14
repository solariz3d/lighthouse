// L365 E, scratch: the car park's crawl in motion, measured on one glide, and its GPU row.
// The page is home-world-light.test.js's (the real world on demo.js's scan, every car the builder's own box kn5: no car file is read),
// served from the checkout named by APP_ROOT, in HEADLESS Chrome (puppeteer-core, --mute-audio, titled zz-headless-test).
//   MODE=clip  one glide, slot 0 -> slot GO, every frame ticked by hand at 1/60 s and screenshot (PNG) to OUT/frames; then the crawl score:
//              per pixel the luma's second difference across three frames, |L(t+1) - 2 L(t) + L(t-1)|: a smooth move keeps it small, a pixel
//              popping on and off makes it large. Printed: its mean (0-255) and the share of pixel-frames over 24, for the rest and the glide.
//   MODE=time  WebGPU timestamps (window.__T180_WORLD_TIMING__), every render context summed per frame, at rest on slot 0, ROUNDS x BLOCK s
// Viewport 1692 x 889 at 1.5 (canvas 2538 x 1333), C's L362 rows.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const puppeteer = require('C:/consonance-scratch/a-l318/node_modules/puppeteer-core');
const ROOT = process.env.APP_ROOT, OUT = process.env.OUT, MODE = process.env.MODE || 'clip', GO = +(process.env.GO || 3);
if (!ROOT || !OUT) { console.log('NOT RUN: set APP_ROOT and OUT'); process.exit(2); }
const { writeKn5 } = require(path.join(ROOT, 'src/export/kn5write.js'));
const REF = !!process.env.REF, FRAME = 1 / 60, W_CSS = 1692 * (REF ? 2 : 1), H_CSS = 889 * (REF ? 2 : 1), DPR = 1.5;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function boxCar() {   // home-world-light.test.js's box car, verbatim in shape
  const P = [], N = [], UV = [], I = [];
  const face = (n, corners) => { const v = P.length / 3; for (const c of corners) { P.push(...c); N.push(...n); } UV.push(0, 0, 1, 0, 1, 1, 0, 1); I.push(v, v + 1, v + 2, v, v + 2, v + 3); };
  const [x, y, z] = [0.9, 1.1, 2.1];
  face([0, 1, 0], [[-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]]);
  face([0, 0, 1], [[-x, 0.1, z], [x, 0.1, z], [x, y, z], [-x, y, z]]);
  face([0, 0, -1], [[x, 0.1, -z], [-x, 0.1, -z], [-x, y, -z], [x, y, -z]]);
  face([1, 0, 0], [[x, 0.1, z], [x, 0.1, -z], [x, y, -z], [x, y, z]]);
  face([-1, 0, 0], [[-x, 0.1, -z], [-x, 0.1, z], [-x, y, z], [-x, y, -z]]);
  return writeKn5({ textures: [], materials: [{ name: 'body', shader: 'ksPerPixel', alphaBlend: 0, alphaTested: false, depthMode: 0, props: [], samplers: [] }],
    root: { type: 'dummy', name: 'car', matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], children: [
      { type: 'mesh', name: 'body', material: 0, positions: new Float32Array(P), normals: new Float32Array(N), uvs: new Float32Array(UV), indices: new Uint16Array(I),
        castShadows: true, visible: true, transparent: false, renderable: true }] } });
}
const CAR = boxCar();
const PAGE = `<!doctype html><html lang="en" data-theme="hub"><head><meta charset="utf-8"><title>zz-headless-test</title>
<style>html, body { margin: 0; height: 100%; background: #000; } #slot { position: fixed; inset: 0; } t180-world { display: block; width: 100%; height: 100%; }</style></head>
<body data-tab="drive"><div id="slot"></div>
<script src="/app/home/controller.js"></script><script src="/app/home/demo.js"></script>
<script>
const base = window.T180HomeDemo('ok');
const invoke = async (cmd, args) => {
  if (cmd === 'world_car') return { kn5: args.path + '\\\\box.kn5', skins: {} };
  if (cmd === 'world_read') return (await fetch('/__car.kn5')).arrayBuffer();
  return base.invoke(cmd, args);
};
const store = { m: new Map([['t180.home.v1', '{}']]), getItem(k) { return this.m.has(k) ? this.m.get(k) : null; }, setItem(k, v) { this.m.set(k, String(v)); } };
const home = window.__home = window.T180Home.createHomeController({ invoke, store });
window.__world = home.scan().then(() => import('/app/home/world/world.js')).then(async (m) => {
  const el = document.createElement('t180-world'); document.getElementById('slot').append(el);
  try { await el.connect({ home, invoke, active: () => false }); } catch (e) { return { failed: (e && e.stack) || String(e) }; }
  window.__W = el.W; await el.W.restDone; return { ok: true };
});
</script></body></html>`;

// a PNG decoder for Chrome's screenshots: 8-bit RGB or RGBA, not interlaced
function png(buf) {
  let o = 8, w = 0, h = 0, ct = 0; const idat = [];
  while (o < buf.length) { const len = buf.readUInt32BE(o), type = buf.toString('ascii', o + 4, o + 8), d = buf.subarray(o + 8, o + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); if (d[8] !== 8 || d[12] !== 0) throw new Error('png: not 8-bit / interlaced'); ct = d[9]; }
    else if (type === 'IDAT') idat.push(d); else if (type === 'IEND') break; o += 12 + len; }
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : 0; if (!bpp) throw new Error('png: colour type ' + ct);
  const raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, px = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) { const f = raw[y * (stride + 1)], src = y * (stride + 1) + 1, dst = y * stride;
    for (let x = 0; x < stride; x++) { const a = x >= bpp ? px[dst + x - bpp] : 0, b = y ? px[dst - stride + x] : 0, c = x >= bpp && y ? px[dst - stride + x - bpp] : 0, v = raw[src + x];
      let p; switch (f) { case 0: p = v; break; case 1: p = v + a; break; case 2: p = v + b; break; case 3: p = v + ((a + b) >> 1); break;
        case 4: { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); p = v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c); break; }
        default: throw new Error('png: filter ' + f); }
      px[dst + x] = p & 255; } }
  const L = new Float32Array(w * h); for (let i = 0; i < w * h; i++) L[i] = 0.299 * px[i * bpp] + 0.587 * px[i * bpp + 1] + 0.114 * px[i * bpp + 2];
  return { w, h, L };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = http.createServer((q, s) => {
    const url = q.url.split('?')[0];
    if (url === '/__page.html') { s.writeHead(200, { 'content-type': 'text/html' }); s.end(PAGE); return; }
    if (url === '/__car.kn5') { s.writeHead(200, { 'content-type': 'application/octet-stream' }); s.end(CAR); return; }
    const p = path.normalize(path.join(ROOT, decodeURIComponent(url)));
    if (!p.startsWith(path.normalize(ROOT))) { s.writeHead(403); s.end(); return; }
    fs.readFile(p, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); s.end(b); });
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new',
    args: ['--mute-audio', '--enable-unsafe-webgpu', '--hide-scrollbars', '--no-first-run', `--window-size=${W_CSS},${H_CSS}`] });
  const errors = [];
  try {
    const page = await browser.newPage();
    page.on('pageerror', (e) => errors.push(String(e && e.message || e).slice(0, 300)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
    await page.evaluateOnNewDocument((timing) => { if (timing) window.__T180_WORLD_TIMING__ = true; }, MODE === 'time');
    await page.setViewport({ width: W_CSS, height: H_CSS, deviceScaleFactor: DPR });
    await page.goto(`http://127.0.0.1:${srv.address().port}/__page.html`, { waitUntil: 'load' });
    const r = await page.evaluate(() => window.__world);
    await page.evaluate(() => { document.title = 'zz-headless-test'; });
    if (!r || !r.ok) throw new Error('the world did not start: ' + JSON.stringify(r));
    const info = await page.evaluate(() => ({ solar: window.__W.solar ? window.__W.solar.info() : null, n: window.__W.n, canvas: [document.querySelector('canvas').width, document.querySelector('canvas').height] }));
    console.log('world', JSON.stringify(info));
    if (!info.solar) throw new Error('not the car park: W.solar is absent');
    const step = (n) => page.evaluate(async (n, dt) => { const W = window.__W, R = W.renderer; for (let k = 0; k < n; k++) { R._nodes.nodeFrame.update(); W.tick(dt); W.render(); await W.done(); } return true; }, n, FRAME);
    await page.evaluate(() => { window.__home.selectCar(window.__home.state.cars[0].id); });
    await step(240);
    if (MODE === 'clip') {
      const dir = path.join(OUT, 'frames'); fs.mkdirSync(dir, { recursive: true });
      const REST = 30, MOVE = 90, plan = []; for (let i = 0; i < REST + MOVE; i++) plan.push(i < REST ? 'rest' : 'glide');
      const cdp = await page.target().createCDPSession(); const Ls = []; let dims = null;
      for (let i = 0; i < plan.length; i++) {
        if (i === REST) await page.evaluate((g) => { window.__W.go(g); }, GO);
        await step(1);
        const shot = Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: W_CSS, height: H_CSS, scale: DPR } })).data, 'base64');
        const d = png(shot); dims = [d.w, d.h];
        if (REF) { const w = d.w >> 1, h = d.h >> 1, u = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = 2 * y * d.w + 2 * x; u[y * w + x] = Math.round((d.L[o] + d.L[o + 1] + d.L[o + d.w] + d.L[o + d.w + 1]) / 4); }
          fs.writeFileSync(path.join(dir, String(i).padStart(3, '0') + '.u8'), u); continue; }
        fs.writeFileSync(path.join(dir, String(i).padStart(3, '0') + '.png'), shot); Ls.push(d.L);
      }
      const score = (from, to) => { let s = 0, over = 0, n = 0; for (let t = Math.max(1, from); t < Math.min(to, Ls.length - 1); t++) { const a = Ls[t - 1], b = Ls[t], c = Ls[t + 1];
          for (let i = 0; i < b.length; i++) { const v = Math.abs(c[i] - 2 * b[i] + a[i]); s += v; if (v > 24) over++; n++; } } return { mean: +(s / n).toFixed(3), over24: +(100 * over / n).toFixed(3) + '%', frames: Math.min(to, Ls.length - 1) - Math.max(1, from) }; };
      if (REF) { console.log('REF', JSON.stringify({ screenshot: dims, frames: plan.length, errors })); return; }
      let vs = null; const RD = process.env.REFDIR;
      if (RD) { let ab = 0, fl = 0, fo = 0, n = 0, m = 0, prev = null;
        for (let t = REST; t < plan.length; t++) { const R = fs.readFileSync(path.join(RD, 'frames', String(t).padStart(3, '0') + '.u8')), F = Ls[t]; const NN = Math.min(R.length, F.length); if (Math.abs(R.length - F.length) > dims[0]) throw new Error('ref size ' + R.length + ' vs ' + F.length);   /* the screenshot may round up one row */
          const e = new Float32Array(NN); for (let i = 0; i < NN; i++) { e[i] = F[i] - R[i]; ab += Math.abs(e[i]); n++; }
          if (prev) for (let i = 0; i < e.length; i++) { const v = Math.abs(e[i] - prev[i]); fl += v; if (v > 24) fo++; m++; } prev = e; }
        vs = { err: +(ab / n).toFixed(3), errFlicker: +(fl / m).toFixed(3), errFlickerOver24: +(100 * fo / m).toFixed(3) + '%' }; }
      const out = { mode: 'clip', go: GO, screenshot: dims, rest: score(1, REST - 1), glide: score(REST, plan.length), vsRef: vs, errors };
      console.log('CRAWL', JSON.stringify(out)); fs.writeFileSync(path.join(OUT, 'crawl.json'), JSON.stringify(out, null, 1));
    } else {
      const ROUNDS = +(process.env.ROUNDS || 4), BLOCK = +(process.env.BLOCK || 2), rows = [];
      for (let k = 0; k < ROUNDS; k++) rows.push(...(await page.evaluate(async (secs, dt) => {
        const W = window.__W, R = W.renderer, pool = R.backend.timestampQueryPool.render, out = [], end = performance.now() + secs * 1000;
        while (performance.now() < end) { R._nodes.nodeFrame.update(); W.tick(dt); W.render(); await W.done(); await R.resolveTimestampsAsync('render');
          let sum = 0, scene = 0; for (const [uid, ms] of pool.timestamps) { sum += ms; if (/scene|pass/i.test(String(uid))) scene += ms; } out.push({ sum, keys: [...pool.timestamps.keys()].length }); }
        return out; }, BLOCK, FRAME)));
      const v = rows.map((x) => x.sum).filter((x) => x > 0).sort((a, b) => a - b), q = (p) => v[Math.min(v.length - 1, Math.floor(p * v.length))];
      const out = { mode: 'time', n: v.length, gpu: { mean: +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(3), p50: +q(0.5).toFixed(3), p95: +q(0.95).toFixed(3) }, contexts: rows.length ? rows[rows.length - 1].keys : 0, errors };
      console.log('TIME', JSON.stringify(out)); fs.writeFileSync(path.join(OUT, 'time.json'), JSON.stringify(out, null, 1));
    }
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.log('FAILED', e && e.stack || e); process.exitCode = 1; });

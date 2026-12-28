// what does a decoded picture cost the page as it goes to the card: whole, or in bands? ends itself by 60 s
const http = require('http'), P = require(process.env.CONSONANCE_PUPPETEER);
const hub = require('C:/consonance-scratch/e-d988-rec/consonance/benches/lib/hubworld.js');
setTimeout(() => { console.log('TIME LIMIT'); process.exit(3); }, 60000).unref();
const page = async () => {
  document.title = 'zz-headless-test'; const out = [], ad = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }), d = await ad.requestDevice(); let bad = null; d.onuncapturederror = (e) => { bad = e.error.message; };
  const N = 4096, c = new OffscreenCanvas(N, N), x = c.getContext('2d'), im = x.createImageData(N, 256), u = new Uint32Array(im.data.buffer);
  for (let y = 0; y < N; y += 256) { for (let i = 0; i < u.length; i++) u[i] = (Math.random() * 0xffffff) | 0xff000000; x.putImageData(im, 0, y); }
  const blob = await c.convertToBlob({ type: 'image/jpeg', quality: 0.9 }), frame = () => new Promise((r) => requestAnimationFrame(() => r()));
  const tex = () => d.createTexture({ size: [N, N], format: 'rgba8unorm-srgb', mipLevelCount: 1, usage: GPUTextureUsage.COPY_DST | GPUTextureUsage.COPY_SRC | GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING });
  const bit = () => createImageBitmap(blob, { imageOrientation: 'none' });
  const put = (b, t, y, h) => d.queue.copyExternalImageToTexture({ source: b, origin: [0, y] }, { texture: t, origin: [0, y, 0], colorSpace: 'srgb', premultipliedAlpha: false }, [N, h]);
  const sum = async (t) => { const s = []; for (const y of [0, 100, 2047, 4095]) { const b = d.createBuffer({ size: N * 4, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ }), e = d.createCommandEncoder(); e.copyTextureToBuffer({ texture: t, origin: [0, y, 0] }, { buffer: b, bytesPerRow: N * 4 }, [N, 1]); d.queue.submit([e.finish()]); await b.mapAsync(1); const a = new Uint32Array(b.getMappedRange()); let h = 0; for (const v of a) h = (h * 31 + v) >>> 0; s.push(h); b.destroy(); } return s.join(); };
  let whole = '', bands = '';
  for (let k = 0; k < 3; k++) for (const rows of [N, 512, 128, 32]) { const b = await bit(), t = tex(); await d.queue.onSubmittedWorkDone(); await frame(); const ms = [], gaps = []; let was = performance.now();
    for (let y = 0; y < N; y += rows) { const a = performance.now(); put(b, t, y, rows); ms.push(performance.now() - a); await frame(); const n = performance.now(); gaps.push(n - was); was = n; }
    await d.queue.onSubmittedWorkDone(); const s = await sum(t); if (rows === N) whole = s; else if (s !== whole) bands = 'DIFFERENT at ' + rows; ms.sort((a, b) => a - b); gaps.sort((a, b) => a - b);
    out.push(`rows ${rows}: ${ms.length} calls, the call middle ${ms[ms.length >> 1].toFixed(2)} longest ${ms.at(-1).toFixed(2)} ms; frame middle ${gaps[gaps.length >> 1].toFixed(2)} longest ${gaps.at(-1).toFixed(2)}`); b.close(); t.destroy(); }
  return { out, same: bands || 'the same pixels', bad };
};
(async () => { const s = http.createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end('<title>zz-headless-test</title>'); }).listen(0, '127.0.0.1'); await new Promise((r) => s.on('listening', r));
  const b = await P.launch({ executablePath: hub.findChrome ? hub.findChrome() : process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--mute-audio', '--enable-unsafe-webgpu', '--in-process-gpu', '--disable-gpu-vsync', '--disable-frame-rate-limit'] });
  try { const p = await b.newPage(); await p.goto(`http://127.0.0.1:${s.address().port}/`); const r = await p.evaluate(page); console.log(r.out.join('\n')); console.log(r.same, r.bad || ''); } finally { await b.close(); s.close(); } process.exit(0); })().catch((e) => { console.error(e); process.exit(1); });

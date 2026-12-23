// node snap.cjs <checkout> <out> : the hub at every idle shot's start, plus a digest of the scene and of every shader handed to the GPU.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const E = fs.readFileSync('C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-l393-hubstills-E_2026-12-21_evidence/scripts/hubstills.cjs', 'utf8').replace(/\r\n/g, '\n');
const PUP = process.env.PUP; const puppeteer = require(PUP);
const [ROOT, OUT] = process.argv.slice(2).map((p) => path.resolve(p));
const { writeKn5 } = require(path.join(ROOT, 'src/export/kn5write.js')); const zlib = require('zlib');
const grab = (a, b) => { const i = E.indexOf(a), j = E.indexOf(b, i); if (i < 0 || j < 0) throw new Error('harness text not found: ' + a); return E.slice(i, j); };
const NCARS = +(process.env.NCARS || 14), DATE = process.env.DATE || '2026-12-21T12:00:00', SHOTS = (process.env.SHOTS || '1,2,3,4,5,6,7,8,9,10,11,12').split(',').filter(Boolean).map(Number);
const { CAR, FRAME_HEAD, FORCE, PAGE } = new Function('writeKn5', 'zlib', 'Buffer', grab('// the stand-in: one box', 'function png(buf)') + '\nreturn { CAR, FRAME_HEAD, FORCE, PAGE };')(writeKn5, zlib, Buffer);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 16), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const errors = [], nf = [];
  const srv = http.createServer((q, s) => { const url = q.url.split('?')[0];
    if (url === '/__page.html') { s.writeHead(200, { 'content-type': 'text/html' }); return s.end(PAGE); }
    if (url === '/__car.kn5') { s.writeHead(200); return s.end(CAR); }
    const p = path.normalize(path.join(ROOT, decodeURIComponent(url))); if (!p.startsWith(path.normalize(ROOT))) { s.writeHead(403); return s.end(); }
    fs.readFile(p, (e, b) => { if (e) { nf.push(url); s.writeHead(404); return s.end(); }
      if (url.endsWith('/world/idlecam.js')) { const t = b.toString().replace(/\r\n/g, '\n'); if (t.split(FRAME_HEAD).length !== 2) throw new Error('frame head'); b = Buffer.from(t.replace(FRAME_HEAD, FORCE)); }
      s.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); s.end(b); }); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--mute-audio', '--enable-unsafe-webgpu', '--hide-scrollbars', '--no-first-run', '--window-size=1600,900'] });
  try {
    const page = await browser.newPage();
    page.on('pageerror', (e) => errors.push(String(e && e.message || e).slice(0, 400))); page.on('console', (m) => { if (['error', 'warning', 'warn'].includes(m.type())) errors.push(m.text().slice(0, 400)); });
    await page.evaluateOnNewDocument(() => { window.__wgsl = []; const f = GPUDevice.prototype.createShaderModule; GPUDevice.prototype.createShaderModule = function (d) { window.__wgsl.push(d.code); return f.call(this, d); }; });
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await page.setViewport({ width: 1600, height: 900, deviceScaleFactor: 1 });
    await page.goto(`http://127.0.0.1:${srv.address().port}/__page.html?n=${NCARS}&solarClock=${DATE}`, { waitUntil: 'load' }); await page.evaluate(() => { document.title = 'zz-headless-test'; });
    const r = await page.evaluate(() => window.__world); if (!r || !r.ok) throw new Error('the world did not start: ' + JSON.stringify(r) + ' ' + errors.join(' | '));
    await page.evaluate(async (d) => { window.__home.selectCar(window.__home.state.cars[0].id); const W = window.__W; if (W.drawnWhole) await W.drawnWhole; W.solar.clock(d); }, DATE); await sleep(2500);
    const d = await page.evaluate(async () => { const W = window.__W, h = (a) => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let x = 2166136261 >>> 0; for (let i = 0; i < u.length; i++) x = Math.imul(x ^ u[i], 16777619) >>> 0; return x.toString(16); };
      const meshes = []; W.scene.updateMatrixWorld(true);
      W.scene.traverse((o) => { const m = o.material && !Array.isArray(o.material) ? o.material : null, g = o.geometry;
        meshes.push([o.type, o.visible, o.frustumCulled, o.layers.mask, h(new Float32Array(o.matrixWorld.elements)), g ? Object.keys(g.attributes).map((k) => k + ':' + g.attributes[k].count + ':' + h(g.attributes[k].array)).join(' ') + (g.index ? ' i:' + h(g.index.array) : '') : '', o.instanceMatrix ? h(o.instanceMatrix.array) : '',
          m ? [m.type, m.side, m.transparent, m.alphaToCoverage, m.depthWrite, m.roughness, m.metalness, m.clearcoat, m.emissive ? m.emissive.getHexString() : '', m.color ? m.color.getHexString() : ''].join(',') : '', o.isLight ? [o.intensity, o.color.getHexString()].join(',') : ''].join('|')); });
      return { info: W.solar.info(), digest: W.solar.digest(), env: W.scene.environmentIntensity, exposure: W.renderer.toneMappingExposure, keys: Object.keys(W.solar), meshes }; });
    for (const k of SHOTS) { await page.evaluate((f) => { window.__idleForce = f; }, { k: k - 1, u: 0 }); await page.waitForFunction(() => window.__idleForce.drawn >= 30, { timeout: 60000, polling: 100 }); await sleep(700);
      await page.screenshot({ path: path.join(OUT, `shot${String(k).padStart(2, '0')}.png`) }); }
    if (process.env.REBAKE) d.rebake = await page.evaluate(async () => { const W = window.__W; W.solar.clock('2026-12-21T15:30:00'); const a = await W.solar.rebake(); return { a, digest: W.solar.digest(), sky: W.solar.sky() }; });
    d.wgsl = (await page.evaluate(() => window.__wgsl)).map(sha).sort(); d.errors = errors; d.notFound = nf;
    fs.writeFileSync(path.join(OUT, 'digest.json'), JSON.stringify(d, null, 1)); console.log('DONE', OUT, 'meshes', d.meshes.length, 'shaders', d.wgsl.length, 'maps', d.digest.maps, 'errors', errors.length, errors.slice(0, 3), '404', nf);
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.log('FAILED', e.stack || e); process.exitCode = 1; });

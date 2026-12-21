// C L392 bench (scratch): node pipes.cjs <tree> <out.json>  -> the pipelines built in a frame after the hub's open, turning a full circle.
// Server and browser launch from E's L327 bench.cjs (its files untouched). Headless, --mute-audio, title zz-headless-test, Chrome at BelowNormal.
// Reads the T-180 hub's own cars (ma_t180_*) read-only, as the hub does. Refuses while acs.exe runs.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const puppeteer = require('C:/consonance-scratch/a-l318/node_modules/puppeteer-core');
const AC = 'C:\\Program Files (x86)\\Steam\\steamapps\\common\\assettocorsa', CARS = path.join(AC, 'content', 'cars');
const [TREE, OUTF, SIZE = '1600x900'] = process.argv.slice(2), [VW, VH] = SIZE.split('x').map(Number); if (!TREE || !OUTF) { console.error('usage: node pipes.cjs <tree> <out.json>'); process.exit(2); }
const HERE = __dirname;
const CSP = "default-src 'self'; script-src 'self' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; worker-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'self'";
const PIC = new Set(['.dds', '.png', '.jpg', '.jpeg']);
const carList = () => fs.readdirSync(CARS).filter((d) => /^ma_t180_/i.test(d)).sort().map((id) => ({ id, skins: fs.readdirSync(path.join(CARS, id, 'skins'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => ({ id: e.name })).sort((a, b) => (a.id < b.id ? -1 : 1)) }));
function inCars(p) { const r = path.resolve(p), rel = path.relative(CARS, r); if (rel.startsWith('..') || path.isAbsolute(rel)) return null; if (!/^ma_t180_/i.test(rel.split(path.sep)[0])) return null; return r; }
function carFiles(dir) {
  const kn5 = fs.readdirSync(dir).filter((f) => /\.kn5$/i.test(f) && f.toLowerCase() !== 'collider.kn5');
  if (kn5.length !== 1) throw new Error(`${dir}: ${kn5.length} car kn5 files`);
  const skins = {}; const sd = path.join(dir, 'skins');
  for (const e of fs.readdirSync(sd, { withFileTypes: true })) if (e.isDirectory()) skins[e.name] = fs.readdirSync(path.join(sd, e.name)).filter((f) => PIC.has(path.extname(f).toLowerCase())).sort().map((f) => path.join(sd, e.name, f));
  return { kn5: path.join(dir, kn5[0]), skins };
}
const TYPES = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.css': 'text/css', '.wasm': 'application/wasm' };
const serve = (tree) => new Promise((res) => {
  const srv = http.createServer((req, rsp) => {
    const u = new URL(req.url, 'http://x'); const send = (code, body, type) => { rsp.writeHead(code, { 'Content-Type': type || 'text/plain', 'Content-Security-Policy': CSP, 'Cache-Control': 'no-store' }); rsp.end(body); };
    try {
      if (u.pathname === '/ac/cars') return send(200, JSON.stringify({ acRoot: AC, list: carList() }), 'application/json');
      if (u.pathname === '/ac/world_car') { const d = inCars(u.searchParams.get('path')); if (!d) return send(403, 'refused: not a car folder'); return send(200, JSON.stringify(carFiles(d)), 'application/json'); }
      if (u.pathname === '/ac/world_read') { const f = inCars(u.searchParams.get('path')); if (!f) return send(403, 'refused: not a car file'); if (!fs.existsSync(f)) return send(404, 'no such file'); return send(200, fs.readFileSync(f), 'application/octet-stream'); }
      const isB = u.pathname.startsWith('/bench/'), root = isB ? HERE : tree, rel = isB ? u.pathname.slice(7) : u.pathname.slice(1);
      const f = path.resolve(root, decodeURIComponent(rel)); if (path.relative(root, f).startsWith('..')) return send(403, 'no');
      if (!fs.existsSync(f) || !fs.statSync(f).isFile()) return send(404, 'not found');
      return send(200, fs.readFileSync(f), TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream');
    } catch (e) { return send(500, String(e && e.message)); }
  });
  srv.listen(0, '127.0.0.1', () => res(srv));
});
(async () => {
  if (execSync('tasklist /FI "IMAGENAME eq acs.exe" /NH', { encoding: 'utf8' }).includes('acs.exe')) throw new Error('acs.exe is running: no run while his game runs');
  const srv = await serve(TREE), port = srv.address().port, started = new Date().toISOString();
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new',
    args: ['--mute-audio', '--enable-unsafe-webgpu', '--enable-webgpu-developer-features', '--enable-gpu', '--use-angle=d3d11', '--hide-scrollbars', `--window-size=${VW},${VH}`] });
  try {
    const page = await browser.newPage(); await page.setViewport({ width: VW, height: VH, deviceScaleFactor: 1 });
    const errs = []; page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 300)); }); page.on('pageerror', (e) => errs.push(String(e)));
    await page.goto(`http://127.0.0.1:${port}/bench/page.html`);
    await page.waitForFunction(() => window.B && (window.B.isReady || window.B.failed), { timeout: 180000, polling: 200 });
    const failed = await page.evaluate(() => (window.B.failed ? window.B.err.join('\n') : null)); if (failed) throw new Error(`the world failed: ${failed}\n${errs.join('\n')}`);
    const title = await page.title();
    const r = await page.evaluate(() => window.B.run());
    const row = { tree: TREE, size: [VW, VH], started, ended: new Date().toISOString(), title, ...r, console: errs };
    fs.writeFileSync(OUTF, JSON.stringify(row, null, 1));
    console.log(JSON.stringify({ size: [VW, VH], loadSync: r.loadSync, title, pose: r.pose, load: r.load, open: r.open, turn: r.turn, late: r.late, compile: r.steps.find((s) => s[0] === 'compile'), cars: r.cars, errs: errs.length }));
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error(e && e.stack || e); process.exit(1); });

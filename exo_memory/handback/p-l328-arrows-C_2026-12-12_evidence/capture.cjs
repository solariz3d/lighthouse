// capture.cjs (L328 C, scratch): a short capture of the Drive page's arrows and the slower glide, from the worktree's real hub page (app/home/index.html,
// as the app ships it) in HEADLESS Chrome, its native answers demo.js's except the world's two reads, which are served READ ONLY from the AC folder's
// T-180 car folders (each demo car shown as one real car; only its car kn5 and its skins' pictures are read, as world.rs world_read allows).
// The world's frames are ticked by hand at 30 a second (the loop stopped), so the clip runs at the glide's own time, whatever this machine draws.
//   node capture.cjs <worktree> <out folder>
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const [WT, OUT] = process.argv.slice(2);
if (!WT || !OUT) { console.error('usage: node capture.cjs <worktree> <out folder>'); process.exit(2); }
const { chromePath, launchChrome } = require(path.join(WT, 'app', 'test', 'soundrender.js'));
const AC_CARS = 'C:\\Program Files (x86)\\Steam\\steamapps\\common\\assettocorsa\\content\\cars';
const FPS = 30, DT = 1 / FPS, W = 1400, H = 860;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml' };

const tasks = spawnSync('tasklist', ['/FI', 'IMAGENAME eq acs.exe'], { encoding: 'utf8' }).stdout || '';
if (/acs\.exe/i.test(tasks)) { console.error('acs.exe is running: no capture while the game runs'); process.exit(3); }

// seven real T-180 car folders, each with one car kn5; demo car t180_car_<a..g> is the n-th
const isKn5 = (f) => /\.kn5$/i.test(f) && !/^collider\.kn5$/i.test(f);
const folders = fs.readdirSync(AC_CARS).filter((d) => /t180/i.test(d)).sort()
  .filter((d) => { try { return fs.readdirSync(path.join(AC_CARS, d)).filter(isKn5).length === 1; } catch (e) { return false; } }).slice(0, 7);
if (folders.length < 3) { console.error(`only ${folders.length} T-180 car folders with one kn5`); process.exit(4); }
const realOf = (demoPath) => { const m = /t180_car_([a-g])$/i.exec(String(demoPath).replace(/[\\/]+$/, '')); if (!m) return null; const d = folders[m[1].toLowerCase().charCodeAt(0) - 97]; return d ? path.join(AC_CARS, d) : null; };
const allowed = new Set();
function listing(demoPath) {
  const dir = realOf(demoPath); if (!dir) throw new Error(`no real car for ${demoPath}`);
  const kn5 = path.join(dir, fs.readdirSync(dir).filter(isKn5)[0]); allowed.add(kn5);
  const sk = path.join(dir, 'skins'), ids = fs.existsSync(sk) ? fs.readdirSync(sk).filter((s) => fs.statSync(path.join(sk, s)).isDirectory()).sort() : [];
  const skins = {};
  [1, 2, 3].forEach((n, i) => {
    if (!ids.length) return;
    const sd = path.join(sk, ids[i % ids.length]);
    skins[`skin_${n}`] = fs.readdirSync(sd).filter((f) => /\.(dds|png|jpe?g)$/i.test(f)).sort().map((f) => { const p = path.join(sd, f); allowed.add(p); return p; });
  });
  return { kn5, skins };
}

// before every page script: demo.js's stand-in, its world reads answered from this server
const SHIM = `(() => { let real = null;
  const wrap = (s) => { const d = real(s), inv = d.invoke;
    d.invoke = async (cmd, args) => {
      if (cmd === 'world_car') { const r = await fetch('/__car?path=' + encodeURIComponent(args.path)); if (!r.ok) throw new Error(await r.text()); return r.json(); }
      if (cmd === 'world_read') { const r = await fetch('/__read?path=' + encodeURIComponent(args.path)); if (!r.ok) throw new Error(await r.text()); return r.arrayBuffer(); }
      return inv(cmd, args);
    }; return d; };
  Object.defineProperty(window, 'T180HomeDemo', { configurable: true, get() { return real ? wrap : undefined; }, set(v) { real = v; } });
})();`;

(async () => {
  fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });
  for (const f of fs.readdirSync(path.join(OUT, 'frames'))) fs.rmSync(path.join(OUT, 'frames', f));
  const srv = http.createServer((q, s) => {
    const u = new URL(q.url, 'http://x');
    try {
      if (u.pathname === '/__car') { const b = JSON.stringify(listing(u.searchParams.get('path'))); s.writeHead(200, { 'content-type': 'application/json' }); s.end(b); return; }
      if (u.pathname === '/__read') { const p = u.searchParams.get('path'); if (!allowed.has(p)) { s.writeHead(403); s.end(`refused: ${p} was not listed`); return; } s.writeHead(200); fs.createReadStream(p).pipe(s); return; }
    } catch (e) { s.writeHead(500); s.end(e.message); return; }
    const p = path.normalize(path.join(WT, decodeURIComponent(u.pathname)));
    if (!p.startsWith(path.normalize(WT))) { s.writeHead(403); s.end(); return; }
    fs.readFile(p, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); s.end(b); });
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const { ch, dir, tgt } = await launchChrome(chromePath(), ['--hide-scrollbars', `--window-size=${W},${H}`, '--enable-unsafe-webgpu'], 't180cap-');
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('socket')); });
  let id = 0; const pend = new Map(), errors = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') errors.push(JSON.stringify(d.params.exceptionDetails).slice(0, 300)); if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map((a) => a.value).join(' ').slice(0, 300)); };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const d = await send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true }); if (!d.result || d.result.exceptionDetails) throw new Error(`page: ${JSON.stringify(d.result ? d.result.exceptionDetails : d).slice(0, 400)}`); return d.result.result.value; };
  let n = 0;
  const shot = async () => { const d = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, 'frames', `f${String(n++).padStart(4, '0')}.png`), Buffer.from(d.result.data, 'base64')); };
  const frames = async (secs) => { for (let k = 0, m = Math.round(secs * FPS); k < m; k++) { await ev(`const w = document.querySelector('t180-world'); w.W.tick(${DT}); w.W.render(); await w.W.done(); return true;`); await shot(); } };
  const centre = (sel) => ev(`const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2];`);
  const press = async (sel) => { const [x, y] = await centre(sel); await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 }); };
  try {
    await send('Runtime.enable'); await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
    await send('Page.addScriptToEvaluateOnNewDocument', { source: SHIM });
    await send('Page.navigate', { url: `http://127.0.0.1:${srv.address().port}/app/home/index.html?demo=ok#drive` });
    let ok = false;
    for (let i = 0; i < 600 && !ok; i++) { await sleep(200); try { ok = await ev("const w = document.querySelector('t180-world'); return !!(w && w.W && w.W.restDone && !document.getElementById('intro'));"); } catch (e) { /* loading */ } }
    if (!ok) throw new Error(`the world or the intro did not settle: ${errors.slice(0, 5).join(' | ')}`);
    await ev("await document.querySelector('t180-world').W.restDone; document.title = 'zz-headless-test'; return true;");
    await sleep(1500);
    await ev("const w = document.querySelector('t180-world'); w._stopLoop(); w.W.tick(0); return true;");
    const ids = await ev('return [...document.querySelectorAll(\'[data-k="car-rows"] .menu-row\')].map((r) => r.dataset.value);');
    // the script: at rest; right; right twice (the second mid-glide); left; then a pick from the list three cars on
    await frames(0.8);
    await press('[data-k="car-next"]'); await frames(1.7);
    await press('[data-k="car-next"]'); await frames(0.35); await press('[data-k="car-next"]'); await frames(1.8);
    await press('[data-k="car-prev"]'); await frames(1.7);
    await ev(`document.querySelector('[data-k="car-choose"]').open = true; return true;`); await frames(0.5);
    const cur = await ev('return document.querySelector(\'[data-k="car-rows"] .menu-row[aria-selected="true"]\').dataset.value;');
    const pick = ids[(ids.indexOf(cur) + 3) % ids.length];
    await press(`[data-k="car-rows"] .menu-row[data-value="${pick}"]`); await frames(2.2);
    console.log(JSON.stringify({ frames: n, seconds: +(n / FPS).toFixed(2), cars: folders.length, backend: await ev("return document.querySelector('t180-world').W.backend;"), errors }));
  } finally { try { ws.close(); } catch (e) { /* closing */ } ch.kill(); srv.close(); await sleep(500); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* held */ } }
})().catch((e) => { console.error(e.stack || e.message); process.exit(1); });

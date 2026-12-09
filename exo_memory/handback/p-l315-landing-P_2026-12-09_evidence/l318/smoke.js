// D707 landing (P): the MOUNTED hub page (app/home/index.html, not a harness) in headless Chrome on demo.js's answers. Never a window: the builder's own
// launcher (--headless=new, --mute-audio, the browser-slot cap), the page titled zz-headless-test before its scripts run.
//   ok:   no exception or console error; the world slot and the mode are in the Drive page and the old Drive page and race column are gone; DRIVE hands
//         the race over and the start lights end down; a picture at 1400 x 860
//   nocm: DRIVE's hand-over fails (cm_not_found): the result panel says so and the start lights end down (the lightsOff hook)
// node smoke.js <tree> <out dir>
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const TREE = path.resolve(process.argv[2]), OUT = path.resolve(process.argv[3]);
const { chromePath, launchChrome } = require(path.join(TREE, 'app/test/soundrender.js'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };

async function run(scenario, picture) {
  const srv = http.createServer((q, s) => {
    const p = path.normalize(path.join(TREE, decodeURIComponent(q.url.split('?')[0])));
    if (!p.startsWith(TREE)) { s.writeHead(403); s.end(); return; }
    fs.readFile(p, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); s.end(b); });
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const exe = chromePath(); if (!exe) throw new Error('no Chrome');
  const { ch, dir, tgt } = await launchChrome(exe, ['--hide-scrollbars', '--window-size=1400,860'], 'p707smoke-');
  const errors = [], ws = new WebSocket(tgt.webSocketDebuggerUrl);
  try {
    await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('socket')); });
    let id = 0; const pend = new Map();
    ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); }
      if (d.method === 'Runtime.exceptionThrown') errors.push(`exception: ${JSON.stringify(d.params.exceptionDetails).slice(0, 400)}`);
      if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(`console.error: ${d.params.args.map((a) => a.value || a.description).join(' ')}`);
      if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push(`log: ${d.params.entry.text} ${d.params.entry.url || ''}`); };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
    const ev = async (expr) => { const d = await send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true });
      if (!d.result || d.result.exceptionDetails) throw new Error(`page: ${JSON.stringify(d.result).slice(0, 400)}`); return d.result.result.value; };
    await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');
    await send('Page.addScriptToEvaluateOnNewDocument', { source: "document.title = 'zz-headless-test'; document.addEventListener('DOMContentLoaded', () => { document.title = 'zz-headless-test'; });" });
    await send('Emulation.setDeviceMetricsOverride', { width: 1400, height: 860, deviceScaleFactor: 1, mobile: false });
    const addr = `http://127.0.0.1:${srv.address().port}/app/home/index.html?demo=${scenario}`;
    await send('Page.navigate', { url: addr });
    let ready = false; for (let i = 0; i < 60 && !ready; i++) { await sleep(250); try { ready = await ev("return !!(window.__home && window.__home.state.scan.status === 'done')"); } catch (e) { /* loading */ } }
    if (!ready) throw new Error('the scan never finished');
    await sleep(600);
    const shape = await ev(`
      const page = document.querySelector('.page[data-tab="drive"]'), w = document.getElementById('drive-world'), m = page && page.querySelector('.dm[data-layer="mode"]');
      return { title: document.title, world: !!w && w.parentElement === page, mode: !!m, panels: m ? [...m.querySelectorAll('.dm-panel')].filter((p) => p.checkVisibility()).length : 0,
        oldPage: !!document.querySelector('.drive-page, #car-stage, aside#left'), drives: document.querySelectorAll('#drive').length,
        car: (m.querySelector('[data-k="car-name"]') || {}).textContent, worldBox: w ? [w.getBoundingClientRect().width, w.getBoundingClientRect().height].map(Math.round) : null,
        pageBox: page ? [page.getBoundingClientRect().width, page.getBoundingClientRect().height].map(Math.round) : null };`);
    if (picture) { const s = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, picture), Buffer.from(s.result.data, 'base64')); }
    await ev("document.getElementById('drive').click(); return true;");
    await sleep(900);
    const mid = await ev("return { lightsOn: document.getElementById('lights').classList.contains('on'), fx: window.__home.fxOn(matchMedia('(prefers-reduced-motion: reduce)').matches) };");
    await sleep(3100);
    const after = await ev(`return { launch: window.__home.state.launch.status, kind: window.__home.state.launch.error && window.__home.state.launch.error.kind,
      lightsOn: document.getElementById('lights').classList.contains('on'), result: (document.querySelector('[data-k="result"]') || {}).textContent || '' };`);
    return { scenario, shape, mid, after, errors };
  } finally {
    try { ws.close(); } catch (e) { /* closing */ }
    ch.kill(); srv.close(); await sleep(400); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* Chrome may hold it */ }
  }
}

(async () => {
  const out = [];
  out.push(await run('ok', 'land-smoke-ok-1400x860.png'));
  out.push(await run('nocm', null));
  console.log(JSON.stringify(out, null, 1));
})().catch((e) => { console.error(e); process.exit(1); });

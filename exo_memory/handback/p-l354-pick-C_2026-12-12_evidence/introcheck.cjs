// C L354: does the hub's intro start on a tree? Loads app/home/index.html?demo=ok&world=<ms> in headless Chrome (never a window) and prints the
// console errors and whether an .intro element was ever in the stage.   node introcheck.cjs <tree> [worldMs]
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const tree = path.resolve(process.argv[2]), ms = process.argv[3] || '1500';
const { chromePath, launchChrome } = require(path.join(tree, 'app/test/soundrender.js'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const sleep = (t) => new Promise((r) => setTimeout(r, t));
(async () => {
  const srv = http.createServer((q, s) => { const p = path.normalize(path.join(tree, decodeURIComponent(q.url.split('?')[0]))); if (!p.startsWith(tree)) { s.writeHead(403); s.end(); return; }
    fs.readFile(p, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); s.end(b); }); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const { ch, dir, tgt } = await launchChrome(chromePath(), ['--hide-scrollbars', '--window-size=1400,860'], 't180ic-');
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const pend = new Map(), logs = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); }
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') logs.push(d.params.args.map((a) => a.value || a.description).join(' '));
    if (d.method === 'Runtime.exceptionThrown') logs.push('EXC ' + (d.params.exceptionDetails.exception ? d.params.exceptionDetails.exception.description : d.params.exceptionDetails.text)); };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "window.__introSeen = 0; new MutationObserver(() => { if (document.querySelector('.intro')) window.__introSeen++; }).observe(document, { subtree: true, childList: true });" });
  await send('Page.navigate', { url: `http://127.0.0.1:${srv.address().port}/app/home/index.html?demo=ok&world=${ms}#drive` });
  await sleep(4000);
  const r = await send('Runtime.evaluate', { expression: 'window.__introSeen', returnByValue: true });
  console.log(JSON.stringify({ tree: path.basename(tree), introMutationsSeen: r.result.result.value, errors: logs }));
  ws.close(); ch.kill(); srv.close(); await sleep(300); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* held */ }
})().catch((e) => { console.error(e); process.exit(1); });

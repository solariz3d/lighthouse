// o_diff.js (pane O, L279; scratch): how much do the 0.4.42 and fix pictures differ? Each view's two JPEGs are drawn onto a canvas in headless
// Chrome (the shared launcher), compared pixel by pixel over the 3D view only (the label box and the left panel are left out: x >= 250 and
// above y 900), and a pixel counts as different when any channel differs by more than 24 (JPEG noise stays under it). Saves diff_<view>.png:
// the fix picture greyed, the differing pixels red. Exits 3 without rendering if his game or builder runs.
//   node o_diff.js <tree with app/test/soundrender.js> <dir> v1 v2 v3
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const GAME = /^(acs\.exe|AssettoCorsa\.exe|Content Manager\.exe|ContentManager\.exe|dz-world\.exe|t180-track-builder\.exe)$/i;
const running = require('child_process').execFileSync('tasklist', ['/FO', 'CSV', '/NH'], { encoding: 'utf8' }).split(/\r?\n/).map((l) => (l.match(/^"([^"]+)"/) || [])[1]).filter((n) => n && GAME.test(n));
if (running.length) { console.error('stopped for his game: ' + running.join(', ')); process.exit(3); }
const [T, DIR, ...VIEWS] = process.argv.slice(2);
const { chromePath, launchChrome } = require(path.join(path.resolve(T), 'app/test/soundrender.js'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const page = `<!doctype html><title>zz-headless-test</title><canvas id=c></canvas>`;
  const srv = http.createServer((q, s) => { const u = path.basename(decodeURIComponent(q.url.split('?')[0])); if (u === 'diff.html') { s.writeHead(200, { 'content-type': 'text/html' }); s.end(page); return; } fs.readFile(path.join(DIR, u), (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': 'image/jpeg' }); s.end(b); }); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}`;
  const { ch, dir, tgt } = await launchChrome(chromePath(), [], 't180l279od-');
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const out = {};
  try {
    await send('Runtime.enable'); await send('Page.navigate', { url: base + '/diff.html' }); await sleep(800);
    for (const v of VIEWS) {
      const d = await send('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `(async () => {
        const load = (f) => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(new Error(f)); i.src = '${base}/' + f; });
        const a = await load('${v}_0442.jpg'), b = await load('${v}_fix.jpg'), W = a.width, H = a.height, c = document.getElementById('c'); c.width = W; c.height = H;
        const g = c.getContext('2d'); g.drawImage(a, 0, 0); const A = g.getImageData(0, 0, W, H).data; g.drawImage(b, 0, 0); const img = g.getImageData(0, 0, W, H), B = img.data;
        let n = 0, area = 0, x0 = W, y0 = H, x1 = -1, y1 = -1;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = (y * W + x) * 4, inView = x >= 250 && y < 900; const diff = Math.max(Math.abs(A[k] - B[k]), Math.abs(A[k + 1] - B[k + 1]), Math.abs(A[k + 2] - B[k + 2])) > 24;
          const grey = (B[k] + B[k + 1] + B[k + 2]) / 3 * 0.6 + 90; if (inView) area++;
          if (inView && diff) { n++; if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; B[k] = 255; B[k + 1] = 0; B[k + 2] = 0; } else { B[k] = B[k + 1] = B[k + 2] = grey; } }
        g.putImageData(img, 0, 0); g.font = '600 22px Segoe UI, Arial'; g.fillStyle = '#000'; g.fillText('${v}: red = pixels that differ between 0.4.42 and the fix (3D view only, threshold 24/255)', 260, 960);
        return { differing: n, viewPixels: area, share: +(n / area * 100).toFixed(3), box: n ? [x0, y0, x1, y1] : null, png: c.toDataURL('image/png').slice(22) }; })()` });
      const r = d.result.result.value; fs.writeFileSync(path.join(DIR, `diff_${v}.png`), Buffer.from(r.png, 'base64')); delete r.png; out[v] = r;
    }
  } finally { try { ws.close(); } catch (e) { /* */ } ch.kill(); srv.close(); await sleep(300); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* */ } }
  fs.writeFileSync(path.join(DIR, 'diff.json'), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out));
})();

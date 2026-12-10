// L319 C scratch check (not committed): the REAL hub page (app/home/index.html, demo.js's answers) in headless Chrome through the repo's launcher
// (--headless=new, --mute-audio, a browser slot), titled zz-headless-test. Reads the intro and the world slot over time, and takes the pictures.
// usage: node check.js <repo> <outdir>
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const REPO = path.resolve(process.argv[2]), OUT = path.resolve(process.argv[3]);
const { chromePath, launchChrome } = require(path.join(REPO, 'app/test/soundrender.js'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const srv = http.createServer((q, s) => {
    const p = path.normalize(path.join(REPO, decodeURIComponent(q.url.split('?')[0])));
    if (!p.startsWith(REPO)) { s.writeHead(403); s.end(); return; }
    fs.readFile(p, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); s.end(b); });
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}/app/home/index.html`;
  const { ch, dir, tgt } = await launchChrome(chromePath(), ['--hide-scrollbars', '--window-size=1400,860'], 't180intro-');
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('socket')); });
  let id = 0; const pend = new Map(), logs = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); }
    if (d.method === 'Runtime.exceptionThrown') logs.push('EXCEPTION ' + JSON.stringify(d.params.exceptionDetails.exception && d.params.exceptionDetails.exception.description || d.params.exceptionDetails.text).slice(0, 200));
    if (d.method === 'Runtime.consoleAPICalled' && (d.params.type === 'error' || d.params.type === 'warning')) logs.push(d.params.type + ' ' + d.params.args.map((a) => a.value || a.description).join(' ').slice(0, 200)); };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const d = await send('Runtime.evaluate', { expression: `(() => { ${expr} })()`, returnByValue: true }); if (!d.result || d.result.exceptionDetails) throw new Error(JSON.stringify(d.result).slice(0, 300)); return d.result.result.value; };
  await send('Runtime.enable'); await send('Page.enable');
  const state = () => ev(`const i = document.getElementById('intro'), s = document.getElementById('drive-world');
    return { intro: i ? (i.classList.contains('out') ? 'fading' : 'up') : 'gone', how: i ? i.dataset.how || null : null, placeholder: s && s.dataset.placeholder,
      worldInSlot: !!(s && s.parentElement && s.parentElement.matches('.page[data-tab="drive"]')), header: document.getElementById('scan-words').textContent };`);
  const shot = async (name) => { const d = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, name), Buffer.from(d.result.data, 'base64')); };
  async function open(q, w = 1400, h = 860, reduce = false) {
    logs.length = 0;
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' }] });
    await send('Page.navigate', { url: `${base}?${q}` });
    await sleep(150); await ev("document.title = 'zz-headless-test'; return true;");
  }
  const rows = [];
  const row = (name, ok, got) => { rows.push(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${JSON.stringify(got)}`); };

  // 1 a world ready at 2.5 s: the intro is up over the load, then gone, and the slot is the world's
  await open('demo=ok&world=2500');
  await sleep(1100); const a1 = await state(); await shot('01_intro_mid_1400x860.png');
  await sleep(2200); const a2 = await state();
  row('ready at 2.5 s: up at 1.25 s', a1.intro === 'up' && a1.placeholder === 'true' && a1.worldInSlot, a1);
  row('ready at 2.5 s: gone after, slot no longer the placeholder', a2.intro === 'gone' && a2.placeholder === 'false', a2);
  await shot('02_after_ready_1400x860.png');
  row('ready at 2.5 s: header reads T-180 tracks', /T-180 cars · \d+ T-180 tracks/.test(a2.header), a2.header);
  row('ready at 2.5 s: no error or warning', logs.length === 0, logs.slice());

  // 2 a world that never loads: the intro ends at its cap (4 s), the placeholder stays, one warning says why
  await open('demo=ok&world=never');
  await sleep(3600); const b1 = await state();
  await sleep(900); const b2 = await state();
  row('never: still up at 3.75 s', b1.intro === 'up', b1);
  row('never: gone by 4.65 s (the cap), placeholder stays', b2.intro === 'gone' && b2.placeholder === 'true', b2);
  row('never: the cap is said once', logs.filter((l) => /intro ended at its cap/.test(l)).length === 1 && logs.length === 1, logs.slice());
  await shot('03_after_cap_placeholder_1400x860.png');

  // 3 a key skips it at once, and the key does not reach the hub
  await open('demo=ok&world=never');
  await sleep(700);
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await sleep(350); const c1 = await state();
  row('skip: a key ends it at once (gone 0.35 s after)', c1.intro === 'gone' && c1.placeholder === 'true', c1);
  // and a click
  await open('demo=ok&world=never');
  await sleep(700);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 700, y: 430, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 700, y: 430, button: 'left', clickCount: 1 });
  await sleep(350); const c2 = await state();
  row('skip: a click ends it at once', c2.intro === 'gone', c2);

  // 4 a world that fails: the intro ends at once, the slot is emptied and stays the placeholder, the failure is said
  await open('demo=ok&world=fail');
  await sleep(1500); const d1 = await state();
  row('fail: gone, placeholder, slot empty', d1.intro === 'gone' && d1.placeholder === 'true', d1);
  row('fail: said as an error', logs.some((l) => /^error the world did not load/.test(l)), logs.slice());

  // 5 reduced motion: one still frame, no animation frames drawn after it, and removed with no fade
  await open('demo=ok&world=2500', 1400, 860, true);
  await ev(`window.__raf = 0; const r = window.requestAnimationFrame; window.requestAnimationFrame = function (f) { window.__raf++; return r.call(this, f); }; return true;`);
  await sleep(900); const e1 = await state(); const rafs = await ev('return window.__raf;');
  await shot('04_intro_reduced_motion_still_1400x860.png');
  row('reduced motion: up, and no frames requested by it', e1.intro === 'up' && rafs === 0, { ...e1, rafs });
  await sleep(2000); const e2 = await state();
  row('reduced motion: gone when loaded', e2.intro === 'gone', e2);

  // 6 the stub (no world at all, as in the app until A's lands): the intro covers only the scan, then the placeholder
  await open('demo=ok');
  await sleep(1700); const f1 = await state();
  row('stub: gone after the scan, placeholder stays (no world)', f1.intro === 'gone' && f1.placeholder === 'true', f1);
  await shot('05_stub_placeholder_1400x860.png');

  // 7 the small window, mid-intro
  await open('demo=ok&world=never', 900, 600);
  await sleep(1500); await shot('06_intro_mid_900x600.png');
  const g1 = await state(); row('900 x 600: up mid-load', g1.intro === 'up', g1);

  console.log(rows.join('\n'));
  fs.writeFileSync(path.join(OUT, 'check.txt'), rows.join('\n') + '\n');
  try { ws.close(); } catch (e) { /* closing */ }
  ch.kill(); srv.close(); await sleep(400); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* Chrome may hold a file */ }
  process.exit(rows.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });

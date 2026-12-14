// P L365 landing (scratch): stills from the INSTALLED hub, through WebView2's DevTools port, on the one process this script starts.
// From P's L319 world-live.js. Refuses if any t180-track-builder runs (his stays his). Closes only its own pid.
//   node stills.cjs <outdir>   -> hub (his clock), noon, midnight (the debug clock, then handed back), idle (W.idle.start), as JPEG
'use strict';
const { spawn, execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const OUT = path.resolve(process.argv[2] || 'stills'), PORT = 9334;
const APP = path.join(process.env.LOCALAPPDATA, 'T-180 Track Builder', 't180-track-builder.exe');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const running = () => (execFileSync('tasklist', ['/FI', 'IMAGENAME eq t180-track-builder.exe', '/FO', 'CSV', '/NH'], { encoding: 'utf8', windowsHide: true }).match(/t180-track-builder/gi) || []).length;

async function page() {
  let tgt; for (let i = 0; i < 120 && !tgt; i++) { try { tgt = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page' && /home\/index\.html/.test(t.url)); } catch (e) { /* not up yet */ } if (!tgt) await sleep(500); }
  if (!tgt) throw new Error('no hub page on the DevTools port');
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('socket')); });
  let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const d = await send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true });
    if (!d.result || d.result.exceptionDetails) throw new Error(`page: ${JSON.stringify(d.result).slice(0, 600)}`); return d.result.result.value; };
  const shot = async (name) => { const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 90 }); const f = path.join(OUT, name); fs.writeFileSync(f, Buffer.from(s.result.data, 'base64')); return { name, bytes: fs.statSync(f).size }; };
  return { ev, shot, close: () => ws.close() };
}
const WORLD = `const el = document.querySelector('t180-world'); if (!el) throw new Error('no t180-world element'); const W = el.W;`;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const n = running(); if (n) { console.log(JSON.stringify({ refused: `t180-track-builder already running (${n}): his, not started` })); process.exit(4); }
  const ch = spawn(APP, [], { detached: true, stdio: 'ignore', env: { ...process.env, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${PORT}` } });
  ch.unref(); const pid = ch.pid; console.log(JSON.stringify({ started: pid, at: new Date().toISOString() }));
  const out = { pid, shots: [] };
  try {
    const p = await page();
    await p.ev(`const t = document.querySelector('.tab[data-tab="drive"]'); if (t) t.click(); return !!t;`);
    let st; for (let i = 0; i < 240; i++) { await sleep(500); st = await p.ev(`const el = document.querySelector('t180-world'); return { el: !!el, first: el && el.W ? el.W.firstFrameMs : null, tab: document.body.dataset.tab };`); if (st.first != null) break; }
    out.open = st; if (st.first == null) { out.shots.push(await p.shot('noworld.jpg')); throw new Error('NO WORLD FRAME in 120 s'); }
    out.rest = await p.ev(`${WORLD} await W.restDone; await W.looksWarm; return { world: el.home && el.home.state.world, sky: W.solar ? W.solar.sky() : null, size: el.clientWidth + 'x' + el.clientHeight };`);
    await sleep(2500); out.shots.push(await p.shot('1_hub_his_clock.jpg'));
    for (const [name, d] of [['2_noon.jpg', '2026-12-14T12:00:00'], ['3_midnight.jpg', '2026-12-14T00:00:00']]) {
      const sky = await p.ev(`${WORLD} return W.solar.clock(${JSON.stringify(d)});`); await sleep(2000); out.shots.push({ ...(await p.shot(name)), sky }); }
    out.back = await p.ev(`${WORLD} return W.solar.clock(null);`); await sleep(1500);
    await p.ev(`${WORLD} W.idle.start(); return true;`); await sleep(9000);
    out.shots.push({ ...(await p.shot('4_idle.jpg')), idle: await p.ev(`${WORLD} const s = W.idle.state(); return typeof s === 'object' ? JSON.parse(JSON.stringify(s)) : s;`) });
    out.errors = await p.ev(`return (window.__errors || []).length;`).catch(() => null);
    p.close();
  } finally {
    try { execFileSync('taskkill', ['/PID', String(pid)], { windowsHide: true, stdio: 'ignore' }); } catch (e) { /* gone */ }
    await sleep(3000); let alive = true; try { process.kill(pid, 0); } catch (e) { alive = false; }
    if (alive) { try { execFileSync('taskkill', ['/F', '/PID', String(pid)], { windowsHide: true, stdio: 'ignore' }); } catch (e) { /* gone */ } await sleep(1000); }
    out.closed = { pid, forced: alive, runningAfter: running() };
    fs.writeFileSync(path.join(OUT, 'stills.json'), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out));
  }
})().catch((e) => { console.error(e && e.stack || e); process.exit(1); });

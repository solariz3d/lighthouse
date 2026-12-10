// D709 L320 landing (P): ONE cold open of the INSTALLED hub, timed by step, measure only. Run once, right after the install.
//   node cold.js     refuse if any t180-track-builder runs (his hub stays his); spawn the installed app with the DevTools port 9333 (pid to live.pid,
//                    so world-live.js close closes it); poll the port every 50 ms; when the world's first frame is in (or 120 s), read the page's own clocks:
//                    timeOrigin (wall clock of the page's navigation start), the navigation entry, the IPC calls' resource entries (Tauri invoke is a fetch
//                    to ipc.localhost/<command>: their names and times, never their bodies), the world's own W.steps, and the console (the intro's cap line).
// Car folder names never leave the page: commands, counts and times only. Writes cold_<iso>.json beside this script.
'use strict';
const { spawn, execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const DIR = __dirname, PORT = 9333, PIDF = path.join(DIR, 'live.pid');
const APP = path.join(process.env.LOCALAPPDATA, 'T-180 Track Builder', 't180-track-builder.exe');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const running = () => (execFileSync('tasklist', ['/FI', 'IMAGENAME eq t180-track-builder.exe', '/FO', 'CSV', '/NH'], { encoding: 'utf8', windowsHide: true }).match(/t180-track-builder/gi) || []).length;

(async () => {
  if (fs.existsSync(PIDF)) throw new Error('live.pid exists: an app of mine may be open');
  const n = running(); if (n) { console.log(JSON.stringify({ refused: `t180-track-builder already running (${n}): his, not started` })); process.exit(4); }
  const tSpawn = Date.now();
  const ch = spawn(APP, [], { detached: true, stdio: 'ignore', env: { ...process.env, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${PORT}` } });
  fs.writeFileSync(PIDF, String(ch.pid)); ch.unref();
  let tPort = null, tgt = null;
  for (let i = 0; i < 2400 && !tgt; i++) {
    try { const list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); if (tPort === null) tPort = Date.now(); tgt = list.find((t) => t.type === 'page' && /home\/index\.html/.test(t.url)); } catch (e) { /* not up yet */ }
    if (!tgt) await sleep(50);
  }
  const tTarget = Date.now();
  if (!tgt) throw new Error('no hub page on the DevTools port in 120 s');
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('socket')); });
  let id = 0; const pend = new Map(), cons = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data);
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); return; }
    if (d.method === 'Runtime.consoleAPICalled') cons.push({ type: d.params.type, at: d.params.timestamp, text: (d.params.args || []).map((a) => a.value !== undefined ? String(a.value) : a.description || '').join(' ').slice(0, 300) });
    if (d.method === 'Runtime.exceptionThrown') cons.push({ type: 'exception', at: d.params.timestamp, text: String((d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text).slice(0, 300) }); };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const d = await send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true });
    if (!d.result || d.result.exceptionDetails) throw new Error(`page: ${JSON.stringify(d.result).slice(0, 600)}`); return d.result.result.value; };
  await send('Runtime.enable');   // replays the console so far
  let st; for (let i = 0; i < 480; i++) { st = await ev(`const el = document.querySelector('t180-world'); return { first: el && el.W ? el.W.firstFrameMs ?? null : null, failed: document.getElementById('drive-world') && document.getElementById('drive-world').dataset.placeholder };`);
    if (st.first != null) break; await sleep(250); }
  await ev(`const el = document.querySelector('t180-world'); if (el && el.W && el.W.restDone) await Promise.race([el.W.restDone, new Promise((r) => setTimeout(r, 60000))]);`);
  const page = await ev(`
    const el = document.querySelector('t180-world'), W = el && el.W, nav = performance.getEntriesByType('navigation')[0] || {};
    const r2 = (x) => x == null ? null : +(+x).toFixed(1);
    const res = performance.getEntriesByType('resource');
    const ipc = res.filter((e) => /ipc\\.localhost|^ipc:/.test(e.name)).map((e) => ({ cmd: e.name.replace(/^.*\\/([^/?#]+).*$/, '$1').slice(0, 40), start: r2(e.startTime), ms: r2(e.duration) }));
    const world = res.filter((e) => /\\/home\\/world\\/(entry|world)\\.js/.test(e.name)).map((e) => ({ file: e.name.replace(/^.*\\/home\\//, ''), start: r2(e.startTime), end: r2(e.responseEnd) }));
    const s = W && W.stats ? W.stats() : {};
    return { timeOrigin: performance.timeOrigin, nav: { domInteractive: r2(nav.domInteractive), dcl: r2(nav.domContentLoadedEventEnd), load: r2(nav.loadEventEnd) },
      resources: res.length, resourceBufferFull: res.length >= 250, worldFiles: world, ipc,
      steps: W ? W.steps : null, firstFrameMs: W ? W.firstFrameMs : null, restMs: W ? W.restMs : null, now: r2(performance.now()),
      slots: s.slots, loaded: s.loaded, backend: s.backend, bc: s.bc, size: el ? el.clientWidth + 'x' + el.clientHeight : null, hubCars: el && el.home ? el.home.state.cars.length : null, vis: document.visibilityState, focus: document.hasFocus() };`);
  ws.close();
  const out = { tSpawn: new Date(tSpawn).toISOString(), msSpawnToPortUp: tPort && tPort - tSpawn, msSpawnToPageTarget: tTarget - tSpawn, msSpawnToTimeOrigin: +(page.timeOrigin - tSpawn).toFixed(1),
    page, console: cons.map((c) => ({ ...c, msFromTimeOrigin: +(c.at - page.timeOrigin).toFixed(1) })) };
  fs.writeFileSync(path.join(DIR, `cold_${new Date().toISOString().replace(/[:.]/g, '-')}.json`), JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out));
})().catch((e) => { console.error(e.message || e); process.exit(1); });

'use strict';
/* trial.cjs: the REAL program, built aside, opened and read through DevTools. One start at a time, muted, closed by its own process number.
 *   node trial.cjs --name plain1 --folder C:/…/run-plain [--switches "--a --b"] [--frames 20] [--places yes] [--crash yes] [--shot yes] [--lose desert]
 * folder: the program's own data folder and the browser's (kept between starts, so a second start finds the first's shaders).
 * It ends at once when a program or a game that is not its own opens. */
const { spawn, spawnSync } = require('child_process');
const fs = require('fs'), path = require('path'), net = require('net');
const OUT = 'C:/consonance-scratch/e-d856-out', EXE_DEFAULT = OUT + '/target/release/t180-track-builder.exe';
const a = {}; for (let i = 2; i < process.argv.length; i += 2) a[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const EXE = a.exe || EXE_DEFAULT, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), r1 = (x) => Math.round(x * 100) / 100;
const freePort = () => new Promise((res, rej) => { const s = net.createServer(); s.once('error', rej); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });
const ps = (cmd) => (spawnSync('powershell', ['-NoProfile', '-Command', cmd], { encoding: 'utf8', timeout: 30000 }).stdout || '').trim();
function others(mine) {
  const t = spawnSync('tasklist', ['/FO', 'CSV', '/NH'], { encoding: 'utf8' }).stdout.split('\n').map((l) => l.split('","').map((x) => x.replace(/"/g, '')));
  return t.filter((x) => (/^t180-track-builder\.exe$/i.test(x[0]) && Number(x[1]) !== mine) || /^acs(_pro)?\.exe$/i.test(x[0])).map((x) => x[0]);
}
/** private memory of the program and every process under it, MB, by kind */
function memory(pid) {
  const out = ps(`$all = Get-CimInstance Win32_Process; $ids = @(${pid}); do { $n = $ids.Count; $ids += ($all | Where-Object { $ids -contains $_.ParentProcessId -and $ids -notcontains $_.ProcessId }).ProcessId; $ids = @($ids | Where-Object { $_ } | Select-Object -Unique) } while ($ids.Count -ne $n); $all | Where-Object { $ids -contains $_.ProcessId } | ForEach-Object { $k = if ($_.CommandLine -match '--type=([a-z-]+)') { $matches[1] } else { $_.Name }; "$k|$([math]::Round((Get-Process -Id $_.ProcessId -ErrorAction SilentlyContinue).PrivateMemorySize64/1MB))" }`);
  const m = {}; for (const l of out.split(/\r?\n/)) { const [k, v] = l.split('|'); if (v) m[k] = (m[k] || 0) + Number(v); } m.sum = Object.values(m).reduce((x, y) => x + y, 0); return m;
}
const sizeOf = (d) => { let s = 0; try { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); s += f.isDirectory() ? sizeOf(p) : fs.statSync(p).size; } } catch { /* not there */ } return s; };

async function wsTo(url) {
  const ws = new WebSocket(url); await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('DevTools socket failed')); });
  let id = 0, dead = false; const wait = new Map(); ws.onclose = () => { dead = true; for (const f of wait.values()) f({ error: { message: 'the connection closed' } }); wait.clear(); };
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && wait.has(d.id)) { wait.get(d.id)(d); wait.delete(d.id); } };
  const send = (method, params = {}) => new Promise((res, rej) => { if (dead) return rej(new Error('the connection is closed')); const i = ++id; wait.set(i, (d) => (d.error ? rej(new Error(method + ': ' + d.error.message)) : res(d.result))); ws.send(JSON.stringify({ id: i, method, params })); });
  return { send, dead: () => dead, close: () => ws.close(), eval: async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error('page: ' + (r.exceptionDetails.exception || {}).description); return r.result.value; } };
}
const quantiles = (g) => { const s = [...g].sort((x, y) => x - y), q = (p) => s[Math.min(s.length - 1, Math.floor(p * s.length))]; return { n: s.length, middle: r1(q(0.5)), p95: r1(q(0.95)), p99: r1(q(0.99)), longest: r1(s.at(-1)), fps: Math.round(1000 * s.length / s.reduce((x, y) => x + y, 0)) }; };
const FRAMES = (s) => `new Promise((res) => { const g = []; let last = 0, end = performance.now() + ${s * 1000}; const t = (n) => { if (last) g.push(n - last); last = n; if (performance.now() < end) requestAnimationFrame(t); else res(g); }; requestAnimationFrame(t); })`;

/** a frame's whole cost: the hub's own frame made one after another, each waited out on the card, with its own loop held */
const COST = (s) => `(async () => { const el = document.querySelector('t180-world'), W = el.W; el.show(false); await W.done(); const g = [], end = performance.now() + ${s * 1000}; while (performance.now() < end) { const t = performance.now(); W.tick(0.0028); W.render(); await W.done(); g.push(performance.now() - t); } el.show(true); return g; })()`;
(async () => {
  const folder = path.resolve(a.folder), data = path.join(folder, 'data'), web = path.join(folder, 'browser'); fs.mkdirSync(data, { recursive: true }); fs.mkdirSync(web, { recursive: true });
  const o = others(-1); if (o.length) { console.log('not started: open already: ' + o.join(', ')); process.exit(3); }
  if (a.lose === 'desert') fs.rmSync(path.join(web, 'EBWebView/Default/File System'), { recursive: true, force: true });
  // the large store let on or held off by the program's own state, so both are the same program
  if (a.store) { const v = ps("(Get-ItemProperty 'HKLM:\\SOFTWARE\\WOW6432Node\\Microsoft\\EdgeUpdate\\Clients\\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}').pv"); fs.writeFileSync(path.join(data, 'shader-store.json'), JSON.stringify({ browser: v, faults: a.store === 'off' ? 2 : 0 })); }
  const port = await freePort(), env = { ...process.env, T180_TEST_APP_DATA: data, WEBVIEW2_USER_DATA_FOLDER: web, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${port} --mute-audio ${a.switches || ''}`.trim() };
  const t0 = Date.now(), app = spawn(EXE, [], { env, stdio: ['ignore', 'pipe', 'pipe'] }), rep = { name: a.name, switches: a.switches || '', pid: app.pid, at: new Date().toISOString() }; let said = ''; app.stdout.on('data', (d) => { said += d; }); app.stderr.on('data', (d) => { said += d; });
  let stopped = null; const kill = () => { if (app.exitCode === null) spawnSync('taskkill', ['/PID', String(app.pid), '/T', '/F'], { stdio: 'ignore' }); };
  const guard = setInterval(() => { const x = others(app.pid); if (x.length) { stopped = x.join(', ') + ' opened'; kill(); } }, 2500), cap = setTimeout(() => { stopped = 'the 6 minute cap'; kill(); }, 350000);
  process.on('exit', kill);
  let page = null;
  try {
    let list, target; const by = Date.now() + 40000;
    while (!target && Date.now() < by) { try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); target = list.find((t) => t.type === 'page' && /home\/index\.html/.test(t.url)); } catch { /* not up yet */ } if (!target) await sleep(50); }
    if (!target) throw new Error('no page on the port');
    page = await wsTo(target.webSocketDebuggerUrl); rep.origin = await page.eval('performance.timeOrigin'); rep.pageMs = Math.round(rep.origin - t0);
    const ask = async (e) => { for (let i = 0; ; i++) { try { return await page.eval(e); } catch (x) { if (i > 5 || !/context was destroyed|Cannot find context|navigated/.test(x.message)) throw x; rep.again = (rep.again || 0) + 1; await sleep(30); } } };
    const hub = await ask(`(async () => { const end = performance.now() + 120000; let el; while (!(el = document.querySelector('t180-world')) || !el.W || !el.W.drawnWhole) { if (performance.now() > end) return { failed: 'no world', body: document.body.innerText.slice(0, 300) }; await new Promise((r) => setTimeout(r, 10)); }
      await el.W.drawnWhole; const t = performance.now(); return { hubMs: Math.round(t), first: Math.round(el.W.firstFrameMs), whole: Math.round(el.W.wholeMs), backend: el.W.backend, size: [innerWidth, innerHeight, devicePixelRatio], cars: el.W.n, kept: el.W.solar && el.W.solar.made && JSON.stringify(el.W.solar.made()).slice(0, 300), steps: el.W.steps }; })()`);
    rep.origin = await page.eval("performance.timeOrigin"); rep.pageMs = Math.round(rep.origin - t0); Object.assign(rep, hub); rep.clickMs = rep.pageMs + (hub.hubMs || 0);
    if (hub.failed) throw new Error(hub.failed);
    if (a.places !== 'no') { rep.placesMs = await page.eval(`(async () => { const W = document.querySelector('t180-world').W, size = () => W.renderer._pipelines.caches.size; let was = size(), since = performance.now(); const end = since + 170000; while (performance.now() < end && performance.now() - since < 15000) { await new Promise((r) => setTimeout(r, 500)); const n = size(); if (n !== was) { was = n; since = performance.now(); } } return Math.round(since); })()`); }
    // at the hub's own camera: the mouse moves a little all the while, so no idle camera takes over; five seconds for the way back
    let nudge = null; if (a.view === "hub") { let k = 0; nudge = setInterval(() => { k++; page.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 1280 + (k % 2) * 6, y: 1100 }).catch(() => {}); }, 700); await sleep(6000); rep.eye = await page.eval("(() => { const W = document.querySelector('t180-world').W, p = W.camera.position; return [p.x, p.y, p.z].map((v) => +v.toFixed(2)).join() + ' idle ' + JSON.stringify(W.idle.state()).slice(0, 60); })()"); }
    if (a.frames) { const g = await page.eval(FRAMES(Number(a.frames))); rep.frames = quantiles(g); rep.focus = await page.eval('document.hasFocus() + " " + document.visibilityState'); }
    if (a.cost) rep.cost = quantiles(await page.eval(COST(Number(a.cost))));
    if (nudge) { clearInterval(nudge); rep.eyeAfter = await page.eval("(() => { const p = document.querySelector('t180-world').W.camera.position; return [p.x, p.y, p.z].map((v) => +v.toFixed(2)).join(); })()"); }
    try { rep.state = fs.readFileSync(path.join(data, 'shader-store.json'), 'utf8'); } catch { /* the program before it */ }
    rep.memory = memory(app.pid);
    const shot = async (n) => { const p = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); fs.writeFileSync(path.join(OUT, 'shots', a.name + n + '.jpg'), Buffer.from(p.data, 'base64')); };
    fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
    if (a.shot === 'yes' || a.crash === 'yes') await shot('_before');
    if (a.crash === 'yes') {   // the graphics fault, by the browser's own word for it
      const v = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(), br = await wsTo(v.webSocketDebuggerUrl); const at = Date.now(); let err = null; try { await Promise.race([br.send('Browser.crashGpuProcess'), sleep(4000)]); } catch (e) { err = e.message; }
      await sleep(8000); const c = rep.crash = { err, browserGone: br.dead(), pageGone: page.dead(), programThere: app.exitCode === null, exit: app.exitCode };
      if (app.exitCode === null) { spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(OUT, 'window.ps1'), '-ProcId', String(app.pid), '-Out', path.join(OUT, 'shots', a.name + '_after.png')], { timeout: 30000 }); }
      if (!page.dead()) { try { c.frames = quantiles(await Promise.race([page.eval(FRAMES(3)), sleep(9000).then(() => { throw new Error('no frames'); })])); await shot('_after'); } catch (e) { c.frames = e.message; } }
      c.after = Date.now() - at;
    }
  } catch (e) { rep.error = e.message; }
  clearInterval(guard); clearTimeout(cap); if (stopped) rep.stopped = stopped;
  // closed as he closes it, so the browser writes its store out; by force only when that does not end it
  if (app.exitCode === null) { ps(`(Get-Process -Id ${app.pid}).CloseMainWindow()`); for (let i = 0; i < 40 && app.exitCode === null; i++) await sleep(250); rep.closedItself = app.exitCode !== null; kill(); }
  await sleep(1500); rep.storeMB = r1(sizeOf(path.join(web, 'EBWebView/Default/DawnWebGPUCache')) / 1048576); rep.said = said.slice(-800);
  fs.appendFileSync(path.join(OUT, 'trials.jsonl'), JSON.stringify(rep) + '\n'); const { steps, ...short } = rep; console.log(JSON.stringify(short, null, 1)); process.exit(rep.error ? 1 : 0);
})();

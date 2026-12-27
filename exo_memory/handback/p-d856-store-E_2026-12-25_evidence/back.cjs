'use strict';
/* back.cjs <exe> <folder>: the way back, on the real program built aside.
 *   1 a start with the large store draws the hub      2 one ended before the hub    3 the next goes without     4 the one after with it again
 *   5 the graphics fault in use: the program starts again by itself, without it, and draws the hub     6 a second window beside a first with the other switches opens
 * Its processes are found by the folder in their command lines or by their own exe path, and ended by number. */
const { spawn, spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), net = require('net');
const EXE = path.resolve(process.argv[2]), folder = path.resolve(process.argv[3]), data = path.join(folder, 'data'), web = path.join(folder, 'browser'), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(data, { recursive: true }); fs.mkdirSync(web, { recursive: true });
const ps = (c) => (spawnSync('powershell', ['-NoProfile', '-Command', c], { encoding: 'utf8', timeout: 30000 }).stdout || '').trim();
const progs = () => { const t = ps(`Get-CimInstance Win32_Process | Where-Object { $_.Name -match '^(t180-track-builder|new|base|acs|acs_pro)\\.exe$' } | ForEach-Object { "$($_.ProcessId)|$($_.ExecutablePath)" }`); return t.split(/\r?\n/).filter(Boolean).map((l) => { const [id, p] = l.split('|'); return { id: Number(id), mine: path.resolve(p || '/').toLowerCase() === EXE.toLowerCase() }; }); };
const mine = () => progs().filter((p) => p.mine).map((p) => p.id), others = () => progs().filter((p) => !p.mine);
const endAll = () => { for (const id of mine()) spawnSync('taskkill', ['/PID', String(id), '/T', '/F'], { stdio: 'ignore' }); };
const closeAll = async () => { for (const id of mine()) ps(`[void](Get-Process -Id ${id}).CloseMainWindow()`); for (let i = 0; i < 30 && mine().length; i++) await sleep(300); const forced = mine().length; endAll(); await sleep(1500); return forced ? 'FORCED' : 'closed itself'; };
const state = () => { try { return fs.readFileSync(path.join(data, 'shader-store.json'), 'utf8'); } catch { return '-'; } };
const log = () => { try { return fs.readFileSync(path.join(data, 'shader-store.log'), 'utf8').trim(); } catch { return '-'; } };
/** the switches the browser really runs with, and how many drawing processes stand beside it */
const browser = () => { const t = ps(`Get-CimInstance Win32_Process -Filter "Name='msedgewebview2.exe'" | Where-Object { $_.CommandLine -like '*${path.basename(folder)}*' } | ForEach-Object { $_.CommandLine }`).split(/\r?\n/); const main = t.filter((l) => l && !/--type=/.test(l)); return { browsers: main.length, large: main.some((l) => /--in-process-gpu/.test(l) && /gpu-disk-cache-size-kb/.test(l)), usual: main.every((l) => /msSmartScreenProtection/.test(l) && /autoplay-policy/.test(l)), drawing: t.filter((l) => /--type=gpu-process/.test(l)).length }; };
let port = 0; const freePort = () => new Promise((res) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });
const start = (more = '') => spawn(EXE, [], { env: { ...process.env, T180_TEST_APP_DATA: data, WEBVIEW2_USER_DATA_FOLDER: web, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--mute-audio ${port ? '--remote-debugging-port=' + port : ''} ${more}`.trim() }, stdio: 'ignore' });
async function hub(ms = 60000) {   // seconds from the call until the hub is drawn, read in the page; null when it never is
  const t0 = Date.now(); while (Date.now() - t0 < ms) { try { const l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(), t = l.find((x) => /home\/index\.html/.test(x.url)); if (t) { const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
    const v = await new Promise((r) => { const to = setTimeout(() => r(null), ms); ws.onclose = () => r('again'); ws.onmessage = (m) => { clearTimeout(to); const d = JSON.parse(m.data); r(d.result && d.result.result ? d.result.result.value || 'again' : 'again'); }; ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { awaitPromise: true, returnByValue: true, expression: `(async () => { for (;;) { const el = document.querySelector('t180-world'); if (el && el.W && el.W.drawnWhole) { await el.W.drawnWhole; await new Promise((r) => setTimeout(r, 400)); return 'drawn'; } await new Promise((r) => setTimeout(r, 30)); } })()` } })); });
    try { ws.close(); } catch { /* gone */ } if (v === 'drawn') return +((Date.now() - t0) / 1000).toFixed(1); } } catch { /* not up */ } await sleep(80); } return null;
}
const shot = (id, name) => ps(`& 'C:/consonance-scratch/e-d856-out/window.ps1' -ProcId ${id} -Out 'C:/consonance-scratch/e-d856-out/shots/${name}.png'`);
const rows = []; const row = (what, ok, more) => { rows.push(ok); console.log((ok ? 'ok   ' : 'NOT  ') + what + '  ' + JSON.stringify(more)); };
(async () => {
  if (others().length) { console.log('not started: a program or the game is open'); process.exit(3); }
  process.on('exit', endAll); setTimeout(() => { console.log('the 6 minute cap'); process.exit(4); }, 350000).unref();
  setInterval(() => { if (others().length) { console.log('stopped: another program or the game opened'); process.exit(3); } }, 4000).unref();
  port = await freePort(); let b, h;
  start(); h = await hub(); b = browser(); row('1 the large store, and the hub drawn', h !== null && b.large && b.usual && b.drawing === 0 && /"waiting":false/.test(state()), { h, b, state: state() }); console.log('     ' + await closeAll());
  port = await freePort(); start(); await sleep(2500); b = browser(); endAll(); await sleep(2500); row('2 ended before the hub', b.large && /"waiting":true/.test(state()), { b, state: state() });
  port = await freePort(); start(); h = await hub(); b = browser(); row('3 the next goes without it, by itself', h !== null && !b.large && b.usual && b.drawing === 1, { h, b, state: state() }); console.log('     ' + await closeAll());
  port = await freePort(); start(); h = await hub(); b = browser(); row('4 and the one after has it again', h !== null && b.large && /"misses":0/.test(state()), { h, b, state: state() });
  const was = mine(); try { const v = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(), ws = new WebSocket(v.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; }); ws.send(JSON.stringify({ id: 1, method: 'Browser.crashGpuProcess' })); } catch (e) { console.log('     the fault could not be brought about: ' + e.message); }
  const t = Date.now(); await sleep(1500); h = await hub(90000); const now = mine(); b = browser(); row('5 after the fault the program is there again, without it, by itself', h !== null && now.length === 1 && !was.includes(now[0]) && !b.large, { secondsFromTheFault: +((Date.now() - t) / 1000).toFixed(1), was, now, b, state: state() }); if (now[0]) shot(now[0], 'after_restart');
  port = 0; await closeAll();
  // 6: a window with the large store open; the state is spoilt by hand so that a second one wants to go without it
  fs.rmSync(path.join(data, 'shader-store.json'), { force: true }); port = await freePort(); start(); h = await hub(); fs.writeFileSync(path.join(data, 'shader-store.json'), '{'); const first = mine(); start(); await sleep(9000); const two = mine(); b = browser(); row('6 a second window beside it opens, as the first one has it', first.length === 1 && two.length === 2 && b.large && b.browsers === 1, { first, two, b, state: state() });
  for (const id of two) console.log('     ' + ps(`$p = Get-Process -Id ${id}; "$($p.MainWindowTitle) $($p.Responding)"`)); console.log('     ' + await closeAll());
  console.log(log()); console.log(rows.every(Boolean) ? 'ALL OK' : 'NOT ALL OK'); process.exit(rows.every(Boolean) ? 0 : 1);
})();

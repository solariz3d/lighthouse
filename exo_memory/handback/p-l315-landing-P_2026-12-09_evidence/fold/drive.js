// drive.js (fold copy, own live folder) <cmd> [args]: pane P's L315 real-window driver for the INSTALLED T-180 app, one step per call, over WebView2's DevTools port.
//   launch <exe>        start the exe DETACHED with a DevTools port, its own WebView2 profile and its own app data (T180_TEST_APP_DATA), so his
//                       app data is never the run's; refuses if any t180-track-builder.exe is already running. Writes run.json (pid, port).
//   state               the page's url, title, the visible buttons and dialogs, and the car/track pictures (data: or not, natural size)
//   click <css>         a REAL mouse click (CDP Input.dispatchMouseEvent) at the centre of the first visible match
//   clicktext <text>    the same, on the first visible button whose text is exactly <text>
//   key <key>           one key press (Input.dispatchKeyEvent), e.g. Escape
//   eval <expr>         Runtime.evaluate, the value printed (read-only use: no state is changed through it)
//   shot <name>         CDP page screenshot <name>.png, and a screen grab of the real window <name>_window.png
//   kill                the run's process tree, by the pid in run.json only
'use strict';
const fs = require('fs'), path = require('path');
const { spawn, spawnSync } = require('child_process');
const OUT = 'C:/consonance-scratch/p-l315/fold/live';
fs.mkdirSync(OUT, { recursive: true });
const RUN = path.join(OUT, 'run.json');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (s) => { const l = `${new Date().toISOString()} ${s}`; fs.appendFileSync(path.join(OUT, 'steps.log'), l + '\n'); console.log(l); };
const [cmd, ...args] = process.argv.slice(2);

async function page(port) {
  const l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const p = l.find((t) => t.type === 'page');
  if (!p) throw new Error('no page target');
  return p;
}
async function connect() {
  const run = JSON.parse(fs.readFileSync(RUN, 'utf8'));
  const p = await page(run.port);
  const ws = new WebSocket(p.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws')); });
  let id = 0; const pend = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, (d) => (d.error ? rej(new Error(method + ': ' + d.error.message)) : res(d.result))); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error('page: ' + ((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text)); return r.result.value; };
  return { run, p, ws, send, ev };
}
const CENTRE = (sel, byText) => `(() => { const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const all = ${byText ? `[...document.querySelectorAll('button, summary, [role=button]')].filter((e) => e.textContent.trim() === ${JSON.stringify(sel)})` : `[...document.querySelectorAll(${JSON.stringify(sel)})]`};
  const e = all.find(vis); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, tag: e.tagName, id: e.id, text: e.textContent.trim().slice(0, 40) }; })()`;
async function realClick(c, at) {
  for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await c.send('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: type === 'mouseMoved' ? 0 : 1 });
}
function windowGrab(pid, file) {
  const ps = `Add-Type -AssemblyName System.Drawing
Add-Type @"
using System; using System.Runtime.InteropServices;
public class WG { [StructLayout(LayoutKind.Sequential)] public struct R { public int L, T, Rt, B; }
 [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out R r);
 [DllImport("user32.dll")] public static extern bool EnumWindows(EP f, IntPtr l); public delegate bool EP(IntPtr h, IntPtr l);
 [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
 [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
 [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
 [DllImport("user32.dll")] public static extern bool SetProcessDPIAware(); }
"@
[void][WG]::SetProcessDPIAware()
$script:h = [IntPtr]::Zero
[WG]::EnumWindows({ param($w,$l) $p=0; [void][WG]::GetWindowThreadProcessId($w,[ref]$p); if ($p -eq ${pid} -and [WG]::IsWindowVisible($w) -and $script:h -eq [IntPtr]::Zero) { $script:h = $w }; $true }, [IntPtr]::Zero) | Out-Null
if ($script:h -eq [IntPtr]::Zero) { 'no visible window'; exit 3 }
[void][WG]::SetForegroundWindow($script:h); Start-Sleep -Milliseconds 400
$r = New-Object WG+R; [void][WG]::GetWindowRect($script:h, [ref]$r)
$w = $r.Rt - $r.L; $hh = $r.B - $r.T
$bmp = New-Object System.Drawing.Bitmap $w, $hh; $g = [System.Drawing.Graphics]::FromImage($bmp)
$g.CopyFromScreen($r.L, $r.T, 0, 0, $bmp.Size); $bmp.Save('${file.replace(/\//g, '\\')}', [System.Drawing.Imaging.ImageFormat]::Png)
"rect $($r.L),$($r.T) $w x $hh"`;
  const r = spawnSync('powershell', ['-NoProfile', '-Command', ps], { encoding: 'utf8', timeout: 30000 });
  return (r.stdout || '').trim() + (r.stderr ? ' ERR ' + r.stderr.trim().slice(0, 200) : '');
}

(async () => {
  if (cmd === 'launch') {
    const exe = args[0];
    const tl = spawnSync('tasklist', ['/FI', 'IMAGENAME eq t180-track-builder.exe', '/NH'], { encoding: 'utf8' }).stdout;
    if (/t180-track-builder\.exe/i.test(tl)) { log('REFUSED: a t180-track-builder.exe is already running'); process.exit(5); }
    const port = 9347;
    try { await fetch(`http://127.0.0.1:${port}/json/version`); log(`REFUSED: port ${port} already answers`); process.exit(6); } catch (_) { /* free */ }
    const data = path.join(OUT, 'appdata'), prof = path.join(OUT, 'wv2profile');
    fs.mkdirSync(data, { recursive: true }); fs.mkdirSync(prof, { recursive: true });
    const app = spawn(exe, [], { env: { ...process.env, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${port}`, WEBVIEW2_USER_DATA_FOLDER: prof, T180_TEST_APP_DATA: data.replace(/\//g, '\\') }, detached: true, stdio: 'ignore' });
    app.unref();
    fs.writeFileSync(RUN, JSON.stringify({ pid: app.pid, port, exe, started: new Date().toISOString(), data, prof }, null, 1));
    let p = null; const dl = Date.now() + 60000;
    while (!p && Date.now() < dl) { try { p = await page(port); } catch (_) { await sleep(300); } }
    log(`launch pid ${app.pid} port ${port}: ${p ? p.url : 'NO PAGE in 60 s'}`);
    process.exit(p ? 0 : 7);
  }
  if (cmd === 'kill') {
    const run = JSON.parse(fs.readFileSync(RUN, 'utf8'));
    const r = spawnSync('taskkill', ['/PID', String(run.pid), '/T', '/F'], { encoding: 'utf8' });
    log(`kill pid ${run.pid}: ${(r.stdout || r.stderr || '').trim()}`); process.exit(0);
  }
  const c = await connect();
  if (cmd === 'state') {
    const s = await c.ev(`(() => { const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
      const imgs = [...document.querySelectorAll('img')].filter(vis).map((i) => ({ in: (i.closest('[id]') || {}).id, data: /^data:image\\//.test(i.src), mime: (i.src.match(/^data:([^;]+)/) || [])[1] || i.src.slice(0, 40), w: i.naturalWidth, h: i.naturalHeight, complete: i.complete }));
      const bg = [...document.querySelectorAll('#car-stage, #track-view, #car-stage *, #track-view *')].map((e) => getComputedStyle(e).backgroundImage).filter((b) => b && b !== 'none').map((b) => b.slice(0, 40));
      return { url: location.href, title: document.title, imgs, bg, car: (document.querySelector('#car-name') || {}).textContent, track: (document.querySelector('#track-name') || {}).textContent,
        scan: (document.querySelector('#scan-words') || {}).textContent, dialogs: [...document.querySelectorAll('dialog, [role=dialog], [role=alertdialog]')].filter(vis).map((d) => d.textContent.trim().replace(/\\s+/g, ' ').slice(0, 200)),
        buttons: [...document.querySelectorAll('button, summary')].filter(vis).map((b) => (b.id ? '#' + b.id + ' ' : '') + b.textContent.trim().replace(/\\s+/g, ' ').slice(0, 30)).slice(0, 80) }; })()`);
    console.log(JSON.stringify(s, null, 1)); fs.writeFileSync(path.join(OUT, `state_${Date.now()}.json`), JSON.stringify(s, null, 1)); log(`state ${s.url} imgs ${s.imgs.length} dialogs ${s.dialogs.length}`);
  } else if (cmd === 'click' || cmd === 'clicktext') {
    const at = await c.ev(CENTRE(args.join(' '), cmd === 'clicktext'));
    if (!at) { log(`${cmd} ${args.join(' ')}: NOT FOUND`); process.exit(4); }
    await realClick(c, at); log(`${cmd} ${args.join(' ')} -> ${at.tag}#${at.id} "${at.text}" at ${Math.round(at.x)},${Math.round(at.y)}`);
  } else if (cmd === 'key') {
    for (const type of ['keyDown', 'keyUp']) await c.send('Input.dispatchKeyEvent', { type, key: args[0], code: args[0], windowsVirtualKeyCode: args[0] === 'Escape' ? 27 : 0 });
    log(`key ${args[0]}`);
  } else if (cmd === 'eval') {
    console.log(JSON.stringify(await c.ev(args.join(' ')), null, 1));
  } else if (cmd === 'shot') {
    const r = await c.send('Page.captureScreenshot', { format: 'png' });
    const f = path.join(OUT, `${args[0]}.png`); fs.writeFileSync(f, Buffer.from(r.data, 'base64'));
    const g = windowGrab(c.run.pid, path.join(OUT, `${args[0]}_window.png`));
    log(`shot ${args[0]}: page ${fs.statSync(f).size} B; window ${g}`);
  } else { console.error('unknown command ' + cmd); process.exit(2); }
  c.ws.close(); process.exit(0);
})().catch((e) => { log(`ERROR ${cmd}: ${e.message}`); process.exit(1); });

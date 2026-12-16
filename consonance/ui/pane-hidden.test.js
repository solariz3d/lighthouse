// pane-hidden.test.js — run with: node pane-hidden.test.js (the js-suite finds it by name).
//
// A pane in a tab the user is not on must come back at the present. Every tab but the one shown is display:none
// (app.css `.tab`), and while a terminal's viewport is not laid out the browser keeps no scroll position for it, so
// xterm's view row and the scroll box the user sees fall out of step. pane-reopen.test.js drives the follow logic in
// node with no DOM; this file opens the REAL vendored xterm in a headless browser (the system Edge, else Chrome), with
// the REAL follow functions lifted out of term.js, and reads where the view lands: in xterm's buffer and on screen.
//
// The browser: --headless, --mute-audio, no GPU, a fresh profile in the temp folder, never a window; the page's title
// is zz-headless-test. Only the process this file starts is stopped. No browser on the machine is a red, not a skip.
'use strict';
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { spawn } = require('node:child_process');

const UI = __dirname;
const term = fs.readFileSync(path.join(UI, 'term.js'), 'utf8');

function region(start, end) {
  const i = term.indexOf(start), j = term.indexOf(end, i);
  assert.ok(i >= 0 && j > i, `term.js: "${start}" … "${end}" not found — this test is pointed at nothing`);
  return term.slice(i, j);
}

// The real functions: the follow logic and its band, the fit a tab's click runs, and a reopen's hold, reset and kept
// screen (paneOutput, onPaneExit, onPaneReopened).
const LIFTED = [
  region('// The blank band under the input. A seat\'s', 'function renderResonance('),
  region('function fitPane(id) {', '// ✕ is destructive'),
  region('function resetForReopen(p, resume) {', '// The blank band under the input. A seat\'s'),
].join('\n');

// The pane, wired as term.js's openPane wires it: the same terminal options, the band floor, the wheel and scroll
// listeners in the same order (xterm's own scroll listener first), and the fit.
const HARNESS = `
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function makePane(id, sectionId) {
  const el = document.createElement('div'); el.className = 'pane';
  const host = document.createElement('div'); host.className = 'pterm'; el.appendChild(host);
  document.getElementById(sectionId).appendChild(el);
  const term = new Terminal({ fontFamily: '"Cascadia Mono", Consolas, "Courier New", monospace', fontSize: 14, lineHeight: 1.25,
    cursorBlink: false, cursorStyle: 'bar', cursorInactiveStyle: 'outline', scrollback: 8000, scrollOnUserInput: false });
  const fit = new FitAddon.FitAddon();
  term.loadAddon(fit);
  term.open(host);
  term.write(BAND_FLOOR);
  const p = { term, fit, el };
  panes.set(id, p);
  host.addEventListener('wheel', (e) => wheelPane(p, e.deltaY), { passive: true, capture: true });
  host.querySelector('.xterm-viewport').addEventListener('scroll', () => readHand(p), { passive: true });
  if (typeof followWhenShown === 'function') followWhenShown(host, () => p);   // absent before the fix: red there
  fitPane(id);
  return p;
}
// paneOutput's write: the chunk, then the band settled.
const out = (p, data) => new Promise((r) => p.term.write(data, () => { settleBand(p); r(); }));
async function stream(p, from, n) {
  for (let i = 0; i < n; i += 10) {
    let s = '';
    for (let k = i; k < Math.min(n, i + 10); k++) s += '\\x1b[2K' + 'line ' + (from + k) + ' ' + '-'.repeat(k % 40) + '\\r\\n';
    await out(p, s + '\\x1b[2K> ready');
  }
  await sleep(BAND_SETTLE_MS + 250);
}
function show(id) {
  document.querySelectorAll('section.tab').forEach((s) => s.classList.toggle('active', s.id === id));
}
// The app's tab button: show the section, then what term.js hangs on the button's click.
async function clickTab(id) {
  show(id);
  setTimeout(fitAll, 40);
  await sleep(700);
}
// Where the view is: the row xterm shows last against the input's row, and what is painted on the screen's last row.
function where(p) {
  const b = p.term.buffer.active, rows = p.term.rows;
  const screen = screenRows(p.term);
  let last = rows - 1;
  while (last > b.cursorY && !screen[last].trim()) last--;
  const want = b.baseY + last;
  const painted = [...p.el.querySelectorAll('.xterm-rows > div')].map((d) => d.textContent.replace(/\\u00a0/g, ' ').trimEnd());
  const vp = p.el.querySelector('.xterm-viewport');
  return { shownLast: b.viewportY + rows - 1, want, viewportY: b.viewportY, baseY: b.baseY, rows,
    paintedLast: painted[rows - 1], wantText: b.getLine(want).translateToString(true).trimEnd(),
    rowPx: p.el.querySelector('.xterm-rows > div').getBoundingClientRect().height, scrollHeight: vp.scrollHeight, length: b.length, clientHeight: vp.clientHeight,
    scrollTop: Math.round(vp.scrollTop), scrollRow: Math.round(vp.scrollTop / p.el.querySelector('.xterm-rows > div').getBoundingClientRect().height), byHand: !!p.byHand };
}
// A seat going fresh: a session's output past one screen, its last reply at the bottom; then the new process's bytes and
// the backend's words, in the order a test gives. The first bytes of every new process on the Windows pty clear the
// visible screen (term.js NEW_PROCESS); a bare clear is a start that does not begin that way.
const conptyStart = (rows) => '\\x1b[?9001h\\x1b[?1004h\\x1b[?25l\\x1b[2J\\x1b[m\\x1b[H' + '\\x1b[K\\r\\n'.repeat(rows - 1) + '\\x1b[K\\x1b[H';
const bareClear = '\\x1b[H\\x1b[2J';
async function oldSession(p) {
  let s = '';
  for (let i = 0; i < 60; i++) s += 'old line ' + i + '\\r\\n';
  paneOutput(p, s + 'the last reply ends here');
  await sleep(300);
}
// The session before the gap as the pane shows it: the lines above the divider (a wrapped row joined to its line).
function keptBlock(p) {
  const b = p.term.buffer.normal, lines = [];
  for (let i = 0; i < b.length; i++) {
    const line = b.getLine(i), text = line.translateToString(true);
    if (line.isWrapped && lines.length) lines[lines.length - 1] += text; else lines.push(text);
  }
  for (let i = 0; i < lines.length; i++) lines[i] = lines[i].trimEnd();
  const d = lines.findIndex((l) => l.trim() === KEPT_DIVIDER);
  const kept = d >= 0 ? lines.slice(0, d).filter((l) => l.trim()) : [];
  return { divider: d >= 0, keptLast: kept.slice(-2), keptCount: kept.length, text: lines.filter((l) => l.trim()).join('\\n') };
}
window.ready = true;
`;

const PAGE = `<!doctype html><html><head><title>zz-headless-test</title>
<link rel="stylesheet" href="vendor/xterm.css" />
<style>
  html, body { margin: 0; height: 100%; background: #0B0E14; }
  .tab { display: none; height: 100%; }
  .tab.active { display: flex; flex-direction: column; }
  .pane { width: 800px; height: 350px; display: flex; }
  .pterm { flex: 1; min-width: 0; min-height: 0; }
</style></head><body>
<section class="tab active" id="a"></section>
<section class="tab" id="b"><p>another tab</p></section>
<script src="vendor/xterm.js"></script>
<script src="vendor/addon-fit.js"></script>
<script>document.title = 'zz-headless-test'; const panes = new Map(); const inv = () => Promise.resolve();
const setSeatWake = () => {}, setStatus = () => {}, markDead = () => {};</script>
<script src="lifted.js"></script>
<script src="harness.js"></script>
</body></html>`;

function serve() {
  const files = {
    '/': ['text/html; charset=utf-8', PAGE],
    '/lifted.js': ['text/javascript; charset=utf-8', LIFTED],
    '/harness.js': ['text/javascript; charset=utf-8', HARNESS],
    '/vendor/xterm.js': ['text/javascript; charset=utf-8', fs.readFileSync(path.join(UI, 'vendor/xterm.js'))],
    '/vendor/addon-fit.js': ['text/javascript; charset=utf-8', fs.readFileSync(path.join(UI, 'vendor/addon-fit.js'))],
    '/vendor/xterm.css': ['text/css; charset=utf-8', fs.readFileSync(path.join(UI, 'vendor/xterm.css'))],
  };
  const server = http.createServer((req, res) => {
    const f = files[req.url];
    if (!f) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': f[0] });
    res.end(f[1]);
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

function browserPath() {
  const env = process.env;
  const roots = [env['ProgramFiles(x86)'], env.ProgramFiles, env.LOCALAPPDATA].filter(Boolean);
  const tails = ['Microsoft/Edge/Application/msedge.exe', 'Google/Chrome/Application/chrome.exe'];
  for (const tail of tails) for (const root of roots) {
    const p = path.join(root, tail);
    if (fs.existsSync(p)) return p;
  }
  throw new Error('no Edge or Chrome found under Program Files or LocalAppData: this test needs a browser');
}

const getJson = (url) => new Promise((resolve, reject) => {
  http.get(url, (res) => {
    let s = '';
    res.on('data', (d) => { s += d; });
    res.on('end', () => { try { resolve(JSON.parse(s)); } catch (e) { reject(e); } });
  }).on('error', reject);
});

async function launch() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'zz-pane-hidden-'));
  const child = spawn(browserPath(), ['--headless=new', '--mute-audio', '--disable-gpu', '--no-first-run',
    '--no-default-browser-check', '--disable-extensions', '--remote-debugging-port=0', '--window-size=1000,800',
    '--user-data-dir=' + profile, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  let exited = null;
  child.once('exit', (code) => { exited = code; });
  const portFile = path.join(profile, 'DevToolsActivePort');
  const until = Date.now() + 20000;
  while (!fs.existsSync(portFile) || !fs.readFileSync(portFile, 'utf8').includes('\n')) {
    if (exited !== null) throw new Error('the browser exited before it opened its debugging port: code ' + exited);
    if (Date.now() > until) { child.kill(); throw new Error('the browser opened no debugging port in 20 s'); }
    await new Promise((r) => setTimeout(r, 100));
  }
  const [port, browserWs] = fs.readFileSync(portFile, 'utf8').split(/\r?\n/);
  const targets = await getJson(`http://127.0.0.1:${port}/json/list`);
  const page = targets.find((t) => t.type === 'page');
  if (!page) throw new Error('the browser has no page target');
  const close = async () => {
    try {
      const b = await connect(`ws://127.0.0.1:${port}${browserWs}`);
      await b.send('Browser.close').catch(() => {});
      b.close();
    } catch (_) { /* the kill below stops it */ }
    const gone = Date.now() + 5000;
    while (exited === null && Date.now() < gone) await new Promise((r) => setTimeout(r, 100));
    if (exited === null) child.kill();
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  };
  return { pageWs: page.webSocketDebuggerUrl, close };
}

async function connect(url) {
  const ws = new WebSocket(url);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = () => reject(new Error('no websocket to ' + url)); });
  let n = 0;
  const waiting = new Map();
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    const w = msg.id && waiting.get(msg.id);
    if (!w) return;
    waiting.delete(msg.id);
    if (msg.error) w.reject(new Error(msg.error.message)); else w.resolve(msg.result);
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++n;
    waiting.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  return { send, close: () => ws.close() };
}

let page;
async function run(expr) {
  const r = await page.send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error('in the page: ' + ((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text));
  return r.result.value;
}
async function freshPage(url) {
  await page.send('Page.navigate', { url });
  const until = Date.now() + 10000;
  for (;;) {
    const ok = await run('return !!window.ready && document.readyState === "complete";').catch(() => false);
    if (ok) return;
    if (Date.now() > until) throw new Error('the harness page did not load');
    await new Promise((r) => setTimeout(r, 50));
  }
}
const wheelUp = (x, y, deltaY) => page.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY });

function atPresent(w, what) {
  assert.strictEqual(w.shownLast, w.want, `${what}: the view ends at row ${w.shownLast}, the input is at row ${w.want} (${JSON.stringify(w)})`);
  assert.strictEqual(w.paintedLast, w.wantText, `${what}: the screen's last row shows "${w.paintedLast}", the input row is "${w.wantText}" (${JSON.stringify(w)})`);
  assert.strictEqual(w.scrollRow, w.viewportY, `${what}: the scroll box sits at row ${w.scrollRow}, xterm's view at ${w.viewportY} (${JSON.stringify(w)})`);
  assert.strictEqual(w.scrollHeight, w.length * w.rowPx, `${what}: the scroll box is ${w.scrollHeight}px tall for ${w.length} rows of ${w.rowPx}px (${JSON.stringify(w)})`);
}

const queue = [];
const t = (name, fn) => queue.push([name, fn]);

// A pane that had a little output, then a tab change, then 250 lines while hidden, then its tab clicked again.
const HIDDEN_THEN_BACK = `
    const p = makePane('P', 'a');
    await stream(p, 0, 30);
    show('b');
    await stream(p, 30, 250);
    await clickTab('a');`;

t('a pane in a hidden tab comes back at the present, with no key, click or wheel', async () => {
  const w = await run(HIDDEN_THEN_BACK + 'return where(p);');
  atPresent(w, 'after the tab came back');
  assert.strictEqual(w.byHand, false, 'the pane stopped following though nobody touched it');
});

t('wheel notches down on a pane whose tab came back leave it at the present', async () => {
  await run(HIDDEN_THEN_BACK + 'return true;');
  for (let i = 0; i < 3; i++) { await wheelUp(400, 175, 100); await run('await sleep(200); return true;'); }
  const w = await run(`await sleep(400); return where(panes.get('P'));`);
  atPresent(w, 'after three wheel notches down');
  assert.strictEqual(w.byHand, false, 'a wheel notch down stopped the pane following');
});

t('a pane in view that streams and then goes quiet ends at the present', async () => {
  const w = await run(`
    const p = makePane('P', 'a');
    await stream(p, 0, 280);
    await sleep(500);
    return where(p);`);
  atPresent(w, 'after the stream went quiet');
});

t('a pane the user scrolled up before leaving its tab is where the user left it when the tab comes back', async () => {
  await run(`window.p = makePane('P', 'a'); await stream(p, 0, 280); return true;`);
  await wheelUp(400, 175, -600);
  const before = await run(`await sleep(400); return where(p);`);
  assert.ok(before.byHand, `the wheel did not stop the pane following (${JSON.stringify(before)})`);
  assert.ok(before.shownLast < before.want - 9, `the wheel did not move the view up (${JSON.stringify(before)})`);
  const after = await run(`show('b'); await stream(p, 280, 250); await clickTab('a'); return where(p);`);
  assert.strictEqual(after.viewportY, before.viewportY, `the view moved from row ${before.viewportY} to ${after.viewportY} (${JSON.stringify(after)})`);
  assert.strictEqual(after.scrollRow, after.viewportY, `the scroll box sits at row ${after.scrollRow}, xterm's view at ${after.viewportY}`);
  assert.strictEqual(after.byHand, true, 'the pane went back to following though the user had left it up');
});

// The session before a fresh start keeps its last screen, the last reply, above the divider.
function keptLastScreen(k, what) {
  assert.ok(k.divider, `${what}: no divider was drawn (${JSON.stringify(k.keptLast)})`);
  assert.deepStrictEqual(k.keptLast, ['old line 59', 'the last reply ends here'], `${what}: the kept block ends ${JSON.stringify(k.keptLast)}`);
  assert.strictEqual(k.keptCount, 61, `${what}: the kept block holds ${k.keptCount} lines of the session's 61`);
}

t('a fresh start whose new process writes before the pane is told keeps the last reply above the divider', async () => {
  const k = await run(`
    const p = makePane('P', 'a');
    await oldSession(p);
    paneOutput(p, conptyStart(p.term.rows) + 'the new session');
    await sleep(100);
    onPaneReopened({ pane: 'P', resume: false });
    await sleep(300);
    return keptBlock(p);`);
  keptLastScreen(k, 'new process first, no "reopening"');
});

t('a fresh start the pane is told of first ("reopening") keeps the last reply above the divider, whatever the new process clears', async () => {
  const k = await run(`
    const p = makePane('P', 'a');
    await oldSession(p);
    onPaneExit({ pane: 'P', action: 'reopening' });
    paneOutput(p, bareClear + 'the new session');
    await sleep(100);
    onPaneReopened({ pane: 'P', resume: false });
    await sleep(300);
    return keptBlock(p);`);
  keptLastScreen(k, '"reopening" first, then a bare clear');
});

(async () => {
  let pass = 0, fail = 0;
  const server = await serve();
  const url = `http://127.0.0.1:${server.address().port}/`;
  const browser = await launch();
  try {
    page = await connect(browser.pageWs);
    await page.send('Runtime.enable');
    for (const [name, fn] of queue) {
      try {
        await freshPage(url);
        await fn();
        pass++;
        console.log('  ok   ' + name);
      } catch (e) {
        fail++;
        console.log('  FAIL ' + name + '\n       ' + e.message);
      }
    }
  } finally {
    if (page) page.close();
    await browser.close();
    server.close();
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

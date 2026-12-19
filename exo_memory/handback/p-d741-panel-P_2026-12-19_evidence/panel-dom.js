// D741 panel (P): load the Compact warm seats panel in a headless browser and read its three row states out of the DOM.
// Usage: node panel-dom.js <worktree> <label> [<close-small.js override>]
// The page is the panel's real markup (index.html's two elements), the worktree's real app.css and ui/close-small.js, and
// term.js's real escapeHtml. Only inv and __TAURI__ are stubs (the Rust side). The lists are made with the tool's real
// decide and coldNote, so the rows are what the app would draw. Headless, muted, title zz-headless-test, fresh profile.
'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { spawn } = require('node:child_process');

const [wt, label, override] = process.argv.slice(2);
if (!wt || !label) { console.error('usage: node panel-dom.js <worktree> <label> [<close-small.js>]'); process.exit(2); }
const ui = path.join(wt, 'consonance', 'ui');
const tool = require(path.join(wt, 'consonance', 'tools', 'close-small.js'));
const css = fs.readFileSync(path.join(ui, 'app.css'), 'utf8');
const panelJs = fs.readFileSync(override || path.join(ui, 'close-small.js'), 'utf8');
const escapeSrc = fs.readFileSync(path.join(ui, 'term.js'), 'utf8').match(/function escapeHtml\(s\) \{[^\n]*\}/)[0];
const indexHtml = fs.readFileSync(path.join(ui, 'index.html'), 'utf8');
for (const id of ['<div id="close-small" hidden><div class="stick-body"></div></div>', 'id="closesmall"']) {
  if (!indexHtml.includes(id)) throw new Error('index.html no longer carries ' + id + ': the harness markup is stale');
}

// Seats through the tool's real rule.
const NOW = Date.parse('2026-12-19T20:00:00Z');
const MIN = 60000;
function seat(name, ageMin, context, listed) {
  const last = ageMin == null ? null : { startedMs: NOW - ageMin * MIN, context };
  const d = tool.decide({ name, transcript: last ? 'x.jsonl' : null, last }, { nowMs: NOW });
  const s = { name, ageMin, context: last ? context : null, action: d.action, reason: d.reason };
  s.note = tool.coldNote(s, listed);
  return s;
}
const L = ['Hot', 'Old'];  // the cut_at_handback list
const LISTS = {
  mixed: [seat('Hot', 10, 400000, L), seat('Old', 120, 935000, L), seat('Nap', 200, 500000, L), seat('Tiny', 5, 21000, L), seat('Gone', null, null, L)],
  'no-cut': [seat('Old', 120, 935000, L), seat('Tiny', 5, 21000, L)],
  nothing: [seat('Tiny', 5, 21000, L), seat('Gone', null, null, L)],
};
const listOf = (seats) => ({ at: new Date(NOW).toISOString(), warmMin: tool.WARM_MIN, big: tool.BIG, token: 'tok', seats });

const PAGE = (which) => `<!doctype html><html><head><title>zz-headless-test</title><meta charset="utf-8"><style>${css}</style></head><body>
<script>document.title = 'zz-headless-test';</script>
<div id="close-small" hidden><div class="stick-body"></div></div>
<button id="closesmall" class="btn">Compact warm seats</button>
<script>${escapeSrc}
const LIST = ${JSON.stringify(listOf(LISTS[which]))};
async function inv(cmd) { if (cmd === 'close_small_plan') return LIST; if (cmd === 'close_small_progress') return null; throw new Error('no stub for ' + cmd); }
window.__TAURI__ = { event: { listen: () => Promise.resolve(() => {}) } };
</script>
<script>${panelJs}</script>
<script>window.ready = true;</script></body></html>`;

function serve() {
  const server = http.createServer((req, res) => {
    const which = decodeURIComponent((req.url || '/').slice(1));
    if (!LISTS[which]) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(PAGE(which));
  });
  return new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', () => resolve(server)); });
}
function browserPath() {
  const env = process.env;
  const roots = [env['ProgramFiles(x86)'], env.ProgramFiles, env.LOCALAPPDATA].filter(Boolean);
  for (const tail of ['Microsoft/Edge/Application/msedge.exe', 'Google/Chrome/Application/chrome.exe'])
    for (const r of roots) { const p = path.join(r, tail); if (fs.existsSync(p)) return p; }
  throw new Error('no Edge or Chrome found');
}
const getJson = (url) => new Promise((resolve, reject) => {
  http.get(url, (res) => { let s = ''; res.on('data', (d) => { s += d; }); res.on('end', () => { try { resolve(JSON.parse(s)); } catch (e) { reject(e); } }); }).on('error', reject);
});
async function connect(url) {
  const ws = new WebSocket(url);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = () => reject(new Error('no websocket to ' + url)); });
  let n = 0; const waiting = new Map();
  ws.onmessage = (m) => { const msg = JSON.parse(m.data); const w = msg.id && waiting.get(msg.id); if (!w) return; waiting.delete(msg.id); if (msg.error) w.reject(new Error(msg.error.message)); else w.resolve(msg.result); };
  const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++n; waiting.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
  return { send, close: () => ws.close() };
}

(async () => {
  const server = await serve();
  const base = `http://127.0.0.1:${server.address().port}/`;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'zz-d741-panel-'));
  const child = spawn(browserPath(), ['--headless=new', '--mute-audio', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--remote-debugging-port=0', '--window-size=1200,800', '--user-data-dir=' + profile, 'about:blank'],
  { windowsHide: true, stdio: 'ignore' });
  let exited = null; child.once('exit', (c) => { exited = c; });
  let page; let port; let browserWs;
  const out = { label, browser: path.basename(browserPath()), pid: child.pid, lists: {} };
  try {
    const portFile = path.join(profile, 'DevToolsActivePort');
    const until = Date.now() + 20000;
    while (!fs.existsSync(portFile) || !fs.readFileSync(portFile, 'utf8').includes('\n')) {
      if (exited !== null && !out.launcherExit) { out.launcherExit = exited; process.stderr.write('note: the launched msedge.exe exited ' + exited + '; waiting for the port anyway\n'); }
      if (Date.now() > until) throw new Error('no debugging port in 20 s');
      await new Promise((r) => setTimeout(r, 100));
    }
    [port, browserWs] = fs.readFileSync(portFile, 'utf8').split(/\r?\n/);
    const target = (await getJson(`http://127.0.0.1:${port}/json/list`)).find((t) => t.type === 'page');
    page = await connect(target.webSocketDebuggerUrl);
    const run = async (expr) => {
      const r = await page.send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error('in the page: ' + ((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text));
      return r.result.value;
    };
    for (const which of Object.keys(LISTS)) {
      await page.send('Page.navigate', { url: base + encodeURIComponent(which) });
      const until2 = Date.now() + 10000;
      while (!(await run('return !!window.ready && document.readyState === "complete";').catch(() => false))) {
        if (Date.now() > until2) throw new Error('page did not load: ' + which);
        await new Promise((r) => setTimeout(r, 50));
      }
      out.lists[which] = await run(`
        document.getElementById('closesmall').click();
        for (let i = 0; i < 100 && !document.querySelector('#close-small .cs-table'); i++) await new Promise((r) => setTimeout(r, 20));
        const root = document.getElementById('close-small');
        const rows = [...root.querySelectorAll('.cs-table tr')].slice(1).map((tr) => {
          const td = [...tr.querySelectorAll('td')];
          const cs = getComputedStyle(td[0]);
          return { cls: tr.className, name: td[0].textContent, context: td[2].textContent, label: td[3].textContent, why: td[4].textContent,
            color: cs.color, bg: cs.backgroundColor };
        });
        const sum = root.querySelector('.cs-summary');
        return { title: document.title, hidden: root.hidden, summary: sum ? sum.textContent : null,
          buttons: [...root.querySelectorAll('button')].map((b) => b.id + ':' + b.textContent), rows };`);
    }
  } finally {
    try { const b = await connect(`ws://127.0.0.1:${port}${browserWs}`); await b.send('Browser.close').catch(() => {}); b.close(); } catch (_) { /* killed below */ }
    if (page) page.close();
    const gone = Date.now() + 5000;
    while (exited === null && Date.now() < gone) await new Promise((r) => setTimeout(r, 100));
    out.browserExitedByItself = exited !== null;
    if (exited === null) child.kill();
    server.close();
    console.log(JSON.stringify(out, null, 1));
    // Stop every process of this run's profile (only ours: the profile folder is this run's own), then remove the profile.
    const tag = path.basename(profile);
    require('node:child_process').spawnSync('powershell', ['-NoProfile', '-Command',
      `Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -match '${tag}' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`], { stdio: 'ignore', windowsHide: true });
    await new Promise((r) => setTimeout(r, 1500));
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); } catch (e) { process.stderr.write('profile not removed: ' + e.message + '\n'); }
  }
})().catch((e) => { console.error('FAILED: ' + (e && e.stack || e)); process.exit(1); });

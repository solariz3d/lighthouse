// D707 L318 landing (P): drive the INSTALLED hub through WebView2's DevTools port, on the process this script starts (so it is closed by its own pid).
//   node live.js start            start the installed app with --remote-debugging-port=9333, write live.pid
//   node live.js settings         the Settings tab's Video page: each control against the file the app itself reads (settings_read); Save is never pressed
//   node live.js preset <name>    Drive ▸ Presets ▸ Save to a file… with that name; prints where the page says it went
//   node live.js drive <state>    Drive: track state <state>, then DRIVE (one launch); prints the launch state
//   node live.js close            close the app by its pid (live.pid), never anything else
'use strict';
const { spawn, execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const DIR = __dirname, PORT = 9333, PIDF = path.join(DIR, 'live.pid');
const APP = path.join(process.env.LOCALAPPDATA, 'T-180 Track Builder', 't180-track-builder.exe');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function page() {
  let tgt; for (let i = 0; i < 60 && !tgt; i++) { try { tgt = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page' && /home\/index\.html/.test(t.url)); } catch (e) { /* not up */ } if (!tgt) await sleep(500); }
  if (!tgt) throw new Error('no hub page on the DevTools port');
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('socket')); });
  let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const d = await send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true });
    if (!d.result || d.result.exceptionDetails) throw new Error(`page: ${JSON.stringify(d.result).slice(0, 500)}`); return d.result.result.value; };
  return { ev, close: () => ws.close() };
}

(async () => {
  const cmd = process.argv[2];
  if (cmd === 'start') {
    if (fs.existsSync(PIDF)) throw new Error('live.pid exists: an app of mine may be open');
    const ch = spawn(APP, [], { detached: true, stdio: 'ignore', env: { ...process.env, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${PORT}` } });
    fs.writeFileSync(PIDF, String(ch.pid)); ch.unref();
    const p = await page();
    let ok = false; for (let i = 0; i < 60 && !ok; i++) { await sleep(500); ok = await p.ev("return !!document.querySelector('#drive-world') && !/Reading/.test(document.getElementById('scan-words').textContent);"); }
    console.log(JSON.stringify({ pid: ch.pid, ready: ok, scan: await p.ev("return document.getElementById('scan-words').textContent;"), car: await p.ev("return document.querySelector('[data-k=\"car-name\"]').textContent + ' / ' + document.querySelector('[data-k=\"track-name\"]').textContent;") }));
    p.close(); return;
  }
  if (cmd === 'close') {
    const pid = +fs.readFileSync(PIDF, 'utf8');
    execFileSync('taskkill', ['/PID', String(pid)], { windowsHide: true, stdio: 'ignore' }); await sleep(3000);
    let alive = true; try { process.kill(pid, 0); } catch (e) { alive = false; }
    if (alive) { execFileSync('taskkill', ['/F', '/PID', String(pid)], { windowsHide: true, stdio: 'ignore' }); await sleep(1000); }
    fs.unlinkSync(PIDF); console.log(JSON.stringify({ closed: pid, forced: alive })); return;
  }
  const p = await page();
  try {
    if (cmd === 'settings') {
      console.log(JSON.stringify(await p.ev(`
        document.querySelector('.tab[data-tab="settings"]').click(); await new Promise((r) => setTimeout(r, 1500));
        const nav = [...document.querySelectorAll('.hs-nav button')], video = nav.find((b) => /Video/.test(b.textContent)); if (video) video.click(); await new Promise((r) => setTimeout(r, 800));
        const read = await window.__TAURI__.core.invoke('settings_read'), rows = window.T180HubSettingsSchema.rows.filter((r) => r.page === 'AcSettingsVideo');
        let same = 0, differ = [], absent = 0, shown = 0;
        for (const r of rows) {
          const c = document.querySelector('#hub-settings [aria-label="' + r.label.replace(/"/g, '\\\\"') + '"]'); if (!c) continue; shown++;
          const f = read.files[r.file], raw = f && f.values[r.section] ? f.values[r.section][r.key] : undefined;
          if (raw === undefined) { absent++; continue; }
          const v = c.type === 'checkbox' ? (c.checked ? '1' : '0') : String(c.value);
          const eq = c.type === 'checkbox' ? (Number(raw) !== 0) === c.checked : (v === String(raw) || (Number.isFinite(+v) && Number.isFinite(+raw) && Math.abs(+v - +raw) < 1e-6));
          if (eq) same++; else differ.push(r.label + ' (' + r.kind + ')');
        }
        const save = [...document.querySelectorAll('#hub-settings button')].find((b) => /^Save|^Saved/.test(b.textContent));
        return { videoRows: rows.length, shown, same, absent, differ, save: save ? save.textContent : null, saveDisabled: save ? save.disabled : null,
          failed: (document.querySelector('#hub-settings') || {}).textContent.includes('Could not read') };`)));
    } else if (cmd === 'preset') {
      const name = process.argv[3];
      console.log(JSON.stringify(await p.ev(`
        document.querySelector('.tab[data-tab="drive"]').click(); await new Promise((r) => setTimeout(r, 600));
        const q = (k) => document.querySelector('[data-k="' + k + '"]');
        q('presets').open = true; q('preset-name').value = ${JSON.stringify(name)}; q('preset-file').click(); await new Promise((r) => setTimeout(r, 1500));
        const say = q('preset-say').textContent; q('presets').open = false; return { say };`)));
    } else if (cmd === 'drive') {
      const state = process.argv[3];
      console.log(JSON.stringify(await p.ev(`
        document.querySelector('.tab[data-tab="drive"]').click(); await new Promise((r) => setTimeout(r, 600));
        const q = (k) => document.querySelector('[data-k="' + k + '"]'), ts = q('trackState');
        ts.value = ${JSON.stringify(state)}; ts.dispatchEvent(new Event('change')); await new Promise((r) => setTimeout(r, 300));
        const before = { mode: document.querySelector('.mode[aria-pressed="true"]').dataset.mode, trackState: ts.value, air: q('airTemp-v').textContent, road: q('roadTemp-v').textContent,
          car: q('car-name').textContent, track: q('track-name').textContent };
        q('drive').click(); await new Promise((r) => setTimeout(r, 6000));
        return { before, result: q('result').textContent };`)));
    } else throw new Error(`unknown: ${cmd}`);
  } finally { p.close(); }
})().catch((e) => { console.error(e.message || e); process.exit(1); });

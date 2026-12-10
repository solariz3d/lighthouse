// D708 L319 landing (P): the world in the INSTALLED hub, through WebView2's DevTools port, on the process this script starts (closed by its own pid).
//   node world-live.js start    refuse if any t180-track-builder is running (his hub stays his); start the installed app with port 9333; write live.pid
//   node world-live.js check    Drive tab; wait for the world's first frame and the rest; a car in the world; ←/→ as real key input (CDP Input); screenshots
//   node world-live.js time     two timings with his full car set: (A) the app's own frame loop, rAF gaps, while the chosen car turns and over 11 arrow glides;
//                               (B) A's bench method (bench.cjs time): the app's frame loop paused, each frame = tick + render + GPU done, 330 turning, the same 11-move plan
//   node world-live.js close    close the app by its pid (live.pid), never anything else
// Car folder names never leave the page: only counts, slots and times are printed.
'use strict';
const { spawn, execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const DIR = __dirname, PORT = 9333, PIDF = path.join(DIR, 'live.pid');
const APP = path.join(process.env.LOCALAPPDATA, 'T-180 Track Builder', 't180-track-builder.exe');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const running = () => (execFileSync('tasklist', ['/FI', 'IMAGENAME eq t180-track-builder.exe', '/FO', 'CSV', '/NH'], { encoding: 'utf8', windowsHide: true }).match(/t180-track-builder/gi) || []).length;

async function page() {
  let tgt; for (let i = 0; i < 60 && !tgt; i++) { try { tgt = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page' && /home\/index\.html/.test(t.url)); } catch (e) { /* not up yet */ } if (!tgt) await sleep(500); }
  if (!tgt) throw new Error('no hub page on the DevTools port');
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('socket')); });
  let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const d = await send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true });
    if (!d.result || d.result.exceptionDetails) throw new Error(`page: ${JSON.stringify(d.result).slice(0, 600)}`); return d.result.result.value; };
  const key = async (k) => { const vk = k === 'ArrowRight' ? 39 : 37;
    await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code: k, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk }); };
  const shot = async (name) => { const s = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(DIR, name), Buffer.from(s.result.data, 'base64')); return name; };
  return { ev, key, shot, close: () => ws.close() };
}

const WORLD = `const el = document.querySelector('t180-world'); if (!el) throw new Error('no t180-world element'); const W = el.W, home = el.home;`;

(async () => {
  const cmd = process.argv[2];
  if (cmd === 'start') {
    if (fs.existsSync(PIDF)) throw new Error('live.pid exists: an app of mine may be open');
    const n = running(); if (n) { console.log(JSON.stringify({ refused: `t180-track-builder already running (${n}): his, not started` })); process.exit(4); }
    const ch = spawn(APP, [], { detached: true, stdio: 'ignore', env: { ...process.env, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${PORT}` } });
    fs.writeFileSync(PIDF, String(ch.pid)); ch.unref();
    const p = await page(); console.log(JSON.stringify({ pid: ch.pid, page: true })); p.close(); return;
  }
  if (cmd === 'check') {
    const p = await page();
    const t0 = Date.now();
    await p.ev(`document.querySelector('.tab[data-tab="drive"]').click();`);
    let st; for (let i = 0; i < 240; i++) { await sleep(500);
      st = await p.ev(`const el = document.querySelector('t180-world'); return { el: !!el, first: el && el.W ? el.W.firstFrameMs : null, scan: document.getElementById('scan-words').textContent, tab: document.body.dataset.tab };`);
      if (st.first != null) break; }
    console.log(JSON.stringify({ waitedMs: Date.now() - t0, ...st }));
    if (st.first == null) { await p.shot('w-noworld.png'); p.close(); console.log('NO WORLD FRAME in 120 s'); process.exit(3); }
    const r0 = await p.ev(`${WORLD} await W.restDone; await W.looksWarm; const s = W.stats(); const ph = el.closest('[data-k]') ; return { steps: W.steps, firstFrameMs: W.firstFrameMs, restMs: W.restMs, hubCars: home.state.cars.length, ringSlots: W.n, chosen: W.chosen(), chosenIsHubCar: home.state.cars[W.chosen()] && home.state.cars[W.chosen()].id === home.state.choice.car,
      stats: { slots: s.slots, loaded: s.loaded, tris: s.tris, draws: s.draws, texMB: s.texMB, geoMB: s.geoMB, decoded: s.decoded, bc: s.bc, backend: s.backend }, visible: el.clientWidth + 'x' + el.clientHeight, placeholderHidden: getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden', theme: document.documentElement.dataset.theme, vis: document.visibilityState };`);
    console.log(JSON.stringify(r0));
    console.log('shot', await p.shot('w-1-open.png'));
    const moveBy = async (k) => { const before = await p.ev(`${WORLD} return { chosen: W.chosen(), panel: home.state.choice.car === home.state.cars[W.chosen()].id };`);
      const t = Date.now(); await p.key(k); let m; for (let i = 0; i < 60; i++) { await sleep(50); m = await p.ev(`${WORLD} return { chosen: W.chosen(), moving: W.moving(), panelFollows: home.state.choice.car === home.state.cars[W.chosen()].id };`); if (!m.moving && m.chosen !== before.chosen) break; }
      return { key: k, from: before.chosen, to: m.chosen, settledMs: Date.now() - t, moving: m.moving, panelFollows: m.panelFollows }; };
    const a = await moveBy('ArrowRight'); console.log(JSON.stringify(a)); console.log('shot', await p.shot('w-2-right.png'));
    const b = await moveBy('ArrowLeft'); console.log(JSON.stringify(b)); console.log('shot', await p.shot('w-3-left.png'));
    p.close(); return;
  }
  if (cmd === 'time') {
    const p = await page();
    // (A) the app's own loop: rAF gaps while the chosen car turns (it turns by itself), then over 11 arrow glides sent as key input
    await p.ev(`${WORLD} window.__gaps = []; let last = 0; const f = (t) => { if (last) window.__gaps.push(t - last); last = t; if (window.__gapsOn) requestAnimationFrame(f); }; window.__gapsOn = true; requestAnimationFrame(f);`);
    await sleep(3000);
    const turnA = await p.ev(`const g = window.__gaps.splice(0); return g;`);
    const plan = ['ArrowRight', 'ArrowRight', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'ArrowLeft'];
    for (const k of plan) { await p.key(k); for (let i = 0; i < 60; i++) { await sleep(50); if (!(await p.ev(`${WORLD} return W.moving();`))) break; } }
    const glideA = await p.ev(`window.__gapsOn = false; return window.__gaps.splice(0);`);
    // (B) A's bench method, the app's frame loop paused (isActive -> false) and restored after
    const B = await p.ev(`${WORLD}
      const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
      const sum = (a) => ({ n: a.length, p50: +q(a, 0.5).toFixed(2), p95: +q(a, 0.95).toFixed(2), max: +Math.max(...a).toFixed(2) });
      const frame = async (f) => { const t = performance.now(); f && f(); W.render(); await W.done(); return performance.now() - t; };
      const was = el.isActive; el.isActive = () => false; await new Promise((r) => setTimeout(r, 100));
      try {
        const turning = []; for (let i = 0; i < 330; i++) { const dt = await frame(() => W.tick(1 / 144)); if (i >= 30) turning.push(dt); }
        const n = W.n, glide = [], plan = [1, 2, 1, 0, n - 1, Math.floor(n / 2), 0, [3, 4], 5, 6, 5]; let last = performance.now();
        for (const to of plan) { home.selectCar(home.state.cars[(Array.isArray(to) ? to[0] : to) % n].id);
          let k = 0; const ts = performance.now();
          for (;;) { const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
            if (Array.isArray(to) && k === 8) home.selectCar(home.state.cars[to[1] % n].id);
            glide.push(await frame(() => W.tick(dt))); k++;
            if (!W.moving()) break; if (performance.now() - ts > 3000) break; } }
        return { turning: sum(turning), glide: sum(glide), n, size: el.clientWidth + 'x' + el.clientHeight, dpr: devicePixelRatio };
      } finally { el.isActive = was; }`);
    const s = (a) => { const x = [...a].sort((u, v) => u - v); const q = (pp) => x[Math.min(x.length - 1, Math.floor(pp * x.length))]; return { n: x.length, p50: +q(0.5).toFixed(2), p95: +q(0.95).toFixed(2), max: +Math.max(...x).toFixed(2) }; };
    const out = { appLoop: { turning: s(turnA), glide: s(glideA) }, bench: B };
    fs.writeFileSync(path.join(DIR, `time_${new Date().toISOString().replace(/[:.]/g, '-')}.json`), JSON.stringify({ ...out, raw: { turnA, glideA } }));
    console.log(JSON.stringify(out)); p.close(); return;
  }
  if (cmd === 'peek') {   // L321, read only: E's chosen-car wear, and C's Settings mounted with the Drive session (no button pressed, the Drive tab stays)
    const p = await page();
    const r = await p.ev(`${WORLD} const c = W.chosen(); const ms = typeof W.mapSide === "function" ? W.mapSide(c) : null; const hs = document.getElementById("hub-settings");
      const txt = hs ? hs.textContent : ""; return { chosen: c, chosenWear: ms, settingsMounted: !!(hs && hs.children.length), settingsChars: txt.length,
      assistsLine: /Use in Drive/.test(txt) ? "Use in Drive" : /Set fuel usage and tyre wear in Drive/.test(txt) ? "Set fuel usage and tyre wear in Drive." : "neither", tab: document.body.dataset.tab };`);
    console.log(JSON.stringify(r)); p.close(); return;
  }
  if (cmd === 'close') {
    const pid = +fs.readFileSync(PIDF, 'utf8');
    execFileSync('taskkill', ['/PID', String(pid)], { windowsHide: true, stdio: 'ignore' }); await sleep(3000);
    let alive = true; try { process.kill(pid, 0); } catch (e) { alive = false; }
    if (alive) { execFileSync('taskkill', ['/F', '/PID', String(pid)], { windowsHide: true, stdio: 'ignore' }); await sleep(1000); }
    fs.unlinkSync(PIDF); console.log(JSON.stringify({ closed: pid, forced: alive, runningAfter: running() })); return;
  }
  throw new Error('usage: start | check | time | close');
})().catch((e) => { console.error(e.message || e); process.exit(1); });

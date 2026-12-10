// coldrun.js (E, L321 item 2): the cold open timed by step, P's cold.js method (handback/p-l320-landing-P_2026-12-10_evidence/cold.js), on E's two
// release builds in turn: base.exe (p-l315-land c5932ffc3, before) and wt.exe (e-l321-fixes, after), ROUNDS of each, alternating, each started fresh
// and closed after. Never his installed hub. Refuses to start while acs.exe or any t180-track-builder runs (his game or his hub).
// Per run: spawn -> the world's first frame (DevTools port 9333, polled every 50 ms), its W.steps, firstFrameMs, restMs (the rest streamed), its stats,
// and, after the rest and SETTLE ms more, each of the first five slots' widest worn picture and whether it wears its full set (W.mapSide, after only).
// Car folder names never leave the page: steps, times, sizes and counts only. Writes coldrun_<iso>.json beside this script.
//   node coldrun.js [rounds] [before|after]   (one build only when named)
'use strict';
const { spawn, execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const DIR = __dirname, PORT = 9333, ROUNDS = +(process.argv[2] || 3), SETTLE = 4000;
const BUILDS = { before: path.join(DIR, 'base.exe'), after: path.join(DIR, 'wt.exe') };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const count = (img) => (execFileSync('tasklist', ['/FI', `IMAGENAME eq ${img}`, '/FO', 'CSV', '/NH'], { encoding: 'utf8', windowsHide: true }).match(new RegExp(img.replace('.', '\\.'), 'gi')) || []).length;

async function one(name) {
  if (count('acs.exe')) throw new Error('acs.exe runs: his game; no timing while it runs');
  if (count('t180-track-builder.exe')) throw new Error('a t180-track-builder runs: not started');
  const tSpawn = Date.now();
  const ch = spawn(BUILDS[name], [], { detached: true, stdio: 'ignore', env: { ...process.env, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${PORT}` } });
  ch.unref();
  const close = () => { try { execFileSync('taskkill', ['/PID', String(ch.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true }); } catch (e) { /* gone */ } };
  try {
    let tgt = null;
    for (let i = 0; i < 2400 && !tgt; i++) { try { tgt = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page' && /home\/index\.html/.test(t.url)); } catch (e) { /* not up */ } if (!tgt) await sleep(50); }
    if (!tgt) throw new Error('no hub page on the DevTools port in 120 s');
    const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('socket')); });
    let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
    const ev = async (expr) => { const d = await send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true });
      if (!d.result || d.result.exceptionDetails) throw new Error(`page: ${JSON.stringify(d.result).slice(0, 600)}`); return d.result.result.value; };
    let first = null; for (let i = 0; i < 480 && first == null; i++) { first = await ev(`const el = document.querySelector('t180-world'); return el && el.W ? el.W.firstFrameMs ?? null : null;`); if (first == null) await sleep(250); }
    if (first == null) throw new Error('no first frame in 120 s');
    const atFirst = await ev(`const W = document.querySelector('t180-world').W; return W.mapSide ? W.mapSide() : null;`);
    await ev(`const W = document.querySelector('t180-world').W; if (W.restDone) await Promise.race([W.restDone, new Promise((r) => setTimeout(r, 90000))]);`);
    await sleep(SETTLE);
    const page = await ev(`
      const el = document.querySelector('t180-world'), W = el.W, s = W.stats(), n = W.n, c = W.chosen();
      const slot = (d) => W.mapSide ? W.mapSide(((c + d) % n + n) % n) : null;
      return { steps: W.steps, firstFrameMs: W.firstFrameMs, restMs: W.restMs, slots: s.slots, loaded: s.loaded, sharp: s.sharp ?? null, texMB: s.texMB, decoded: s.decoded, bc: s.bc,
        sides: { chosen: slot(0), right1: slot(1), left1: slot(-1), right2: slot(2), left2: slot(-2) } };`);
    // after only: a glide to a car wearing its small copy (W.go: the world's own move; the hub's choice is not changed), timed until that
    // car wears its full pictures, beside the glide's own length (GLIDE: T1 0.5 s + 0.05 s a further slot, at most T_MAX 0.85 s); the car glided to is the first from two slots on that wears a 1024 copy, so a 4096 skin is swapped
    page.glide = await ev(`const W = document.querySelector('t180-world').W; if (!W.mapSide) return null;
      const c0 = W.chosen(), i = [...Array(W.n).keys()].map((k) => (c0 + 2 + k) % W.n).find((k) => { const m = W.mapSide(k); return !m.sharp && m.side === 1024; }); if (i === undefined) return { none: 'no car wearing a 1024 copy' }; const before = W.mapSide(i); const t0 = performance.now(); W.go(i);
      let ms = null; while (performance.now() - t0 < 5000) { const m = W.mapSide(i); if (m.sharp && m.side) { ms = +(performance.now() - t0).toFixed(1); break; } await new Promise((r) => setTimeout(r, 10)); }
      let landed = null; while (performance.now() - t0 < 5000) { if (!W.moving()) { landed = +(performance.now() - t0).toFixed(1); break; } await new Promise((r) => setTimeout(r, 10)); }
      return { before, sharpAfterMs: ms, glideLandedMs: landed, after: W.mapSide(i) };`);
    ws.close();
    const cars =(page.steps || []).find((x) => /^cars /.test(x.name));
    return { build: name, msSpawnToFirstFrameRead: Date.now() - tSpawn, firstFrameMs: page.firstFrameMs, carsStepMs: cars ? cars.ms : null, restMs: page.restMs,
      chosenAtFirstFrame: atFirst, ...page };
  } finally { close(); await sleep(1500); }
}

(async () => {
  const runs = [];
  for (let r = 0; r < ROUNDS; r++) for (const name of (process.argv[3] ? [process.argv[3]] : r % 2 ? ['after', 'before'] : ['before', 'after'])) { const x = await one(name); runs.push(x); console.log(JSON.stringify({ build: x.build, firstFrameMs: x.firstFrameMs, carsStepMs: x.carsStepMs, restMs: x.restMs, texMB: x.texMB })); }
  const med = (a) => { const s = a.filter((v) => v != null).sort((p, q) => p - q); return s.length ? s[s.length >> 1] : null; };
  const sum = Object.fromEntries(Object.keys(BUILDS).filter((b) => runs.some((x) => x.build === b)).map((b) => { const rs = runs.filter((x) => x.build === b);
    return [b, { n: rs.length, firstFrameMs: rs.map((x) => x.firstFrameMs), medianFirstFrameMs: med(rs.map((x) => x.firstFrameMs)), carsStepMs: rs.map((x) => x.carsStepMs), medianCarsStepMs: med(rs.map((x) => x.carsStepMs)),
      restMs: rs.map((x) => x.restMs), medianRestMs: med(rs.map((x) => x.restMs)), texMB: rs.map((x) => x.texMB) }]; }));
  const out = { at: new Date().toISOString(), rounds: ROUNDS, summary: sum, runs };
  fs.writeFileSync(path.join(DIR, `coldrun_${out.at.replace(/[:.]/g, '-')}.json`), JSON.stringify(out, null, 1));
  console.log(JSON.stringify(sum));
})().catch((e) => { console.error(e.message || e); process.exit(1); });

// bench.js (E, L320 ipc): MEASURE the world's file transfer two ways on E's own release build (C:/consonance-scratch/e-d707/target/release), never his
// installed hub. Refuses if any t180-track-builder runs. Spawns the build with the DevTools port 9334, waits for the world's first frame and its rest
// (so the world's own reads are over), then in the page, for ONE skin picture of the first T-180 car whose listing has a picture over 60 MB (and that
// car's kn5, as a second row):
//   invoke  window.__TAURI__.core.invoke('world_read', { path })  -> ArrayBuffer on the page thread (today's route)
//   worker  a worker fetches http://t180car.localhost/<encodeURIComponent(path)> -> arrayBuffer() inside the worker; the page gets back only its length
//   page    the same fetch on the page thread (for comparison only)
// ROUNDS rounds, the three routes interleaved (the order turned each round), each timed from the ask to the bytes in hand, and checked: same byte
// length on every route, and the first and last 64 KB equal (a sample hash, so the bytes are the same file, not a refusal's text).
// Paths and names never leave the page: kinds, bytes and ms only. Writes bench_<iso>.json beside this script; closes the build it started.
'use strict';
const { spawn, execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const DIR = __dirname, PORT = 9334, ROUNDS = 5;
const APP = 'C:/consonance-scratch/e-d707/target/release/t180-track-builder.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const running = () => (execFileSync('tasklist', ['/FI', 'IMAGENAME eq t180-track-builder.exe', '/FO', 'CSV', '/NH'], { encoding: 'utf8', windowsHide: true }).match(/t180-track-builder/gi) || []).length;

const PAGE = (rounds) => `
  const el = document.querySelector('t180-world'), home = el && el.home, inv = window.__TAURI__.core.invoke;
  if (!home) throw new Error('no world element with its home');
  const cars = home.state.cars || [];
  let pick = null;
  for (const c of cars) {
    const l = await inv('world_car', { path: [home.state.scan.acRoot.replace(/[\\\\/]+$/, ''), 'content', 'cars', c.id].join(String.fromCharCode(92)) });
    for (const files of Object.values(l.skins)) for (const f of files) {
      if (!/\\.dds$/i.test(f)) continue;
      const b = await inv('world_read', { path: f });
      if (b.byteLength > 60e6) { pick = { skin: f, kn5: l.kn5, skinBytes: b.byteLength }; break; }
    }
    if (pick) break;
  }
  if (!pick) throw new Error('no T-180 car with a skin picture over 60 MB (of ' + cars.length + ')');
  const url = (p) => 'http://t180car.localhost/' + encodeURIComponent(p);
  const W = new Worker(URL.createObjectURL(new Blob([\`
    self.onmessage = async (e) => { const t0 = performance.now();
      try { const r = await fetch(e.data.url); const b = await r.arrayBuffer(); const t1 = performance.now();
        if (!r.ok) throw new Error(r.status + ' ' + new TextDecoder().decode(b).slice(0, 200));
        const u = new Uint8Array(b), head = Array.from(u.subarray(0, 65536)), tail = Array.from(u.subarray(u.length - 65536));
        self.postMessage({ ok: true, bytes: b.byteLength, ms: t1 - t0, sum: [head, tail].map((a) => a.reduce((x, v, i) => (x * 31 + v + i) >>> 0, 7)) });
      } catch (err) { self.postMessage({ ok: false, message: String(err && err.message || err) }); } };\`], { type: 'text/javascript' })));
  const sum = (b) => { const u = new Uint8Array(b); return [Array.from(u.subarray(0, 65536)), Array.from(u.subarray(u.length - 65536))].map((a) => a.reduce((x, v, i) => (x * 31 + v + i) >>> 0, 7)); };
  const routes = {
    invoke: async (p) => { const t0 = performance.now(); const b = await inv('world_read', { path: p }); const t1 = performance.now(); return { bytes: b.byteLength, ms: t1 - t0, sum: sum(b) }; },
    worker: (p) => new Promise((res, rej) => { const t0 = performance.now(); W.onmessage = (e) => { const t1 = performance.now(); if (!e.data.ok) return rej(new Error('worker: ' + e.data.message)); res({ bytes: e.data.bytes, ms: t1 - t0, inWorkerMs: e.data.ms, sum: e.data.sum }); }; W.postMessage({ url: url(p) }); }),
    page: async (p) => { const t0 = performance.now(); const r = await fetch(url(p)); const b = await r.arrayBuffer(); const t1 = performance.now(); if (!r.ok) throw new Error('page: ' + r.status + ' ' + new TextDecoder().decode(b).slice(0, 200)); return { bytes: b.byteLength, ms: t1 - t0, sum: sum(b) }; },
  };
  const names = Object.keys(routes), out = {};
  for (const kind of ['skin', 'kn5']) {
    const p = pick[kind], rows = Object.fromEntries(names.map((n) => [n, []]));
    for (let i = 0; i < ${rounds}; i++) {
      const order = names.slice(i % names.length).concat(names.slice(0, i % names.length));
      for (const n of order) rows[n].push(await routes[n](p));
    }
    const all = names.flatMap((n) => rows[n]), same = all.every((r) => r.bytes === all[0].bytes && r.sum[0] === all[0].sum[0] && r.sum[1] === all[0].sum[1]);
    const med = (a) => { const s = a.slice().sort((x, y) => x - y); return s[s.length >> 1]; };
    out[kind] = { bytes: all[0].bytes, sameBytesOnEveryRoute: same,
      routes: Object.fromEntries(names.map((n) => { const ms = rows[n].map((r) => +r.ms.toFixed(1)); const m = med(ms);
        return [n, { msEach: ms, medianMs: m, medianMBps: +(all[0].bytes / 1e6 / (m / 1000)).toFixed(0), ...(n === 'worker' ? { inWorkerMsEach: rows[n].map((r) => +r.inWorkerMs.toFixed(1)) } : {}) }]; })) };
  }
  W.terminate();
  return { carsListed: cars.length, ...out };`;

(async () => {
  if (!fs.existsSync(APP)) throw new Error('no release build at ' + APP);
  const n = running(); if (n) { console.log(JSON.stringify({ refused: `t180-track-builder already running (${n}): not started` })); process.exit(4); }
  const ch = spawn(APP, [], { detached: true, stdio: 'ignore', env: { ...process.env, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${PORT}` } });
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
    await ev(`const el = document.querySelector('t180-world'); if (el && el.W && el.W.restDone) await Promise.race([el.W.restDone, new Promise((r) => setTimeout(r, 60000))]);`);
    await sleep(2000);
    const page = await ev(PAGE(ROUNDS));
    ws.close();
    const out = { at: new Date().toISOString(), app: 'E release build (e-l320ipc)', rounds: ROUNDS, firstFrameMs: first, ...page };
    fs.writeFileSync(path.join(DIR, `bench_${out.at.replace(/[:.]/g, '-')}.json`), JSON.stringify(out, null, 1));
    console.log(JSON.stringify(out));
  } finally { close(); }
})().catch((e) => { console.error(e.message || e); process.exit(1); });

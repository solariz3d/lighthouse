// D709 L320 landing (P): MEASURE ONLY the world's first five cars ("cars (5 first)", 2,106 ms on L320's first cold open), on the hub cold.js
// started (port 9333, live.pid). Adds one page script for THIS session only (Page.addScriptToEvaluateOnNewDocument), then reloads the page:
//   - window.__TAURI__.core.invoke wrapped: each call's command, start, end and the bytes it returned (an ArrayBuffer's length); never its args;
//   - window.Worker wrapped: each job posted to parse-worker.js, its kind, bytes, post time and answer time (one worker: jobs run one at a time).
// After the reload's first frame: the world's W.steps, and the summary of the calls and jobs inside the "cars (5 first)" step. Car paths and names
// never leave the page: commands, kinds, bytes and times only. A reload is warm (the OS file cache, the shader cache): its cars step is printed beside
// the cold 2,106 so the two can be compared. Writes cars_<iso>.json beside this script.
'use strict';
const fs = require('fs'), path = require('path');
const DIR = __dirname, PORT = 9333;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SRC = `(() => {
  const P = window.__probe = { inv: [], jobs: [] };
  const wrap = () => { const c = window.__TAURI__ && window.__TAURI__.core; if (!c || !c.invoke) return false; if (c.invoke.__p) return true;
    const orig = c.invoke; const w = function (cmd, args, opts) { const r = { cmd, s: performance.now() }; P.inv.push(r);
      return orig.call(this, cmd, args, opts).then((v) => { r.e = performance.now(); r.bytes = v && typeof v.byteLength === 'number' ? v.byteLength : null; return v; },
        (err) => { r.e = performance.now(); r.err = true; throw err; }); };
    w.__p = true; c.invoke = w; return true; };
  if (!wrap()) { const t = setInterval(() => { if (wrap()) clearInterval(t); }, 0); }
  const W0 = window.Worker;
  window.Worker = class extends W0 { constructor(u, o) { super(u, o); const url = String(u).split('/').pop(), mine = new Map();
    const post = this.postMessage.bind(this);
    this.postMessage = (m, t) => { if (m && m.id != null) { const j = { url, kind: m.kind, bytes: m.bytes && m.bytes.byteLength, s: performance.now() }; mine.set(m.id, j); P.jobs.push(j); } return post(m, t); };
    this.addEventListener('message', (e) => { const j = mine.get(e.data && e.data.id); if (j) j.e = performance.now(); }); } };
})();`;

(async () => {
  const tgt = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page' && /home\/index\.html/.test(t.url));
  if (!tgt) throw new Error('no hub page on the DevTools port');
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('socket')); });
  let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const d = await send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true });
    if (!d.result || d.result.exceptionDetails) throw new Error(`page: ${JSON.stringify(d.result).slice(0, 600)}`); return d.result.result.value; };
  await send('Page.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: SRC });
  await send('Page.reload', { ignoreCache: false });
  await sleep(1500);
  let st; for (let i = 0; i < 240; i++) { try { st = await ev(`const el = document.querySelector('t180-world'); return el && el.W ? el.W.firstFrameMs ?? null : null;`); } catch (e) { st = null; } if (st != null) break; await sleep(250); }
  if (st == null) throw new Error('no first frame after the reload in 60 s');
  const out = await ev(`
    const el = document.querySelector('t180-world'), W = el.W, P = window.__probe; if (!P) throw new Error('the probe script did not run');
    const r1 = (x) => +(+x).toFixed(1), steps = W.steps;
    // the step's window: it starts after the steps before it; read it off the world_car calls (the first car read is its first IPC)
    const cars = steps.find((s) => /^cars /.test(s.name)), carCalls = P.inv.filter((r) => r.cmd === 'world_car' || r.cmd === 'world_read');
    const s0 = Math.min(...carCalls.map((r) => r.s)), s1 = s0 + cars.ms;
    const inWin = (x) => x.s >= s0 - 1 && x.s <= s1;
    const reads = P.inv.filter((r) => r.cmd === 'world_read' && inWin(r)), lists = P.inv.filter((r) => r.cmd === 'world_car' && inWin(r));
    const jobs = P.jobs.filter(inWin);
    const union = (iv) => { const a = iv.map((x) => [x.s, x.e]).sort((p, q) => p[0] - q[0]); let t = 0, cs = -1, ce = -1; for (const [s, e] of a) { if (s > ce) { if (ce > cs) t += ce - cs; cs = s; ce = e; } else ce = Math.max(ce, e); } if (ce > cs) t += ce - cs; return r1(t); };
    // one worker: a job runs from max(its post, the last answer) to its answer
    let prev = 0; const run = jobs.slice().sort((a, b) => a.e - b.e).map((j) => { const st = Math.max(j.s, prev), r = { kind: j.kind, mb: r1(j.bytes / 1e6), waitMs: r1(st - j.s), runMs: r1(j.e - st) }; prev = j.e; return r; });
    const mb = (a) => r1(a.reduce((x, r) => x + (r.bytes || 0), 0) / 1e6);
    return { steps, firstFrameMs: W.firstFrameMs, carsStepMs: cars.ms, window: [r1(s0), r1(s1)],
      reads: { n: reads.length, mb: mb(reads), msEach: reads.map((r) => r1(r.e - r.s)), mbEach: reads.map((r) => r1((r.bytes || 0) / 1e6)), busyUnionMs: union(reads), lastEndAfterStart: r1(Math.max(...reads.map((r) => r.e)) - s0),
        mbPerSecEach: reads.map((r) => r.bytes ? r1(r.bytes / 1e6 / ((r.e - r.s) / 1000)) : null) },
      listings: { n: lists.length, busyUnionMs: union(lists) },
      worker: { n: jobs.length, mb: r1(jobs.reduce((x, j) => x + (j.bytes || 0), 0) / 1e6), runSumMs: r1(run.reduce((x, r) => x + r.runMs, 0)), waitSumMs: r1(run.reduce((x, r) => x + r.waitMs, 0)),
        lastAnswerAfterStart: r1(Math.max(...jobs.map((j) => j.e)) - s0), jobs: run },
      probeInvokes: P.inv.length, workers: [...new Set(P.jobs.map((j) => j.url))] };`);
  ws.close();
  fs.writeFileSync(path.join(DIR, `cars_${new Date().toISOString().replace(/[:.]/g, '-')}.json`), JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out));
})().catch((e) => { console.error(e.message || e); process.exit(1); });

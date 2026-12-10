// D709 (P): the cars step of the page as it stands (after carsprobe.js's reload): IPC from the resource entries (world_car/world_read, ipc.localhost),
// the parse jobs from window.__probe.jobs (carsprobe.js's Worker wrap). Commands, kinds, bytes and times only; no paths, no names. Writes cars_read_<iso>.json.
'use strict';
const fs = require('fs'), path = require('path');
(async () => {
  const tgt = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((t) => t.type === 'page' && /home\/index\.html/.test(t.url));
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  const d = await new Promise((r) => { ws.onmessage = (m) => r(JSON.parse(m.data)); ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { returnByValue: true, expression: `(() => {
    const el = document.querySelector('t180-world'), W = el.W, P = window.__probe, r1 = (x) => +(+x).toFixed(1);
    const cmd = (e) => e.name.replace(/^.*\\/([^/?#]+).*$/, '$1');
    const ipc = performance.getEntriesByType('resource').filter((e) => /ipc\\.localhost/.test(e.name)).map((e) => ({ cmd: cmd(e), s: e.startTime, e: e.responseEnd, ms: e.duration, body: e.decodedBodySize || 0, xfer: e.transferSize || 0 }));
    const cars = W.steps.find((s) => /^cars /.test(s.name)), cc = ipc.filter((x) => x.cmd === 'world_car' || x.cmd === 'world_read');
    const s0 = Math.min(...cc.map((x) => x.s)), s1 = s0 + cars.ms, inWin = (x) => x.s >= s0 - 1 && x.s <= s1;
    const reads = ipc.filter((x) => x.cmd === 'world_read' && inWin(x)), lists = ipc.filter((x) => x.cmd === 'world_car' && inWin(x));
    const jobs = (P ? P.jobs : []).filter(inWin);
    const union = (iv) => { const a = iv.map((x) => [x.s, x.e]).sort((p, q) => p[0] - q[0]); let t = 0, cs = 0, ce = -1; for (const [s, e] of a) { if (s > ce) { if (ce > cs) t += ce - cs; cs = s; ce = e; } else ce = Math.max(ce, e); } if (ce > cs) t += ce - cs; return r1(t); };
    let prev = 0; const run = jobs.slice().sort((a, b) => a.e - b.e).map((j) => { const st = Math.max(j.s, prev), r = { kind: j.kind, mb: r1(j.bytes / 1e6), postAt: r1(j.s - s0), waitMs: r1(st - j.s), runMs: r1(j.e - st), doneAt: r1(j.e - s0) }; prev = j.e; return r; });
    return { steps: W.steps, firstFrameMs: W.firstFrameMs, carsStepMs: cars.ms, s0: r1(s0),
      reads: { n: reads.length, busyUnionMs: union(reads), firstStartAt: r1(Math.min(...reads.map((x) => x.s)) - s0), lastEndAt: r1(Math.max(...reads.map((x) => x.e)) - s0),
        each: reads.sort((a, b) => a.s - b.s).map((x) => ({ at: r1(x.s - s0), ms: r1(x.ms), mb: r1(x.body / 1e6) })) },
      listings: { n: lists.length, busyUnionMs: union(lists), lastEndAt: r1(Math.max(...lists.map((x) => x.e)) - s0) },
      worker: { n: jobs.length, mb: r1(jobs.reduce((a, j) => a + (j.bytes || 0), 0) / 1e6), runSumMs: r1(run.reduce((a, r) => a + r.runMs, 0)), waitSumMs: r1(run.reduce((a, r) => a + r.waitMs, 0)),
        firstPostAt: run.length ? Math.min(...run.map((r) => r.postAt)) : null, lastDoneAt: run.length ? Math.max(...run.map((r) => r.doneAt)) : null, jobs: run },
      jobsAll: P ? P.jobs.length : null };
  })()` } })); });
  const v = d.result.result.value; ws.close();
  fs.writeFileSync(path.join(__dirname, `cars_read_${new Date().toISOString().replace(/[:.]/g, '-')}.json`), JSON.stringify(v, null, 1));
  console.log(JSON.stringify(v));
})().catch((e) => { console.error(e.message); process.exit(1); });

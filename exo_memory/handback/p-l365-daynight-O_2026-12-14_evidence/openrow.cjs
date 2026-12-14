// O L365 stage 1b (scratch): ONE open of the car park, timed (goto -> first frame drawn), and with --rebake the frames across a worker re-bake.
// Run only by timing.cjs, which holds the exclusive timing hold. E_TREE=<tree> node openrow.cjs <clock|-> [--rebake]   -> one JSON line
'use strict';
const { open, idle } = require('C:/consonance-scratch/e-l327/bench/bench.cjs');
const [clock, flag] = process.argv.slice(2);
(async () => {
  const before = await idle(); const t0 = Date.now();
  const o = await open(1707, 1040, 1.5, 'page.html', 1.5, clock && clock !== '-' ? `&solarClock=${encodeURIComponent(clock)}` : '');
  const ready = Date.now() - t0;
  try {
    const r = await o.page.evaluate(async (rb) => {
      const B = window.B; await B.settle(); const W = B.world.W; await W.sharpDone;
      const fr = (dt) => new Promise((res) => requestAnimationFrame(async (ts) => { const a = performance.now(); W.tick(dt); W.render(); await W.done(); res([ts, performance.now() - a]); }));
      for (let i = 0; i < 60; i++) await fr(1 / 60);
      const out = { steps: W.steps.map((s) => [s.name, Math.round(s.ms ?? 0)]), sky: W.solar && W.solar.sky ? W.solar.sky() : null };
      if (rb) {   // the frames across one re-bake: rAF to rAF (main-thread hitches between frames show here) and each frame's own work to the GPU's done
        const iv = [], work = []; let last = (await fr(1 / 60))[0]; const p = W.solar.rebake(); let n = 0;
        while ((W.solar.digest().fading || W.solar.digest().baking || n < 30) && n < 3000) { const [ts, ms] = await fr(1 / 60); iv.push(ts - last); work.push(ms); last = ts; n++; }
        for (let i = 0; i < 60; i++) { const [ts, ms] = await fr(1 / 60); iv.push(ts - last); work.push(ms); last = ts; }
        const st = (a) => { const s = [...a].sort((x, y) => x - y); return { n: a.length, max: +s[s.length - 1].toFixed(1), p99: +s[Math.floor(s.length * 0.99)].toFixed(1), med: +s[s.length >> 1].toFixed(1), over25: a.filter((x) => x > 25).length }; };
        out.rebake = { ok: await p, interval: st(iv), work: st(work) };
      }
      return out; }, flag === '--rebake');
    console.log(JSON.stringify({ tree: process.env.E_TREE, clock, readyMs: ready, gpuBefore: before, ...r, errs: o.errs.length }));
  } finally { await o.close(); }
})().catch((e) => { console.error(e && e.stack || e); process.exit(1); });

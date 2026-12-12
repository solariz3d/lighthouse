// C L338: the worst frame of each glide once every car has been lit once (the second lap round the ring), before and after. A frame = rAF start ->
// tick + render + the GPU's work done (E's L327 frame). Under the heavy-run exclusive hold (the caller's).   node hitch.cjs
'use strict';
const { open, idle } = require('./bench.cjs');
(async () => {
  for (const [label, tree] of [['before', 'C:/consonance-scratch/e-l327/wt'], ['after', 'C:/consonance-scratch/c-l338/meas']]) {
    process.env.E_TREE = tree; await idle(); const o = await open(1707, 1040, 1.5, 'page.html', 1.5, '');
    try {
      const r = await o.page.evaluate(async () => {
        const B = window.B; await B.settle(); const W = B.world.W;
        const fr = (dt) => new Promise((res) => requestAnimationFrame(async () => { const t0 = performance.now(); W.tick(dt); const t1 = performance.now(); W.render(); await W.done(); res([performance.now() - t0, t1 - t0]); }));
        const lap = async () => { const out = []; for (let m = 1; m <= W.n; m++) { W.go((W.chosen() + 1) % W.n); let worst = 0, worstTick = 0, k = 0; do { const [a, b] = await fr(1 / 144); worst = Math.max(worst, a); worstTick = Math.max(worstTick, b); } while (W.moving() && ++k < 3000); out.push([+worst.toFixed(1), +worstTick.toFixed(1)]); } return out; };
        await lap();                   // the first lap: every car lit once, its compiles paid
        return { n: W.n, lap2: await lap(), lap3: await lap() };
      });
      console.log(label, JSON.stringify(r), 'errs', o.errs.length);
    } finally { await o.close(); }
  }
})().catch((e) => { console.error(e && e.stack || e); process.exit(1); });

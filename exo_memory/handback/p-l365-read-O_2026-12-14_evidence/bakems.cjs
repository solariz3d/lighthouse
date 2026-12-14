// O L365 stage 0 (scratch): what the car park's sun bakes cost at open, read from timers patched into an uncommitted copy of
// solar_carpark.js in E_TREE (maps = the shadow, AO, low and planting maps, their blurs, the bounce grid and the two textures; bayVis = N bays x 27
// CPU sun tests; pmrem = the room's environment capture, CPU side of fromScene). E's L327 bench (page.html, headless, --mute-audio) unmodified.
// Not a GPU timing session: one ordinary heavy-run slot, three fresh pages.
'use strict';
require('C:/Consonance/lighthouse/consonance/tools/heavy-run.js').hold({ cmd: 'O L365 stage 0: the car park bake ms (3 headless pages)' });
const { open } = require('C:/consonance-scratch/e-l327/bench/bench.cjs');
(async () => {
  const rows = [];
  for (let k = 0; k < 3; k++) {
    const o = await open(1707, 1040, 1.5, 'page.html', 1.5);
    try {
      rows.push(await o.page.evaluate(async () => { const B = window.B; await B.settle(); const W = B.world.W;
        const r = (x) => Math.round(x * 10) / 10;
        return { ms: Object.fromEntries(Object.entries(window.__solarMs || {}).map(([k, v]) => [k, r(v)])), info: W.solar && W.solar.info && (({ rr, half, helix, leaves, cols }) => ({ rr, half, helix, leaves, cols }))(W.solar.info()),
          n: W.n, steps: W.steps.map((s) => [s.name, r(s.ms ?? s.dt ?? s.t ?? 0)]), title: document.title }; }));
      rows[k].errs = o.errs.length;
    } finally { await o.close(); }
  }
  console.log(JSON.stringify(rows, null, 1));
})().catch((e) => { console.error(e); process.exit(1); });

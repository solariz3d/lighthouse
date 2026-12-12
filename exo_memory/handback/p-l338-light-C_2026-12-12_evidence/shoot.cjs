// C L338 (scratch): one settled frame of the same car and view, before and after, at his window (1707 x 1040 CSS, page at 1.5), headless, under the
// heavy-run EXCLUSIVE hold; E's L334 shot (C:\consonance-scratch\e-l334\shoot.cjs) taken as it is, on my copy of E's bench (E's files untouched).
//   node shoot.cjs [angle]  -> shots/<label>.png (2560 x 1560 device px), shots/crop_<label>.png (E's lower-body rect), shots/shots.json
'use strict';
const fs = require('fs'), path = require('path');
require('C:/Consonance/lighthouse/consonance/tools/heavy-run.js').hold({ cmd: 'C L338 before/after stills: headless world on the one GPU', exclusive: true, timing: true });
const { open, idle, state } = require('./bench.cjs');
const SHOTS = [
  ['before', 'C:/consonance-scratch/e-l327/wt', ''],
  ['after', 'C:/consonance-scratch/c-l338/meas', ''],
  ['before-again', 'C:/consonance-scratch/e-l327/wt', ''],   // the null: the same tree shot twice
  ['after-quarter', 'C:/consonance-scratch/c-l338/meas', '&nomask&scale=0.25'],
  ['after-floorlit', 'C:/consonance-scratch/c-l338/meas', '&floorlit'],
  ['after-lights-only', 'C:/consonance-scratch/c-l338/meas', '&nomask'],
  ['after-final', 'C:/consonance-scratch/c-l338/meas', ''],
];
const CROP = { x: 540, y: 540, width: 660, height: 180 };   // E L334's lower-body rect (CSS px; 990 x 270 device px at 1.5)
const OUT = path.join(__dirname, 'shots');
(async () => {
  const angle = +process.argv[2] || 1.3, only = process.argv[3] ? process.argv[3].split(',') : null, rows = [];
  fs.mkdirSync(OUT, { recursive: true });
  for (const [label, tree, query] of SHOTS.filter(([l]) => !only || only.includes(l))) {
    process.env.E_TREE = tree;
    const s0 = await idle(); const o = await open(1707, 1040, 1.5, 'page.html', 1.5, query);
    try {
      const r = await o.page.evaluate(async (angle) => {
        const B = window.B; await B.settle(); const W = B.world.W;
        const fr = (dt) => new Promise((res) => requestAnimationFrame(async () => { W.tick(dt); W.render(); await W.done(); res(await W.renderer.resolveTimestampsAsync('render')); }));
        for (let i = 0; i < 60; i++) await fr(1 / 144);
        const c = W.chosen(); W.go((c + 1) % W.n); let k = 0; do { await fr(1 / 144); } while (W.moving() && ++k < 3000);
        W.go(c); k = 0; do { await fr(1 / 144); } while (W.moving() && ++k < 3000);
        for (let i = 0; i < 30; i++) await fr(1 / 144);
        const g = []; for (let i = 0; i < 60; i++) { W.turn(angle); g.push(await fr(0)); }
        g.sort((a, b) => a - b);
        return { chosen: W.chosen(), moving: W.moving(), gpuP50: +g[30].toFixed(2), gpuP95: +g[57].toFixed(2), ssrScale: W.E.ssrPass.resolutionScale, canvas: [B.world.querySelector('canvas').width, B.world.querySelector('canvas').height], title: document.title };
      }, angle);
      const f = path.join(OUT, `${label}.png`), fc = path.join(OUT, `crop_${label}.png`);
      await o.page.screenshot({ path: f }); await o.page.screenshot({ path: fc, clip: CROP });
      rows.push({ label, tree, query, angle, file: f, crop: fc, ...r, gate: s0, after: state(), errs: o.errs });
      console.log(`${label}: ${f} gpu p50 ${r.gpuP50} ms p95 ${r.gpuP95} ssr x${r.ssrScale} canvas ${r.canvas} moving ${r.moving} title ${r.title} errs ${o.errs.length}`);
    } finally { await o.close(); }
  }
  fs.writeFileSync(path.join(OUT, 'shots.json'), JSON.stringify(rows, null, 1));
})().catch((e) => { console.error(e && e.stack || e); process.exit(1); });

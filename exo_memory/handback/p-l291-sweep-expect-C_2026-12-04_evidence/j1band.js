// j1band.js (L291 sweep, pane C): #1's alpha in the sim (score3's pinned sim, the hold as built), from run 3's six lip states (every
// frame 0.02-0.04 s, averaged): the peak and the floor over 0.02-0.6 s and over 0.02-0.75 s (before run 3's hits), at each N.
'use strict';
const fs = require('fs');
const M = require('../run3/score3.js'), { flight } = require('../run3/dep/sim.js'), R = require('../run3/dep/road.js')(3646);
const D = Math.PI / 180, hold = (st) => 0.75 * (3.5 - st.alpha) - 0.2 * st.ad;
const Rr = 'C:/consonance-scratch/e-n23/runs/n23-run3', { A, C } = M.loadRec(Rr + '/rec');
const ps = M.j1Flights(A, C, M.parseAC(fs.readFileSync(Rr + '/after/changed/logs/custom_shaders_patch.log', 'utf8')), -2);
console.log(`run 3 at -2 (score3): record peaks ${ps.map((p) => p.recPeak.toFixed(2)).join(' ')}; sim ${ps.map((p) => p.simPeak.toFixed(2)).join(' ')}; offsets ${ps.map((p) => p.offset.toFixed(2)).join(' ')}`);
// the same starts score3 uses
const load = require('../hold/flights.js'), F = load(Rr + '/rec').filter((f) => Math.abs(f.row - 3634) <= 20);
for (const N of [-2, -1, 0, 1, 2, 3, 4]) {
  const r = F.map((f) => { const st = f.frames.filter((q) => q.t >= 0.02 - 1e-6 && q.t <= 0.04 + 1e-6 && isFinite(q.thd)); let pk6 = 0, fl6 = 0, pk75 = 0, fl75 = 0;
    for (const q of st) { const tr = flight({ lip: { vh: q.v * Math.cos(q.gam * D), vy: q.v * Math.sin(q.gam * D), alpha: q.alpha, thd: q.thd }, road: R, hold, N, slopeDeg: R.slopeDeg, merge: 2 }).tr;
      const w6 = tr.filter((z) => z.t <= 0.6 - q.t), w75 = tr.filter((z) => z.t <= 0.75 - q.t);
      pk6 += Math.max(...w6.map((z) => z.alpha)); fl6 += Math.min(...w6.map((z) => z.alpha)); pk75 += Math.max(...w75.map((z) => z.alpha)); fl75 += Math.min(...w75.map((z) => z.alpha)); }
    const n = st.length; return [pk6 / n, fl6 / n, pk75 / n, fl75 / n]; });
  const rng = (k) => `${Math.min(...r.map((x) => x[k])).toFixed(2)}..${Math.max(...r.map((x) => x[k])).toFixed(2)}`;
  console.log(`N ${String(N).padStart(2)}: to 0.6 s peak ${rng(0)} floor ${rng(1)} | to 0.75 s peak ${rng(2)} floor ${rng(3)}`); }

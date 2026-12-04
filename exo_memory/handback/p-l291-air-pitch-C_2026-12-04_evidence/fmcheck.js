// fmcheck.js: the chosen design (N -2, ref 3.5, kp 0.75, kd 0.2, edge 1.5) with the jet's main share fM at 0.3 / 0.45 / 0.6 (the
// 0.45 is inferred from c9 and the afterburner's 6,000 N x 0.6), over the lips and the grid. node fmcheck.js
'use strict';
const lips = require('./lips.js')(), { PLANT, flight, score } = require('./sim.js');
const hold = (st) => 0.75 * (3.5 - st.alpha) - 0.2 * st.ad;
const GRID = []; for (const m of [0.75, 1, 1.3]) for (const sh of [-1.5, 0, 1.5]) for (const jm of [0.7, 1, 1.2]) for (const tm of [0.06, 0.12]) for (const dth of [-8, 0, 8]) GRID.push({ m, sh, jm, tm, dth });
for (const fM of [0.3, 0.45, 0.6]) { let w = 0, f = 0, n = 0;
  for (const L of lips) for (const g of GRID) { const P = { ...PLANT, fM, m1: PLANT.m1 * g.m, a0Shift: g.sh, Jmax: PLANT.Jmax * g.jm, tauM: g.tm };
    const s = score(flight({ lip: { ...L.lip, thd: L.lip.thd + g.dth }, road: L.R, slopeDeg: L.R.slopeDeg, N: -2, P, hold, merge: 2 })); n++; if (s.inWin) w++; if (s.inFull) f++; }
  console.log(`fM ${fM}: window ${w}/${n} (${(100 * w / n).toFixed(1)}%), full ${f}/${n} (${(100 * f / n).toFixed(1)}%)`); }

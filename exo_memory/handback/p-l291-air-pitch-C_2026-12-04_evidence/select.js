// select.js: the design table. For each (N, ref, kp, kd, edge): the grid's in-band share on the window and on the full flight
// (run lips and his lips together), and at his lips with the nominal plant, the air time against his (sum of |T - his|).
// Ranked: full-flight share >= 0.90 first, then the smallest air-time error. node select.js
'use strict';
const lips = require('./lips.js')(), { PLANT, flight, score } = require('./sim.js');
const GRID = []; for (const m of [0.75, 1, 1.3]) for (const sh of [-1.5, 0, 1.5]) for (const jm of [0.7, 1, 1.2]) for (const tm of [0.06, 0.12]) for (const dth of [-8, 0, 8]) GRID.push({ m, sh, jm, tm, dth });
const out = [];
for (const N of [-2, -3]) for (const ref of [3, 3.5, 4]) for (const kp of [0.25, 0.5, 0.75, 1]) for (const kd of [0.05, 0.1, 0.2]) for (const edge of [1, 1.5]) {
  const hold = (st) => kp * (ref - st.alpha) - kd * st.ad; let w = 0, f = 0, n = 0, te = 0; const ts = [];
  for (const L of lips) for (const g of GRID) {
    const P = { ...PLANT, edge, m1: PLANT.m1 * g.m, a0Shift: g.sh, Jmax: PLANT.Jmax * g.jm, tauM: g.tm };
    const s = score(flight({ lip: { ...L.lip, thd: L.lip.thd + g.dth }, road: L.R, slopeDeg: L.R.slopeDeg, N, P, hold, merge: 2 })); n++; if (s.inWin) w++; if (s.inFull) f++;
  }
  for (const L of lips.filter((q) => q.set === 'his')) { const s = score(flight({ lip: L.lip, road: L.R, slopeDeg: L.R.slopeDeg, N, P: { ...PLANT, edge }, hold, merge: 2 })); te += s.capped ? 9 : Math.abs(s.T - L.his); ts.push(s.capped ? 'cap' : s.T.toFixed(2)); }
  out.push({ N, ref, kp, kd, edge, w: w / n, f: f / n, n, te, ts });
}
out.sort((a, b) => ((b.f >= 0.9) - (a.f >= 0.9)) || a.te - b.te);
for (const r of out.slice(0, 20)) console.log(`N ${r.N} ref ${r.ref} kp ${r.kp} kd ${r.kd} edge ${r.edge}: window ${(100 * r.w).toFixed(1)}% full ${(100 * r.f).toFixed(1)}% of ${r.n}; his lips T ${r.ts.join('/')} (his 1.64/0.65/1.57), sum |dT| ${r.te.toFixed(2)}`);

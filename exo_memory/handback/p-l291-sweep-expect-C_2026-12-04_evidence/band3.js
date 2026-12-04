// band3.js (L291 sweep, pane C): hold/nsweep.js's grid (162 per lip) and the hold as built (3.5, 0.75, 0.2, merge 2), at each N,
// broken out by jump (#3, #5, #6) and by lip set (run 1's own lips, his lips). Share in his band (-1.6..+5.6) from the lip to 0.4 s
// before contact (H1's window) and over the whole flight (H2's); and the nominal air time at his lips (H3). Same code as nsweep.js.
'use strict';
const lips = require('../hold/lips.js')(), { PLANT, flight, score, alpha0 } = require('../hold/sim.js');
const hold = (st) => 0.75 * (3.5 - st.alpha) - 0.2 * st.ad;
const GRID = []; for (const m of [0.75, 1, 1.3]) for (const sh of [-1.5, 0, 1.5]) for (const jm of [0.7, 1, 1.2]) for (const tm of [0.06, 0.12]) for (const dth of [-8, 0, 8]) GRID.push({ m, sh, jm, tm, dth });
for (const N of [-2, -1, 0, 1, 2, 3, 4]) {
  const c = {}; let lo = 0, hi = 0;
  for (const L of lips) for (const g of GRID) {
    const P = { ...PLANT, m1: PLANT.m1 * g.m, a0Shift: g.sh, Jmax: PLANT.Jmax * g.jm, tauM: g.tm };
    const s = score(flight({ lip: { ...L.lip, thd: L.lip.thd + g.dth }, road: L.R, slopeDeg: L.R.slopeDeg, N, P, hold, merge: 2 }));
    const k = (c[L.jump] = c[L.jump] || [0, 0, 0]); k[2]++; if (s.inWin) k[0]++; if (s.inFull) k[1]++;
    if (!s.inWin) { if (s.win[0] < -1.6) lo++; if (s.win[1] > 5.6) hi++; }
  }
  const tot = Object.values(c).reduce((a, k) => [a[0] + k[0], a[1] + k[1], a[2] + k[2]], [0, 0, 0]);
  const air = lips.filter((L) => L.set === 'his').map((L) => { const s = score(flight({ lip: L.lip, road: L.R, slopeDeg: L.R.slopeDeg, N, hold, merge: 2 })); return `${L.jump} ${s.capped ? 'cap' : s.T.toFixed(2)}/${L.his}`; });
  console.log(`N ${String(N).padStart(2)} (trim ${alpha0(N).toFixed(2)}): ` + ['#3', '#5', '#6'].map((j) => `${j} ${c[j][0]}/${c[j][2]} (${(100 * c[j][0] / c[j][2]).toFixed(1)}%) whole ${(100 * c[j][1] / c[j][2]).toFixed(1)}%`).join(' | ')
    + ` | all ${tot[0]}/${tot[2]} (${(100 * tot[0] / tot[2]).toFixed(1)}%) whole ${tot[1]}/${tot[2]} (${(100 * tot[1] / tot[2]).toFixed(1)}%) | out under the floor ${lo}, over the top ${hi} | air at his lips ${air.join(' ')}`);
}

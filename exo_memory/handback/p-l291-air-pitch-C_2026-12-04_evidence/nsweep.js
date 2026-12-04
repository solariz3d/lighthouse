// nsweep.js: the chosen hold (u = kp (ref - alpha) + kd thd; rule (b) bounded by the band, edge 1 deg) at each stabilizer value N,
// over the lips and the grid; with the nominal plant, contact time against his and the jet's time on. node nsweep.js ref kp kd
'use strict';
const lips = require('./lips.js')(), { PLANT, flight, score, alpha0 } = require('./sim.js');
const [ref, kp, kd] = process.argv.slice(2).map(Number);
const hold = (st) => kp * (ref - st.alpha) - kd * st.ad;
const GRID = []; for (const m of [0.75, 1, 1.3]) for (const sh of [-1.5, 0, 1.5]) for (const jm of [0.7, 1, 1.2]) for (const tm of [0.06, 0.12]) for (const dth of [-8, 0, 8]) GRID.push({ m, sh, jm, tm, dth });
for (const N of [6, 2, 0, -1, -2, -3, -4, -5, -6, -7, -8]) {
  const c = { run: [0, 0, 0], his: [0, 0, 0] };
  for (const L of lips) for (const g of GRID) {
    const P = { ...PLANT, m1: PLANT.m1 * g.m, a0Shift: g.sh, Jmax: PLANT.Jmax * g.jm, tauM: g.tm };
    const s = score(flight({ lip: { ...L.lip, thd: L.lip.thd + g.dth }, road: L.R, slopeDeg: L.R.slopeDeg, N, P, hold, merge: 2 }));
    const k = c[L.set]; k[2]++; if (s.inWin) k[0]++; if (s.inFull) k[1]++;
  }
  const nom = lips.map((L) => { const s = score(flight({ lip: L.lip, road: L.R, slopeDeg: L.R.slopeDeg, N, hold, merge: 2 })); return `${L.lab.split(' ').slice(0, 2).join(' ')} ${s.full.map((v) => v.toFixed(1)).join('..')} T ${s.capped ? 'cap' : s.T.toFixed(2)}/${L.his} jet ${s.jetS.toFixed(2)}`; });
  const tw = c.run[0] + c.his[0], tf = c.run[1] + c.his[1], tn = c.run[2] + c.his[2];
  console.log(`N ${String(N).padStart(2)} (alpha0 ${alpha0(N).toFixed(2).padStart(5)}): both ${tw}/${tn} (${(100 * tw / tn).toFixed(1)}%) window, ${tf}/${tn} (${(100 * tf / tn).toFixed(1)}%) full; run lips window ${c.run[0]}/${c.run[2]} full ${c.run[1]}/${c.run[2]} | his lips window ${c.his[0]}/${c.his[2]} full ${c.his[1]}/${c.his[2]}`);
  console.log('      ' + nom.join(' | '));
}

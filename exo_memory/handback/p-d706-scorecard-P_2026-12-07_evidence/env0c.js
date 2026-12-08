// env0c.js (pane P, D706): car0c's bound and plan as a module, from dump0c.js's JSON, the car's his_rate.csv and his_th.csv.
// boundAt(i, kmh, sgn): his envelope where the cell is covered (the table's own value), else the driver's formula, read from the
// dump's 5 km/h grid by linear interpolation. Run directly it checks itself against the driver (B's offline figures and the
// dump's off-grid samples of law.rBoundAt). Read only; numbers only.
'use strict';
const fs = require('fs'), path = require('path');
function load(planJson, carDir) {
  const P = JSON.parse(fs.readFileSync(planJson, 'utf8'));
  // JSON keeps no Infinity: the dump's inf (no bound on the row: air, or held to 700 km/h) comes back as null
  for (const r of P.rows) { if (r.hold === null) r.hold = Infinity; if (r.target === null) r.target = Infinity; }
  const D = path.join(carDir, 'data');
  const rate = fs.readFileSync(path.join(D, 't180_his_rate.csv'), 'utf8').trim().split(/\r?\n/).slice(1).map((l) => {
    const f = l.split(',').map(Number); return { bank: f[2], grade: f[3], rate: f.slice(4, 18).map((x) => (x >= 0 ? x : null)) }; });
  const his = fs.readFileSync(path.join(D, 't180_his_th.csv'), 'utf8').trim().split(/\r?\n/).slice(1).map((l) => {
    const [b, k, n] = l.split(',').map(Number); return n > 0 && k >= 60 ? k : null; });
  const bin = (i) => Math.floor((i - 1) / 10);
  const band = (kmh) => Math.floor(Math.max(kmh, 0) / 50);
  const covered = (i, kmh) => { const e = rate[bin(i)]; return !!e && e.rate[band(kmh)] != null; };
  // the driver's law.rBoundFormula, ported line for line (G 9.81, mass 850, suction <masked> N per m/s, 6 iterations, den floor 0.05);
  // checked against the dump's grid and samples when run directly
  const lut = fs.readFileSync(path.join(D, 'tire_lat_curve.lut'), 'utf8').split(/\r?\n/).map((l) => l.split('|').map(Number)).filter((p) => p.length === 2 && p.every(Number.isFinite));
  const muAt = (fz) => { if (fz <= lut[0][0]) return lut[0][1]; for (let k = 1; k < lut.length; k++) if (fz <= lut[k][0]) { const a = lut[k - 1], b = lut[k]; return a[1] + (b[1] - a[1]) * (fz - a[0]) / (b[0] - a[0]); } return lut[lut.length - 1][1]; };
  const formula = (i, kmh, sgn) => {
    const v = Math.max(kmh / 3.6, 0), e = rate[bin(i)];
    const bank = e ? e.bank * (sgn >= 0 ? 1 : -1) : 0, th = bank * Math.PI / 180, gp = 9.81 * Math.cos((e ? e.grade : 0) * Math.PI / 180);
    const c = Math.cos(th), s = Math.sin(th), d = 200 * v / 850;
    let N = gp * c + d, a = 0;
    for (let k = 0; k < 6; k++) { const mu = muAt(850 * N / 4); a = (mu * (gp * c + d) + gp * s) / Math.max(c - mu * s, 0.05); N = gp * c + a * s + d; }
    return Math.max(a, 0) / Math.max(v, 1); };
  const boundAt = (i, kmh, sgn) => { const e = rate[bin(i)], x = e && e.rate[band(kmh)]; return x != null ? x : formula(i, kmh, sgn); };
  const envAt = (i, kmh) => { const e = rate[bin(i)]; return e ? e.rate[band(kmh)] : null; };
  const row = (i) => P.rows[i - 1];
  return { P, rate, his, bin, band, covered, formula, boundAt, envAt, row, n: P.rows.length };
}
module.exports = { load };
if (require.main === module) {
  const [planJson, carDir] = process.argv.slice(2);
  const E = load(planJson, carDir);
  let his300 = 0, hold300 = 0, under = 0, hisRows = 0, minM = Infinity, ex = -Infinity, tgtRows = 0;
  for (let i = 1; i <= E.n; i++) { const r = E.row(i); if (r.target === Infinity) continue; tgtRows++; ex = Math.max(ex, r.target - r.hold);
    const h = E.his[E.bin(i)]; if (h != null) { hisRows++; if (r.hold < h) under++; if (h >= 300) { his300++; if (r.hold >= 300) hold300++; } }
    if (i >= 31 && i <= 631) minM = Math.min(minM, r.hold); }
  console.log(`rows with a target ${tgtRows}; target - holdable at most ${ex.toFixed(4)} km/h`);
  console.log(`his table 300+: ${his300} rows, holdable 300+ on ${hold300}; holdable under his table on ${under} of ${hisRows} (B: 6120, 5970, 821 of 7090)`);
  console.log(`after the merge, rows 31-631: holdable min ${minM.toFixed(2)}; target at row 193 ${E.row(193).target.toFixed(2)} (B: 300, 324)`);
  let worst = 0, wcov = 0, cov = 0;
  for (const [i, kmh, sg, v, c] of E.P.sample) { const m = E.boundAt(i, kmh, sg); const rel = Math.abs(m - v) / Math.max(v, 1e-9);
    if (c) { cov++; wcov = Math.max(wcov, rel); } else worst = Math.max(worst, rel); if (!!c !== E.covered(i, kmh)) throw new Error('covered mismatch at ' + i + ' ' + kmh); }
  let gw = 0; for (const [P_, sg] of [[E.P.formP, 1], [E.P.formN, -1]]) P_.forEach((g, b) => g.forEach((v, k) => { gw = Math.max(gw, Math.abs(E.formula(b * 10 + 1, k * 5, sg) - v) / Math.max(v, 1e-9)); }));
  console.log(`law.rBoundAt at ${E.P.sample.length} off-grid samples: covered ${cov} exact to ${wcov.toExponential(1)}; the formula's port within ${worst.toExponential(1)} (relative)`);
  console.log(`the port against the driver's whole grid (963 bins x 141 speeds x 2 signs): within ${gw.toExponential(1)} (relative)`);
}

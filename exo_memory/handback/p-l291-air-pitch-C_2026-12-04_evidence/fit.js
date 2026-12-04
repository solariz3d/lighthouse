// fit.js (L291 air pitch, pane C): least squares for the body's pitch acceleration in a flight,
//   thdd = s2*(m0 + m1*alpha) + kd*thd + kr*rpmd + kT*jet,   s = v/150, rpmd in krpm/s, jet = c8 (the jet throttle channel)
// on frames 0.05 s after the lip to 0.05 s before contact, |roll| < 25, ground ray > 3 m or no hit (-1), |alpha| < 30.
//   node fit.js <label>=<rec dir> ...      (each record fitted alone, then all together)
'use strict';
const load = require('./flights.js');
function lsq(X, y) { const n = X[0].length, A = Array.from({ length: n }, () => Array(n + 1).fill(0));
  for (let r = 0; r < X.length; r++) for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) A[i][j] += X[r][i] * X[r][j]; A[i][n] += X[r][i] * y[r]; }
  for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]];
    for (let r = 0; r < n; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c <= n; c++) A[r][c] -= f * A[i][c]; } }
  return A.map((row, i) => row[n] / row[i]); }
function rows(F) { const X = [], y = [], meta = [];
  for (const f of F) { const fr = f.frames;
    for (let q = 1; q < fr.length - 1; q++) { const p = fr[q];
      if (p.t < 0.05 || p.t > f.air - 0.05 || Math.abs(p.roll) >= 25 || !(p.ground > 3 || p.ground === -1) || Math.abs(p.alpha) >= 30 || !isFinite(p.thdd)) continue;
      const rpmd = (fr[q + 1].rpm - fr[q - 1].rpm) / 1000 / (fr[q + 1].t - fr[q - 1].t), s2 = (p.v / 150) ** 2;
      X.push([s2, s2 * p.alpha, p.thd, rpmd, p.c8]); y.push(p.thdd); meta.push({ f, p }); } }
  return { X, y, meta }; }
function report(lab, R) { if (R.X.length < 50) { console.log(lab, 'too few frames', R.X.length); return null; }
  const b = lsq(R.X, R.y); let ss = 0, st = 0; const my = R.y.reduce((a, v) => a + v, 0) / R.y.length;
  R.X.forEach((x, i) => { const e = R.y[i] - x.reduce((a, v, j) => a + v * b[j], 0); ss += e * e; st += (R.y[i] - my) ** 2; });
  const c8hi = R.X.filter((x) => x[4] > 0.3).length;
  console.log(`${lab}: frames ${R.X.length} (jet on ${c8hi}), flights ${new Set(R.meta.map((m) => m.f)).size}; m0 ${b[0].toFixed(1)}  m1 ${b[1].toFixed(2)} deg/s2 per s2 per deg  kd ${b[2].toFixed(2)} /s  kr ${b[3].toFixed(2)} deg/s2 per krpm/s  kT ${b[4].toFixed(1)} deg/s2 per unit c8  R2 ${(1 - ss / st).toFixed(3)}  rms ${Math.sqrt(ss / R.y.length).toFixed(1)}`);
  console.log(`   trim alpha (m0 + m1 a = 0): ${(-b[0] / b[1]).toFixed(2)} deg; at s = 1 (150 m/s, 540 km/h) the aero moment at alpha -1.6 / +5.6: ${(b[0] + b[1] * -1.6).toFixed(0)} / ${(b[0] + b[1] * 5.6).toFixed(0)} deg/s2; the jet at c8 0.47: ${(0.47 * b[4]).toFixed(0)} deg/s2, which moves the trim by ${(-0.47 * b[4] / b[1]).toFixed(2)} deg at s = 1 and ${(-0.47 * b[4] / b[1] / 1.239).toFixed(2)} at 601 km/h`);
  return b; }
const all = { X: [], y: [], meta: [] };
for (const a of process.argv.slice(2)) { const [lab, dir] = a.split('='); const R = rows(load(dir)); report(lab, R); all.X.push(...R.X); all.y.push(...R.y); all.meta.push(...R.meta); }
report('ALL', all);

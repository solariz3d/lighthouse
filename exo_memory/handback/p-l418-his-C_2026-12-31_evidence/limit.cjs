// The most speed each row of a line allows with the nose wide out: node limit.cjs <line folder> [share, 1] > limit.csv
// A row's speeds that hold may be a band: on a wall the car slides down when slow. The top of the highest band is taken; `least` is its foot, 0 where slow is fine.
const { road, dot, cr, unit, G } = require('./his_lib.cjs'); if (!process.argv[2]) { console.error('node limit.cjs <line folder> [share]'); process.exit(2); }
const R = road(process.argv[2], null), n = R.n, w = (k) => ((k % n) + n) % n, c = +(process.argv[3] || 1), SM = 8, W = 20, air = (v) => 0.17 * v + 0.0009 * v * v;
const MU = [[2, 1.2], [4, 1.05], [6, 1.02], [8, .96], [10.5, .87], [14, .78], [19, .66], [40, .4]], mu = (p) => { if (p <= 2) return 1.2; for (let i = 1; i < MU.length; i++) if (p < MU[i][0]) { const [a, x] = MU[i - 1], [b, y] = MU[i]; return x + (y - x) * (p - a) / (b - a); } return .4; };
const Q = R.P.map((_, i) => { const o = [0, 0, 0]; let t = 0; for (let k = -W; k <= W; k++) { const g = Math.exp(-k * k / 2 / SM / SM); t += g; for (let j = 0; j < 3; j++) o[j] += g * R.P[w(i + k)][j]; } return o.map((x) => x / t); });
console.log('row,limit_kmh,least_kmh'); let none = 0;
for (let i = 0; i < n; i++) { const a = Q[w(i - 5)], b = Q[w(i + 5)], d = (p, q) => unit([0, 1, 2].map((j) => q[j] - p[j])), T = d(a, b), x = d(a, Q[i]), y = d(Q[i], b), K = [0, 1, 2].map((j) => (y[j] - x[j]) / 5), U = R.U[i], L = unit(cr(U, T));
  const ok = (v) => { const p = v * v * dot(K, U) + U[1] * G + air(v); return p < 1 ? null : Math.abs(v * v * dot(K, L) + L[1] * G) <= c * mu(p / G) * p; };   // null: no weight on the wheels, says nothing
  let v = 160; while (v >= 20 && ok(v) === false) v--; let lo = v; while (lo >= 20 && ok(lo) !== false) lo--;
  if (v < 20) { none++; v = 20; } console.log(i + ',' + (v * 3.6).toFixed(0) + ',' + (lo >= 20 ? ((lo + 1) * 3.6).toFixed(0) : 0)); }
console.error('rows that hold at no speed: ' + none);

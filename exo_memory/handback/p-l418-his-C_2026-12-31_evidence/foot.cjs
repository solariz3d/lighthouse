// Can one rule say when the player's foot leaves the floor? What the road ahead allows at a wide nose, and how hard one must slow to meet it.
const { drives, med, dot, cr, unit, G } = require('./his_lib.cjs'), fs = require('fs');
const LINE = 'C:/consonance-scratch/l416-base/lines', D = drives('C:/consonance-scratch/lib-s125/his_1230', LINE, null), R = D.R, n = R.n, w = (k) => ((k % n) + n) % n;
const air = (v) => 0.17 * v + 0.0009 * v * v, MU = [[2, 1.2], [4, 1.05], [6, 1.02], [8, .96], [10.5, .87], [14, .78], [19, .66], [40, .4]], mu = (p) => { if (p <= MU[0][0]) return MU[0][1]; for (let i = 1; i < MU.length; i++) if (p < MU[i][0]) { const [a, x] = MU[i - 1], [b, y] = MU[i]; return x + (y - x) * (p - a) / (b - a); } return .4; };
// the line's bend, evened over SM metres
function bend(SM) { const W = Math.round(2.5 * SM), g = []; for (let k = -W; k <= W; k++) g.push(Math.exp(-k * k / 2 / SM / SM)); const Q = R.P.map((_, i) => { const o = [0, 0, 0]; let t = 0; for (let k = -W; k <= W; k++) { const q = R.P[w(i + k)], c = g[k + W]; t += c; for (let j = 0; j < 3; j++) o[j] += c * q[j]; } return o.map((x) => x / t); });
  return Q.map((q, i) => { const a = Q[w(i - 5)], b = Q[w(i + 5)], T = unit([0, 1, 2].map((j) => b[j] - a[j])), t1 = unit([0, 1, 2].map((j) => q[j] - a[j])), t2 = unit([0, 1, 2].map((j) => b[j] - q[j])), K = [0, 1, 2].map((j) => (t2[j] - t1[j]) / 5), U = R.U[i], L = unit(cr(U, T)); return { l: dot(K, L), n: dot(K, U), gl: L[1] * G, gn: U[1] * G, s: T[1] }; }); }
const B = bend(+(process.env.SM || 8));
const lim = (c) => B.map((b) => { for (let v = 20; v < 160; v += 1) { const p = v * v * b.n + b.gn + air(v); if (p < 1) { continue; } const s = Math.abs(v * v * b.l + b.gl); if (s > c * mu(p / G) * p) return v; } return 160; });
module.exports = { D, R, B, lim, mu, air, w };
if (require.main !== module) return;
// how hard he slows: on the brake; foot off only; by slide
const mine = (d, s) => d.f === '044329' && s.t > 18.8 && s.t < 120.1, all = D.out.flatMap((d) => d.S.filter((s) => s.ok && !s.air && s.load > .5).map((s) => (s.lap = mine(d, s), s)));
for (const [nm, f] of [['brake full', (s) => s.brake > .9], ['foot off, no brake', (s) => s.gas < .05 && s.brake < .05], ['foot flat', (s) => s.gas > .95 && s.brake < .02]]) for (const [a, b] of [[0, 12], [12, 30], [30, 60]]) { const z = all.filter((s) => f(s) && Math.abs(s.slide) >= a && Math.abs(s.slide) < b); console.log(nm, `nose ${a}-${b}`, z.length, 'slows m/s2, quarters', [.25, .5, .75].map((p) => med(z.map((s) => -s.along * G), p).toFixed(1)).join(' ')); }
// his speed beside the limit, where the limit is a low place
const V = lim(1), low = []; for (let i = 0; i < n; i++) { if (V[i] < 125) { let m = true; for (let k = -60; k <= 60; k++) if (V[w(i + k)] < V[i] || (V[w(i + k)] === V[i] && k < 0)) m = false; if (m) low.push(i); } }
console.log('places that hold the speed down', low.length); for (const i of low) { const q = D.out.map((d) => d.S.filter((s) => s.ok && Math.abs(s.k - i) < 4 && !s.air)).filter((z) => z.length).map((z) => med(z.map((s) => s.kmh))), h = all.filter((s) => s.lap && Math.abs(s.k - i) < 4); console.log(String(i).padStart(5), 'limit', (V[i] * 3.6).toFixed(0), '| the lap', h.length ? med(h.map((s) => s.kmh)).toFixed(0) : '-', '| all drives', q.length, med(q, .1).toFixed(0), med(q).toFixed(0), med(q, .9).toFixed(0)); }

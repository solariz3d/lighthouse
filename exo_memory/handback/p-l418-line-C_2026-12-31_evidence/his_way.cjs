// The same sum over our line and over the player's own way: is it the line that asks too much, or the hold that is set too small?
//   node his_way.cjs [metres the way is evened over, 8]
// Same road, same up, same hold, same speed (his) for both. Only the way differs.
const { drives, med, dot, cr, unit, G } = require('C:/consonance-scratch/c-l405-rec/exo_memory/handback/p-l418-his-C_2026-12-31_evidence/his_lib.cjs');
const SM = +(process.argv[2] || 8), LINE = process.env.LINE;
const D = drives('C:/consonance-scratch/lib-s125/his_1230', LINE, null), R = D.R, n = R.n;
const S = D.out.find((d) => d.f === '044329').S.filter((s) => s.t > 18.8 && s.t < 120.1 && s.k >= 0);
const air = (v) => 0.17 * v + 0.0009 * v * v, MU = [[2, 1.2], [4, 1.05], [6, 1.02], [8, .96], [10.5, .87], [14, .78], [19, .66], [40, .4]];
const mu = (p) => { if (p <= 2) return 1.2; for (let i = 1; i < MU.length; i++) if (p < MU[i][0]) { const [a, x] = MU[i - 1], [b, y] = MU[i]; return x + (y - x) * (p - a) / (b - a); } return .4; };
// a way as points {p, row, v}: laid out anew at one metre, evened, bent
function way(pts) {
  const at = [0]; for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(...pts[i].p.map((x, j) => x - pts[i - 1].p[j])));
  const m = Math.floor(at[at.length - 1]), P = [], row = [], v = []; let i = 0;
  for (let s = 0; s <= m; s++) { while (i < pts.length - 2 && at[i + 1] < s) i++; const f = Math.min(1, Math.max(0, (s - at[i]) / (at[i + 1] - at[i] || 1))), a = pts[i], b = pts[i + 1];
    P.push(a.p.map((x, j) => x + (b.p[j] - x) * f)); row.push(f < .5 ? a.row : b.row); v.push(a.v === undefined ? undefined : a.v + (b.v - a.v) * f); }
  const W = Math.round(2.5 * SM), Q = P.map((_, c) => { const o = [0, 0, 0]; let t = 0; for (let k = -W; k <= W; k++) { const q = P[Math.max(0, Math.min(m, c + k))], g = Math.exp(-k * k / 2 / SM / SM); t += g; for (let j = 0; j < 3; j++) o[j] += g * q[j]; } return o.map((x) => x / t); });
  return Q.map((q, c) => { const a = Q[Math.max(0, c - 5)], b = Q[Math.min(m, c + 5)], d = (x, y) => unit([0, 1, 2].map((j) => y[j] - x[j])), T = d(a, b), x = d(a, q), y = d(q, b), K = [0, 1, 2].map((j) => (y[j] - x[j]) / 5), U = R.U[row[c]], L = unit(cr(U, T));
    const used = (u) => { const p = u * u * dot(K, U) + U[1] * G + air(u); return p < 1 ? null : Math.abs(u * u * dot(K, L) + L[1] * G) / (mu(p / G) * p); };
    let lim = 160; while (lim >= 20 && used(lim) > 1) lim--; return { row: row[c], v: v[c], used, lim: lim * 3.6 }; });
}
const vAt = new Array(n); for (const s of S) if (s.V) vAt[s.k] = s.V; let z = S.find((s) => s.V).V; for (let k = 0; k < n; k++) if (vAt[k] === undefined) vAt[k] = z; else z = vAt[k];
const ours = way(R.P.map((p, k) => ({ p, row: k, v: vAt[k] }))), his = way(S.map((s) => ({ p: [s.x, s.y, s.z], row: s.k, v: s.V || vAt[s.k] })));
const bends = [420, 1774, 2275, 2914, 3511, 3843, 5022, 5766, 6159, 6363, 6642, 6926, 7705, 8227, 8626];
console.log(`evened over ${SM} m, samples ${S.length}, his way ${his.length} m, our line ${ours.length} m`);
console.log('row   | his km/h | least limit: our line, his way | most used at his speed: our line, his way | he stands off our line, m');
const A = [], B = [], C = [];
for (const r of bends) { const near = (w) => w.filter((q) => Math.abs(q.row - r) <= 40), most = (w) => med(near(w).map((q) => q.used(q.v)).filter((x) => x !== null), .9), lo = (w) => med(near(w).map((q) => q.lim), .1), m = S.filter((s) => Math.abs(s.k - r) <= 40 && s.ok);
  const a = most(ours), b = most(his), la = lo(ours), lb = lo(his); A.push(a); B.push(b); C.push(lb / la);
  console.log(String(r).padEnd(5), '|', (med(near(his).map((q) => q.v)) * 3.6).toFixed(0), '|', la.toFixed(0), lb.toFixed(0), '|', a.toFixed(2), b.toFixed(2), '|', med(m.map((s) => s.off), .1).toFixed(1), 'to', med(m.map((s) => s.off), .9).toFixed(1)); }
const over = (x) => x.filter((y) => y > 1.05).length;
console.log('middle used: our line', med(A).toFixed(2), 'his way', med(B).toFixed(2), '| over 1.05:', over(A), over(B), 'of', bends.length, '| limit his way / our line, middle', med(C).toFixed(3), 'quarters', med(C, .25).toFixed(3), med(C, .75).toFixed(3));
// can the sum be trusted: push across worked out from his way beside the push his car felt
const felt = S.filter((s) => s.ok && !s.air && s.load > .5 && s.need > 1), E = []; for (const s of felt) { const q = his.reduce((m, x) => (Math.abs(x.row - s.k) < Math.abs(m.row - s.k) ? x : m), his[0]); const p = s.load * G + air(s.V), f = s.need * G / (mu(p / G) * p), u = q.used(s.V); if (u !== null) E.push(u / f); }
console.log('worked out / felt, his way, middle and quarters', med(E).toFixed(2), med(E, .25).toFixed(2), med(E, .75).toFixed(2), 'of', E.length);

// The player's recordings as moments on the road: what the car did, what the road gave, what foot and stick did.
//   require('./his_lib.cjs').drives(<folder of tsv>, <line folder>, <sections.json with the road's edges, or null>)
const fs = require('fs'), path = require('path'), G = 9.81;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const h = Math.hypot(...a) || 1; return a.map((x) => x / h); };
const rd = (f) => fs.readFileSync(f, 'utf8').trim().split(/\r?\n/).slice(1).map((l) => l.split(',').map(Number));
const med = (z, p = 0.5) => { const q = z.filter(Number.isFinite).sort((a, b) => a - b); return q.length ? q[Math.min(q.length - 1, Math.floor(q.length * p))] : NaN; };
function road(dir, edges) {
  const f = (w) => path.join(dir, fs.readdirSync(dir).find((x) => x.startsWith(`t180_${w}_`)));
  const P = rd(f('profile')).map((r) => r.slice(1, 4)), n = P.length, up = new Array(n).fill(null);
  for (const r of rd(f('up'))) if (Math.hypot(r[1], r[2], r[3]) > 0.5) up[(r[0] - 1 + n) % n] = unit(r.slice(1, 4));
  const U = up.map((u, i) => { for (let d = 0; d < n && !u; d++) u = up[(i + d) % n] || up[(i - d + n) % n]; return u; });
  const cell = new Map(), key = (x, z) => `${Math.floor(x / 20)},${Math.floor(z / 20)}`;
  P.forEach((p, i) => { const k = key(p[0], p[2]); if (!cell.has(k)) cell.set(k, []); cell.get(k).push(i); });
  const E = new Array(n).fill(null);
  if (edges) { const S = JSON.parse(fs.readFileSync(edges, 'utf8')).filter((s) => s.edge); for (const s of S) for (let k = s.row; k < s.row + 5 && k <= n; k++) E[k - 1] = s.edge; }
  const find = (q, last) => { let m = 1e9, b = -1; if (last >= 0) for (let i = last - 30; i < last + 60; i++) { const k = (i % n + n) % n, d = Math.hypot(q[0] - P[k][0], q[1] - P[k][1], q[2] - P[k][2]); if (d < m) { m = d; b = k; } }
    if (m > 15) { m = 1e9; b = -1; const cx = Math.floor(q[0] / 20), cz = Math.floor(q[2] / 20); for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) for (const k of cell.get(`${cx + a},${cz + c}`) || []) { const d = Math.hypot(q[0] - P[k][0], q[1] - P[k][1], q[2] - P[k][2]); if (d < m) { m = d; b = k; } } }
    return m > 25 ? [-1, m] : [b, m]; };
  return { P, U, E, n, find };
}
function drives(dir, line, edges) {
  const R = road(line, edges), out = [];
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.tsv')).sort()) {
    let c = null; const S = [], air = [];
    for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) { const p = l.split('\t');
      if (p[0] === 'H' && p[1] === 'cols_S') c = p[2].split(',');
      if (p[0] === 'S' && c && p.length >= c.length) { const s = {}; c.forEach((k, i) => s[k] = +p[1 + i]); if (!S.length || s.t > S[S.length - 1].t + 0.005) S.push(s); }
      if (p[0] === 'F' && p[p.length - 1] === '1') air.push(+p[1]); }
    if (S.length < 40) continue;
    const A = new Set(air.map((t) => Math.round(t * 50))); let last = -1;
    if (S[0].vx === undefined) for (let i = 0; i < S.length; i++) { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], d = b.t - a.t; S[i].vx = (b.x - a.x) / d; S[i].vy = (b.y - a.y) / d; S[i].vz = (b.z - a.z) / d; }
    const W = S[1].t - S[0].t > 0.06 ? 2 : 4;
    for (let i = 0; i < S.length; i++) { const s = S[i], q = [s.x, s.y, s.z]; const [k, m] = R.find(q, last); last = k; s.k = k; s.air = A.has(Math.round(s.t * 50)); if (k < 0) continue;
      const v = [s.vx, s.vy, s.vz], V = Math.hypot(...v); s.V = V; if (V < 15 || i < W || i >= S.length - W) continue;
      const U = R.U[k]; if (!U) continue; const vp = v.map((x, j) => x - dot(v, U) * U[j]), T = unit(vp), L = cr(U, T);   // L: to one hand across the way
      let tm = 0, am = [0, 0, 0]; const z = S.slice(i - W, i + W + 1); if (z[z.length - 1].t - z[0].t > 0.5) continue; for (const p of z) tm += p.t; tm /= z.length; let den = 0; for (const p of z) { den += (p.t - tm) ** 2; am[0] += (p.t - tm) * p.vx; am[1] += (p.t - tm) * p.vy; am[2] += (p.t - tm) * p.vz; } const acc = am.map((x) => x / den), g = [acc[0], acc[1] + G, acc[2]];
      s.load = dot(g, U) / G; s.side = dot(g, L) / G; s.turn = dot(acc, L) / G; s.along = dot(acc, T) / G; s.need = Math.abs(s.side); s.bank = Math.asin(Math.max(-1, Math.min(1, -L[1] * -Math.sign(s.turn) * -1))) * 57.3;
      s.grade = Math.asin(T[1]) * 57.3; if (s.lx !== undefined) { const N = [s.lx, s.ly, s.lz]; s.slide = Math.atan2(dot(N, L), dot(N, T)) * 57.3; }
      const off = [0, 1, 2].map((j) => q[j] - R.P[k][j]); s.off = dot(off, L); s.edge = R.E[k]; s.ok = true; }
    out.push({ f: f.slice(11, 17), S });
  }
  return { R, out };
}
module.exports = { drives, road, med, dot, cr, unit, G };

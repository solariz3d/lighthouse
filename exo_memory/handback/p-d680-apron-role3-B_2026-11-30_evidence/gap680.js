// gap680.js (pane B, D680 role 3): how far is the preview's underside from the page's exported one, in metres? For every preview UNDERSKIN_ vertex (edgejob.runJob,
// untextured, the dense skin) the distance to the nearest triangle of the page kn5's UNDERSKIN_ meshes (the light hull's thinned skin, asphalt set); grid of 4 m cells,
// each export triangle entered in every cell its box meets, the search widened ring by ring until a found distance is inside the searched radius.
// Prints the distribution (max, p99, p90, median, share over 1 mm / 1 cm) and the main s... no: the world point of the worst, rounded to 10 m, for a picture. Numbers only.
//   node gap680.js <tree> <kn5dir> <t02>
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const [T, KD, F] = process.argv.slice(2);
const R = (p) => require(path.join(T, p));
const D = R('src/core/document.js'), J = R('app/preview/edgejob.js'), { readScene } = R('src/lookmatch/kn5scene.js');
const ex = readScene(fs.readFileSync(path.join(KD, 'page.kn5'))).meshes.filter((m) => /^UNDERSKIN_/.test(m.name));
const pv = J.runJob({ doc: D.parse(fs.readFileSync(F, 'utf8')) }).chunks.filter((c) => c.cls === 'UNDERSKIN_');
const C = 4, grid = new Map(), tri = [];
const cell = (x) => Math.floor(x / C);
for (const m of ex) { const P = m.pos, I = m.idx; for (let t = 0; t < I.length; t += 3) {
  const a = [P[I[t] * 3], P[I[t] * 3 + 1], P[I[t] * 3 + 2]], b = [P[I[t + 1] * 3], P[I[t + 1] * 3 + 1], P[I[t + 1] * 3 + 2]], c = [P[I[t + 2] * 3], P[I[t + 2] * 3 + 1], P[I[t + 2] * 3 + 2]];
  const id = tri.push([a, b, c]) - 1;
  const lo = [0, 1, 2].map((d) => cell(Math.min(a[d], b[d], c[d]))), hi = [0, 1, 2].map((d) => cell(Math.max(a[d], b[d], c[d])));
  for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) { const k = `${x},${y},${z}`; let l = grid.get(k); if (!l) grid.set(k, l = []); l.push(id); }
} }
const sub = (u, v) => [u[0] - v[0], u[1] - v[1], u[2] - v[2]], dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
function ptTri(p, [a, b, c]) {   // Ericson, Real-Time Collision Detection 5.1.5
  const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a), d1 = dot(ab, ap), d2 = dot(ac, ap);
  const at = (u, v, w) => [a[0] * u + b[0] * v + c[0] * w, a[1] * u + b[1] * v + c[1] * w, a[2] * u + b[2] * v + c[2] * w];
  let q;
  if (d1 <= 0 && d2 <= 0) q = a; else {
    const bp = sub(p, b), d3 = dot(ab, bp), d4 = dot(ac, bp);
    if (d3 >= 0 && d4 <= d3) q = b; else {
      const vc = d1 * d4 - d3 * d2;
      if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); q = at(1 - v, v, 0); } else {
        const cp = sub(p, c), d5 = dot(ab, cp), d6 = dot(ac, cp);
        if (d6 >= 0 && d5 <= d6) q = c; else {
          const vb = d5 * d2 - d1 * d6;
          if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); q = at(1 - w, 0, w); } else {
            const va = d3 * d6 - d5 * d4;
            if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); q = at(0, 1 - w, w); } else {
              const den = 1 / (va + vb + vc), v = vb * den, w = vc * den; q = at(1 - v - w, v, w);
            } } } } } }
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}
const ds = []; let worst = 0, worstAt = null;
for (const ch of pv) { const P = ch.positions; for (let i = 0; i < P.length / 3; i++) {
  const p = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], c0 = p.map(cell); let best = Infinity;
  for (let r = 0; r <= 6 && !(best <= (r - 1) * C && r > 0); r++) {
    for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) for (let z = -r; z <= r; z++) { if (Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) !== r) continue; for (const id of grid.get(`${c0[0] + x},${c0[1] + y},${c0[2] + z}`) || []) { const d = ptTri(p, tri[id]); if (d < best) best = d; } }
  }
  ds.push(best); if (best > worst) { worst = best; worstAt = p.map((v) => Math.round(v / 10) * 10); }
} }
ds.sort((a, b) => a - b);
const q = (f) => ds[Math.min(ds.length - 1, Math.floor(f * ds.length))];
console.log(JSON.stringify({ previewVertices: ds.length, exportTriangles: tri.length, maxM: worst, p99M: q(0.99), p90M: q(0.9), medianM: q(0.5), over1mm: ds.filter((d) => d > 1e-3).length, over1cm: ds.filter((d) => d > 1e-2).length, over2cm: ds.filter((d) => d > 2e-2).length, worstNear10m: worstAt }));

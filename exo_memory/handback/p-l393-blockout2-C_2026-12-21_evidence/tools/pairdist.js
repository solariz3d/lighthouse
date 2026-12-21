// a second read of a seam on the exported glb (not seams.py): the least distance from selected vertices of mesh A to mesh B's triangles
const fs = require('fs'); const { readHub } = require('C:/consonance-scratch/c-l393-blockout/blender/hub/check.js');
const [glb, A, B, rLo, rHi] = process.argv.slice(2); const m = readHub(fs.readFileSync(glb));
const a = m.find((x) => x.name === A), b = m.find((x) => x.name === B);
function ptTri(p, A, B, C) { const s = (u, v) => [u[0]-v[0], u[1]-v[1], u[2]-v[2]], d = (u, v) => u[0]*v[0]+u[1]*v[1]+u[2]*v[2], x = (u, v) => [u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]];
  const n = x(s(B, A), s(C, A)), nn = d(n, n); if (nn > 0) { const t = d(s(p, A), n) / nn, q = [p[0]-n[0]*t, p[1]-n[1]*t, p[2]-n[2]*t]; if ([[A, B], [B, C], [C, A]].every(([u, v]) => d(x(s(v, u), s(q, u)), n) >= 0)) return Math.abs(t) * Math.sqrt(nn); }
  const seg = (u, v) => { const e = s(v, u), L = d(e, e), k = L ? Math.max(0, Math.min(1, d(s(p, u), e) / L)) : 0; return Math.hypot(p[0]-u[0]-e[0]*k, p[1]-u[1]-e[1]*k, p[2]-u[2]-e[2]*k); };
  return Math.min(seg(A, B), seg(B, C), seg(C, A)); }
const tris = []; for (let t = 0; t < b.I.length; t += 3) tris.push([0, 1, 2].map((k) => [b.P[3*b.I[t+k]], b.P[3*b.I[t+k]+1], b.P[3*b.I[t+k]+2]]));
console.log(B, 'triangles', tris.length);
let worst = 0, at = null, n = 0, sum = 0;
for (let i = 0; i < a.P.length; i += 3) { const p = [a.P[i], a.P[i+1], a.P[i+2]], r = Math.hypot(p[0], p[2]); if (r < +rLo || r > +rHi) continue; if (process.env.LAYOUT) { const L = require(process.env.LAYOUT), b0 = ((Math.atan2(p[2], p[0]) % (2*Math.PI)) + 2*Math.PI) % (2*Math.PI); if (L.levels.some((lv) => Math.abs(p[1] - lv.y) < 1e-3 && b0 >= lv.mouth.lo - 1e-9 && b0 <= lv.mouth.hi + 1e-9)) continue; } n++;
  let best = Infinity; for (const T of tris) { const bx = Math.max(...T.map((q) => Math.abs(q[0]-p[0]))); if (bx > 3) continue; const bz = Math.max(...T.map((q) => Math.abs(q[2]-p[2]))); if (bz > 3) continue; best = Math.min(best, ptTri(p, ...T)); }
  sum += best; if (best > worst) { worst = best; at = p; } }
console.log({ n, worstMm: worst * 1000, meanMm: sum / n * 1000, at });

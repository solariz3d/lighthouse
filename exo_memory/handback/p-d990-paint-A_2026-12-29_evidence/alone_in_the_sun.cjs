'use strict';
// node alone_in_the_sun.cjs <checkout> <map with its meshes in the models> <model> <sun: towards x,y,z> <x0,z0,x1,z1> <ground y> <step m>
// From points on the ground towards the sun: which paints stand in the way. Where ONE paint alone does, the shadow has a hole there as soon as that paint throws none.
const fs = require('node:fs'), path = require('node:path'); const [, , checkout, dir, file, sunS, boxS, gy, stepS] = process.argv;
const { openModel } = require(path.join(checkout, 'src/export/worldcarry.js')), b = fs.readFileSync(path.join(dir, file)), M = openModel(b);
let S = sunS.split(',').map(Number); const L = Math.hypot(...S); S = S.map((v) => v / L); const [x0, z0, x1, z1] = boxS.split(',').map(Number), step = Number(stepS), y = Number(gy);
// everything is slid along the sun's way onto the ground: a ray is then a point, and a triangle a flat one
const nx = Math.ceil((x1 - x0) / step), nz = Math.ceil((z1 - z0) / step), hit = Array.from({ length: nx * nz }, () => null), slide = (p) => { const t = (p[1] - y) / S[1]; return [p[0] - S[0] * t, p[2] - S[2] * t]; };
for (const m of M.meshes) { if (!m.shown || !m.drawn || m.from > 0 || !m.shade) continue; const n = M.materials[m.material];
  for (let k = 0; k + 2 < m.corners; k += 3) { const P = [0, 1, 2].map((q) => { const o = m.pointsAt + 44 * b.readUInt16LE(m.cornersAt + 2 * (k + q)); return [0, 4, 8].map((d) => b.readFloatLE(o + d)); }); if (Math.max(P[0][1], P[1][1], P[2][1]) < y + 0.5) continue;
    const [A, B, C] = P.map(slide), i0 = Math.max(0, Math.ceil((Math.min(A[0], B[0], C[0]) - x0) / step)), i1 = Math.min(nx - 1, Math.floor((Math.max(A[0], B[0], C[0]) - x0) / step)), j0 = Math.max(0, Math.ceil((Math.min(A[1], B[1], C[1]) - z0) / step)), j1 = Math.min(nz - 1, Math.floor((Math.max(A[1], B[1], C[1]) - z0) / step));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const X = x0 + i * step, Z = z0 + j * step, e = (p, q) => (q[0] - p[0]) * (Z - p[1]) - (q[1] - p[1]) * (X - p[0]), u = e(A, B), v = e(B, C), w = e(C, A); if ((u >= 0 && v >= 0 && w >= 0) || (u <= 0 && v <= 0 && w <= 0)) (hit[j * nx + i] ||= new Set()).add(n); } } }
const alone = new Map(); let dark = 0; for (const h of hit) if (h) { dark++; if (h.size === 1) { const n = [...h][0]; alone.set(n, (alone.get(n) || 0) + 1); } }
console.log(`sun ${S.map((v) => v.toFixed(2))}: ${dark} of ${hit.length} points in shadow; the only thing in the way: ${[...alone].sort((p, q) => q[1] - p[1]).map(([n, c]) => `${n} ${c}`).join(', ') || 'never one alone'}`);

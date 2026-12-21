// The helix's grade read along arcs at radii off the vertex rows: over 1 cm (a facet's own slope) and over a 1 m chord
// (what a tyre and a wheelbase average over), against the true helicoid's k/r. Usage: node facet_grade.js <file.glb>
'use strict';
const { readGlb } = require('./glbread.js');
const g = readGlb(process.argv[2]);
const T = [];
for (const m of g.meshes.filter(m => m.name === '1ROAD_helix')) { const p = m.positions; for (let i = 0; i < m.tris.length; i += 3) T.push([0, 1, 2].map(j => [p[m.tris[i + j] * 3], p[m.tris[i + j] * 3 + 1], p[m.tris[i + j] * 3 + 2]])); }
function h(x, z) { for (const [a, b, c] of T) { const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); const l1 = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, l2 = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d, l3 = 1 - l1 - l2; if (l1 >= -1e-9 && l2 >= -1e-9 && l3 >= -1e-9) return l1 * a[1] + l2 * b[1] + l3 * c[1]; } return NaN; }
const k = (h(0.0001, -8.9515) - h(8.9515, -0.0001)) / (Math.PI / 2); // rise per radian
console.log(`rise per radian ${k.toFixed(5)} m`);
for (const r of [8.9515, 8.9415, 8.90, 8.66, 8.3764, 6.5, 11.5, 5.502, 12.392, 12.398]) {
  let g1 = 0, gm = 0;
  for (let th = 0.02; th < Math.PI / 2 - 0.02; th += 0.01 / r) { const y0 = h(r * Math.cos(th), -r * Math.sin(th)), y1 = h(r * Math.cos(th + 0.01 / r), -r * Math.sin(th + 0.01 / r)); g1 = Math.max(g1, (y1 - y0) / 0.01); const y2 = h(r * Math.cos(th + 1 / r), -r * Math.sin(th + 1 / r)); if (!isNaN(y2)) gm = Math.max(gm, (y2 - y0) / 1); }
  console.log(`r ${r.toFixed(4)}: helicoid k/r ${(100 * k / r).toFixed(3)}% | most over 1 cm ${(100 * g1).toFixed(3)}% | most over a 1 m chord ${(100 * gm).toFixed(3)}%`);
}

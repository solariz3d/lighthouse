'use strict';
// node over_water.cjs <checkout> <map with its meshes in the models> <model> <x0> <z0> <x1> <z1> : every paint in that rectangle, by the area that looks up and the height it lies at (near versions only)
const fs = require('node:fs'), path = require('node:path'); const [, , checkout, dir, file, ...r] = process.argv, [x0, z0, x1, z1] = r.map(Number);
const { openModel } = require(path.join(checkout, 'src/export/worldcarry.js')), b = fs.readFileSync(path.join(dir, file)), M = openModel(b), by = new Map();
for (const m of M.meshes) { if (!m.shown || !m.drawn || m.from > 0) continue; for (let k = 0; k + 2 < m.corners; k += 3) {
  const P = [0, 1, 2].map((q) => { const o = m.pointsAt + 44 * b.readUInt16LE(m.cornersAt + 2 * (k + q)); return [0, 4, 8].map((d) => b.readFloatLE(o + d)); }), c = [0, 1, 2].map((i) => (P[0][i] + P[1][i] + P[2][i]) / 3); if (c[0] < x0 || c[0] > x1 || c[2] < z0 || c[2] > z1) continue;
  const a = P[1].map((v, i) => v - P[0][i]), d = P[2].map((v, i) => v - P[0][i]), up = Math.abs(a[2] * d[0] - a[0] * d[2]) / 2, all = Math.hypot(a[1] * d[2] - a[2] * d[1], a[2] * d[0] - a[0] * d[2], a[0] * d[1] - a[1] * d[0]) / 2; if (all < 1e-6 || up / all < 0.8) continue;
  const n = M.materials[m.material], key = `${n} at ${Math.round(c[1])} m`, e = by.get(key) || { area: 0, x: [1e9, -1e9], z: [1e9, -1e9], names: new Set() }; e.area += up; e.x = [Math.min(e.x[0], c[0]), Math.max(e.x[1], c[0])]; e.z = [Math.min(e.z[0], c[2]), Math.max(e.z[1], c[2])]; e.names.add(m.name); by.set(key, e); } }
for (const [k, e] of [...by].sort((p, q) => q[1].area - p[1].area).slice(0, 14)) console.log(`${Math.round(e.area)} m2  ${k}  x ${e.x.map(Math.round)}  z ${e.z.map(Math.round)}  ${[...e.names].slice(0, 3)}`);

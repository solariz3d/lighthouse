// O L365 7b (scratch): an AERIAL STILL of the hub circuit from the EXPORT's own meshes (buildExport's scene, world space), rasterised on the CPU
// (no GPU, no browser): a z-buffer and Lambert shading. The Showroom is drawn as a 79.5 m box, 3 floors (FTF 7.85 m) tall, at the first corner's
// arc centre. Writes aerial_<view>.bmp and showroom.json (its centre in the document's frame, and the road's nearest approach to the slab).
'use strict';
const fs = require('fs'), R = 'C:/consonance-scratch/o-l365/wt/';
const D = require(R + 'src/doc/index.js'), FW = require(R + 'src/export/fromwords.js'), { walkScene, isDrivable } = require(R + 'src/export/markers.js');
const doc = D.parse(fs.readFileSync('hub_circuit.t180b', 'utf8'));
const t0 = Date.now(), out = FW.buildExport(doc), buildMs = Date.now() - t0;
const { meshes } = walkScene(out.scene), P = out.path, S = P.samples;
// the Showroom: the first corner's tight (word 4 of the plan), its arc centre = the middle sample + L / k
const tightId = doc.words[3].id, segs = out.segments, tl = S.filter((s) => segs[s.seg] && segs[s.seg].id === tightId), mid = tl[Math.floor(tl.length / 2)];
const k = Math.hypot(...mid.kvec), C = [mid.pos[0] + mid.L[0] / k, mid.pos[2] + mid.L[2] / k];
const HALF = 39.75, HW = 33 / 2, floors = 3, FTF = 7.85;
let near = { d: Infinity };
for (const s of S) { const dx = Math.max(0, Math.abs(s.pos[0] - C[0]) - HALF), dz = Math.max(0, Math.abs(s.pos[2] - C[1]) - HALF), d = Math.hypot(dx, dz) - HW; if (d < near.d) near = { d, s: s.s, y: s.pos[1] }; }
const sr = { centre: C.map((v) => +v.toFixed(2)), arcR: +(1 / k).toFixed(1), nearestEdgeGapM: +near.d.toFixed(1), atS: +near.s.toFixed(0), roadYThere: +near.y.toFixed(1), buildMs, lengthM: +P.lengthM.toFixed(1), meshes: meshes.length, tris: meshes.reduce((a, m) => a + m.indices.length / 3, 0) };
fs.writeFileSync('showroom.json', JSON.stringify(sr, null, 1)); console.log(JSON.stringify(sr));
// the box's triangles
const box = (() => { const y1 = floors * FTF, xs = [C[0] - HALF, C[0] + HALF], zs = [C[1] - HALF, C[1] + HALF], v = []; for (const y of [0, y1]) for (const z of zs) for (const x of xs) v.push(x, y, z);
  const q = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]], idx = []; for (const [a, b, c, d] of q) idx.push(a, b, c, a, c, d); return { name: 'SHOWROOM', positions: Float64Array.from(v), indices: idx }; })();
const views = { aerial: { eye: [C[0] + 900, 1400, C[1] + 1500], at: null, fov: 50 }, showroom: { eye: [C[0] + 260, 170, C[1] + 330], at: [C[0], 10, C[1]], fov: 55 } };
const xs = S.map((s) => s.pos[0]), zs = S.map((s) => s.pos[2]); views.aerial.at = [(Math.min(...xs) + Math.max(...xs)) / 2, 0, (Math.min(...zs) + Math.max(...zs)) / 2]; views.aerial.eye = [views.aerial.at[0] + 600, 2600, views.aerial.at[2] + 2900];
const W = 1600, H = 900, sun = (() => { const v = [0.45, 0.8, 0.35], l = Math.hypot(...v); return v.map((x) => x / l); })();
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
for (const [name, v] of Object.entries(views)) {
  const f = nrm(sub(v.at, v.eye)), r = nrm(cross(f, [0, 1, 0])), u = cross(r, f), F = 1 / Math.tan(v.fov * Math.PI / 360) * W / 2;
  const img = new Uint8Array(W * H * 3), zb = new Float32Array(W * H).fill(Infinity);
  for (let j = 0; j < H; j++) { const t = j / H; for (let i = 0; i < W; i++) { const o = (j * W + i) * 3; img[o] = 150 + 60 * t; img[o + 1] = 175 + 40 * t; img[o + 2] = 200 + 20 * t; } }   // sky to haze (RGB)
  const proj = (p) => { const d = sub(p, v.eye), z = dot(d, f); return [W / 2 + F * dot(d, r) / z, H / 2 - F * dot(d, u) / z, z]; };
  // the ground: a grid of 50 m quads drawn as two triangles each, under the loop
  const g = []; const gx0 = Math.min(...xs) - 1500, gx1 = Math.max(...xs) + 1500, gz0 = Math.min(...zs) - 1500, gz1 = Math.max(...zs) + 1500;
  const draw = (A, B, Cc, col) => {
    const n = nrm(cross(sub(B, A), sub(Cc, A))), lit = 0.35 + 0.65 * Math.abs(dot(n, sun)), a = proj(A), b = proj(B), c = proj(Cc);
    if (a[2] < 1 || b[2] < 1 || c[2] < 1) return;
    const minX = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), maxX = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0]))), minY = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), maxY = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (!area) return;
    for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
      const w0 = ((b[0] - x) * (c[1] - y) - (c[0] - x) * (b[1] - y)) / area, w1 = ((c[0] - x) * (a[1] - y) - (a[0] - x) * (c[1] - y)) / area, w2 = 1 - w0 - w1;
      if (w0 < 0 || w1 < 0 || w2 < 0) continue; const z = w0 * a[2] + w1 * b[2] + w2 * c[2], o = y * W + x; if (z >= zb[o]) continue; zb[o] = z;
      img[o * 3] = col[0] * lit; img[o * 3 + 1] = col[1] * lit; img[o * 3 + 2] = col[2] * lit;
    }
  };
  for (let x = gx0; x < gx1; x += 100) for (let z = gz0; z < gz1; z += 100) { const c = ((Math.floor(x / 100) + Math.floor(z / 100)) & 1) ? [92, 110, 84] : [86, 104, 79]; draw([x, -0.5, z], [x, -0.5, z + 100], [x + 100, -0.5, z + 100], c); draw([x, -0.5, z], [x + 100, -0.5, z + 100], [x + 100, -0.5, z], c); }
  for (const m of [...meshes, box]) {
    const col = m === box ? [235, 232, 225] : isDrivable(m.name) ? [70, 72, 78] : [190, 60, 50], p = m.positions, ix = m.indices;
    for (let t = 0; t < ix.length; t += 3) { const A = [p[ix[t] * 3], p[ix[t] * 3 + 1], p[ix[t] * 3 + 2]], B = [p[ix[t + 1] * 3], p[ix[t + 1] * 3 + 1], p[ix[t + 1] * 3 + 2]], Cc = [p[ix[t + 2] * 3], p[ix[t + 2] * 3 + 1], p[ix[t + 2] * 3 + 2]]; draw(A, B, Cc, col); }
  }
  const hdr = Buffer.alloc(54), body = Buffer.alloc(W * H * 3); for (let o = 0; o < W * H; o++) { body[o * 3] = img[o * 3 + 2]; body[o * 3 + 1] = img[o * 3 + 1]; body[o * 3 + 2] = img[o * 3]; }
  hdr.write('BM'); hdr.writeUInt32LE(54 + body.length, 2); hdr.writeUInt32LE(54, 10); hdr.writeUInt32LE(40, 14); hdr.writeInt32LE(W, 18); hdr.writeInt32LE(-H, 22); hdr.writeUInt16LE(1, 26); hdr.writeUInt16LE(24, 28); hdr.writeUInt32LE(body.length, 34);
  fs.writeFileSync(`aerial_${name}.bmp`, Buffer.concat([hdr, body])); console.log('wrote', name);
}

'use strict';
// pack-car.cjs: one car's model, read from the player's own folder, as a script the mock can open from the disk. The model is its maker's: what this writes
// stays on the machine and is never committed.
//   node pack-car.cjs <T-180 checkout> <model.kn5> <the body's material, or -> <name shown> <out.js> <key>
const fs = require('fs'), path = require('path');
const [root, file, body, shown, out, key] = process.argv.slice(2);
const K = require(path.join(root, 'app/home/world/kn5car.js')), car = K.readCar(fs.readFileSync(file));
const texOf = new Map(car.textures.map((t) => [t.name, t.bytes]));
// a one-colour picture says its colour in its name; anything else takes the plain grey
const colourOf = (m) => { const s = m.samplers.find((x) => x.name === 'txDiffuse'), n = (s && s.texture) || '', h = /_([0-9A-F]{6})(?:_|\.)/i.exec(n); if (h) return [0, 2, 4].map((i) => parseInt(h[1].slice(i, i + 2), 16) / 255);
  if (/tur|chrom/i.test(n)) return [0.6, 0.6, 0.62]; if (/wheel|tire|brake/i.test(n)) return [0.05, 0.05, 0.055]; return [0.35, 0.35, 0.36]; };
const parts = [], partOf = new Map(), pos = [], nor = [], uvs = [], tag = [], idx = [], glassIdx = [];
for (const m of car.meshes) {
  if (!m.visible) continue; const mat = car.materials[m.material], glass = m.transparent || /glass/i.test(mat.name);
  if (!partOf.has(m.material)) { partOf.set(m.material, parts.length); parts.push({ name: mat.name, body: mat.name === body, glass, colour: colourOf(mat), tris: 0 }); }
  const p = partOf.get(m.material), base = pos.length / 3; parts[p].tris += m.indices.length / 3;
  for (let i = 0; i < m.positions.length; i++) { pos.push(m.positions[i]); nor.push(m.normals[i]); }
  for (let i = 0; i < m.uvs.length; i++) uvs.push(m.uvs[i]);
  for (let i = 0; i < m.positions.length / 3; i++) tag.push(p);
  const to = glass ? glassIdx : idx; for (const i of m.indices) to.push(base + i);
}
const n = pos.length / 3, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < pos.length; i++) { lo[i % 3] = Math.min(lo[i % 3], pos[i]); hi[i % 3] = Math.max(hi[i % 3], pos[i]); }
const mid = [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]; for (let i = 0; i < pos.length; i++) pos[i] -= mid[i % 3];
// how much of the sky each corner sees: the car drawn as a depth picture from many sides, its floor under it. The same for the floor round it
const S = 420, HALF = 4.4, FLOOR = 72, floorSee = new Float32Array(FLOOR * FLOOR), see = new Float32Array(n), all = new Float32Array(n), dirs = []; const D = 110;
for (let k = 0; k < D; k++) { const y = 1 - (2 * (k + 0.5)) / D, r = Math.sqrt(1 - y * y), a = k * 2.399963; if (y > -0.25) dirs.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
let floorAll = 0; const tris = Uint32Array.from(idx);
for (const d of dirs) {
  let u = Math.abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0]; const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], un = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
  const r = un(cr(u, d)); u = cr(d, r); const z = new Float32Array(S * S).fill(-1e9), sx = new Float32Array(n), sy = new Float32Array(n), sz = new Float32Array(n), k = S / (2 * HALF);
  for (let i = 0; i < n; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], w = pos[i * 3 + 2]; sx[i] = (x * r[0] + y * r[1] + w * r[2] + HALF) * k; sy[i] = (x * u[0] + y * u[1] + w * u[2] + HALF) * k; sz[i] = x * d[0] + y * d[1] + w * d[2]; }
  for (let t = 0; t < tris.length; t += 3) { const a = tris[t], b = tris[t + 1], c = tris[t + 2], A = (sx[b] - sx[a]) * (sy[c] - sy[a]) - (sx[c] - sx[a]) * (sy[b] - sy[a]); if (Math.abs(A) < 1e-6) continue;
    const x0 = Math.max(0, Math.ceil(Math.min(sx[a], sx[b], sx[c]) - 0.5)), x1 = Math.min(S - 1, Math.floor(Math.max(sx[a], sx[b], sx[c]) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(sy[a], sy[b], sy[c]) - 0.5)), y1 = Math.min(S - 1, Math.floor(Math.max(sy[a], sy[b], sy[c]) - 0.5));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + 0.5, Y = y + 0.5, s = ((X - sx[a]) * (sy[c] - sy[a]) - (sx[c] - sx[a]) * (Y - sy[a])) / A, q = ((sx[b] - sx[a]) * (Y - sy[a]) - (X - sx[a]) * (sy[b] - sy[a])) / A; if (s < 0 || q < 0 || s + q > 1) continue; const h = sz[a] + s * (sz[b] - sz[a]) + q * (sz[c] - sz[a]), j = y * S + x; if (h > z[j]) z[j] = h; } }
  const open = (x, y, h) => { const X = Math.min(S - 1, Math.max(0, x | 0)), Y = Math.min(S - 1, Math.max(0, y | 0)); return z[Y * S + X] < h + 0.05 ? 1 : 0; };
  for (let i = 0; i < n; i++) { const c = nor[i * 3] * d[0] + nor[i * 3 + 1] * d[1] + nor[i * 3 + 2] * d[2]; if (c <= 0) continue; all[i] += c; see[i] += c * open(sx[i], sy[i], sz[i]) * (d[1] < 0 ? 0.35 : 1); }
  if (d[1] > 0.05) { floorAll += d[1]; for (let j = 0; j < FLOOR; j++) for (let i = 0; i < FLOOR; i++) { const x = ((i + 0.5) / FLOOR - 0.5) * 9, w = ((j + 0.5) / FLOOR - 0.5) * 9; floorSee[j * FLOOR + i] += d[1] * open((x * r[0] + w * r[2] + HALF) * k, (x * u[0] + w * u[2] + HALF) * k, x * d[0] + w * d[2]); } }
}
const P = new Int16Array(n * 4), N = new Int8Array(n * 4), T = new Float32Array(n * 2), SC = 32000 / HALF;
for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { P[i * 4 + k] = Math.round(pos[i * 3 + k] * SC); N[i * 4 + k] = Math.round(Math.max(-1, Math.min(1, nor[i * 3 + k])) * 127); } P[i * 4 + 3] = tag[i]; N[i * 4 + 3] = Math.round(127 * (all[i] ? see[i] / all[i] : 0)); T[i * 2] = uvs[i * 2]; T[i * 2 + 1] = uvs[i * 2 + 1]; }
const b64 = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
const o = { shown, scale: 1 / SC, size: [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]], parts, verts: n, pos: b64(P), nor: b64(N), uv: b64(T), idx: b64(tris), glass: b64(Uint32Array.from(glassIdx)), floor: { n: FLOOR, wide: 9, see: b64(Uint8Array.from(floorSee, (v) => Math.round(255 * v / floorAll))) } };
fs.writeFileSync(out, `(window.CARS = window.CARS || {})[${JSON.stringify(key)}] = ${JSON.stringify(o)};\n`); console.log(shown, n, 'corners', tris.length / 3, 'triangles', (fs.statSync(out).size / 1e6).toFixed(1), 'MB', dirs.length, 'sides', parts.map((p) => p.name).join(', '));

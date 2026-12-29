'use strict';
/* kn5-view: a picture of what is in an Assetto Corsa model file, from any spot, drawn here in plain numbers: no game, no browser, no graphics card. Each mesh is there between its two distances, as the
 * game has it, and seen from its front side only, so a face wound the wrong way or a version that never comes shows as a hole. The light is one sun and nothing more: it is for what is there and
 * where, not for how it will look. */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const { refuse } = require('../../lib/tree.js');
const NEAR = 0.1, SUN = [0.4, 0.8, -0.45], SKY = [150, 180, 205], HIT = { ROAD: [120, 120, 125], WALL: [200, 90, 60], SAND: [205, 160, 110], GRASS: [110, 150, 90] };

// ---- reading: { textures: Map name -> { w, h, at(u, v) -> [r, g, b] }, materials: [{ name, texture }], meshes: [{ name, n, points (byte), idx (byte), ni, material, lodIn, lodOut, ball, drawn }] } ----
function readModel(b, file) {
  let o = 6; const i32 = () => { const v = b.readInt32LE(o); o += 4; return v; }, f32 = () => { const v = b.readFloatLE(o); o += 4; return v; }, str = () => { const n = i32(); if (n < 0 || n > 1e6) throw refuse(`${file}: a name of ${n} letters`); const s = b.toString('utf8', o, o + n); o += n; return s; };
  if (b.toString('latin1', 0, 6) !== 'sc6969') throw refuse(`${file}: not a kn5`); if (i32() > 5) i32(); const textures = new Map(), materials = [], meshes = [];
  for (let k = i32(); k > 0; k--) { i32(); const name = str(), size = i32(); textures.set(name, picture(b.subarray(o, o + size))); o += size; }
  for (let k = i32(); k > 0; k--) { const name = str(); str(); o += 6; for (let p = i32(); p > 0; p--) { str(); o += 40; } let texture = null; for (let s = i32(); s > 0; s--) { const slot = str(); i32(); const t = str(); if (slot === 'txDiffuse') texture = t; } materials.push({ name, texture }); }
  const node = (M) => { const cls = i32(), name = str(), kids = i32(); o += 1; let own = M;
    if (cls === 1) { const m = Array.from({ length: 16 }, f32), r = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { r[4 * i + j] = 0; for (let k = 0; k < 4; k++) r[4 * i + j] += m[4 * i + k] * M[4 * k + j]; } own = r; }
    else if (cls === 2) { o += 3; const n = i32(), points = o; o += n * 44; const ni = i32(), idx = o; o += ni * 2; const material = i32(); o += 4; const lodIn = f32(), lodOut = f32(), ball = [f32(), f32(), f32(), f32()]; const drawn = b[o++] === 1; meshes.push({ name, n, points, ni, idx, material, lodIn, lodOut, ball, drawn, M: own }); }
    else throw refuse(`${file}: a node of kind ${cls} is not known here`); for (let k = 0; k < kids; k++) node(own); };
  node([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); return { textures, materials, meshes };
}
// an uncompressed dds; of any other the picture is grey
function picture(b) { if (b.length < 128 || b.toString('latin1', 0, 4) !== 'DDS ' || !(b.readUInt32LE(80) & 0x40) || b.readUInt32LE(88) !== 32) return null; const h = b.readUInt32LE(12), w = b.readUInt32LE(16), at = [92, 96, 100].map((q) => [0, 1, 2, 3].find((k) => (b.readUInt32LE(q) >>> (8 * k)) & 255)); return { w, h, data: b.subarray(128), at }; }

// ---- drawing ----
function view(stop, w, h, fov) {
  const f = stop.look.map((v, k) => v - stop.eye[k]), l = Math.hypot(...f) || 1, F = f.map((v) => v / l); let R = [-F[2], 0, F[0]]; const rl = Math.hypot(...R); R = rl < 1e-6 ? [1, 0, 0] : R.map((v) => v / rl); const U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]], s = h / 2 / Math.tan((stop.fov || fov) * Math.PI / 360);
  return { ...stop, w, h, F, R, U, s, side: Math.hypot(w / 2 / s, h / 2 / s), depth: new Float32Array(w * h), rgb: new Uint8Array(w * h * 3), meshes: 0, triangles: 0, dots: new Map() };
}
const seen = (m, V, how) => { const d = Math.hypot(...[0, 1, 2].map((k) => m.ball[k] - V.eye[k])); if (how.hit ? m.drawn : !m.drawn) return false; if (!how.hit && how.lods && (d < m.lodIn || (m.lodOut > 0 && d >= m.lodOut))) return false;
  const c = [0, 1, 2].map((k) => m.ball[k] - V.eye[k]), z = c[0] * V.F[0] + c[1] * V.F[1] + c[2] * V.F[2]; return z > -m.ball[3] && Math.sqrt(Math.max(0, d * d - z * z)) < Math.max(0, z) * V.side + m.ball[3] * Math.sqrt(1 + V.side * V.side); };
function draw(b, model, m, V, how) {
  const { n, M } = m, raw = new Float32Array(n * 11); Buffer.from(raw.buffer).set(b.subarray(m.points, m.points + n * 44)); const ix = new Uint16Array(m.ni); Buffer.from(ix.buffer).set(b.subarray(m.idx, m.idx + 2 * m.ni));
  const C = new Float32Array(3 * n), { eye: E, R, U, F, s, w, h } = V, plain = M.every((v, i) => v === (i % 5 ? 0 : 1)); let drawn = 0;
  for (let i = 0; i < n; i++) { let x = raw[11 * i], y = raw[11 * i + 1], z = raw[11 * i + 2]; if (!plain) [x, y, z] = [0, 1, 2].map((k) => x * M[k] + y * M[4 + k] + z * M[8 + k] + M[12 + k]); x -= E[0]; y -= E[1]; z -= E[2]; C[3 * i] = x * R[0] + y * R[1] + z * R[2]; C[3 * i + 1] = x * U[0] + y * U[1] + z * U[2]; C[3 * i + 2] = x * F[0] + y * F[1] + z * F[2]; }
  const mat = model.materials[m.material], pic = mat && model.textures.get(mat.texture), kind = how.hit && (/^\d*([A-Z]+)/.exec(m.name) || [])[1], own = how.paint ? how.paint(m) : kind && (HIT[kind] || [160, 160, 160]), key = m.name.replace(/[_\d-]+$/, ''), P = new Array(4), Q = new Float64Array(20);
  for (let t = 0; t < m.ni; t += 3) { const a = ix[t], c = ix[t + 1], d = ix[t + 2]; if (C[3 * a + 2] < NEAR && C[3 * c + 2] < NEAR && C[3 * d + 2] < NEAR) continue;
    // cut at the near plane: three or four corners, each x, y, z, u, v
    const v = [a, c, d]; let k = 0; for (let e = 0; e < 3; e++) { const p = v[e], q = v[(e + 1) % 3], zp = C[3 * p + 2], zq = C[3 * q + 2], put = (T) => { for (let g = 0; g < 3; g++) Q[5 * k + g] = C[3 * p + g] + (C[3 * q + g] - C[3 * p + g]) * T; for (let g = 0; g < 2; g++) Q[5 * k + 3 + g] = raw[11 * p + 6 + g] + (raw[11 * q + 6 + g] - raw[11 * p + 6 + g]) * T; k++; }; if (zp >= NEAR) put(0); if ((zp >= NEAR) !== (zq >= NEAR)) put((NEAR - zp) / (zq - zp)); }
    if (k < 3) continue; for (let e = 0; e < k; e++) P[e] = [w / 2 + s * Q[5 * e] / Q[5 * e + 2], h / 2 - s * Q[5 * e + 1] / Q[5 * e + 2], 1 / Q[5 * e + 2], Q[5 * e + 3] / Q[5 * e + 2], Q[5 * e + 4] / Q[5 * e + 2]];
    let light = -1;
    for (let e = 1; e + 1 < k; e++) { const [A, B, D] = [P[0], P[e], P[e + 1]], area = (B[0] - A[0]) * (D[1] - A[1]) - (D[0] - A[0]) * (B[1] - A[1]); if (!(area < 0)) continue;   // its front is where its corners run against the clock
      const x0 = Math.max(0, Math.ceil(Math.min(A[0], B[0], D[0]) - 0.5)), x1 = Math.min(w - 1, Math.floor(Math.max(A[0], B[0], D[0]) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(A[1], B[1], D[1]) - 0.5)), y1 = Math.min(h - 1, Math.floor(Math.max(A[1], B[1], D[1]) - 0.5)); if (x1 < x0 || y1 < y0) continue;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5, wb = ((px - A[0]) * (D[1] - A[1]) - (D[0] - A[0]) * (py - A[1])) / area, wd = ((B[0] - A[0]) * (py - A[1]) - (px - A[0]) * (B[1] - A[1])) / area, wa = 1 - wb - wd; if (wa < 0 || wb < 0 || wd < 0) continue;
        const iz = wa * A[2] + wb * B[2] + wd * D[2], o = y * w + x; if (iz <= V.depth[o]) continue; V.depth[o] = iz; drawn++; if (V.ids) V.ids[o] = how.idOf(m);
        if (light < 0) { const nx = raw[11 * a + 3] + raw[11 * c + 3] + raw[11 * d + 3], ny = raw[11 * a + 4] + raw[11 * c + 4] + raw[11 * d + 4], nz = raw[11 * a + 5] + raw[11 * c + 5] + raw[11 * d + 5], nl = Math.hypot(nx, ny, nz) || 1; light = 0.42 + 0.58 * Math.max(0, (nx * SUN[0] + ny * SUN[1] + nz * SUN[2]) / nl) + 0.08 * ny / nl; }
        let r = 150, g = 150, bl = 150; if (own) [r, g, bl] = own; else if (pic) { let u = (wa * A[3] + wb * B[3] + wd * D[3]) / iz, vv = (wa * A[4] + wb * B[4] + wd * D[4]) / iz; u -= Math.floor(u); vv -= Math.floor(vv); const q = 4 * (Math.min(pic.h - 1, Math.floor(vv * pic.h)) * pic.w + Math.min(pic.w - 1, Math.floor(u * pic.w))); r = pic.data[q + pic.at[0]]; g = pic.data[q + pic.at[1]]; bl = pic.data[q + pic.at[2]]; }
        const fog = 1 - Math.exp(-1 / iz / 9000), z = 3 * o; V.rgb[z] = r * light * (1 - fog) + SKY[0] * fog; V.rgb[z + 1] = g * light * (1 - fog) + SKY[1] * fog; V.rgb[z + 2] = bl * light * (1 - fog) + SKY[2] * fog; } } }
  V.meshes++; V.triangles += m.ni / 3; if (drawn) V.dots.set(key, (V.dots.get(key) || 0) + drawn);
}
function png(V) { const { w, h, rgb } = V, table = png.t || (png.t = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; })), raw = Buffer.alloc(h * (3 * w + 1)); for (let y = 0; y < h; y++) raw.set(rgb.subarray(3 * w * y, 3 * w * (y + 1)), y * (3 * w + 1) + 1);
  const part = (type, data) => { const b = Buffer.alloc(12 + data.length); b.writeUInt32BE(data.length, 0); b.write(type, 4, 'latin1'); data.copy(b, 8); let c = 0xffffffff; for (let i = 4; i < 8 + data.length; i++) c = table[(c ^ b[i]) & 255] ^ (c >>> 8); b.writeUInt32BE((c ^ 0xffffffff) >>> 0, 8 + data.length); return b; }, head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', head), part('IDAT', zlib.deflateSync(raw, { level: 4 })), part('IEND', Buffer.alloc(0))]); }

/** "name:x,y,z>x,y,z;..." or a .json list of { name, eye, look, fov } (those with no eye are left out) */
function stopsOf(s) {
  const three = (t) => { const v = String(t).split(',').map(Number); if (v.length !== 3 || !v.every(Number.isFinite)) throw refuse(`stops: "${t}" is not x,y,z`); return v; };
  const list = /\.json$/i.test(s) ? JSON.parse(fs.readFileSync(s, 'utf8')).filter((q) => q.eye && q.look) : String(s).split(';').filter(Boolean).map((q, i) => { const m = /^(?:([\w-]+):)?([^>]+)>(.+)$/.exec(q.trim()); if (!m) throw refuse(`stops: "${q}" is not name:x,y,z>x,y,z`); return { name: m[1] || `view${i + 1}`, eye: three(m[2]), look: three(m[3]) }; });
  if (!list.length) throw refuse('stops: none has an eye and something to look at'); return list;
}
function filesOf(s) { return String(s).split(',').flatMap((f) => { const p = path.resolve(f.trim()); if (!fs.existsSync(p)) throw refuse('no such file or folder: ' + p); if (!fs.statSync(p).isDirectory()) return [p]; const l = fs.readdirSync(p).filter((q) => /\.kn5$/i.test(q)).sort().map((q) => path.join(p, q)); if (!l.length) throw refuse('no .kn5 in ' + p); return l; }); }
async function run({ inputs, out, log }) {
  const files = filesOf(inputs.files), only = inputs.only && new RegExp(inputs.only), size = /^(\d+)x(\d+)$/.exec(inputs.size), how = { hit: inputs.show === 'hit', lods: inputs.distances !== 'no' }; if (!size || size[1] > 8000 || size[2] > 8000) throw refuse('size: such as 960x540'); if (!['drawn', 'hit'].includes(inputs.show)) throw refuse('show: drawn or hit');
  const views = stopsOf(inputs.stops).map((q) => view(q, +size[1], +size[2], Number(inputs.fov))); fs.mkdirSync(out, { recursive: true });
  for (const f of files) { const b = fs.readFileSync(f), model = readModel(b, path.basename(f)); for (const m of model.meshes) if (!only || only.test(m.name)) for (const V of views) if (seen(m, V, how)) draw(b, model, m, V, how); }
  for (const V of views) { for (let i = 0; i < V.depth.length; i++) if (V.depth[i] === 0) V.rgb.set(SKY, 3 * i); const to = path.join(out, `${V.name}.png`); fs.writeFileSync(to, png(V)); const total = V.w * V.h, most = [...V.dots].sort((p, q) => q[1] - p[1]).slice(0, 8); log(`${to}: ${V.meshes} meshes, ${(V.triangles / 1e6).toFixed(2)} M triangles in view; ${most.map(([k, v]) => `${k} ${(100 * v / total).toFixed(1)}%`).join(', ') || 'nothing is seen'}`); }
  return 0;
}
// for another bench that draws by its own rule (world/car-parts): draw's how may hold paint(mesh) -> [r, g, b], a colour for the whole mesh instead of its picture; with V.ids an Int32Array of the picture's size
// and how.idOf(mesh) -> a number, V.ids says which mesh each dot shows
module.exports = { run, readModel, stopsOf, filesOf, view, draw, seen, png, leftIn: () => [] };

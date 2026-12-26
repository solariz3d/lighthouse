'use strict';
/* draw.js: a kn5 drawn without the game. Every pixel is worked out by the sums of the game's plain shaders (diffuse x scans x their numbers, then sky and sun), as read from the Shaders Patch's rewrite of them.
 *   openKn5(file, decode)  -> { meshes, materials, textures }      decode: a DDS reader, (bytes, maxSide) -> { width, height, rgba }
 *   draw(scene, { eye, look, fov, width, height, sun, open, only }) -> { rgb, seen }     seen: Map material -> pixels. open: Map mesh name -> bytes a point (a .vao-patch) */
const fs = require('fs');

function openKn5(file, decode) {
  const b = fs.readFileSync(file); let o = 6; const i32 = () => { o += 4; return b.readInt32LE(o - 4); }, f32 = () => { o += 4; return b.readFloatLE(o - 4); }, str = () => { const n = i32(); o += n; return b.toString('utf8', o - n, o); };
  if (b.toString('latin1', 0, 6) !== 'sc6969') throw new Error(file + ': not a kn5'); if (i32() > 5) i32();
  const textures = new Map(), materials = [], meshes = [];
  for (let k = i32(); k > 0; k--) { i32(); const name = str(), n = i32(); textures.set(name, { at: o, n, levels: null }); o += n; }
  for (let k = i32(); k > 0; k--) { const m = { name: str(), shader: str(), props: {}, maps: {} }; o += 6; for (let p = i32(); p > 0; p--) { const n = str(), v = Array.from({ length: 10 }, f32); m.props[n] = { one: v[0], two: [v[1], v[2]] }; } for (let s = i32(); s > 0; s--) { const n = str(); i32(); m.maps[n] = str(); } materials.push(m); }
  const node = () => { const cls = i32(), name = str(), kids = i32(); o += 1; if (cls === 1) o += 64; else if (cls === 2) { o += 3; const n = i32(), v = new Float32Array(n * 11); for (let i = 0; i < v.length; i++) v[i] = f32(); const m = i32(), ix = new Uint16Array(m); for (let i = 0; i < m; i++, o += 2) ix[i] = b.readUInt16LE(o); const material = i32(); o += 4; const lod = [f32(), f32()]; o += 16; const drawn = b[o++] === 1; meshes.push({ name, v, ix, material, lod, drawn }); } else throw new Error(file + ': a node of kind ' + cls); for (let k = 0; k < kids; k++) node(); }; node();
  // a picture at four sizes; read between its dots, repeating
  const levels = (name) => { const t = textures.get(name); if (!t) return null; if (!t.levels) { const bytes = b.subarray(t.at, t.at + t.n); t.levels = [4096, 1024, 256, 64, 16].map((s) => decode(bytes, s)).filter((l, i, a) => !i || l.width < a[i - 1].width); } return t.levels; };
  return { meshes, materials, textures, levels };
}
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function read(levels, u, v, foot) {   // foot: how much of the picture's width a pixel covers
  let l = levels[0]; for (const q of levels) if (q.width * foot > 0.9) l = q; const { width: W, height: H, rgba } = l, x = (u - Math.floor(u)) * W - 0.5, y = (v - Math.floor(v)) * H - 0.5, i = Math.floor(x), j = Math.floor(y), a = x - i, c = y - j, at = (p, q) => 4 * ((((q % H) + H) % H) * W + (((p % W) + W) % W)), o = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)];
  return [0, 1, 2, 3].map((k) => ((rgba[o[0] + k] * (1 - a) + rgba[o[1] + k] * a) * (1 - c) + (rgba[o[2] + k] * (1 - a) + rgba[o[3] + k] * a) * c) / 255);
}
function draw(S, { eye, look, fov = 56, width: W, height: H, sun, open = null, only = null }) {
  const F = unit(look.map((v, k) => v - eye[k])), R = unit(cross([0, 1, 0], F)).map((v) => -v), U = cross(R, F), k = H / 2 / Math.tan(fov * Math.PI / 360), depth = new Float32Array(W * H).fill(Infinity), who = new Int32Array(W * H).fill(-1), wa = new Float32Array(W * H), wb = new Float32Array(W * H), tris = [], NEAR = 0.1;
  S.meshes.forEach((m, mi) => { if (!m.drawn || (only && !only.test(m.name))) return; const n = m.v.length / 11, P = new Float32Array(n * 3); let near = Infinity; for (let i = 0; i < n; i++) { const d = [m.v[11 * i] - eye[0], m.v[11 * i + 1] - eye[1], m.v[11 * i + 2] - eye[2]]; P[3 * i] = dot(d, R); P[3 * i + 1] = dot(d, U); P[3 * i + 2] = dot(d, F); near = Math.min(near, Math.hypot(...d)); }
    if (near < m.lod[0] || (m.lod[1] && near >= m.lod[1])) return;   // by the nearest point: the game goes by the middle
    for (let t = 0; t < m.ix.length; t += 3) { let poly = [0, 1, 2].map((c) => { const q = m.ix[t + c]; return [P[3 * q], P[3 * q + 1], P[3 * q + 2], c === 1 ? 1 : 0, c === 2 ? 1 : 0]; }); if (poly.every((p) => p[2] < NEAR)) continue;
      if (poly.some((p) => p[2] < NEAR)) { const out = []; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length]; if (p[2] >= NEAR) out.push(p); if ((p[2] < NEAR) !== (q[2] < NEAR)) { const s = (NEAR - p[2]) / (q[2] - p[2]); out.push(p.map((x, c) => x + (q[c] - x) * s)); } }); poly = out; }
      const id = tris.length / 2; let used = false; const pt = poly.map((p) => [W / 2 + p[0] / p[2] * k, H / 2 - p[1] / p[2] * k, 1 / p[2], p[3] / p[2], p[4] / p[2]]);
      for (let f = 1; f + 1 < pt.length; f++) { const [a, b, c] = [pt[0], pt[f], pt[f + 1]], area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (!(area < 0)) continue;   // the game draws the outside only
        const x0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]))), x1 = Math.min(W - 1, Math.floor(Math.max(a[0], b[0], c[0]))), y0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]))), y1 = Math.min(H - 1, Math.floor(Math.max(a[1], b[1], c[1])));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const wB = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / area, wC = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / area, wA = 1 - wB - wC; if (wA < 0 || wB < 0 || wC < 0) continue; const iz = wA * a[2] + wB * b[2] + wC * c[2], z = 1 / iz, o = y * W + x; if (z >= depth[o]) continue; depth[o] = z; who[o] = id; wa[o] = (wA * a[3] + wB * b[3] + wC * c[3]) * z; wb[o] = (wA * a[4] + wB * b[4] + wC * c[4]) * z; used = true; } }
      if (used) tris.push(mi, t); } });
  const rgb = new Uint8Array(W * H * 3), seen = new Map(), L = unit(sun);
  for (let o = 0; o < W * H; o++) { if (who[o] < 0) { const t = Math.min(1, Math.max(0, (H / 2 - Math.floor(o / W)) / H + 0.4)); rgb.set([200 - 90 * t, 212 - 70 * t, 226 - 30 * t], 3 * o); continue; }
    const m = S.meshes[tris[2 * who[o]]], t = tris[2 * who[o] + 1], w = [1 - wa[o] - wb[o], wa[o], wb[o]], q = [m.ix[t], m.ix[t + 1], m.ix[t + 2]], get = (c) => w[0] * m.v[11 * q[0] + c] + w[1] * m.v[11 * q[1] + c] + w[2] * m.v[11 * q[2] + c], M = S.materials[m.material], one = (n, d = 0) => (M.props[n] ? M.props[n].one : d), two = (n) => M.props[n].two, map = (n) => S.levels(M.maps[n]);
    seen.set(M.name, (seen.get(M.name) || 0) + 1); let N = unit([get(3), get(4), get(5)]); const u = get(6), v = get(7), px = depth[o] / k / Math.max(0.15, Math.abs(dot(N, F))), D = (a, b, n) => Math.abs(m.v[11 * a + n] - m.v[11 * b + n]), size = (a, b) => Math.hypot(...[0, 1, 2].map((c) => D(a, b, c))) || 1e-6, per = (n) => Math.max(D(q[0], q[1], n) / size(q[0], q[1]), D(q[0], q[2], n) / size(q[0], q[2])), pu = px * per(6), pv = px * per(7), foot = Math.max(pu, pv);
    let c = read(map('txDiffuse'), u, v, foot).slice(0, 3);
    const relief = (n) => { const T = unit([get(8), get(9), get(10)]), B = cross(T, N), e = n.slice(0, 3).map((x) => x * 2 - 1); N = unit([0, 1, 2].map((i) => T[i] * e[0] + B[i] * e[1] + N[i] * e[2])); };
    if (/^ksMultilayer/.test(M.shader)) { const k4 = read(map('txMask'), u, v, foot), sum = [0, 0, 0], own = /objsp/.test(M.shader); 'RGBA'.split('').forEach((l, i) => { if (!k4[i]) return; const s = own ? two('mult' + l) : [one('mult' + l), one('mult' + l)], d = read(map('txDetail' + l), own ? u * s[0] : get(0) * s[0], own ? v * s[1] : get(2) * s[1], own ? Math.max(pu * s[0], pv * s[1]) : px * s[0]); for (let j = 0; j < 3; j++) sum[j] += d[j] * k4[i]; }); c = c.map((x, i) => x * sum[i] * one('magicMult')); }
    else if (/NMDetail/.test(M.shader) && one('useDetail')) { const s = one('detailUVMultiplier'), d = read(map('txDetail'), u * s, v * s, foot * s); c = c.map((x, i) => x * d[i]); if (one('detailNormalBlend')) relief(read(map('txNormalDetail'), u * s, v * s, foot * s)); }
    let share = 1; const bytes = open && open.get(m.name); if (bytes) { share = w[0] * bytes[q[0]] + w[1] * bytes[q[1]] + w[2] * bytes[q[2]]; share = (share / 255) ** 2; }
    const sky = one('ksAmbient') * share * (0.6 + 0.4 * N[1]), day = one('ksDiffuse') * Math.max(0, dot(N, L)), tint = [[0.86, 0.95, 1.1], [1.2, 1.1, 0.96]];
    for (let j = 0; j < 3; j++) rgb[3 * o + j] = Math.min(255, Math.round(255 * c[j] * (sky * 1.15 * tint[0][j] + day * 1.25 * tint[1][j]))); }
  return { rgb, seen, tris: tris.length / 2 };
}
module.exports = { openKn5, draw };

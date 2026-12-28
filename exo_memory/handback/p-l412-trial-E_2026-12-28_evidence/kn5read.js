'use strict';
/* kn5read.js: a kn5 back as the scene shape of src/export/scene.js, so that a piece of a written world can be cut out of it and written again as it looks there. meshes: only those `want` says yes to. */
const fs = require('fs');
function readScene(file, want = () => true) {
  const b = fs.readFileSync(file); let o = 6; const i32 = () => { const v = b.readInt32LE(o); o += 4; return v; }, f32 = () => { const v = b.readFloatLE(o); o += 4; return v; }, u8 = () => b[o++], str = () => { const n = i32(); o += n; return b.toString('utf8', o - n, o); };
  if (b.toString('latin1', 0, 6) !== 'sc6969') throw new Error(file + ' is no kn5'); if (i32() > 5) i32(); const textures = [], materials = [], meshes = [];
  for (let n = i32(); n > 0; n--) { if (!i32()) continue; const name = str(), l = i32(); textures.push({ name, data: Buffer.from(b.subarray(o, o + l)) }); o += l; }
  for (let n = i32(); n > 0; n--) { const m = { name: str(), shader: str(), alphaBlend: u8(), alphaTested: u8() === 1, depthMode: i32(), props: [], samplers: [] };
    for (let k = i32(); k > 0; k--) { const name = str(), v = Array.from({ length: 10 }, f32), slots = [v.slice(0, 1), v.slice(1, 3), v.slice(3, 6), v.slice(6, 10)], i = [3, 2, 1, 0].find((q) => slots[q].some((x) => x)) ?? 0; m.props.push({ name, value: slots[i] }); }
    for (let k = i32(); k > 0; k--) m.samplers.push({ name: str(), slot: i32(), texture: str() }); materials.push(m); }
  const left = [1]; while (left.length) { const k = left.pop(); if (k > 1) left.push(k - 1); const type = i32(), name = str(), children = i32(); o++; if (type === 1) o += 64; else if (type === 2) {
    const castShadows = u8() === 1, visible = u8() === 1, transparent = u8() === 1, nv = i32(), v0 = o; o += 44 * nv; const ni = i32(), i0 = o; o += 2 * ni; const material = i32(); i32(); const lodIn = f32(), lodOut = f32(), at = [f32(), f32(), f32()], r = f32(), renderable = u8() === 1;
    const m = { type: 'mesh', name, material, castShadows, visible, transparent, renderable, lodIn, lodOut, at, r }; if (want(m, materials[material])) { m.positions = new Float32Array(3 * nv); m.normals = new Float32Array(3 * nv); m.uvs = new Float32Array(2 * nv); m.indices = new Uint16Array(ni);
      for (let v = 0; v < nv; v++) { const q = v0 + 44 * v; for (let c = 0; c < 3; c++) { m.positions[3 * v + c] = b.readFloatLE(q + 4 * c); m.normals[3 * v + c] = b.readFloatLE(q + 12 + 4 * c); } m.uvs[2 * v] = b.readFloatLE(q + 24); m.uvs[2 * v + 1] = 1 - b.readFloatLE(q + 28); } for (let k2 = 0; k2 < ni; k2++) m.indices[k2] = b.readUInt16LE(i0 + 2 * k2); meshes.push(m); } }
    else throw new Error(`${file}: a node of type ${type}`); if (children) left.push(children); }
  if (o !== b.length) throw new Error(`${file}: read ${o} of ${b.length}`); return { textures, materials, meshes };
}
/** the triangles of a mesh that say yes, as a mesh of their own */
function cut(m, yes) { const ids = new Map(), ix = [], P = m.positions, I = m.indices; for (let t = 0; t < I.length; t += 3) if (yes(t)) for (let k = 0; k < 3; k++) { const q = I[t + k]; if (!ids.has(q)) ids.set(q, ids.size); ix.push(ids.get(q)); } const pick = (a, n) => Float32Array.from([...ids.keys()].flatMap((q) => Array.from({ length: n }, (_, c) => a[n * q + c]))); return { ...m, positions: pick(P, 3), normals: pick(m.normals, 3), uvs: pick(m.uvs, 2), indices: Uint16Array.from(ix) }; }
module.exports = { readScene, cut };

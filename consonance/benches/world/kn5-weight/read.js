'use strict';
/* read.js: one kn5 (version 5 or 6) as its pictures and its meshes, and the triangles drawn from a spot. Pure but for reading the file. */
const fs = require('fs');
const crypto = require('crypto');
// a picture's bytes on the card
function picture(b) {
  if (b.toString('latin1', 0, 4) === 'DDS ') { const four = b.toString('latin1', 84, 88).replace(/\0/g, ''), ten = four === 'DX10'; return { kind: ten ? 'DXGI ' + b.readUInt32LE(128) : four || 'plain ' + b.readUInt32LE(88), w: b.readUInt32LE(16), h: b.readUInt32LE(12), card: b.length - (ten ? 148 : 128) }; }
  if (b[0] === 0x89) { const w = b.readUInt32BE(16), h = b.readUInt32BE(20); return { kind: 'PNG', w, h, card: Math.round(w * h * 16 / 3) }; }
  return { kind: 'other', w: 0, h: 0, card: b.length };
}
function readKn5(file, { points = false, raw = false } = {}) {
  const b = fs.readFileSync(file); let o = 6; if (b.toString('latin1', 0, 6) !== 'sc6969') throw new Error(file + ' is not a kn5');
  const i32 = () => { const v = b.readInt32LE(o); o += 4; return v; }, f32 = () => { const v = b.readFloatLE(o); o += 4; return v; }, str = () => { const n = i32(); o += n; return b.toString('utf8', o - n, o); };
  if (i32() > 5) i32(); const pictures = [], materials = [], meshes = [];
  for (let n = i32(); n > 0; n--) { if (!i32()) continue; const name = str(), l = i32(), d = b.subarray(o, o + l); o += l; pictures.push({ name, id: crypto.createHash('md5').update(d).digest('hex'), ...picture(d) }); }
  for (let n = i32(); n > 0; n--) { materials.push({ name: str(), shader: str() }); o += 6; for (let k = i32(); k > 0; k--) { str(); o += 40; } for (let k = i32(); k > 0; k--) { str(); i32(); str(); } }
  const left = [1]; while (left.length) { const k = left.pop(); if (k > 1) left.push(k - 1); const type = i32(), name = str(), children = i32(); o++; if (type === 1) o += 64; else if (type === 2) {
    o += 3; const nv = i32(), v0 = o; o += 44 * nv; const ni = i32(), i0 = o; o += 2 * ni; const material = materials[i32()]; i32(); const from = f32(), to = f32(), at = [f32(), f32(), f32()]; f32(); const drawn = b[o++] === 1, m = { name, material: material ? material.name : '', shader: material ? material.shader : '', points: nv, triangles: ni / 3, bytes: 44 * nv + 2 * ni, from, to: to || Infinity, at, drawn };
    if (raw) { const P = new Float32Array(3 * nv), N = new Float32Array(3 * nv), U = new Float32Array(2 * nv), I = new Uint16Array(ni); for (let v = 0; v < nv; v++) { U[2 * v] = b.readFloatLE(v0 + 44 * v + 24); U[2 * v + 1] = b.readFloatLE(v0 + 44 * v + 28); } for (let v = 0; v < nv; v++) for (let k = 0; k < 3; k++) { P[3 * v + k] = b.readFloatLE(v0 + 44 * v + 4 * k); N[3 * v + k] = b.readFloatLE(v0 + 44 * v + 12 + 4 * k); } for (let i = 0; i < ni; i++) I[i] = b.readUInt16LE(i0 + 2 * i); Object.assign(m, { P, N, U, I }); }
    if (points) m.faces = faces(b, v0, nv, i0, ni); meshes.push(m); } else throw new Error(`${file}: a node of type ${type} is not read`); if (children) left.push(children); }
  if (o !== b.length) throw new Error(`${file}: read ${o} of ${b.length} bytes`); return { pictures, meshes };
}
// a number for each triangle with a face: its three corners (place, normal, picture) in turn, from the smallest on
function faces(b, v0, nv, i0, ni) {
  const id = new Float64Array(nv), out = []; for (let v = 0; v < nv; v++) { let a = 0x9747b28c, q = 0x1b873593; for (let k = 0; k < 8; k++) { let w = b.readInt32LE(v0 + 44 * v + 4 * k); if (w === -2147483648) w = 0; a = Math.imul(a ^ w, 0x9e3779b1); a ^= a >>> 15; q = Math.imul(q ^ w, 0x85ebca6b); q ^= q >>> 13; } id[v] = (a >>> 0) * 524288 + ((q >>> 0) & 524287); }
  for (let t = 0; t < ni; t += 3) { const [x, y, z] = [0, 1, 2].map((k) => id[b.readUInt16LE(i0 + 2 * (t + k))]); if (x === y || y === z || x === z) continue; const [p, q, r] = x < y && x < z ? [x, y, z] : y < z ? [y, z, x] : [z, x, y]; out.push((p % 2097143) * 4294967296 + (q % 4294967291) + (r % 1048573) * 3); } return Float64Array.from(out);
}
const seenFrom = (meshes, eye) => { const on = meshes.filter((m) => { if (!m.drawn) return false; const d = Math.hypot(...eye.map((v, k) => v - m.at[k])); return d >= m.from && d < m.to; }); const all = new Float64Array(on.reduce((s, m) => s + m.faces.length, 0)); let i = 0; for (const m of on) { all.set(m.faces, i); i += m.faces.length; } return { draws: on.length, faces: all.sort() }; };
// how many are only in one of two sorted lists; one that is in a list twice counts once
function apart(p, q) { let i = 0, j = 0, lost = 0, more = 0, both = 0; while (i < p.length || j < q.length) { const v = j >= q.length || p[i] < q[j] ? p[i] : q[j], a = p[i] === v, b = q[j] === v; if (a && b) both++; else if (a) lost++; else more++; while (p[i] === v) i++; while (q[j] === v) j++; } return { lost, more, both }; }
module.exports = { readKn5, seenFrom, apart, picture };

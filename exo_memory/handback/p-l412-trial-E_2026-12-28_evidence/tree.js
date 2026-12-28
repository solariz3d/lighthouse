'use strict';
/* tree.js: a shape as the Shaders Patch's [TREES] want it: a zip of tree.ini, a .mesh a distance step and its pictures. Layout after AcTools' AcTreeModelConverter.cs (Ms-PL, github.com/gro-ove/actools): places are shares of the
 * shape's box, a corner takes 44 bytes, corners of a triangle run the other way round than in a kn5. No program with a window is needed. */
const { crc32 } = require('C:/consonance-scratch/e-l412/src/export/trackfiles.js'), { tangents } = require('C:/consonance-scratch/e-l412/src/export/kn5write.js');
const i32 = (v) => { const b = Buffer.alloc(4); b.writeInt32LE(v); return b; }, u32 = (v) => { const b = Buffer.alloc(4); b.writeUInt32LE(v >>> 0); return b; }, str = (s) => { const b = Buffer.from(s, 'utf8'); return Buffer.concat([i32(b.length), b]); };
/** geo: { positions, normals, uvs, indices }, standing on 0,0,0; pictures: [diffuse, normal], each { name, data } */
function meshOf(geo, pictures, box) {
  const { positions: P, normals: N, uvs: U, indices: I } = geo, T = tangents(P, N, U, I), nv = P.length / 3, out = [i32(1), Buffer.from([0]), i32(pictures.length)]; for (const p of pictures) out.push(u32(crc32(p.data) || 1), str(p.name)); out.push(i32(0), i32(1), i32(I.length));
  const ib = Buffer.alloc(2 * I.length); for (let t = 0; t < I.length; t += 3) [I[t], I[t + 2], I[t + 1]].forEach((q, k) => ib.writeUInt16LE(q, 2 * (t + k))); out.push(ib, i32(nv)); const vb = Buffer.alloc(44 * nv), b8 = (v) => Math.max(0, Math.min(255, Math.floor(v * 127.5 + 127.5)));
  for (let v = 0; v < nv; v++) { const o = 44 * v; [P[3 * v] / box.wide, P[3 * v + 1] / box.high, P[3 * v + 2] / box.wide, N[3 * v], N[3 * v + 1], N[3 * v + 2], U[2 * v], 1 - U[2 * v + 1]].forEach((x, k) => vb.writeFloatLE(x, o + 4 * k)); for (let c = 0; c < 3; c++) vb[o + 32 + c] = b8(T[3 * v + c]); vb[o + 40] = vb[o + 41] = vb[o + 42] = 255; }
  return Buffer.concat([...out, vb]);
}
function zip(files) { const parts = [], central = []; let at = 0; for (const [name, data] of files) { const nm = Buffer.from(name), h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x21, 12); h.writeUInt32LE(crc32(data) >>> 0, 14); h.writeUInt32LE(data.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(nm.length, 26); const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); h.copy(c, 6, 4, 30); c.writeUInt32LE(at, 42); parts.push(h, nm, data); central.push(c, nm); at += 30 + nm.length + data.length; }
  const dir = Buffer.concat(central), end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(at, 16); return Buffer.concat([...parts, dir, end]); }
function treeFile(geo, pictures, { far = 2000, own = {} } = {}) {
  const box = { high: 0, wide: 0 }; for (let i = 0; i < geo.positions.length; i += 3) { box.high = Math.max(box.high, geo.positions[i + 1]); box.wide = Math.max(box.wide, Math.abs(geo.positions[i]), Math.abs(geo.positions[i + 2])); }
  // light by the shape's own normals (SPHERE 0), nothing shining through, no leaves that flutter: a pump is no tree
  const ini = { BASIC: { HEIGHT: box.high, WIDTH: 2 * box.wide }, SHADING: { SPECULAR: 1, SUBSCATTERING: 0, REFLECTIVITY: 1, BRIGHTNESS: 1, USE_AO_CHANNEL: 0 }, NORMALS: { BOOST: 1, SPHERE: 0 }, LEAVES: { MULT: 0, OFFSET: 0 }, FAKE_SHADOW: { SIZE: 1, OPACITY: 0 }, LOD_0: { MODEL: 'LOD_A.mesh', DISTANCE: far } };
  for (const [s, kv] of Object.entries(own)) Object.assign(ini[s], kv); const text = Object.entries(ini).map(([s, kv]) => `[${s}]\r\n` + Object.entries(kv).map(([k, v]) => `${k}=${v}\r\n`).join('')).join('\r\n');
  return zip([['LOD_A.mesh', meshOf(geo, pictures, box)], ['tree.ini', Buffer.from(text)], ...pictures.map((p) => [p.name, p.data])]);
}
module.exports = { treeFile };

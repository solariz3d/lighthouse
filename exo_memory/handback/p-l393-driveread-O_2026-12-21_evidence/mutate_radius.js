// O's mutation for A's test, made in the .glb's own bytes (A's rows mutate a copy in memory).
// Moves the helix's inside edge from 5.501 m to 5.400 m: every vertex of the helix meshes (road and wall, not the decks)
// within 0.6 m of the inside line is moved 0.101 m toward the axis (radially on the arc, perpendicular on the straights).
// Usage: node mutate_radius.js <in.glb> <out.glb>
'use strict';
const fs = require('fs');
const { parse, accessor } = require('./glbread.js');
const [inp, outp] = process.argv.slice(2);
const buf = fs.readFileSync(inp);
const { json, bin } = parse(buf);
const D = 0.101;
const dv = new DataView(bin.buffer, bin.byteOffset, bin.byteLength);
let moved = 0;
const done = new Set();
for (const nd of json.nodes) {
  if (nd.mesh === undefined) continue;
  const name = nd.name || json.meshes[nd.mesh].name;
  if (!/helix/.test(name) || /deck/.test(name)) continue;
  for (const p of json.meshes[nd.mesh].primitives) {
    const ai = p.attributes.POSITION; if (done.has(ai)) continue; done.add(ai);
    const a = accessor(json, bin, ai);
    const { byteOffset, stride } = a.info;
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (let k = 0; k < a.count; k++) {
      let x = a.data[k * 3], y = a.data[k * 3 + 1], z = a.data[k * 3 + 2];
      const r = Math.hypot(x, z);
      if (x >= -1e-6 && z <= 1e-6 && r < 5.501 + 0.6) { x -= D * x / r; z -= D * z / r; moved++; }        // the arc's quadrant
      else if (z > 1e-6 && x < 5.501 + 0.6) { x -= D; moved++; }                                          // entry straight (x is the inside line)
      else if (x < -1e-6 && z > -(5.501 + 0.6) && z < 0) { z += D; moved++; }                             // exit straight (z = -5.501 is the inside line)
      dv.setFloat32(byteOffset + k * stride, x, true); dv.setFloat32(byteOffset + k * stride + 8, z, true);
      const v = [Math.fround(x), Math.fround(y), Math.fround(z)];
      for (let c = 0; c < 3; c++) { mn[c] = Math.min(mn[c], v[c]); mx[c] = Math.max(mx[c], v[c]); }
    }
    json.accessors[ai].min = mn; json.accessors[ai].max = mx;
  }
}
let js = Buffer.from(JSON.stringify(json), 'utf8');
const pad = (4 - (js.length % 4)) % 4; js = Buffer.concat([js, Buffer.alloc(pad, 0x20)]);
const head = Buffer.alloc(12), jh = Buffer.alloc(8), bh = Buffer.alloc(8);
const total = 12 + 8 + js.length + 8 + bin.length;
head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(total, 8);
jh.writeUInt32LE(js.length, 0); jh.writeUInt32LE(0x4e4f534a, 4);
bh.writeUInt32LE(bin.length, 0); bh.writeUInt32LE(0x004e4942, 4);
fs.writeFileSync(outp, Buffer.concat([head, jh, js, bh, Buffer.from(bin)]));
console.log('vertices moved', moved, '->', outp, total, 'bytes');

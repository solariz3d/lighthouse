'use strict';
/* read.js: the triangles of one kn5 that lie near given places, and no others: the file is walked by its lengths and a mesh far from every place is passed over unread, so a file of a gigabyte costs a few megabytes. */
const fs = require('fs');
function* meshesNear(file, near) {   // near(x, z, r) -> does a ball round there touch any place that is asked about
  const fd = fs.openSync(file, 'r'), size = fs.fstatSync(fd).size, W = 1 << 16; let buf = Buffer.alloc(W), at = -1, o = 0;
  const need = (n) => { if (at < 0 || o < at || o + n > at + W) { at = o; const got = fs.readSync(fd, buf, 0, W, at); if (got < n) throw new Error(`${file}: ends too soon`); } return o - at; };
  const i32 = () => { const p = need(4); o += 4; return buf.readInt32LE(p); }, f32 = () => { const p = need(4); o += 4; return buf.readFloatLE(p); }, u8 = () => { const p = need(1); o += 1; return buf[p]; }, str = () => { const n = i32(), p = need(n); o += n; return buf.toString('utf8', p, p + n); };
  const whole = (from, n) => { const b = Buffer.alloc(n); let g = 0; while (g < n) { const k = fs.readSync(fd, b, g, n - g, from + g); if (!k) throw new Error(`${file}: ends too soon`); g += k; } return b; };
  try {
    { const p = need(6); if (buf.toString('latin1', p, p + 6) !== 'sc6969') throw new Error(`${file} is not a kn5`); o += 6; } if (i32() > 5) i32();
    for (let n = i32(); n > 0; n--) { if (!i32()) continue; str(); const l = i32(); o += l; }
    const mats = []; for (let n = i32(); n > 0; n--) { mats.push(str()); str(); o += 6; for (let k = i32(); k > 0; k--) { str(); o += 40; } for (let k = i32(); k > 0; k--) { str(); i32(); str(); } }
    const left = [1]; while (left.length) { const k = left.pop(); if (k > 1) left.push(k - 1); const type = i32(), name = str(), children = i32(); u8();
      if (type === 1) o += 64; else if (type === 2) { o += 3; const nv = i32(), v0 = o; o += 44 * nv; const ni = i32(), i0 = o; o += 2 * ni; const mat = mats[i32()]; i32(); const from = f32(), to = f32(), c = [f32(), f32(), f32()], r = f32(), drawn = u8() === 1;
        if (near(c[0], c[2], r)) { const b = whole(v0, 44 * nv + 4 + 2 * ni); yield { name, mat, from, to, drawn, ni, corner: (t, k) => 44 * b.readUInt16LE(44 * nv + 4 + 2 * (t + k)), x: (v) => b.readFloatLE(v), y: (v) => b.readFloatLE(v + 4), z: (v) => b.readFloatLE(v + 8) }; } }
      else throw new Error(`${file}: a node of type ${type} is not read`); if (children) left.push(children); }
    if (o !== size) throw new Error(`${file}: read ${o} of ${size} bytes`);
  } finally { fs.closeSync(fd); }
}
module.exports = { meshesNear };

// C L338: crops the same device-px rect from several PNGs and stacks them top to bottom, one output PNG.  node crop.cjs out.png x y w h a.png b.png ...
'use strict';
const fs = require('fs'), zlib = require('zlib');
function png(file) { const b = fs.readFileSync(file); let o = 8, w, h, ct, id = []; while (o < b.length) { const len = b.readUInt32BE(o), t = b.toString('ascii', o + 4, o + 8), d = b.subarray(o + 8, o + 8 + len); if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; } else if (t === 'IDAT') id.push(d); else if (t === 'IEND') break; o += 12 + len; }
  const bpp = ct === 6 ? 4 : 3, raw = zlib.inflateSync(Buffer.concat(id)), st = w * bpp, out = Buffer.alloc(h * st);
  for (let y = 0; y < h; y++) { const f = raw[y * (st + 1)], s = raw.subarray(y * (st + 1) + 1, (y + 1) * (st + 1)), r = y * st; for (let x = 0; x < st; x++) { const a = x >= bpp ? out[r + x - bpp] : 0, u = y ? out[r - st + x] : 0, c = y && x >= bpp ? out[r - st + x - bpp] : 0; let v = s[x]; if (f === 1) v += a; else if (f === 2) v += u; else if (f === 3) v += (a + u) >> 1; else if (f === 4) { const p = a + u - c, pa = Math.abs(p - a), pb = Math.abs(p - u), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? u : c; } out[r + x] = v & 255; } }
  return { w, h, bpp, px: out }; }
const crcT = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c >>> 0; }
const crc = (buf) => { let x = 0xffffffff; for (const b of buf) x = crcT[(x ^ b) & 255] ^ (x >>> 8); return (x ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
const [outF, X, Y, Wd, Ht, ...files] = process.argv.slice(2); const x0 = +X, y0 = +Y, w = +Wd, h = +Ht, rows = [];
for (const f of files) { const P = png(f); for (let y = 0; y < h; y++) { const r = Buffer.alloc(1 + w * 3); for (let x = 0; x < w; x++) { const i = ((y0 + y) * P.w + x0 + x) * P.bpp; r[1 + x * 3] = P.px[i]; r[2 + x * 3] = P.px[i + 1]; r[3 + x * 3] = P.px[i + 2]; } rows.push(r); }
  const gap = Buffer.alloc(1 + w * 3, 255); gap[0] = 0; for (let k = 0; k < 6; k++) rows.push(gap); }
const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(rows.length, 4); ih[8] = 8; ih[9] = 2;
fs.writeFileSync(outF, Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(Buffer.concat(rows))), chunk('IEND', Buffer.alloc(0))]));
console.log('wrote', outF, w, rows.length);

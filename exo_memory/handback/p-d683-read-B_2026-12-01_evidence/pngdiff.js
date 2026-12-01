// pngdiff.js (pane B, D683 read): how many pixels differ between two same-size PNGs (8-bit RGB/RGBA, non-interlaced), and their bounding box. Node built-ins only.
//   node pngdiff.js a.png b.png [threshold per channel, default 8]
'use strict';
const fs = require('fs'), zlib = require('zlib');
const decode = (f) => {
  const b = fs.readFileSync(f); let o = 8, w, h, ct, idat = [];
  while (o < b.length) {
    const n = b.readUInt32BE(o), t = b.toString('ascii', o + 4, o + 8), d = b.subarray(o + 8, o + 8 + n);
    if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); if (d[8] !== 8 || d[12] !== 0) throw new Error('unsupported png ' + f); ct = d[9]; }
    if (t === 'IDAT') idat.push(d);
    o += 12 + n;
  }
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : 0; if (!bpp) throw new Error('colour type ' + ct);
  const raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, px = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const ft = raw[y * (stride + 1)], src = y * (stride + 1) + 1;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? px[y * stride + x - bpp] : 0, up = y ? px[(y - 1) * stride + x] : 0, c = y && x >= bpp ? px[(y - 1) * stride + x - bpp] : 0, r = raw[src + x];
      let v;
      if (ft === 0) v = r; else if (ft === 1) v = r + a; else if (ft === 2) v = r + up; else if (ft === 3) v = r + ((a + up) >> 1);
      else { const p = a + up - c, pa = Math.abs(p - a), pb = Math.abs(p - up), pc = Math.abs(p - c); v = r + (pa <= pb && pa <= pc ? a : pb <= pc ? up : c); }
      px[y * stride + x] = v & 255;
    }
  }
  return { w, h, bpp, px };
};
const [A, B, TH] = process.argv.slice(2), th = Number(TH || 8), a = decode(A), b = decode(B);
if (a.w !== b.w || a.h !== b.h) throw new Error('sizes differ');
let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) {
  let d = 0; for (let k = 0; k < 3; k++) d = Math.max(d, Math.abs(a.px[(y * a.w + x) * a.bpp + k] - b.px[(y * b.w + x) * b.bpp + k]));
  if (d > th) { n++; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
}
console.log(JSON.stringify({ differ: n, of: a.w * a.h, box: n ? [x0, y0, x1, y1] : null }));

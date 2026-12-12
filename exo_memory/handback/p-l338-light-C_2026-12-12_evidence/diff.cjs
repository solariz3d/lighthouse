// C L338: how far two PNGs of the same size differ: mean |difference| of luma (0..255), mean luma of each, and the share of pixels off by more than 8.
//   node diff.cjs a.png b.png
'use strict';
const fs = require('fs'), zlib = require('zlib');
function png(file) {
  const b = fs.readFileSync(file); let o = 8, w, h, depth, ctype, idat = [];
  while (o < b.length) { const len = b.readUInt32BE(o), type = b.toString('ascii', o + 4, o + 8), d = b.subarray(o + 8, o + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); depth = d[8]; ctype = d[9]; } else if (type === 'IDAT') idat.push(d); else if (type === 'IEND') break; o += 12 + len; }
  const bpp = { 2: 3, 6: 4 }[ctype]; if (depth !== 8 || !bpp) throw new Error(`${file}: depth ${depth} type ${ctype}`);
  const raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, out = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) { const f = raw[y * (stride + 1)], src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)), row = y * stride;
    for (let x = 0; x < stride; x++) { const a = x >= bpp ? out[row + x - bpp] : 0, up = y ? out[row - stride + x] : 0, c = y && x >= bpp ? out[row - stride + x - bpp] : 0; let v = src[x];
      if (f === 1) v += a; else if (f === 2) v += up; else if (f === 3) v += (a + up) >> 1; else if (f === 4) { const p = a + up - c, pa = Math.abs(p - a), pb = Math.abs(p - up), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? up : c; }
      out[row + x] = v & 255; } }
  const L = new Float64Array(w * h); for (let i = 0; i < w * h; i++) { const p = i * bpp; L[i] = 0.2126 * out[p] + 0.7152 * out[p + 1] + 0.0722 * out[p + 2]; }
  return { w, h, L };
}
const [A, B] = process.argv.slice(2).map(png);
if (A.w !== B.w || A.h !== B.h) throw new Error(`sizes differ: ${A.w}x${A.h} and ${B.w}x${B.h}`);
let d = 0, sa = 0, sb = 0, big = 0; const n = A.w * A.h;
for (let i = 0; i < n; i++) { const x = Math.abs(A.L[i] - B.L[i]); d += x; sa += A.L[i]; sb += B.L[i]; if (x > 8) big++; }
console.log(JSON.stringify({ size: [A.w, A.h], meanLumaA: +(sa / n).toFixed(2), meanLumaB: +(sb / n).toFixed(2), meanAbsDiff: +(d / n).toFixed(2), over8: big, over8Pct: +(100 * big / n).toFixed(2) }));

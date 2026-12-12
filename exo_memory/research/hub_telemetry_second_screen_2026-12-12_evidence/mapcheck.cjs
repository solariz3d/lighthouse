// L332 C: does a world point land on map.png at ((x + X_OFFSET) / SCALE_FACTOR, (z + Z_OFFSET) / SCALE_FACTOR)?
// Read only. For every track layout in the AC folder with data/map.ini, map.png and ai/fast_lane.ai, project the AI line's points
// and count how many land on a drawn pixel (alpha > 0, or within 2 px of one). The null is the same points mirrored in x
// and in z (a wrong formula of the same scale): if those hit as often, the check says nothing.
// Prints counts only, never a track's folder name. Usage: node mapcheck.cjs <AC root>
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');

function png(file) {
  const b = fs.readFileSync(file);
  if (b.readUInt32BE(0) !== 0x89504e47) throw new Error('not a png');
  let o = 8, w, h, depth, ctype, inter, idat = [];
  while (o < b.length) {
    const len = b.readUInt32BE(o), type = b.toString('ascii', o + 4, o + 8), d = b.subarray(o + 8, o + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); depth = d[8]; ctype = d[9]; inter = d[12]; }
    else if (type === 'IDAT') idat.push(d);
    else if (type === 'IEND') break;
    o += 12 + len;
  }
  if (depth !== 8 || inter !== 0) throw new Error(`unsupported png depth ${depth} interlace ${inter}`);
  const bpp = { 0: 1, 2: 3, 4: 2, 6: 4 }[ctype];
  if (!bpp) throw new Error(`unsupported colour type ${ctype}`);
  const raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, out = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)), row = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[row + x - bpp] : 0, up = y ? out[row - stride + x] : 0, c = y && x >= bpp ? out[row - stride + x - bpp] : 0;
      let v = src[x];
      if (f === 1) v += a; else if (f === 2) v += up; else if (f === 3) v += (a + up) >> 1;
      else if (f === 4) { const p = a + up - c, pa = Math.abs(p - a), pb = Math.abs(p - up), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? up : c; }
      out[row + x] = v & 255;
    }
  }
  // "drawn": alpha > 0 where there is alpha, else any channel > 0
  const drawn = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const p = i * bpp;
    drawn[i] = ctype === 6 ? out[p + 3] > 0 : ctype === 4 ? out[p + 1] > 0 : out[p] > 0 || (bpp === 3 && (out[p + 1] > 0 || out[p + 2] > 0));
  }
  return { w, h, drawn };
}
function ini(file) {
  const p = {};
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) { const m = /^\s*([A-Z_]+)\s*=\s*([-0-9.eE]+)/.exec(line); if (m) p[m[1]] = +m[2]; }
  return p;
}
function aiPoints(file) {
  const b = fs.readFileSync(file);
  if (b.length < 16 || b.readInt32LE(0) !== 7) return null;
  const n = b.readInt32LE(4); if (!(n > 2) || b.length < 16 + n * 20) return null;
  const pts = [];
  for (let i = 0; i < n; i++) { const o = 16 + i * 20; pts.push([b.readFloatLE(o), b.readFloatLE(o + 8)]); }
  return pts;
}
function hits(img, pts, f) {
  let hit = 0, inside = 0;
  for (const [x, z] of pts) {
    const [px, py] = f(x, z), ix = Math.floor(px), iy = Math.floor(py);
    if (ix < 0 || iy < 0 || ix >= img.w || iy >= img.h) continue;
    inside++;
    let ok = false;
    for (let dy = -2; dy <= 2 && !ok; dy++) for (let dx = -2; dx <= 2 && !ok; dx++) {
      const X = ix + dx, Y = iy + dy;
      if (X >= 0 && Y >= 0 && X < img.w && Y < img.h && img.drawn[Y * img.w + X]) ok = true;
    }
    if (ok) hit++;
  }
  return { hit, inside, n: pts.length };
}

const root = path.join(process.argv[2], 'content', 'tracks');
const layouts = [];
for (const t of fs.readdirSync(root)) {
  const tdir = path.join(root, t);
  if (!fs.statSync(tdir).isDirectory()) continue;
  const cands = [tdir, ...fs.readdirSync(tdir).map((s) => path.join(tdir, s)).filter((d) => fs.statSync(d).isDirectory())];
  for (const d of cands) {
    const mi = path.join(d, 'data', 'map.ini'), mp = path.join(d, 'map.png'), ai = path.join(d, 'ai', 'fast_lane.ai');
    if (fs.existsSync(mi) && fs.existsSync(mp) && fs.existsSync(ai)) layouts.push({ mi, mp, ai });
  }
}
const rows = [];
let skipped = 0;
for (const L of layouts) {
  try {
    const p = ini(L.mi), img = png(L.mp), pts = aiPoints(L.ai);
    if (!pts || !(p.SCALE_FACTOR > 0)) { skipped++; continue; }
    const fwd = (x, z) => [(x + p.X_OFFSET) / p.SCALE_FACTOR, (z + p.Z_OFFSET) / p.SCALE_FACTOR];
    // nulls: the same scale, mirrored about the picture's centre in x, then in z
    const mx = (x, z) => { const [a, b] = fwd(x, z); return [img.w - a, b]; };
    const mz = (x, z) => { const [a, b] = fwd(x, z); return [a, img.h - b]; };
    rows.push({ f: hits(img, pts, fwd), mx: hits(img, pts, mx), mz: hits(img, pts, mz), iniW: p.WIDTH, pngW: img.w });
  } catch (e) { skipped++; }
}
const frac = (r) => (r.inside ? r.hit / r.inside : 0);
const sorted = rows.map((r) => frac(r.f)).sort((a, b) => a - b);
const med = (a) => a.length ? a[Math.floor(a.length / 2)] : NaN;
console.log(`layouts with map.ini + map.png + fast_lane.ai: ${layouts.length}; read: ${rows.length}; skipped (unreadable): ${skipped}`);
console.log(`formula: AI points on a drawn pixel (within 2 px), median ${(med(sorted) * 100).toFixed(1)} %, min ${(sorted[0] * 100).toFixed(1)} %`);
console.log(`  layouts >= 95 %: ${sorted.filter((v) => v >= 0.95).length} of ${rows.length}; >= 80 %: ${sorted.filter((v) => v >= 0.8).length}`);
console.log(`  points inside the picture: ${rows.reduce((s, r) => s + r.f.inside, 0)} of ${rows.reduce((s, r) => s + r.f.n, 0)}`);
const nx = rows.map((r) => frac(r.mx)).sort((a, b) => a - b), nz = rows.map((r) => frac(r.mz)).sort((a, b) => a - b);
console.log(`null, mirrored in x: median ${(med(nx) * 100).toFixed(1)} %; mirrored in z: median ${(med(nz) * 100).toFixed(1)} %`);
console.log(`layouts where a mirror beats the formula: ${rows.filter((r) => frac(r.mx) > frac(r.f) || frac(r.mz) > frac(r.f)).length}`);
console.log(`map.ini WIDTH equals the png width (within 1 px): ${rows.filter((r) => Math.abs(r.iniW - r.pngW) <= 1).length} of ${rows.length}`);

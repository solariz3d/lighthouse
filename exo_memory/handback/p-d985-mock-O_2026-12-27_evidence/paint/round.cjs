'use strict';
// round.cjs: lays the pictures taken from the car's table (eyes.cjs, by the bench map-stills) into one picture all round, and writes it with the car's skin as a script
//   node round.cjs <folder of the stills> <skin.jpg> <out folder>
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), eyes = require('./eyes.cjs');
const [dir, skin, out] = process.argv.slice(2), W = 4096, H = 2048, w = 1600, h = 900, t = 10.125 / 18, tx = t * 16 / 9;
const S = eyes.map(([n, a, p]) => { const f = [Math.cos(p) * Math.sin(a), Math.sin(p), Math.cos(p) * Math.cos(a)], r = [-Math.cos(a), 0, Math.sin(a)], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  return { f, r, u, px: execFileSync('ffmpeg', ['-v', 'error', '-i', path.join(dir, `noon_${n}.jpg`), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 28 }) }; });
const o = Buffer.alloc(W * H * 3);
for (let y = 0; y < H; y++) { const b = (y + 0.5) / H * Math.PI, sy = Math.cos(b), sr = Math.sin(b); for (let x = 0; x < W; x++) { const a = ((x + 0.5) / W - 0.5) * 2 * Math.PI, d = [sr * Math.sin(a), sy, sr * Math.cos(a)]; let q = 0, c = [0, 0, 0];
  for (const s of S) { const z = d[0] * s.f[0] + d[1] * s.f[1] + d[2] * s.f[2]; if (z < 0.2) continue; const X = (d[0] * s.r[0] + d[1] * s.r[1] + d[2] * s.r[2]) / z / tx, Y = (d[0] * s.u[0] + d[1] * s.u[1] + d[2] * s.u[2]) / z / t, m = Math.min(1 - Math.abs(X), 1 - Math.abs(Y)); if (m <= 0.004) continue;
    const k = Math.pow(m, 3), fx = (X + 1) / 2 * w - 0.5, fy = (1 - Y) / 2 * h - 0.5, x0 = Math.max(0, Math.min(w - 2, fx | 0)), y0 = Math.max(0, Math.min(h - 2, fy | 0)), u = Math.min(1, Math.max(0, fx - x0)), v = Math.min(1, Math.max(0, fy - y0)), i = (y0 * w + x0) * 3; q += k;
    for (let j = 0; j < 3; j++) c[j] += k * ((s.px[i + j] * (1 - u) + s.px[i + 3 + j] * u) * (1 - v) + (s.px[i + w * 3 + j] * (1 - u) + s.px[i + w * 3 + 3 + j] * u) * v); }
  if (q) for (let j = 0; j < 3; j++) o[(y * W + x) * 3 + j] = c[j] / q; } }
const jpg = path.join(out, '..', 'round.jpg'); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-i', '-', '-q:v', '3', jpg], { input: o });
const url = (f) => 'data:image/jpeg;base64,' + fs.readFileSync(f).toString('base64'); fs.writeFileSync(path.join(out, 'pictures.js'), `window.PICTURES = { round: "${url(jpg)}", skin: "${url(skin)}" };\n`); console.log(fs.statSync(path.join(out, 'pictures.js')).size);

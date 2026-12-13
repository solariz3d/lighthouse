// e-l361-three: pixel compare of the settled stills (trace.cjs STILL=): the Showroom (og) and the Reflection Point (refl), before (builder main 354fda8b2)
// and after (the three patch), two cold runs each. The two runs of one tree give the run-to-run floor (the world moves: a still is taken at a moment);
// before against after is then read against that floor.
//   node stillcmp.cjs <dir> <png.js>     (png.js: the tree's app/test/png.js, the page tests' decoder)
// Per pair: pixels differing at all, by more than 8 and by more than 32 in a channel, the largest channel difference, and where they are (a 8 x 5
// grid of the frame, the share of each cell's pixels differing by more than 8, in %).
'use strict';
const fs = require('fs'), path = require('path');
const [dir, pngJs] = process.argv.slice(2);
const { decode } = require(path.resolve(pngJs));
const load = (n) => decode(fs.readFileSync(path.join(dir, n)));
function cmp(a, b) {
  const A = load(a), B = load(b);
  if (A.w !== B.w || A.h !== B.h) return { a, b, error: `sizes ${A.w}x${A.h} vs ${B.w}x${B.h}` };
  const GX = 8, GY = 5, cell = new Array(GX * GY).fill(0), cellN = new Array(GX * GY).fill(0);
  let any = 0, over8 = 0, over32 = 0, max = 0;
  for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) {
    const p = A.px(x, y), q = B.px(x, y), d = Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]));
    const c = Math.min(GY - 1, Math.floor((y * GY) / A.h)) * GX + Math.min(GX - 1, Math.floor((x * GX) / A.w)); cellN[c]++;
    if (d > 0) any++; if (d > 8) { over8++; cell[c]++; } if (d > 32) over32++; if (d > max) max = d;
  }
  const n = A.w * A.h, pc = (k) => +((100 * k) / n).toFixed(3);
  const grid = []; for (let gy = 0; gy < GY; gy++) grid.push(cell.slice(gy * GX, gy * GX + GX).map((k, i) => +((100 * k) / cellN[gy * GX + i]).toFixed(1)).join(' '));
  return { a, b, size: `${A.w}x${A.h}`, any: pc(any), over8: pc(over8), over32: pc(over32), max, grid };
}
const rows = [];
for (const v of ['og', 'refl']) for (const [a, b, what] of [['s-before1', 's-before2', 'floor, before vs before'], ['s-after1', 's-after2', 'floor, after vs after'],
  ['s-before1', 's-after1', 'before vs after (run 1)'], ['s-before2', 's-after2', 'before vs after (run 2)']]) {
  const fa = `${a}-${v}.png`, fb = `${b}-${v}.png`;
  if (!fs.existsSync(path.join(dir, fa)) || !fs.existsSync(path.join(dir, fb))) { rows.push({ v, what, missing: [fa, fb].filter((f) => !fs.existsSync(path.join(dir, f))) }); continue; }
  rows.push({ v, what, ...cmp(fa, fb) });
}
for (const r of rows) {
  if (r.missing) { console.log(`${r.v} ${r.what}: MISSING ${r.missing.join(', ')}`); continue; }
  if (r.error) { console.log(`${r.v} ${r.what}: ${r.error}`); continue; }
  console.log(`${r.v} ${r.what} (${r.size}): differ ${r.any}% | >8 ${r.over8}% | >32 ${r.over32}% | max ${r.max}`);
  console.log(`    >8 by cell (%, 8 x 5, top row first): ${r.grid.join(' / ')}`);
}

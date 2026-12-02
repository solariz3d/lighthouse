// diagcopy.js (pane A, L283): a diagnostic copy of a fast_lane.ai (version 7, hasGrid 0) keeping only the given points, every byte of a kept point as it was
// except what the removal makes untrue: ids renumbered from 0; each point's cumulative length re-summed from the new first point over the float32 positions;
// and, at a point whose next point was removed, its distance to the next point, its forward unit vector and its grade (forward.y) re-aimed at the new next.
// The last point keeps its length 0 and its forward (an open line). usage: node diagcopy.js <in.ai> <out.ai> <drop ranges like 0-0,497-1516>
'use strict';
const fs = require('fs'), b = fs.readFileSync(process.argv[2]), n = b.readInt32LE(4), drop = new Set();
for (const r of process.argv[4].split(',')) { const [a, c] = r.split('-').map(Number); for (let i = a; i <= c; i++) drop.add(i); }
const keep = []; for (let i = 0; i < n; i++) if (!drop.has(i)) keep.push(i);
const E0 = 16 + n * 20 + 4, m = keep.length, out = Buffer.alloc(16 + m * 20 + 4 + m * 72 + 4);
b.copy(out, 0, 0, 16); out.writeInt32LE(m, 4);
const pos = (i) => [0, 1, 2].map((j) => b.readFloatLE(16 + i * 20 + j * 4));
let len = 0;
keep.forEach((i, k) => {
  const p = pos(i); if (k > 0) { const q = pos(keep[k - 1]); len += Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }
  const o = 16 + k * 20; b.copy(out, o, 16 + i * 20, 16 + i * 20 + 12); out.writeFloatLE(len, o + 12); out.writeInt32LE(k, o + 16);
});
out.writeInt32LE(m, 16 + m * 20);
const X0 = 16 + m * 20 + 4; let reaimed = 0;
keep.forEach((i, k) => {
  const o = X0 + k * 72; b.copy(out, o, E0 + i * 72, E0 + i * 72 + 72);
  if (k < m - 1 && keep[k + 1] !== i + 1) {   // the next point was removed: aim at the new next
    const p = pos(i), q = pos(keep[k + 1]), d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d);
    out.writeFloatLE(l, o + 12 * 4); out.writeFloatLE(d[0] / l, o + 13 * 4); out.writeFloatLE(d[1] / l, o + 14 * 4); out.writeFloatLE(d[2] / l, o + 15 * 4); out.writeFloatLE(d[1] / l, o + 17 * 4); reaimed++;
  }
});
out.writeInt32LE(0, X0 + m * 72);
fs.writeFileSync(process.argv[3], out);
console.log(`${process.argv[3]}: ${m} of ${n} points kept, ${n - m} dropped (${process.argv[4]}), ${reaimed} point(s) re-aimed, ${out.length} B`);

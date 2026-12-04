// mkstandin.js <track folder> <out dir>: STAND-IN scratch lines for the dry cycle only (not N2-3's lines; P and A make those). From the
// 12 AC_PIT boxes the gate reads: a "profile" parallel to the row of boxes at an offset, and a "pit line" parallel at another, each
// 1 km long through the boxes. Variants are made so each gate check fires: far (passes), near the profile, over the box, the pit line a
// copy of the profile, 2 rows, no z column. Prints the offsets, never a coordinate.
const fs = require('fs'), path = require('path');
const { pitBoxes } = require('C:/consonance-scratch/e-n23/repo/harness/tools/gate286.js');
const [track, out] = process.argv.slice(2);
const P = pitBoxes(track, ''), n = Object.keys(P).length, b0 = P[0], bN = P[n - 1];
let dx = bN[0] - b0[0], dz = bN[2] - b0[2]; const L = Math.hypot(dx, dz); dx /= L; dz /= L;   // along the row (x, z)
const nx = -dz, nz = dx;                                                                     // across it
const line = (off, rows = 201) => Array.from({ length: rows }, (_, k) => { const s = -500 + 1000 * k / (rows - 1); return [b0[0] + dx * s + nx * off, b0[1], b0[2] + dz * s + nz * off]; });
const csv = (pts, head = 's_m,x,y,z') => [head, ...pts.map((p, k) => `${k * 5},${p.map((v) => v.toFixed(3)).join(',')}`)].join('\n') + '\n';
fs.mkdirSync(out, { recursive: true });
const w = (f, s) => fs.writeFileSync(path.join(out, f), s, { flag: 'wx' });
w('profile_far.csv', csv(line(+30)));        // 30 m off the row of boxes: check 5 passes (at least 10 m)
w('pit_far.csv', csv(line(-8)));             // 8 m the other side: check 6 passes (more than 3 m)
w('profile_near.csv', csv(line(+5)));        // 5 m: check 5 refuses
w('pit_over.csv', csv(line(-1.5)));          // 1.5 m: check 6 refuses
w('pit_same.csv', csv(line(+30)));           // the profile's points: check 3 refuses (not a dedicated pit lane)
w('pit_2rows.csv', csv(line(-8, 2)));        // 2 rows: refused (at least 3)
w('pit_noz.csv', csv(line(-8).map((p) => p.slice(0, 2)), 's_m,x,y'));   // no z column: refused
console.log(`boxes ${n}; row length ${L.toFixed(1)} m; stand-in lines written to ${out}`);

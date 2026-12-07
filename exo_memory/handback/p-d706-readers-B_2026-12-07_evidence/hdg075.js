// hdg075.js (pane B, D706; rewritten on D from p-l296-landing-B section 19.7 row 8, L's hdg075.js 56f56539ae1b29f4 not being on D).
// Per jump pass (rec706.js passes(); touchdown as flt.js), the heading against the line at the car's row, at touchdown + T s (0.75):
// the record's hdg (deg; the car's look, atan2(look x, look z), as A's yawgain.js reads it) minus the line's own heading at the car's
// place (atan2(dx, dz) over row-1 .. row+2), wrapped to -180..180. Row 8 registers |heading off the line| at +0.75 s <= 45 deg.
// No positions are printed. usage: node hdg075.js <rec dir> <profile csv> [top row 5502] [T 0.75] [car 1]
'use strict';
const R = require('./rec706.js');
const [dir, prof, topA = '5502', TA = '0.75', car = '1'] = process.argv.slice(2);
if (!dir || !prof) throw new Error('usage: node hdg075.js <rec dir> <profile csv> [top row] [T s] [car]');
const top = +topA, T = +TA, P = R.readProfile(prof), F = R.placeAll(R.readRecord(dir, car), P);
const wrap = (a) => ((a + 180) % 360 + 360) % 360 - 180;
const f = (x, d = 1, w = 8) => (Number.isFinite(x) ? x.toFixed(d) : 'na').padStart(w);
console.log(`${F.length} frames of car ${car}; top row ${top}; heading at touchdown + ${T} s`);
console.log('pass  t touch   t read    row     heading off line  |off|');
R.passes(F, P, top).forEach((p, n) => {
  if (p.td < 0) { console.log(`${String(n + 1).padStart(4)}  no touchdown found`); return; }
  // the heading interpolated at exactly touchdown + T between the two frames either side (the car yaws 100-300 deg/s there, so one
  // 5 ms frame moves the reading by up to 1.5 deg); no frame pair within 0.05 s of it reads as not found
  const tr = F[p.td].t + T; let k = R.at(F, tr); if (F[k].t > tr && k > 0) k--;
  const a = F[k], b = F[Math.min(F.length - 1, k + 1)];
  if (!(a.t <= tr && b.t >= tr && b.t - a.t <= 0.05)) { console.log(`${String(n + 1).padStart(4)} ${f(F[p.td].t, 3, 9)}  no frames either side of +${T} s within 0.05 s`); return; }
  const u = b.t > a.t ? (tr - a.t) / (b.t - a.t) : 0, h = a.hdg + u * wrap(b.hdg - a.hdg), row = a.row + u * (b.row - a.row);
  const off = wrap(h - R.lineAt(P, row).hdg);
  console.log(`${String(n + 1).padStart(4)} ${f(F[p.td].t, 3, 9)} ${f(tr, 3, 9)} ${f(row, 1, 8)} ${f(off, 1, 14)}    ${f(Math.abs(off), 1, 7)}`);
});

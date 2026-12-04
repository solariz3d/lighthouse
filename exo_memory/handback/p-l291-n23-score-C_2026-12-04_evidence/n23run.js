// n23run.js (L291, pane C): car 1 in the N2-3 run record, read only. Profile row = p205 (the driver's row on P's profile, 1 m apart).
// Prints: the row reached over time, every 209 = 4 flight with its lip row and speed, the stall events with car 1's row, mode and
// speed at that moment, and every frame-to-frame jump in position over 20 m (a put-back or a reset). Relative numbers and rows only.
//   node n23run.js <rec dir>
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2], A = [], E = [];
let cols;
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') cols = c[2].split(',');
  if (c[0] === 'E') E.push({ t: +c[1], car: c[2], kind: c[3], x: +c[6], y: +c[7], z: +c[8], info: c[9] });
  if (c[0] !== 'A' || c[2] !== '1') continue;
  const o = {}; cols.forEach((k, i) => { o[k] = +c[i + 1]; }); A.push(o);
}
A.sort((a, b) => a.t - b.t);
const ix = (k) => cols.indexOf(k);
console.log(`frames of car 1: ${A.length}, t ${A[0].t}-${A[A.length - 1].t}`);
const near = (t) => { let b = A[0]; for (const a of A) { if (a.t <= t) b = a; else break; } return b; };
const fmt = (a) => `t ${a.t.toFixed(3)} row ${a.p205} mode(209) ${a.p209} ${a.kmh.toFixed(1)} km/h gas ${a.gas.toFixed(2)} brake ${a.brake.toFixed(2)} tow(207) ${a.p207} offset(206) ${a.p206.toFixed(1)} m pitch ${a.pitch.toFixed(1)} roll ${a.roll.toFixed(1)}`;
console.log('\n== events other than takeoff/landing/collision');
for (const e of E) if (!['takeoff', 'landing', 'collision'].includes(e.kind)) console.log(`${e.t.toFixed(3)} car ${e.car} ${e.kind} ${e.info || ''}${e.car === '1' ? '  | car 1: ' + fmt(near(e.t)) : ''}`);
console.log('\n== jumps in position over 20 m between frames');
for (let i = 1; i < A.length; i++) { const d = Math.hypot(A[i].x - A[i - 1].x, A[i].y - A[i - 1].y, A[i].z - A[i - 1].z); if (d > 20) console.log(`moved ${d.toFixed(0)} m between t ${A[i - 1].t.toFixed(3)} and ${A[i].t.toFixed(3)}; before: ${fmt(A[i - 1])}\n    after: ${fmt(A[i])}`); }
console.log('\n== flights (209 = 4 runs over 0.25 s)');
for (let i = 1; i < A.length; i++) {
  if (!(A[i].p209 === 4 && A[i - 1].p209 !== 4)) continue;
  let k = i; while (k < A.length && A[k].p209 === 4) k++;
  const L = A[i - 1], air = (k < A.length ? A[k].t : A[k - 1].t) - L.t; if (air < 0.25) continue;
  const end = k < A.length ? A[k] : A[k - 1];
  console.log(`lip t ${L.t.toFixed(2)} row ${L.p205} ${L.kmh.toFixed(0)} km/h; air ${air.toFixed(2)} s; down at row ${end.p205}, mode after ${end.p209}`);
}
console.log('\n== the row reached: max row by 30 s window, and the rows of #3 (12860), #5 (17001), #6 (23405)');
let w = 0, mx = -1, mn = 1e9;
for (const a of A) { if (a.t >= w + 30) { console.log(`  t ${w}-${w + 30}: rows ${mn}-${mx}`); w += 30; mx = -1; mn = 1e9; } if (a.p205 > mx) mx = a.p205; if (a.p205 < mn) mn = a.p205; }
console.log(`  t ${w}-end: rows ${mn}-${mx}`);
for (const [lab, r] of [['#3', 12860], ['#5', 17001], ['#6', 23405]]) { const hit = A.filter((a) => Math.abs(a.p205 - r) <= 20); console.log(`${lab} lip row ${r}: frames within 20 rows ${hit.length}${hit.length ? ', first ' + fmt(hit[0]) : ''}`); }
const maxRow = A.reduce((m, a) => (a.p205 < 32000 && a.p205 > m ? a.p205 : m), -1);
console.log(`furthest row reached (rows under 32000, the start box sits at 32090): ${maxRow}`);

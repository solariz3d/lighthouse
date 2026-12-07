// row46.js <rec dir> <profile csv> [top 5502] [car 1] (pane P, D706): section 19.7 rows 4 and 6 per jump pass, the passes and
// touchdowns being B's (rec706.js passes(), p-d706-readers-B; loaded from B's evidence folder beside this one).
//   row 4: over touchdown + 0.2 .. + 2.0 s, the frames with all four wheels unloaded. Printed two ways: lk only (every lk at 0, the
//          convention of B's touches.js) and lk with droop (every lk at 0 AND every st at 0.012 m or less); which one reproduces the
//          registered figures (car15 266-294, car14 fit 0 and 13) is the one scored. Registered <= 50.
//   row 6: km/h at touchdown + 1.5 s (the frame nearest). Registered 330-450.
// No positions are printed.
'use strict';
const fs = require('fs'), path = require('path');
const R = require(path.join(__dirname, '..', 'p-d706-readers-B_2026-12-07_evidence', 'rec706.js'));
const [dir, prof, topA = '5502', car = '1'] = process.argv.slice(2);
const top = +topA, P = R.readProfile(prof), F = R.placeAll(R.readRecord(dir, car), P);
// the suspension travel, read in the same order as readRecord (car's A lines, sorted by t)
let cols = null; const ST = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const a = l.split('\t'); if (a[0] === 'H' && a[1] === 'cols_S') { cols = {}; a[2].split(',').forEach((k, j) => { cols[k] = j + 1; }); continue; }
  if (a[0] !== 'A' || !cols || a[cols.car] !== car) continue;
  ST.push({ t: +a[cols.t], st: [0, 1, 2, 3].map((k) => +a[cols['st' + k]]) });
}
ST.sort((p, q) => p.t - q.t);
if (ST.length !== F.length || ST.some((s, i) => s.t !== F[i].t)) throw new Error('row46: the st read does not align with rec706 readRecord');
const f = (x, d = 1, w = 7) => (Number.isFinite(x) ? x.toFixed(d) : 'na').padStart(w);
console.log(`${F.length} frames of car ${car}; top row ${top}`);
console.log('pass  t touch   row4 lk-only  row4 lk+droop  frames in window  row6 km/h at +1.5 s');
R.passes(F, P, top).forEach((p, n) => {
  if (p.td < 0) { console.log(`${String(n + 1).padStart(4)}  no touchdown found`); return; }
  const t0 = F[p.td].t; let a = 0, b = 0, w = 0;
  for (let k = p.td; k < F.length && F[k].t <= t0 + 2.0; k++) {
    if (F[k].t < t0 + 0.2) continue; w++;
    if (R.allOff(F[k])) { a++; if (ST[k].st.every((v) => v <= 0.012)) b++; }
  }
  const k6 = R.at(F, t0 + 1.5), ok6 = Math.abs(F[k6].t - (t0 + 1.5)) <= 0.05;
  console.log(`${String(n + 1).padStart(4)} ${f(t0, 3, 9)} ${String(a).padStart(13)} ${String(b).padStart(14)} ${String(w).padStart(17)} ${ok6 ? f(F[k6].kmh, 1, 20) : '   no frame within 0.05 s'}`);
});

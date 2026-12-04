// n23score.js (L291, pane C): N1-N4 of p-l291-n23-registration-C §3 on the N2-3 run, as registered. Read only.
//   node n23score.js <rec dir>
'use strict';
const fs = require('fs'), path = require('path');
const FL = require('./fm/src/validate/flight.js');
const D = Math.PI / 180, dir = process.argv[2], A = []; let cols;
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
  const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') cols = c[2].split(','); if (c[0] !== 'A' || c[2] !== '1') continue;
  const o = {}; cols.forEach((k, i) => { o[k] = +c[i + 1]; }); A.push(o);
}
A.sort((a, b) => a.t - b.t);
const JUMPS = [['#3', 12860, 1.64, [533.7, 589.9], 0.15], ['#5', 17001, 0.65, [570.9, 631.0], 0.10], ['#6', 23405, 1.57, [519.6, 574.4], 0.15]];
const passes = [];
for (let i = 1; i < A.length; i++) {
  if (!(A[i].p209 === 4 && A[i - 1].p209 !== 4)) continue;
  const L = A[i - 1], J = JUMPS.find((j) => Math.abs(L.p205 - j[1]) <= 20); if (!J) continue;
  let k = i; while (k < A.length && A[k].p209 === 4) k++;
  const TD = A[k], air = TD.t - L.t, fl = A.slice(i - 1, k + 1);
  let j = i - 1; while (j > 0 && L.t - A[j].t < 0.1) j--; const P = A[j], dt0 = L.t - P.t;
  const vh = Math.hypot(L.x - P.x, L.z - P.z) / dt0, vy = (L.y - P.y) / dt0, kmh = Math.hypot(vh, vy) * 3.6;
  const al = []; for (let q = 1; q < fl.length - 1; q++) { const a = fl[q - 1], b = fl[q + 1], d = b.t - a.t; if (d > 0) al.push({ t: fl[q].t - L.t, a: Math.atan2((b.y - a.y) / d, Math.hypot(b.x - a.x, b.z - a.z) / d) / D - fl[q].pitch, gas: fl[q].gas }); }
  const maxRoll = Math.max(...fl.slice(1, -1).map((q) => Math.abs(q.roll)));
  const why = []; if (kmh < J[3][0] || kmh > J[3][1]) why.push(`lip ${kmh.toFixed(1)} km/h outside ${J[3][0]}-${J[3][1]}`);
  if (maxRoll > 30) why.push(`|roll| ${maxRoll.toFixed(1)} over 30`);
  const capped = air >= 3.0 - 1e-6 || TD.p209 === 7 && TD.lk0 + TD.lk1 + TD.lk2 + TD.lk3 === 0; if (capped) why.push(`ended at the cap (${air.toFixed(3)} s, after-mode ${TD.p209}, wheels loaded ${TD.lk0 + TD.lk1 + TD.lk2 + TD.lk3})`);
  const at = (key) => (t) => { let b = al[0][key]; for (const q of al) { if (q.t <= t) b = q[key]; else break; } return b; };
  let X = 0; for (let q = 1; q < fl.length; q++) X += Math.hypot(fl[q].x - fl[q - 1].x, fl[q].z - fl[q - 1].z);
  const road = [{ x: 0.5 * X, y: TD.y - L.y }, { x: 3 * X, y: TD.y - L.y }];
  const m = FL.fly({ vh, vy, alpha: at('a'), gas: at('gas'), landingRoad: road });
  const n1 = m.touchdown ? m.touchdown.t - air : null;
  const a2 = al.filter((q) => q.t > 0.3 && q.a <= -2), a4 = al.filter((q) => q.t < 0.8 && q.a <= -2);
  passes.push({ J, L, air, kmh, maxRoll, why, n1, n2: a2.length > 0, n2first: a2.length ? a2[0].t : null, n4cond: a4.length > 0, al, td: TD });
}
for (const p of passes) {
  const [lab, , his] = p.J;
  console.log(`${lab} lip t ${p.L.t.toFixed(3)} row ${p.L.p205}: lip ${p.kmh.toFixed(1)} km/h, air ${p.air.toFixed(3)} s (his ${his}), |roll| max ${p.maxRoll.toFixed(1)}, touch-down mode ${p.td.p209} wheels ${p.td.lk0 + p.td.lk1 + p.td.lk2 + p.td.lk3} ground ${p.td.ground.toFixed(2)}`);
  console.log(`   ${p.why.length ? 'VOID: ' + p.why.join('; ') : 'VALID'}`);
  console.log(`   alpha at 0.1/0.2/0.3/0.4/0.6/0.8/1.0/1.5/2.0/2.5 s: ${[0.1,0.2,0.3,0.4,0.6,0.8,1.0,1.5,2.0,2.5].map((t) => t < p.air ? at2(p.al, t) : '-').join(' ')}; min ${Math.min(...p.al.map((q) => q.a)).toFixed(1)}`);
  console.log(`   N1 model - record ${p.n1 === null ? 'no touch-down in the model' : p.n1.toFixed(3) + ' s'}; N2 alpha <= -2 after 0.3 s: ${p.n2} (first at ${p.n2first === null ? '-' : p.n2first.toFixed(2)} s); N4 condition (before 0.8 s): ${p.n4cond}; air - his ${(p.air - his).toFixed(3)} s`);
}
function at2(al, t) { let b = al[0].a; for (const q of al) { if (q.t <= t) b = q.a; else break; } return b.toFixed(1); }

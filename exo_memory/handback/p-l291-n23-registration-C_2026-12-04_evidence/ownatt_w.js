// ownatt.js (L291, pane C): the force law on CAR 1. For each flight (209 = 4, over 0.5 s) of an E record: car 1's own lip state (the
// 0.1 s before the lip), its own alpha(t) and gas(t) from the record as inputs, the model's time to come down to car 1's own height
// at its touch-down (the first frame out of 209 = 4), against the record. Also the fall it measured against the model's, from 0.3 s.
//   node ownatt.js <rec dir>
'use strict';
const fs = require('fs'), path = require('path');
const FL = require('./wt/src/validate/flight.js');
const D = Math.PI / 180, dir = process.argv[2], F = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
  if (l[0] !== 'A') continue; const c = l.split('\t'); if (c[2] !== '1') continue;
  F.push({ t: +c[1], x: +c[5], y: +c[6], z: +c[7], kmh: +c[8], gas: +c[11], mode: +c[39], pitch: +c[40], roll: +c[41], ground: +c[26] });
}
F.sort((a, b) => a.t - b.t);
for (let i = 1; i < F.length; i++) {
  if (!(F[i].mode === 4 && F[i - 1].mode !== 4)) continue;
  let k = i; while (k < F.length && F[k].mode === 4) k++;
  const L = F[i - 1]; if (F[k - 1].t - L.t < 0.5 || k >= F.length) continue;
  let j = i - 1; while (j > 0 && L.t - F[j].t < (+process.env.LIPW || 0.1)) j--; const P = F[j], dt0 = L.t - P.t;
  const vh = Math.hypot(L.x - P.x, L.z - P.z) / dt0, vy = (L.y - P.y) / dt0;
  const fl = F.slice(i - 1, k + 1), A = [];
  for (let q = 2; q < fl.length; q++) { const a = fl[q - 2], b = fl[q], dt = b.t - a.t; if (dt > 0) A.push({ t: fl[q - 1].t - L.t, a: Math.atan2((b.y - a.y) / dt, Math.hypot(b.x - a.x, b.z - a.z) / dt) / D - fl[q - 1].pitch, gas: fl[q - 1].gas }); }
  const at = (key) => (t) => { let b = A[0][key]; for (const q of A) { if (q.t <= t) b = q[key]; else break; } return b; };
  const TD = F[k], hTD = TD.y - L.y, tTD = TD.t - L.t;
  // a flat road at car 1's own touch-down height, from half its carry on (it must be past its top by then)
  let X = 0; for (let q = 1; q < fl.length - 1; q++) X += Math.hypot(fl[q].x - fl[q - 1].x, fl[q].z - fl[q - 1].z);
  const road = [{ x: 0.5 * X, y: hTD }, { x: 3 * X, y: hTD }];
  const gasFn = (t) => at('gas')(t);
  const r = FL.fly({ vh, vy, alpha: at('a'), gas: gasFn, landingRoad: road });
  const r0 = FL.fly({ vh, vy, alpha: at('a'), gas: null, landingRoad: road });
  const md = r.touchdown ? (r.touchdown.t - tTD).toFixed(3) : (r.clear === false ? 'under its height at half its carry' : 'past');
  const md0 = r0.touchdown ? (r0.touchdown.t - tTD).toFixed(3) : (r0.clear === false ? 'under' : 'past');
  const meanGas = A.reduce((s, q) => s + q.gas, 0) / A.length, maxRoll = Math.max(...fl.map((q) => Math.abs(q.roll)));
  console.log(`lip t ${L.t.toFixed(1)}: ${(Math.hypot(vh, vy) * 3.6).toFixed(0)} km/h, path ${(Math.atan2(vy, vh) / D).toFixed(1)} deg; air ${tTD.toFixed(2)} s; mean gas ${meanGas.toFixed(2)}; |roll| max ${maxRoll.toFixed(0)}; model with its own alpha and gas: ${md} s vs the record (gas 0: ${md0})`);
}

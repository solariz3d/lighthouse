'use strict';
// pressprior.js (scratch, pane C, D706 capture spec; a reading, not a bar): how often HE presses (clutch <= 0.5) on TH, from his own
// recorder files (jump_practice 0.1.0's whole-session S rows, 10 Hz, no heading), by speed band and in the three sections the spec
// names: the Bus Stop (profile rows 2000-2200), the Chicane (3450-3700) and Cup Corner's exit (7550-7750), P's R9 rows.
// A position is put on a profile row by its nearest car-0 frame of E's car21 record (A lines, 209 = 1, p205 = the row), within 12 m.
// Prints file indexes (f00..f31 by sorted name), rows, seconds, counts and fractions only: no names, positions or track ids.
//   node pressprior.js <E's car21 rec dir> <his jump_practice dir>
const fs = require('fs'), path = require('path');
const [REC, HIS, CAR = '1'] = process.argv.slice(2);
if (!REC || !HIS) { console.error('usage: node pressprior.js <car21 rec dir> <his jump_practice dir>'); process.exit(2); }
const CELL = 12, NEAR = 12;
const SEC = { BS: [2000, 2200], CH: [3450, 3700], CX: [7550, 7750] };
const secOf = (r) => Object.keys(SEC).find((k) => r >= SEC[k][0] && r < SEC[k][1]) || null;
const BANDS = [[0, 20], [20, 80], [80, 150], [150, 250], [250, 320], [320, 1e9]];
const bandOf = (v) => BANDS.findIndex(([a, b]) => v >= a && v < b);

// the row map from car21's car-0 frames
const grid = new Map();
let ix = null, nMap = 0;
for (const f of fs.readdirSync(REC).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) {
  for (const l of fs.readFileSync(path.join(REC, f), 'utf8').split(/\r?\n/)) {
    const c = l.split('\t');
    if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
    if (c[0] !== 'A' || !ix || c[ix.car] !== CAR || +c[ix.p209] !== 1) continue;
    const x = +c[ix.x], z = +c[ix.z], row = +c[ix.p205];
    if (![x, z, row].every(Number.isFinite)) continue;
    const key = `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
    if (!grid.has(key)) grid.set(key, []);
    grid.get(key).push([x, z, row]); nMap++;
  }
}
if (!nMap) { console.error('no frames of the given car on the line in the car21 record'); process.exit(1); }
const rowAt = (x, z) => {
  const gx = Math.floor(x / CELL), gz = Math.floor(z / CELL);
  let best = null, bd = NEAR * NEAR;
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const p of grid.get(`${gx + i},${gz + j}`) || []) {
    const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < bd) { bd = d; best = p[2]; }
  }
  return best;
};
console.log(`row map: ${nMap} frames of car ${CAR} on the line`);

const files = fs.readdirSync(HIS).filter((n) => n.endsWith('.tsv')).sort();
const tot = { th: 0, s: 0, band: BANDS.map(() => [0, 0]), sec: {}, ev: {}, gasP: {}, gasF: {}, laps: 0, dip: {} };
for (const k of Object.keys(SEC)) { tot.sec[k] = [0, 0]; tot.ev[k] = 0; tot.gasP[k] = []; tot.gasF[k] = []; }
files.forEach((name, fi) => {
  let cols = null; const S = [];
  for (const l of fs.readFileSync(path.join(HIS, name), 'utf8').split(/\r?\n/)) {
    const c = l.split('\t');
    if (c[0] === 'H' && c[1] === 'cols_S') { cols = {}; c[2].split(',').forEach((k, j) => { cols[k] = j + 1; }); continue; }
    if (c[0] !== 'S' || !cols) continue;
    S.push({ t: +c[cols.t], kmh: +c[cols.kmh], gear: +c[cols.gear], gas: +c[cols.gas], brake: +c[cols.brake], clutch: +c[cols.clutch], x: +c[cols.x], z: +c[cols.z] });
  }
  // a press at >= 80 km/h is put beside a gear change when the gear differs between the S rows 0.3 s before and after it
  for (let i = 0; i < S.length; i++) {
    const q = S[i]; if (!(q.kmh >= 80) || !(q.clutch < 0.95)) continue;
    const a = S.filter((p) => p.t >= q.t - 0.3 - 1e-9 && p.t <= q.t + 0.3 + 1e-9).map((p) => p.gear);
    const shift = a.some((g) => g !== a[0]);
    const deep = q.clutch <= 0.5 ? 'deep' : 'part';
    tot.dip[`${deep}_${shift ? 'shift' : 'noshift'}`] = (tot.dip[`${deep}_${shift ? 'shift' : 'noshift'}`] || 0) + 1;
  }
  const mv = S.filter((q) => q.kmh >= 20);
  for (const q of mv) q.row = rowAt(q.x, q.z);
  const on = mv.filter((q) => q.row !== null);
  const th = mv.length > 0 && on.length / mv.length >= 0.8;
  const id = `f${String(fi).padStart(2, '0')}`;
  if (!th) { console.log(`${id}: ${S.length} S rows, ${mv.length} moving; on the TH line ${mv.length ? (on.length / mv.length).toFixed(2) : '-'}: not TH, skipped`); return; }
  tot.th++; tot.s += mv.length;
  let laps = 0; for (let i = 1; i < on.length; i++) if (on[i - 1].row > 9000 && on[i].row < 500) laps++;
  tot.laps += laps;
  const pressed = (q) => q.clutch <= 0.5;
  for (const q of on) { const b = bandOf(q.kmh); tot.band[b][0]++; if (pressed(q)) tot.band[b][1]++; }
  const per = {};
  for (const k of Object.keys(SEC)) {
    const A = on.filter((q) => secOf(q.row) === k);
    let ev = 0; for (let i = 0; i < A.length; i++) if (pressed(A[i]) && (i === 0 || !pressed(A[i - 1]) || A[i].t - A[i - 1].t > 0.15)) ev++;
    tot.sec[k][0] += A.length; tot.sec[k][1] += A.filter(pressed).length; tot.ev[k] += ev;
    for (const q of A) (pressed(q) ? tot.gasP[k] : tot.gasF[k]).push(q.gas);
    per[k] = `${A.filter(pressed).length}/${A.length} (${ev} presses)`;
  }
  const cl = mv.map((q) => q.clutch); const p0 = cl.filter((v) => v >= 0.95).length;
  console.log(`${id}: TH; ${mv.length} moving S rows (${(mv.length / 10).toFixed(0)} s), line crossings ${laps}; clutch >= 0.95 on ${(p0 / mv.length).toFixed(3)}; pressed S rows in BS ${per.BS}, CH ${per.CH}, CX ${per.CX}`);
});
const mean = (a) => (a.length ? (a.reduce((s, v) => s + v, 0) / a.length).toFixed(2) : '-');
console.log(`TH files ${tot.th}; moving S rows ${tot.s} (${(tot.s / 10).toFixed(0)} s); line crossings ${tot.laps}`);
console.log(`pressed / all S rows by band 0-20/20-80/80-150/150-250/250-320/320+: ${tot.band.map(([a, p]) => `${p}/${a}`).join(' ')}`);
console.log(`clutch < 0.95 S rows at >= 80 km/h, every file (deep = clutch <= 0.5; shift = a gear change within 0.3 s): ${JSON.stringify(tot.dip)}`);
for (const k of Object.keys(SEC)) console.log(`${k}: pressed ${tot.sec[k][1]} of ${tot.sec[k][0]} S rows, ${tot.ev[k]} press events; mean gas pressed ${mean(tot.gasP[k])}, free ${mean(tot.gasF[k])}`);

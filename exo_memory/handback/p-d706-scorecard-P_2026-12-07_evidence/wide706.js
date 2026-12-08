// wide706.js (pane P, D706): where a car runs wide after a landing, and B's car19 rows (p-d706-zone-B section 11) that need the
// every-frame steer. Read only; offsets and rows, no positions.
//   usage: node wide706.js <rec dir> <profile csv> [t_end after touchdown, s; 3.0] [step s; 0.1]
// Touchdowns are B's rec706 passes() over the top row 5502. Sides are read against the line's own turn, so no handedness is assumed:
// theta is the line's heading (rec706 lineAt, atan2(dx, dz)), n = d(direction)/d(theta), so a line whose theta rises turns toward n.
//   turn   the line's heading change over the next 20 rows, deg (sign: + toward n)
//   in m   the car's horizontal offset from the line along n, times the sign of the turn: + inside the turn, - outside (wide)
//   nose   the car's heading less the line's, times the same sign: + toward the inside, - toward the outside
// The rows: R10 to 5655 and B's extension to 5700 (|slip| <= 15 deg from touchdown); the hold (203 = 0 on every frame to +1.3 s);
// the hand-back rate (while 214 = 1, 203 changes by at most 0.05 + 0.005 over any 0.1 s); the first frame all four wheels off after
// touchdown, with the row and the inside offset there.
'use strict';
const fs = require('fs'), path = require('path');
const R = require(process.env.B706 || path.join(__dirname, '..', 'p-d706-readers-B_2026-12-07_evidence', 'rec706.js'));
const [dir, prof, aEnd = '3.0', aStep = '0.1'] = process.argv.slice(2);
if (!dir || !prof) throw new Error('usage: node wide706.js <rec dir> <profile csv> [t_end 3.0] [step 0.1]');
const P = R.readProfile(prof), TOP = 5502, tEnd = +aEnd, step = +aStep;
let ix = null; const F = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue;
  const g = (k) => (ix[k] === undefined || c[ix[k]] === '' ? NaN : +c[ix[k]]);
  F.push({ t: g('t'), x: g('x'), y: g('y'), z: g('z'), kmh: g('kmh'), steer: g('steer'), coll: g('coll'), hdg: g('hdg'), vdir: g('vdir'),
    pitch: g('pitch'), roll: g('roll'), ground: g('ground'), w203: g('p203'), w211: g('p211'), w214: g('p214'), mode: g('p209'),
    lk: [g('lk0'), g('lk1'), g('lk2'), g('lk3')], st: [g('st0'), g('st1'), g('st2'), g('st3')] });
}
F.sort((a, b) => a.t - b.t); R.placeAll(F, P);
const wrap = (a) => ((a + 540) % 360) - 180, fx = (x, d, w) => (Number.isFinite(x) ? x.toFixed(d) : 'na').padStart(w);
// one sign for the whole run-out: the line's heading change from row 5650 to 5800 (the bend after the bank entry)
const SG = wrap(R.lineAt(P, 5800).hdg - R.lineAt(P, 5650).hdg) >= 0 ? 1 : -1;
function side(q) {
  const L = R.lineAt(P, q.row), L2 = R.lineAt(P, Math.min(P.length - 3, q.row + 20)), th = L.hdg * Math.PI / 180;
  const turn = wrap(L2.hdg - L.hdg) * SG, sg = SG;
  const n = { x: Math.cos(th), z: -Math.sin(th) };
  const off = (q.x - L.pt.x) * n.x + (q.z - L.pt.z) * n.z;
  return { turn, inside: off * sg, nose: wrap(q.hdg - L.hdg) * sg };
}
// the line's turn along the run-out, every 25 rows (sign as above; one sign convention for the whole table)
console.log('the line from the top: row, heading change over the next 20 rows (deg; + is the way the bend from row 5650 to 5800 turns, the sign every column below uses)');
let s = ''; for (let r = 5500; r <= 5800; r += 25) { const a = R.lineAt(P, r), b = R.lineAt(P, r + 20); s += `  ${r}: ${(wrap(b.hdg - a.hdg) * SG).toFixed(1)}`; }
console.log(s);
for (const [n, p] of R.passes(F, P, TOP).entries()) {
  if (p.td < 0) { console.log(`pass ${n + 1}: no touchdown read`); continue; }
  const td = F[p.td], t0 = td.t;
  const win = F.filter((q) => q.t >= t0 && q.t <= t0 + 10);
  let r10a = 0, r10b = 0, first15 = null;
  for (const q of win) { const sl = Math.abs(wrap(q.hdg - q.vdir)); if (q.row <= 5655) r10a = Math.max(r10a, sl); if (q.row <= 5700) r10b = Math.max(r10b, sl);
    if (q.row <= 5700 && sl > 15 && !first15) first15 = q; if (q.row > 5700) break; }
  const t1 = (win.find((q) => q.w214 >= 0.5) || td).t, t1b = (F.slice(Math.max(0, p.td - 50), p.td + 1).find((q) => q.w214 >= 0.5) || td).t;
  const hold = win.filter((q) => q.t - t1b <= 1.3); const holdMax = Math.max(...hold.map((q) => Math.abs(q.w203)));
  // the rate: every frame with 214 = 1, the change of 203 against the frame 0.1 s earlier (the nearest at or before)
  let rateMax = 0, rateAt = null, k = 0; const on = win.filter((q) => q.w214 >= 0.5 && q.mode === 1);
  for (let j = 0; j < on.length; j++) { while (k < j && on[k + 1].t <= on[j].t - 0.1) k++; if (on[j].t - on[k].t < 0.095) continue;
    const d = Math.abs(on[j].w203 - on[k].w203); if (d > rateMax) { rateMax = d; rateAt = on[j]; } }
  const offAt = win.find((q) => q.t - t0 > 0.3 && q.lk.every((v) => v === 0) && q.st.every((v) => v <= 0.012));
  const sOff = offAt ? side(offAt) : null;
  console.log(`\npass ${n + 1}: touchdown t ${t0.toFixed(3)}, row ${td.row.toFixed(1)}, ${td.kmh.toFixed(0)} km/h`);
  console.log(`  R10 to 5655: max |slip| ${r10a.toFixed(1)} ${r10a <= 15 ? 'green' : 'RED'}; to 5700: ${r10b.toFixed(1)} ${r10b <= 15 ? 'green' : 'RED'}` +
    (first15 ? `; first over 15 at +${(first15.t - t0).toFixed(3)} s, row ${first15.row.toFixed(1)}` : ''));
  console.log(`  214 on from ${(t1b - t0).toFixed(3)} s; mode 209 = 7 (held for the reset) first at ${(() => { const h = win.find((q) => q.mode === 7); return h ? '+' + (h.t - t0).toFixed(3) + ' s, row ' + h.row.toFixed(1) : 'none in 10 s'; })()}`);
  console.log(`  hold: max |203| over [t1, t1 + 1.3 s] ${holdMax.toFixed(3)} ${holdMax === 0 ? 'green (0 on every frame)' : 'RED'}`);
  console.log(`  hand-back rate: max |d203| over 0.1 s while 214 = 1 and 209 = 1 (the driver steering): ${rateMax.toFixed(4)} ${rateMax <= 0.055 ? 'green' : 'RED'}` +
    (rateAt ? ` (at +${(rateAt.t - t0).toFixed(3)} s); 214 on for ${(on.length ? on[on.length - 1].t - t0 : 0).toFixed(2)} s of the 10 s read` : ''));
  console.log(`  first all four off after +0.3 s: ` + (offAt ? `+${(offAt.t - t0).toFixed(3)} s, row ${offAt.row.toFixed(1)}, ${offAt.kmh.toFixed(0)} km/h, inside ${sOff.inside.toFixed(1)} m, nose ${sOff.nose.toFixed(1)} deg, 203 ${offAt.w203.toFixed(3)}` : 'none in 10 s'));
  console.log('     +s     row   turn   in m  nose   slip  yaw/s   w203  ACst   w211  w214 m209  km/h  on  ground');
  let prev = null;
  for (let t = 0; t <= tEnd + 1e-9; t += step) {
    const q = F[R.at(F, t0 + t)], sd = side(q), on4 = q.st.filter((v) => v > 0.012).length;
    const yaw = prev ? wrap(q.hdg - prev.hdg) / (q.t - prev.t) : NaN; prev = q;
    console.log(`${fx(t, 2, 7)} ${fx(q.row, 1, 7)} ${fx(sd.turn, 1, 6)} ${fx(sd.inside, 1, 6)} ${fx(sd.nose, 1, 5)} ${fx(wrap(q.hdg - q.vdir), 1, 6)} ${fx(yaw, 0, 6)} ${fx(q.w203, 3, 7)} ${fx(q.steer, 3, 6)} ${fx(q.w211, 3, 6)} ${fx(q.w214, 0, 5)} ${fx(q.mode, 0, 4)} ${fx(q.kmh, 0, 5)} ${String(on4).padStart(3)} ${fx(q.ground, 2, 7)}`);
  }
}

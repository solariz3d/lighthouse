// score19f.js (pane P, D706; score20r.js plus B section 15's rows): car19f's registered rows (B section 15), with car20r's gate kept, per pass over the jump (B's rec706 passes over the top row 5502). Read only;
// offsets and rows, no positions.
//   usage: node score19e.js <rec dir> <profile csv>      (B706 = B's rec706.js, as wide706.js)
// Per pass, from touchdown (the pass's touchdown frame; the window starts at the first 214 = 1 frame from 50 frames before it):
//   the bar (the librarian's 05:23): on the road through row 5900. Off the road = all four st at or under 0.012 for 0.1 s or more,
//     or 209 = 7 or 8 (held), before the car's row reaches 5900 after touchdown. Printed: where, 214 and 209 there, the offset.
//   the falsifier: it leaves with 214 = 0.
//   the chair's slide row with B's scope (B section 13): no |slip| over 15 deg within 0.7 s of the window's end (touchdown window
//     start + 2.0 s), read only where |slip| is under 15 at the window's end; else the pass is the window's (C-I1).
//   O's section 4: 214 ends within 0.5 s of the window's end, scored on passes in 209 = 1 through the window's end + 0.5 s.
//   the gate (B section 14, the librarian's 05:44): touchdown within 1.0 m of the law's line (|206|, land42's measure) and under 13 deg
//     of roll (the record's roll at the touchdown frame); inside it, the scored row: |slip| <= 15 deg from touchdown to row 5800;
//     outside it, the pass is upstream: its lip yaw (the record's heading over touchdown - 1.45 to - 1.30 s, deg/s, A's window), 206 and roll.
//   car19f (B section 15, the reader's prediction): |slip| <= 12 deg from touchdown to row 5800; |206| <= 0.5 m at row 5738 (the first frame
//     at or past it); no spin (|slip| > 90, A's lip.js definition) to row 5800. Falsifiers: |slip| over 15 before row 5800 with 214 = 0 from
//     before row 5690 (214's first 0 after touchdown is the hand-over); any |slip| over 15 before row 5655.
//   R10 from touchdown to rows 5655 and 5700, the first frame over 15 deg, for the run beside car19d.
// slip = heading less the velocity's direction (the record's hdg and vdir), deg.
'use strict';
const fs = require('fs'), path = require('path');
const R = require(process.env.B706 || path.join(__dirname, '..', 'p-d706-readers-B_2026-12-07_evidence', 'rec706.js'));
const [dir, prof] = process.argv.slice(2);
if (!dir || !prof) throw new Error('usage: node score19e.js <rec dir> <profile csv>');
const P = R.readProfile(prof), TOP = 5502, WIN = 2.0;
let ix = null; const F = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue;
  const g = (k) => (ix[k] === undefined || c[ix[k]] === '' ? NaN : +c[ix[k]]);
  F.push({ t: g('t'), x: g('x'), y: g('y'), z: g('z'), kmh: g('kmh'), hdg: g('hdg'), vdir: g('vdir'), w203: g('p203'), w214: g('p214'),
    mode: g('p209'), r205: g('p205'), p206: g('p206'), roll: g('roll'), lk: [g('lk0'), g('lk1'), g('lk2'), g('lk3')], st: [g('st0'), g('st1'), g('st2'), g('st3')] });
}
F.sort((a, b) => a.t - b.t); R.placeAll(F, P);
const wrap = (a) => ((a + 540) % 360) - 180, slip = (q) => Math.abs(wrap(q.hdg - q.vdir)), f3 = (x) => (Number.isFinite(x) ? x.toFixed(3) : 'na');
function offset(q) { const L = R.lineAt(P, q.row), th = L.hdg * Math.PI / 180; return (q.x - L.pt.x) * Math.cos(th) + (q.z - L.pt.z) * -Math.sin(th); }
const passes = R.passes(F, P, TOP);
console.log(`record: ${F.length} frames of car 1, t ${f3(F[0].t)}-${f3(F[F.length - 1].t)}; passes over row ${TOP}: ${passes.length}`);
let barMet = 0, barRead = 0;
for (const [n, p] of passes.entries()) {
  if (p.td < 0) { console.log(`\npass ${n + 1}: no touchdown read`); continue; }
  const td = F[p.td], t0 = td.t;
  const w0 = (F.slice(Math.max(0, p.td - 50), p.td + 1).find((q) => q.w214 >= 0.5) || td).t, wend = w0 + WIN;
  console.log(`\npass ${n + 1}: touchdown t ${f3(t0)}, row ${td.row.toFixed(1)}, ${td.kmh.toFixed(0)} km/h; the window from t ${f3(w0)} to ${f3(wend)}`);
  // the bar: walk on from touchdown until row 5900, a departure, or a hold
  let off = null, reached = null, run0 = null;
  for (let j = p.td + 1; j < F.length; j++) {
    const q = F[j];
    if (q.row >= 5900 && q.row < 6500) { reached = q; break; }
    if (q.mode === 7 || q.mode === 8) { off = off || { q, why: `held, 209 = ${q.mode}` }; break; }
    const air = q.st.every((v) => v <= 0.012);
    if (air) { if (run0 === null) run0 = j; if (q.t - F[run0].t >= 0.1) { off = { q: F[run0], why: 'all four tyres unloaded 0.1 s or more' }; break; } } else run0 = null;
    if (q.t - t0 > 30) break;
  }
  barRead++;
  if (reached && !off) { barMet++; console.log(`  bar: ON THE ROAD through row 5900 (t ${f3(reached.t)}, +${(reached.t - t0).toFixed(2)} s, ${reached.kmh.toFixed(0)} km/h, ${offset(reached).toFixed(2)} m off the line)`); }
  else if (off) { const q = off.q; console.log(`  bar: LEFT at t ${f3(q.t)} (+${(q.t - t0).toFixed(2)} s), row ${q.row.toFixed(1)}, ${q.kmh.toFixed(0)} km/h, ${offset(q).toFixed(2)} m off the line (+ left), ${off.why}; 214 = ${q.w214}, 209 = ${q.mode}` +
    ` -> falsifier "leaves with 214 = 0": ${q.w214 < 0.5 ? 'MET' : 'not met (214 = 1)'}`); }
  else console.log('  bar: not read (neither row 5900 nor a departure within 30 s)');
  // the gate and the scored row
  const qa = F[R.at(F, t0 - 1.45)], qb = F[R.at(F, t0 - 1.30)], lipYaw = wrap(qb.hdg - qa.hdg) / (qb.t - qa.t);
  const inGate = Math.abs(td.p206) <= 1.0 && Math.abs(td.roll) < 13;
  let m58 = 0, m58at = null, f58 = null;
  for (let j = p.td; j < F.length && F[j].t - t0 < 10; j++) { const q = F[j]; if (q.row > 5800 || q.row < 5400) break; const s2 = slip(q); if (s2 > m58) { m58 = s2; m58at = q; } if (s2 > 15 && !f58) f58 = q; }
  console.log(`  touchdown state: 206 ${f3(td.p206)} m, roll ${td.roll.toFixed(1)} deg; lip yaw ${lipYaw.toFixed(1)} deg/s (t ${f3(qa.t)}-${f3(qb.t)}) -> ${inGate ? 'INSIDE the gate' : 'OUTSIDE the gate: upstream, not scored'}`);
  console.log(`  |slip| from touchdown to row 5800: max ${m58.toFixed(1)}` + (m58at ? ` at +${(m58at.t - t0).toFixed(3)} s, row ${m58at.row.toFixed(1)}` : '') + (f58 ? `; first over 15 at +${(f58.t - t0).toFixed(3)} s, row ${f58.row.toFixed(1)}` : '; never over 15') +
    (inGate ? ` -> ${f58 ? 'RED' : 'green'}` : ' (not scored)'));
  // car19f's rows (B section 15)
  const hand = F.slice(p.td).find((q) => q.w214 < 0.5);
  let a5738 = null, f5655 = null;
  for (let j = p.td; j < F.length && F[j].t - t0 < 10; j++) { const q = F[j]; if (q.row < 5400 || q.row > 5800) break; if (slip(q) > 15 && q.row < 5655 && !f5655) f5655 = q; if (q.row >= 5738 && !a5738) a5738 = q; }
  console.log(`  hand-over (214's first 0 after touchdown): ` + (hand ? `t ${f3(hand.t)}, +${(hand.t - t0).toFixed(3)} s, row ${hand.row.toFixed(1)}, ${hand.kmh.toFixed(0)} km/h, |slip| ${slip(hand).toFixed(1)}, 206 ${f3(hand.p206)}, 203 ${f3(hand.w203)}` : 'not in the record'));
  console.log(`  19f row 1, |slip| <= 12 to 5800: max ${m58.toFixed(2)} -> ${m58 <= 12 ? 'green' : 'RED'}; row 2, |206| <= 0.5 at 5738: ` + (a5738 ? `${f3(a5738.p206)} at row ${a5738.row.toFixed(1)} -> ${Math.abs(a5738.p206) <= 0.5 ? 'green' : 'RED'}` : 'row 5738 not reached on the road') +
    `; row 3, no spin to 5800: ${m58 > 90 ? 'RED (spin)' : 'green'}`);
  const fal1 = f58 && hand && hand.row < 5690 && hand.t <= f58.t;
  console.log(`  19f falsifiers: 15 before 5800 with 214 = 0 from before 5690: ${fal1 ? `MET (hand-over row ${hand.row.toFixed(1)}, over 15 at row ${f58.row.toFixed(1)})` : 'not met' + (f58 ? ` (over 15 at row ${f58.row.toFixed(1)}; hand-over row ${hand ? hand.row.toFixed(1) : 'na'})` : '')}` +
    `; a slide before 5655: ${f5655 ? `MET (row ${f5655.row.toFixed(1)}, +${(f5655.t - t0).toFixed(3)} s)` : 'not met'}`);
  // R10
  let r10a = 0, r10b = 0, first15 = null;
  for (let j = p.td; j < F.length && F[j].t - t0 < 10; j++) { const q = F[j]; if (q.row > 5700 || q.mode !== 1) break; const s = slip(q); if (q.row <= 5655) r10a = Math.max(r10a, s); r10b = Math.max(r10b, s); if (s > 15 && !first15) first15 = q; }
  console.log(`  R10 to 5655: max |slip| ${r10a.toFixed(1)}; to 5700: ${r10b.toFixed(1)}` + (first15 ? `; first over 15 at +${(first15.t - t0).toFixed(3)} s, row ${first15.row.toFixed(1)}` : '; none over 15 to row 5700'));
  // the chair's slide row, B's scope
  const qe = F[R.at(F, wend)], se = slip(qe);
  const after = F.filter((q) => q.t >= wend && q.t <= wend + 0.7);
  const mx = after.reduce((a, q) => Math.max(a, slip(q)), 0), o15 = after.find((q) => slip(q) > 15);
  console.log(`  at the window's end: row ${qe.row.toFixed(1)}, |slip| ${se.toFixed(1)}, 209 = ${qe.mode}, 214 = ${qe.w214}, 203 ${f3(qe.w203)}`);
  console.log(`  slide row (no |slip| over 15 within 0.7 s of the window's end, B's scope): ` + (se >= 15 ? `the window's: already ${se.toFixed(1)} at the end, not scored as the rejoin's`
    : `max ${mx.toFixed(1)} to +0.7 s` + (o15 ? `, first over 15 at +${(o15.t - wend).toFixed(3)} s, row ${o15.row.toFixed(1)}: RED` : ': green')));
  // O section 4: 214 ends within 0.5 s of the window's end
  const endF = F.find((q) => q.t > w0 && q.w214 < 0.5);
  const m1 = F.filter((q) => q.t >= t0 && q.t <= wend + 0.5).every((q) => q.mode === 1);
  console.log(`  214 ends: ` + (endF ? `t ${f3(endF.t)}, ${(endF.t - wend >= 0 ? '+' : '')}${(endF.t - wend).toFixed(3)} s from the window's end, row ${endF.row.toFixed(1)}, 209 = ${endF.mode}` : 'not in the record') +
    `; 209 = 1 through the end + 0.5 s: ${m1 ? 'yes' : 'no'} -> ` + (!m1 ? 'not scored (O section 4, case 2: a stuck pass)' : endF && endF.t - wend <= 0.5 ? 'green' : 'RED'));
}
console.log(`\nbar: on the road through row 5900 on ${barMet} of ${barRead} passes read`);
// after every put-back: 214 = 0 until the next touchdown (a put-back read as 209 = 5, the box)
const box = []; for (let j = 1; j < F.length; j++) if (F[j].mode === 5 && F[j - 1].mode !== 5) box.push(j);
for (const j of box) { const nextTd = passes.map((p) => (p.td >= 0 ? F[p.td].t : Infinity)).find((t) => t > F[j].t) || Infinity;
  const on = F.filter((q) => q.t >= F[j].t && q.t < nextTd && q.w214 >= 0.5);
  console.log(`put-back to the box at t ${f3(F[j].t)}: 214 = 1 on ${on.length} frames before the next touchdown` + (on.length ? ` (t ${f3(on[0].t)}-${f3(on[on.length - 1].t)})` : '')); }

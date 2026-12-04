// score2.test.js (L291 run 2, pane C): the scorer on made-up records whose answers are written here by hand.
//   node score2.test.js            (SCORER overrides the module, to show it red)
'use strict';
const path = require('path');
const S = (() => { try { return require(process.env.SCORER || path.join(__dirname, 'score2.js')); } catch (e) { return {}; } })();
let checks = 0, fails = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; console.log('FAIL ' + m); } };
const tryRun = (name, fn) => { try { fn(); } catch (e) { checks++; fails++; console.log(`FAIL ${name}: threw ${String(e.message).split('\n')[0]}`); } };

const DT = 0.01;
// a record: an approach of `approachS` s on the ground at v km/h to the lip row, then a level flight of `air` s with alpha(t),
// then one frame on the ground. opts.slip(t, row) and opts.kmh(t, row) shape the approach; opts.target is channel 204 there.
function pass(A, t0, lipRow, o) {
  const v = (o.v || 540) / 3.6, n0 = Math.round((o.approachS || 2) / DT);
  let t = t0, x = lipRow - n0 * v * DT;
  for (let q = 0; q <= n0; q++, t += DT, x += v * DT) {
    const row = Math.round(x), tt = t - t0;
    A.push({ t, p209: 1, p205: row, x, y: 0, z: 0, pitch: 0, roll: 0, kmh: o.kmh ? o.kmh(tt, row) : o.v || 540,
      hdg: o.slip ? o.slip(tt, row) : 0, vdir: 0, p204: o.target === undefined ? 500 : o.target });
  }
  A[A.length - 1].p205 = lipRow;
  const lipT = A[A.length - 1].t;
  for (let q = 1; q * DT <= o.air + 1e-9; q++) {
    const tt = q * DT; x += v * DT;
    A.push({ t: lipT + tt, p209: 4, p205: Math.round(x), x, y: 0, z: 0, pitch: -(o.alpha ? o.alpha(tt) : 3), roll: o.roll || 0, kmh: o.v || 540, hdg: 0, vdir: 0, p204: 0 });
  }
  A.push({ t: lipT + o.air + DT, p209: 1, p205: Math.round(x + v * DT), x: x + v * DT, y: 0, z: 0, pitch: 0, roll: 0, kmh: o.v || 540, hdg: 0, vdir: 0, p204: 0 });
  return { lipT, from: A[A.length - Math.round(o.air / DT) - 1].p205 };
}
const logFor = (ps) => ps.map((p) => [
  p.ac === false ? '' : `T-180 local AI: air control from row ${p.from}: landing row ${p.from + 300}, 1.000 s to it, slope -5.00 deg, bank 0.00 deg (none); steering range 180; stabilizer (WING_1) ${p.stab === undefined ? -2 : p.stab}; alpha 1.00 deg, pitch hold aim ${p.aim || '3.5 in -1.6..5.6'}`,
  `T-180 local AI: flight from row ${p.from} ended at row ${p.from + 300} after ${p.air.toFixed(2)} s, ${p.end || 'contact'}`,
].join('\n')).join('\n');
const his = new Array(32217).fill(600);
function one(o, extra = {}) {
  const A = []; const p = pass(A, 10, o.lip || 23405, o);
  return S.score(A, logFor([{ ...p, air: o.air, ...extra }]), o.his || his, extra.N === undefined ? -2 : extra.N);
}

tryRun('the module', () => ok(typeof S.score === 'function' && typeof S.parseLog === 'function' && typeof S.bar === 'function', 'score2 exports score, parseLog and bar'));

// 1. #6, alpha 3 all the way, air 1.6 (his 1.57), contact, stabilizer -2: valid, every line holds
tryRun('1', () => { const r = one({ air: 1.6 }); const j = r.R[0].j;
  ok(r.R.length === 1 && j.valid, '1: the #6 pass at 540 km/h ended by contact is valid; ' + (r.R[0] && r.R[0].j.why.join('; ')));
  ok(j.l0 && j.h1 && j.h2 && j.h3, '1: L0, in band to 0.4 s, whole flight, air time all true');
  ok(r.lines.some((l) => /^H1 HOLDS: 1 of 1/.test(l)), '1: H1 HOLDS 1 of 1'); });
// 2. alpha -2 from 0.5 s: out of the band before 0.4 s from contact
tryRun('2', () => { const r = one({ air: 1.6, alpha: (t) => (t >= 0.5 ? -2 : 3) }); const j = r.R[0].j;
  ok(!j.h1 && j.outFirst && Math.abs(j.outFirst.t - 0.5) < 0.035, '2: alpha -2 from 0.5 s fails H1, first out at about 0.5 s; got ' + (j.outFirst && j.outFirst.t));
  ok(r.lines.some((l) => /^H1 FAILS: 0 of 1/.test(l)), '2: H1 FAILS 0 of 1'); });
// 3. out only in the last 0.3 s: H1 holds, H2 does not
tryRun('3', () => { const j = one({ air: 1.6, alpha: (t) => (t > 1.35 ? 7 : 3) }).R[0].j; ok(j.h1 && !j.h2, '3: out in the last 0.3 s only: H1 true, H2 false'); });
// 4. the band's edges are in it
tryRun('4', () => { const j = one({ air: 1.6, alpha: (t) => (t < 0.8 ? 5.6 : -1.6) }).R[0].j; ok(j.h1 && j.h2, '4: alpha at exactly 5.6 and -1.6 is in the band'); });
// 5. a slow lip: VOID for the lip only, counted in H1s, not in H1
tryRun('5', () => { const r = one({ air: 1.6, v: 450 }); const j = r.R[0].j;
  ok(!j.valid && j.slowOnly, '5: lip 450 on #6 is VOID for the lip speed only');
  ok(r.lines.some((l) => /^H1 NO VALID PASS: 0 of 0/.test(l)) && r.lines.some((l) => /^H1s \(apart\): 1 of 1/.test(l)), '5: H1 has no valid pass; H1s 1 of 1'); });
// 6. ended past the landing row, and on the body: not contact, so VOID and not slow-only
tryRun('6', () => { const j = one({ air: 1.6 }, { end: 'past the landing row 23705 + 400 m' }).R[0].j; ok(!j.valid && !j.slowOnly, '6: an end past the landing row is VOID'); });
tryRun('6b', () => { const j = one({ air: 1.6 }, { end: 'contact (body)' }).R[0].j; ok(!j.valid, '6b: an end on the body is VOID'); });
// 7. roll over 30
tryRun('7', () => { const j = one({ air: 1.6, roll: 35 }).R[0].j; ok(!j.valid && !j.slowOnly, '7: |roll| 35 is VOID'); });
// 8. L0: the stabilizer logged 6 against N -2, and no air-control line
tryRun('8', () => { const r = one({ air: 1.6 }, { stab: 6 }); ok(!r.R[0].j.l0 && r.lines.some((l) => /^L0 FAILS/.test(l)), '8: stabilizer 6 logged against N -2 fails L0'); });
tryRun('8b', () => { const r = one({ air: 1.6 }, { ac: false }); ok(!r.R[0].j.l0, '8b: no air-control line fails L0'); });
tryRun('8c', () => { const r = one({ air: 1.6 }, { stab: -4, N: -4 }); ok(r.R[0].j.l0, '8c: stabilizer -4 logged with N -4 is L0 ok'); });
tryRun('8d', () => { ok(!one({ air: 1.6 }, { aim: '3.0 in -1.6..5.6' }).R[0].j.l0, '8d: an aim of 3.0 fails L0'); ok(!one({ air: 1.6 }, { aim: '3.5 in -1.6..6.6' }).R[0].j.l0, '8d: a band to 6.6 fails L0'); });
// 9. H3: 0.28 s over his fails, 0.23 holds
tryRun('9', () => { ok(!one({ air: 1.85 }).R[0].j.h3, '9: air 1.85 against his 1.57 fails H3'); ok(one({ air: 1.8 }).R[0].j.h3, '9: air 1.80 holds H3'); });
// 10. the bars
tryRun('10', () => {
  ok(S.bar(4, 5, 4, 5, true) === 'HOLDS' && S.bar(3, 5, 4, 5, true) === 'FAILS', '10: 4 of 5 holds H1, 3 of 5 fails');
  ok(S.bar(3, 3, 4, 5, true) === 'HOLDS' && S.bar(2, 3, 4, 5, true) === 'FAILS', '10: under 5 passes H1 needs all');
  ok(S.bar(8, 10, 4, 5, true) === 'HOLDS' && S.bar(7, 10, 4, 5, true) === 'FAILS', '10: 8 of 10 holds, 7 of 10 fails');
  ok(S.bar(2, 3, 2, 3, false) === 'HOLDS' && S.bar(1, 3, 2, 3, false) === 'FAILS' && S.bar(0, 0, 2, 3, false) === 'NO VALID PASS', '10: H2/H3 bars'); });
// 11. two passes and a flight elsewhere: each matched to its own log line in order
tryRun('11', () => {
  const A = []; const a = pass(A, 10, 5000, { air: 1.0 }); const b = pass(A, 20, 23405, { air: 1.6 }); const c = pass(A, 30, 12860, { air: 1.7, alpha: () => 8 });
  const r = S.score(A, logFor([{ ...a, air: 1.0 }, { ...b, air: 1.6, end: 'contact' }, { ...c, air: 1.7, end: 'contact (body)' }]), his, -2);
  ok(r.R.length === 2 && r.R[0].p.J[0] === '#6' && r.R[1].p.J[0] === '#3', '11: the flight at row 5000 is not scored; #6 and #3 are');
  ok(r.R[0].j.valid && r.R[1].p.end.end === 'contact (body)' && !r.R[1].j.valid, '11: each pass has its own end line'); });
// 11b. #3 twice (as run 1 had it): the first ends on the body, the second by contact; each takes its own line, in order
tryRun('11b', () => {
  const A = []; const a = pass(A, 10, 12860, { air: 1.7 }); const b = pass(A, 30, 12860, { air: 1.7 });
  const r = S.score(A, logFor([{ ...a, air: 1.7, end: 'contact (body)' }, { ...b, air: 1.7, end: 'contact' }]), his, -2);
  ok(r.R.length === 2 && !r.R[0].j.valid && r.R[1].j.valid, '11b: the second #3 pass takes the second end line (contact), not the first'); });
// 5b. slow and rolled: VOID for more than the lip, so not in H1s
tryRun('5b', () => { const j = one({ air: 1.6, v: 450, roll: 35 }).R[0].j; ok(!j.valid && !j.slowOnly, '5b: a slow lip with |roll| 35 is not a slow-only pass'); });
// 12. parseLog
tryRun('12', () => { const L = S.parseLog('x T-180 local AI: air control from row 12: landing row 40, 1.000 s to it, slope 1.00 deg, bank 0.00 deg (none); steering range 180; stabilizer (WING_1) -2; alpha 0.50 deg, pitch hold aim 3.5 in -1.6..5.6\r\ny T-180 local AI: flight from row 12 ended at row 50 after 1.23 s, contact');
  ok(L.acs.length === 1 && L.acs[0].stab === '-2' && L.acs[0].aim.join() === '3.5,-1.6,5.6' && L.ends[0].end === 'contact' && L.ends[0].secs === 1.23, '12: parseLog reads the stabilizer, the aim and the end'); });

// C1: the approach to #5 at 560 km/h (under his 600), 2 s long; a slide of slip 10 deg over 0.2 s inside a slowing of 5 g
const decel = (t) => (t < 1.0 ? 560 : t < 1.5 ? 560 - (t - 1.0) * 5 * 9.81 * 3.6 : 560 - 0.5 * 5 * 9.81 * 3.6);
const slipMid = (w) => (t) => (t >= 1.25 - w / 2 && t <= 1.25 + w / 2 ? 10 : 0);
const c1 = (o) => { const A = []; const p = pass(A, 10, 17001, { air: 0.7, v: 600, ...o }); return S.score(A, logFor([{ ...p, air: 0.7 }]), his, -2).C[0]; };
tryRun('13', () => { const c = c1({ kmh: decel, slip: slipMid(0.2), target: 590 }); ok(c && c.s.verdict === 'SLIDES AT HIS SPEED', '13: slip 10 deg over 0.2 s at 5 g, under his speed, target under his: SLIDES AT HIS SPEED; got ' + (c && c.s.verdict)); });
// 13b. a slip that flickers 10 / 4 deg every 0.02 s over 0.4 s at 5 g (as run 1 before #5): one slide, mean 7 deg
const flicker = (t) => (t >= 1.05 && t <= 1.45 ? (Math.floor(t / 0.02 + 1e-6) % 2 ? 10 : 4) : 0);
tryRun('13b', () => { const c = c1({ kmh: decel, slip: flicker, target: 590 }); ok(c && c.s.verdict === 'SLIDES AT HIS SPEED', '13b: a flickering slip (10/4 deg) at 5 g is one slide; got ' + (c && c.s.verdict)); });
tryRun('14', () => { const c = c1({ kmh: decel, slip: slipMid(0.2), target: 660 }); ok(c && /VOID/.test(c.s.verdict), '14: the target 10% over his: VOID for C1; got ' + (c && c.s.verdict)); });
tryRun('15', () => { const c = c1({ kmh: () => 560, slip: slipMid(0.2), target: 590 }); ok(c && c.s.verdict === 'NO SLIDE', '15: slip with no slowing is no slide; got ' + (c && c.s.verdict)); });
tryRun('16', () => { const c = c1({ kmh: decel, slip: slipMid(0.05), target: 590 }); ok(c && c.s.verdict === 'NO SLIDE', '16: slip for 0.05 s is no slide; got ' + (c && c.s.verdict)); });
// 16b. slip 10.2 deg for 14 frames (0.14 s) inside a long 5 g slowing. The +-0.1 s window holds 23 frames here (the summed time
// steps fall just under 0.1, so one more frame enters at each end); its mean reaches 6 (14 x 10.2 / 23 = 6.21) only on the 10
// frames whose window holds all 14, a span of 0.09 s, under the 0.1 s a slide needs (13 of them give 5.77)
tryRun('16b', () => { const c = c1({ kmh: decel, slip: (t) => (t >= 1.185 && t < 1.325 ? 10.2 : 0), target: 590 }); ok(c && c.s.verdict === 'NO SLIDE', '16b: a mean slip over 6 for 0.09 s is no slide; got ' + (c && c.s.verdict)); });
// 16c. the same at 10.2 deg for 16 frames: the mean is 6 or more wherever a window holds 14 of them or more, over 0.1 s, a slide
tryRun('16c', () => { const c = c1({ kmh: decel, slip: (t) => (t >= 1.185 && t < 1.345 ? 10.2 : 0), target: 590 }); ok(c && c.s.verdict === 'SLIDES AT HIS SPEED', '16c: a mean slip over 6 for 0.11 s or more is a slide; got ' + (c && c.s.verdict)); });
tryRun('17', () => { const fast = (t) => decel(t) + 120; const c = c1({ kmh: fast, slip: slipMid(0.2), target: 590 }); ok(c && /VOID/.test(c.s.verdict), '17: the car 13% over his at the slide: VOID for C1; got ' + (c && c.s.verdict)); });
tryRun('18', () => { const c = c1({ kmh: decel, slip: (t) => -slipMid(0.2)(t), target: 590 }); ok(c && c.s.verdict === 'SLIDES AT HIS SPEED', '18: a slide the other way counts too'); });
tryRun('19', () => { const A = []; pass(A, 10, 23405, { air: 1.6, kmh: decel, slip: slipMid(0.2), target: 590 }); const r = S.score(A, logFor([{ from: A[A.length - 162].p205, air: 1.6 }]), his, -2); ok(r.C.length === 0, '19: #6 has no C1 line'); });

console.log(`score2.test: ${checks} checks, ${fails} failed${fails ? '' : ', PASS'}`);
process.exit(fails ? 1 : 0);

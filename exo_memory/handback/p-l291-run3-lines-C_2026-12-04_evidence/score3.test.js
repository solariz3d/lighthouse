// score3.test.js (L291 run 3, pane C): the #1 lines of score3.js, on made-up records with hand-written answers, and on runs 1 and 2.
//   node score3.test.js [module]     (default ./score3.js; a stub path makes the red run)
'use strict';
const path = require('path'), cp = require('child_process');
const M = require(path.resolve(process.argv[2] || path.join(__dirname, 'score3.js')));
let n = 0, bad = 0;
function ok(name, cond, extra) { n++; if (!cond) { bad++; console.log(`FAIL ${name}${extra !== undefined ? ' :: ' + JSON.stringify(extra) : ''}`); } }
function tryOk(name, fn) { try { fn(); } catch (e) { n++; bad++; console.log(`FAIL ${name} :: threw ${e.message}`); } }
const near = (a, b, e = 0.01) => typeof a === 'number' && Math.abs(a - b) <= e;

// a made-up record: ground 0.2 s, a flight from lip row `row` for `air` s at 150 m/s, landing after. 1 row per metre, 0.01 s frames.
// The path climbs at vy0 and falls at 9.81; the body pitch is the path's pitch less alphaAt(t), so alpha is alphaAt(t) exactly (the
// reader's centred difference is exact on a parabola). rows: the row at x (default row + x).
function mk({ row = 3646, air = 1.3, t0 = 10, vy0 = 0, alphaAt = () => 0, rowAt = null, after = 0.3 }) {
  const A = [], v = 150, D = Math.PI / 180; let t = t0 - 0.2;
  for (let i = 0; i < 20; i++, t = t0 - 0.2 + i * 0.01) A.push({ t: +t.toFixed(4), p205: row - 30 + i, p209: 0, x: -30 + i * 1.5, y: 0, z: 0, pitch: 0, roll: 0 });
  // lip frame at t0 (x 0), then the flight
  const nF = Math.round(air / 0.01);
  for (let i = 0; i <= nF + Math.round(after / 0.01); i++) {
    const tt = i * 0.01, x = v * tt, y = vy0 * tt - 4.905 * tt * tt, gam = Math.atan2(vy0 - 9.81 * tt, v) / D;
    A.push({ t: +(t0 + tt).toFixed(4), p205: rowAt ? rowAt(x) : Math.floor(row + x), p209: i === 0 ? 0 : i <= nF ? 4 : 0, x, y, z: 0, pitch: gam - alphaAt(tt), roll: 0 });
  }
  return A;
}
const acLine = (from, land) => `  1  2 [Lua: car_cphys] T-180 local AI: air control from row ${from}: landing row ${land}, 1.000 s to it, slope -7.25 deg; stabilizer (WING_1) -2; alpha 0.1 deg, pitch hold aim 3.5 in -1.6..5.6`;

tryOk('1 parseAC', () => {
  const r = M.parseAC([acLine(3646, 3806), 'T-180 local AI: air control from row 4036: no landing row', acLine(3647, 3810) + '\r', 'unrelated'].join('\n'));
  ok('1a two lines with a landing row, one without', r.length === 3, r);
  ok('1b from and land', r[0].from === 3646 && r[0].land === 3806 && r[2].from === 3647 && r[2].land === 3810, r);
  ok('1c no landing row reads null', r[1].land === null, r[1]);
});

tryOk('2 which flights are #1', () => {
  const take = (row) => M.j1Flights(mk({ row }), [], M.parseAC(acLine(row, row + 160)), -2).length;
  ok('2a lip row 3646 is #1', take(3646) === 1);
  ok('2b lip row 3654 (20 over 3634) is #1', take(3654) === 1);
  ok('2c lip row 3655 is not', take(3655) === 0);
  ok('2d lip row 3614 (20 under) is #1', take(3614) === 1);
  ok('2e lip row 3613 is not', take(3613) === 0);
});

tryOk('3 clear', () => {
  const run = (C, opts = {}) => M.j1Flights(mk(opts), C.map((c) => 10 + c), M.parseAC(acLine(3646, 'land' in opts ? opts.land : 3806)), -2)[0];
  // land 3806 = lip + 160 m: the frame at x >= 160 is t = 1.07 (x 160.5); tReach 1.07
  const p0 = run([]);
  ok('3a no collision: CLEAR', p0.clear === true, p0);
  ok('3b tReach is the first frame at or past the landing row', near(p0.tReach, 1.07, 0.001), p0.tReach);
  ok('3c a collision before the landing row: NOT CLEAR', run([0.78]).clear === false);
  ok('3d a collision on the frame that reaches it: NOT CLEAR', run([1.07]).clear === false);
  ok('3e a collision after it: CLEAR', run([1.08]).clear === true);
  ok('3f a collision before the lip is not counted', run([-0.05]).clear === true);
  const short = M.j1Flights(mk({ air: 0.9 }), [], M.parseAC(acLine(3646, 3806)), -2)[0];
  ok('3g a flight that ends before the landing row: NOT CLEAR', short.clear === false && short.tReach === null, short);
  const nolog = M.j1Flights(mk({}), [], [], -2)[0];
  ok('3h no air-control line: J1a VOID (clear null)', nolog.clear === null && nolog.land === null, nolog);
  const exact = M.j1Flights(mk({ rowAt: (x) => (x < 5 ? 3646 + Math.floor(x) : x >= 160 ? 3806 : 3700) }), [], M.parseAC(acLine(3646, 3806)), -2)[0];
  ok('3i a row exactly at the landing row counts', near(exact.tReach, 1.07, 0.001), exact.tReach);
});

tryOk('4 the peak', () => {
  const tri = (pk, at, w = 0.1) => (t) => Math.max(0, pk * (1 - Math.abs(t - at) / w));
  const one = (alphaAt, C = []) => M.j1Flights(mk({ alphaAt }), C.map((c) => 10 + c), M.parseAC(acLine(3646, 3806)), -2)[0];
  const p = one((t) => tri(6, 0.3)(t) + tri(20, 0.75)(t));
  ok('4a the peak is the largest alpha from 0.02 to 0.6 s', near(p.recPeak, 6, 0.05), p.recPeak);
  ok('4b the window ends at 0.6 s', near(p.tEnd, 0.6, 1e-9), p.tEnd);
  const c = one((t) => tri(6, 0.3)(t) + tri(9, 0.49, 0.015)(t), [0.5]);
  ok('4c a collision at 0.5 s ends the window 0.03 s before it', near(c.tEnd, 0.47, 1e-9) && near(c.recPeak, 6, 0.05), [c.tEnd, c.recPeak]);
  const v = one(tri(6, 0.3), [0.3]);
  ok('4d a window under 0.4 s: J1b VOID', v.offset === null && v.tEnd < 0.4, v);
  const e = one(tri(4, 0.01, 0.01));
  ok('4e frames before 0.02 s are not in the peak', e.recPeak < 1, e.recPeak);
  ok('4f the offset is the record less the sim', near(p.offset, p.recPeak - p.simPeak, 1e-9), p);
});

tryOk('5 the log in order', () => {
  const A = [...mk({ t0: 10 }), ...mk({ t0: 20 })], C = [];
  const ps = M.j1Flights(A, C, M.parseAC([acLine(3646, 3806), acLine(3646, 3900)].join('\n')), -2);
  ok('5a two flights, each its own line', ps.length === 2 && ps[0].land === 3806 && ps[1].land === 3900, ps.map((q) => q.land));
  const skip = M.j1Flights(A, C, M.parseAC([acLine(5000, 5100), acLine(3646, 3806), acLine(3646, 3900)].join('\n')), -2);
  ok('5b a line for another row is skipped', skip[0].land === 3806 && skip[1].land === 3900, skip.map((q) => q.land));
});

tryOk('6 J1a verdict', () => {
  const P = (cl) => cl.map((c) => ({ clear: c }));
  ok('6a all clear: HOLDS', M.judgeJ1a(P([true, true, true])).verdict === 'HOLDS');
  ok('6b one not clear: FAILS', M.judgeJ1a(P([true, false, true, true, true, true])).verdict === 'FAILS');
  ok('6c no pass: NO PASS', M.judgeJ1a(P([])).verdict === 'NO PASS');
  const j = M.judgeJ1a(P([true, null, true]));
  ok('6d a VOID pass is not counted', j.verdict === 'HOLDS' && j.n === 2 && j.voids === 1, j);
  ok('6e only VOID passes: NO PASS', M.judgeJ1a(P([null])).verdict === 'NO PASS');
});

tryOk('7 J1b verdict', () => {
  const P = (o) => o.map((x) => ({ offset: x }));
  ok('7a four of four in 0.5..1.5: +1 HOLDS', M.judgeJ1b(P([1.0, 1.2, 0.6, 1.4])).verdict === '+1 HOLDS');
  const f = M.judgeJ1b(P([1.0, 1.0, 1.0, 0.2]));
  ok('7b under five, one out: FAILS', f.verdict.startsWith('FAILS'), f);
  ok('7c five, one out: +1 HOLDS', M.judgeJ1b(P([1, 1, 1, 1, 3])).verdict === '+1 HOLDS');
  ok('7d five, two out: FAILS', M.judgeJ1b(P([1, 1, 1, 3, 3])).verdict.startsWith('FAILS'));
  ok('7e 0.5 and 1.5 are in', M.judgeJ1b(P([0.5, 1.5])).verdict === '+1 HOLDS');
  ok('7n 0.5 is not in the zero range', M.judgeJ1b(P([0.5, -0.5])).hitsZero === 1);
  ok('7f 0.49 is out', M.judgeJ1b(P([0.49, 1])).verdict.startsWith('FAILS'));
  ok('7g 1.51 is out', M.judgeJ1b(P([1.51, 1])).verdict.startsWith('FAILS'));
  const z = M.judgeJ1b(P([0.0, 0.2, -0.4, 0.3]));
  ok('7h all in -0.5..0.5: FAILS, the sim\'s own swing', z.verdict === 'FAILS: the sim\'s own swing (0)', z);
  ok('7i 0.5 is +1, not 0', M.judgeJ1b(P([0.5, 0.5])).verdict === '+1 HOLDS');
  const nb = M.judgeJ1b(P([2.5, -1, 1]));
  ok('7j neither: FAILS, neither', nb.verdict === 'FAILS: neither', nb);
  ok('7k no pass: NO PASS', M.judgeJ1b(P([])).verdict === 'NO PASS');
  const v = M.judgeJ1b(P([1, null, 1]));
  ok('7l a VOID pass is not counted', v.verdict === '+1 HOLDS' && v.n === 2 && v.voids === 1, v);
  ok('7m counts', v.hitsPlus === 2 && M.judgeJ1b(P([0, 1, 0.1])).hitsZero === 2);
});

tryOk('8 the sim', () => {
  const lip = { vh: 155, vy: 1, alpha: 1.4, thd: -60 };
  const a = M.simPeak(lip, 0.6, -2), b = M.simPeak(lip, 0.6, -5);
  ok('8a the sim uses N (-5 swings higher than -2)', b > a + 0.5, [a, b]);
  ok('8b the window: the swing (about 0.3 s) is not reached by 0.05 s', M.simPeak(lip, 0.05, -2) < a - 0.5, [M.simPeak(lip, 0.05, -2), a]);
});

tryOk('9 pins', () => {
  ok('9a the pinned files match', M.checkPins().length === 0, M.checkPins());
  ok('9b a wrong pin is reported', M.checkPins({ ...M.PINS, 'dep/sim.js': '0'.repeat(64) }).length === 1);
});

// the real records (slow): run 1, four #1 passes with no collision in the air; run 2, six with one each (A's and C's reads)
tryOk('10 run 1', () => {
  const R = 'C:/consonance-scratch/e-n23/runs/n23-run1';
  const { A, C } = M.loadRec(R + '/rec'), ps = M.j1Flights(A, C, M.parseAC(require('fs').readFileSync(R + '/after/changed/logs/custom_shaders_patch.log', 'utf8')), 6);
  ok('10a four #1 passes', ps.length === 4, ps.length);
  ok('10b all CLEAR', ps.every((p) => p.clear === true), ps.map((p) => [p.clear, p.tColl, p.tReach]));
  ok('10d the sim at 6 is not asked here; the sim at -2 from run 1 (exp11.out: 2.573 2.883 3.784 2.825)', [2.573, 2.883, 3.784, 2.825].every((v, i) => near(M.j1Flights(A, C, M.parseAC(require('fs').readFileSync(R + '/after/changed/logs/custom_shaders_patch.log', 'utf8')), -2)[i].simPeak, v, 0.002)));
  ok('10c the record peaks (j1sim.out: 1.21 1.41 2.03 1.35)', [1.21, 1.41, 2.03, 1.35].every((v, i) => near(ps[i].recPeak, v)), ps.map((p) => p.recPeak));
});
tryOk('11 run 2', () => {
  const R = 'C:/consonance-scratch/e-n23/runs/n23-run2';
  const { A, C } = M.loadRec(R + '/rec'), ps = M.j1Flights(A, C, M.parseAC(require('fs').readFileSync(R + '/after/changed/logs/custom_shaders_patch.log', 'utf8')), -2);
  ok('11a six #1 passes', ps.length === 6, ps.length);
  ok('11b none CLEAR', ps.every((p) => p.clear === false), ps.map((p) => [p.clear, p.tColl, p.tReach]));
  ok('11c the collisions at 0.77-0.82 s', ps.every((p) => p.tColl > 0.77 && p.tColl < 0.82), ps.map((p) => p.tColl));
  ok('11d the record peaks (j1sim.out: 8.05 8.07 7.21 7.23 7.47 6.97)', [8.05, 8.07, 7.21, 7.23, 7.47, 6.97].every((v, i) => near(ps[i].recPeak, v)), ps.map((p) => p.recPeak));
  ok('11e the sim at -2, mean over the 0.02-0.04 s starts (exp11.out, by hold/flights.js: 6.102 6.126 4.879 4.992 5.422 4.752)', [6.102, 6.126, 4.879, 4.992, 5.422, 4.752].every((v, i) => near(ps[i].simPeak, v, 0.002)), ps.map((p) => p.simPeak));
  ok('11g five starts each', ps.every((p) => p.nStarts === 5), ps.map((p) => p.nStarts));
  ok('11f J1a FAILS', M.judgeJ1a(ps).verdict === 'FAILS');
});
tryOk('12 the command line', () => {
  const R = 'C:/consonance-scratch/e-n23/runs/n23-run2';
  const out = cp.execFileSync(process.execPath, [path.join(__dirname, 'score3.js'), R + '/rec', R + '/after/changed/logs/custom_shaders_patch.log', path.join(__dirname, '../run2/his_by_row.copy.json'), '-2'], { encoding: 'utf8' });
  ok('12a it prints score2\'s lines first, unchanged', out.startsWith('flights at #3/#5/#6: 0; car log: 20 flight-end lines'), out.slice(0, 80));
  ok('12b then the #1 lines', /J1a .*FAILS/.test(out) && /J1b /.test(out), out);
});

console.log(`${n} checks, ${bad} failed${bad ? '' : ', PASS'}`);
process.exit(bad ? 1 : 0);

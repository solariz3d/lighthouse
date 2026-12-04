// score4.test.js (L292 run 6, pane C): score4.js's lines on made-up records with hand-written answers, and on run 3's record at N2-3 #1
// (A's lip rates, score3's peaks, face4's record margins). No geometry in this file: the real-record test reads n23geo.json (scratch).
//   node score4.test.js [module]     (default ./score4.js; a stub path makes the red run)
'use strict';
const path = require('path'), fs = require('fs'), cp = require('child_process');
const M = require(path.resolve(process.argv[2] || path.join(__dirname, 'score4.js')));
let n = 0, bad = 0;
function ok(name, cond, extra) { n++; if (!cond) { bad++; console.log(`FAIL ${name}${extra !== undefined ? ' :: ' + JSON.stringify(extra) : ''}`); } }
function tryOk(name, fn) { try { fn(); } catch (e) { n++; bad++; console.log(`FAIL ${name} :: threw ${e.message}`); } }
const near = (a, b, e = 0.01) => typeof a === 'number' && Math.abs(a - b) <= e;
const D = Math.PI / 180;

// a made-up record, as score3.test.js's: ground 0.2 s, a flight from lip row `row` for `air` s at 150 m/s, 0.01 s frames, 1 row per metre.
// alpha is alphaAt(t) exactly; roll is rollAt(t).
function mk({ row = 3646, air = 1.3, t0 = 10, vy0 = 0, alphaAt = () => 0, rollAt = () => 0, rowAt = null, after = 0.3 }) {
  const A = [], v = 150;
  for (let i = 0; i < 20; i++) { const t = t0 - 0.2 + i * 0.01; A.push({ t: +t.toFixed(4), p205: row - 30 + i, p209: 0, x: -30 + i * 1.5, y: 0, z: 0, pitch: 0, roll: 0 }); }
  const nF = Math.round(air / 0.01);
  for (let i = 0; i <= nF + Math.round(after / 0.01); i++) {
    const tt = i * 0.01, x = v * tt, y = vy0 * tt - 4.905 * tt * tt, gam = Math.atan2(vy0 - 9.81 * tt, v) / D;
    A.push({ t: +(t0 + tt).toFixed(4), p205: rowAt ? rowAt(x) : Math.floor(row + x), p209: i === 0 ? 0 : i <= nF ? 4 : 0, x, y, z: 0, pitch: gam - alphaAt(tt), roll: rollAt(tt) });
  }
  return A;
}
const GEO = { lipRow: 3646, rampDeg: 0, gap: 160, yTop: -20, landingPitchDeg: -5, after: [{ x: 160, y: -20 }, { x: 500, y: -50 }] };
const acLine = (from, land, stab = 2) => `  1  2 [Lua: car_cphys] T-180 local AI: air control from row ${from}: landing row ${land}, 1.000 s to it, slope -5.00 deg; stabilizer (WING_1) ${stab}; alpha 0.1 deg, pitch hold aim 3.5 in -1.6..5.6`;
const startLine = (v) => `  1  2 [Lua: car_cphys] T-180 local AI: stabilizer (WING_1) ${v} at the start, from ac.getSetupValue (nil: false)`;
const one = (opts = {}, C = [], log = acLine(3646, 3806), N = 2, geo = GEO) => M.passes(mk(opts), C.map((c) => 10 + c), M.parseLog(log).acs, N, geo)[0];

tryOk('1 the log', () => {
  const L = M.parseLog([startLine(2), acLine(3646, 3806), acLine(3647, 3810, -5) + '\r', 'T-180 local AI: air control from row 4036: no landing row; stabilizer (WING_1) 2; pitch hold aim 3.5 in -1.6..5.6'].join('\n'));
  ok('1a the start line', L.start.length === 1 && L.start[0] === '2', L.start);
  ok('1b air-control lines with from, land and stabilizer', L.acs.length === 3 && L.acs[0].from === 3646 && L.acs[0].land === 3806 && L.acs[1].stab === '-5', L.acs);
  ok('1c no landing row reads null', L.acs[2].land === null, L.acs[2]);
  ok('1d the aim', L.acs[0].aim === '3.5 in -1.6..5.6', L.acs[0].aim);
});

tryOk('2 L0', () => {
  ok('2a start and every air line at N: HOLDS', M.judgeL0(M.parseLog([startLine(2), acLine(3646, 3806)].join('\n')), 2).verdict === 'HOLDS');
  ok('2b an air line at another value: FAILS', M.judgeL0(M.parseLog([startLine(2), acLine(3646, 3806, -5)].join('\n')), 2).verdict === 'FAILS');
  ok('2c no start line: FAILS', M.judgeL0(M.parseLog(acLine(3646, 3806)), 2).verdict === 'FAILS');
  ok('2d a start line at another value: FAILS', M.judgeL0(M.parseLog([startLine(-5), acLine(3646, 3806)].join('\n')), 2).verdict === 'FAILS');
  ok('2e another aim: FAILS', M.judgeL0(M.parseLog([startLine(2), acLine(3646, 3806).replace('3.5 in', '3.0 in')].join('\n')), 2).verdict === 'FAILS');
  ok('2f no air line at all: FAILS', M.judgeL0(M.parseLog(startLine(2)), 2).verdict === 'FAILS');
});

tryOk('3 which flights', () => {
  const take = (row) => M.passes(mk({ row }), [], M.parseLog(acLine(row, row + 160)).acs, 2, GEO).length;
  ok('3a lip row on the geo row', take(3646) === 1);
  ok('3b 20 over', take(3666) === 1);
  ok('3c 21 over is not', take(3667) === 0);
  ok('3d 20 under', take(3626) === 1);
  const two = M.passes([...mk({ t0: 10 }), ...mk({ t0: 20 })], [], M.parseLog([acLine(5000, 5100), acLine(3646, 3806), acLine(3646, 3900)].join(String.fromCharCode(10))).acs, 2, GEO);
  ok('3f two flights, each its own line in order (a line for another row skipped)', two.length === 2 && two[0].land === 3806 && two[1].land === 3900, two.map((p) => p.land));
  ok('3e no lip row in the geo: refuses', (() => { try { M.passes(mk({}), [], [], 2, { ...GEO, lipRow: null }); return false; } catch (e) { return true; } })());
});

tryOk('4 the landing (R6-1)', () => {
  ok('4a no collision: CLEAR', one().clear === true);
  ok('4b a collision before the landing row: NOT CLEAR', one({}, [0.78]).clear === false);
  ok('4c a collision on the reach frame: NOT CLEAR', one({}, [1.07]).clear === false);
  ok('4d a collision after it: CLEAR', one({}, [1.08]).clear === true);
  ok('4e a flight that ends first: NOT CLEAR', one({ air: 0.9 }).clear === false);
  ok('4f no air line: VOID', one({}, [], '').clear === null);
  // amended (Ruled 03:4x: run 6 is the jack run, so R6-1 expects the passes to clear, four of five, all under five; it was "none clears")
  ok('4g verdict: all clear: HOLDS', M.judgeClear([{ clear: true }, { clear: true }, { clear: null }]).verdict === 'HOLDS', M.judgeClear([{ clear: true }, { clear: true }, { clear: null }]));
  ok('4h verdict: one of two short: FAILS', M.judgeClear([{ clear: false }, { clear: true }]).verdict === 'FAILS: 1 of 2 clear', M.judgeClear([{ clear: false }, { clear: true }]));
  ok('4i verdict: no pass', M.judgeClear([{ clear: null }]).verdict === 'NO PASS');
  ok('4j verdict: four of five clear: HOLDS', M.judgeClear([true, true, true, true, false].map((c) => ({ clear: c }))).verdict === 'HOLDS');
});

tryOk('5 the lip rate (R6-3)', () => {
  // body pitch = gam - alpha; with alpha = 30 t the body pitch rate is gam' - 30, gam' about -3.7 deg/s here: about -33.7
  const p = one({ alphaAt: (t) => 30 * t });
  ok('5a the mean body pitch rate over the 0.02-0.04 s starts', near(p.lipRate, -30 - 9.81 / 150 / D, 0.1), p.lipRate);
  ok('5b three starts (0.02, 0.03, 0.04)', p.nStarts === 3, p.nStarts);
  ok('5c verdict in -65..-40: HOLDS', M.judgeRate([{ lipRate: -50 }, { lipRate: -60 }]).verdict === 'HOLDS');
  ok('5d the mean over passes, not each', M.judgeRate([{ lipRate: -70 }, { lipRate: -40 }]).verdict === 'HOLDS');
  ok('5e gentler than -40: FAILS', M.judgeRate([{ lipRate: -39.9 }]).verdict === 'FAILS');
  ok('5f steeper than -65: FAILS', M.judgeRate([{ lipRate: -65.1 }]).verdict === 'FAILS');
  ok('5g -40 and -65 are in', M.judgeRate([{ lipRate: -40 }]).verdict === 'HOLDS' && M.judgeRate([{ lipRate: -65 }]).verdict === 'HOLDS');
  ok('5h no pass', M.judgeRate([]).verdict === 'NO PASS');
});

tryOk('6 the swing (R6-4)', () => {
  const tri = (pk, at, w = 0.1) => (t) => Math.max(0, pk * (1 - Math.abs(t - at) / w));
  const p = one({ alphaAt: (t) => tri(6, 0.3)(t) + tri(20, 0.75)(t) });
  ok('6a the peak from 0.02 to 0.6 s', near(p.recPeak, 6, 0.05), p.recPeak);
  const c = one({ alphaAt: (t) => tri(6, 0.3)(t) + tri(9, 0.49, 0.015)(t) }, [0.5]);
  ok('6b a collision at 0.5 s ends it 0.03 s before', near(c.tEnd, 0.47, 1e-9) && near(c.recPeak, 6, 0.05), [c.tEnd, c.recPeak]);
  ok('6c under 0.4 s of window: VOID', one({}, [0.3]).offset === null);
  ok('6d the offset is the record less the sim', near(p.offset, p.recPeak - p.simPeak, 1e-9));
  const P = (o) => o.map((x) => ({ offset: x }));
  ok('6e four in -0.5..0.5: HOLDS', M.judgeSwing(P([0, 0.3, -0.4, 0.5])).verdict === 'HOLDS');
  ok('6f 0.5 is in, 0.51 is not', M.judgeSwing(P([0.5])).verdict === 'HOLDS' && M.judgeSwing(P([0.51])).verdict === 'FAILS');
  ok('6g -0.5 is in, -0.51 is not', M.judgeSwing(P([-0.5])).verdict === 'HOLDS' && M.judgeSwing(P([-0.51])).verdict === 'FAILS');
  ok('6h five, one out: HOLDS', M.judgeSwing(P([0, 0, 0, 0, 2])).verdict === 'HOLDS');
  ok('6i five, two out: FAILS', M.judgeSwing(P([0, 0, 0, 2, 2])).verdict === 'FAILS');
  ok('6j under five, one out: FAILS', M.judgeSwing(P([0, 0, 0, 2])).verdict === 'FAILS');
  ok('6k VOID passes not counted', M.judgeSwing(P([0, null])).n === 1);
  ok('6l the +1 count is reported', M.judgeSwing(P([1, 1.2, 0])).plusOne === 2);
});

tryOk('7 the band (R6-5)', () => {
  const tri = (pk, at, w = 0.05) => (t) => pk * Math.max(0, 1 - Math.abs(t - at) / w);
  ok('7a in band throughout: in', one({ alphaAt: () => 2 }).bandOk === true);
  ok('7b over +5.6 at 0.3 s: out', one({ alphaAt: (t) => 2 + tri(4, 0.3)(t) }).bandOk === false);
  ok('7c under -1.6 at 0.3 s: out', one({ alphaAt: (t) => 2 - tri(4, 0.3)(t) }).bandOk === false);
  ok('7d out after the window (collision at 0.5, spike at 0.49): in', one({ alphaAt: (t) => 2 + tri(6, 0.49, 0.008)(t) }, [0.5]).bandOk === true);
  ok('7e out in the last 0.4 s before contact (no collision): in', one({ air: 1.3, alphaAt: (t) => 2 + tri(6, 1.05, 0.03)(t) }).bandOk === true);
  ok('7f out just before that: out', one({ air: 1.3, alphaAt: (t) => 2 + tri(6, 0.85, 0.03)(t) }).bandOk === false);
  ok('7g verdict: every pass', M.judgeBand([{ bandOk: true }, { bandOk: false }]).verdict === 'FAILS: 1 of 2 out' && M.judgeBand([{ bandOk: true }, { bandOk: null }]).verdict === 'HOLDS');
  ok('7h a window under 0.1 s: VOID', one({}, [0.1]).bandOk === null);
  // a flight that ends just after its collision (run 3 at N2-3 #1: hit at 0.78 s, 209 = 4 until 0.80 s): the window ends at the hit, not 0.4 s
  // before the flight's end
  const h = one({ air: 0.8, alphaAt: (t) => 2 + tri(6, 0.6, 0.03)(t) }, [0.78]);
  ok('7i a collision before the flight ends: the window ends 0.03 s before it', near(h.wEnd, 0.75, 1e-9), h.wEnd);
  ok('7j so a swing out at 0.6 s is seen', h.bandOk === false, [h.bandOk, h.bandHi]);
});

tryOk('8 the roll (R6-6)', () => {
  ok('8a 9 deg: in', one({ rollAt: (t) => 9 * Math.min(1, t) }).rollOk === true);
  ok('8b -11 deg at 0.5 s: out', one({ rollAt: (t) => (Math.abs(t - 0.5) < 0.02 ? -11 : 0) }).rollOk === false);
  ok('8c over 10 only after the collision: in', one({ rollAt: (t) => (t > 0.6 ? 40 : 0) }, [0.55]).rollOk === true);
  ok('8d verdict', M.judgeRoll([{ rollOk: true }, { rollOk: false }]).verdict === 'FAILS: 1 of 2 over 10' && M.judgeRoll([{ rollOk: true }]).verdict === 'HOLDS');
});

tryOk('9 the margin (R6-2)', () => {
  // the nose (3 m along the body, 0.3 m under) when its horizontal distance from the lip frame first reaches the gap; margin = its height - yTop
  const p = one({ vy0: 0, alphaAt: () => 0 });
  let want = null; for (let i = 0; i <= 160; i++) { const t = i * 0.01, gam = Math.atan2(-9.81 * t, 150), x = 150 * t + 3 * Math.cos(gam), y = -4.905 * t * t + 3 * Math.sin(gam) - 0.3; if (x >= 160) { want = y + 20; break; } }
  ok('9a the record margin by hand', near(p.recMargin, want, 0.005), [p.recMargin, want]);
  ok('9b the sim margin is a number', typeof p.simMargin === 'number' && isFinite(p.simMargin), p.simMargin);
  const P = (pairs) => pairs.map(([r, s]) => ({ recMargin: r, simMargin: s }));
  ok('9c within 1.0 m on all of four: HOLDS', M.judgeMargin(P([[-3, -3.5], [-4, -3.1], [-2, -2.9], [-5, -5]])).verdict === 'HOLDS');
  ok('9d one of four out: FAILS', M.judgeMargin(P([[-3, -3.5], [-4, -2.9], [-2, -2.9], [-5, -5]])).verdict === 'FAILS');
  ok('9e 1.0 exactly is in', M.judgeMargin(P([[-3, -4]])).verdict === 'HOLDS');
  ok('9f nulls are not counted', M.judgeMargin(P([[-3, -3], [null, -3]])).n === 1);
});

tryOk('10 the sim', () => {
  const lip = { vh: 125, vy: 16, alpha: 0.5, thd: -50 };
  ok('10a the sim uses N (+2 peaks lower than -6)', M.simPeak(lip, 0.6, 2, M.loadGeo()) < M.simPeak(lip, 0.6, -6, M.loadGeo()) - 0.3);
  ok('10b the swing is not reached by 0.05 s', M.simPeak(lip, 0.05, 2, M.loadGeo()) < M.simPeak(lip, 0.6, 2, M.loadGeo()) - 0.5);
});

tryOk('11 pins', () => {
  ok('11a the pinned files match', M.checkPins().length === 0, M.checkPins());
  ok('11b a wrong pin is reported', M.checkPins({ ...M.PINS, 'dep/sim.js': '0'.repeat(64) }).length === 1);
});

// run 3 at N2-3 #1 (stabilizer -2): A's lip rates (p-l291-run3-score-A §1, 0.02-0.04 s), score3's peaks, face4's record margins (d 3, b 0.3)
tryOk('12 run 3 at N2-3 #1', () => {
  const R = 'C:/consonance-scratch/e-n23/runs/n23-run3', geo = JSON.parse(fs.readFileSync(path.join(__dirname, 'n23geo.json'), 'utf8'));
  const { A, C } = M.loadRec(R + '/rec'), ps = M.passes(A, C, M.parseLog(fs.readFileSync(R + '/after/changed/logs/custom_shaders_patch.log', 'utf8')).acs, -2, geo);
  ok('12a six passes', ps.length === 6, ps.length);
  ok('12b none clears', ps.every((p) => p.clear === false));
  // A's liprate2.js differences the whole record (ground frames too, window inclusive); this file the flight's frames only, as the sim's
  // lip state is taken (flights.js, score3). The methods differ near the lip by up to about 2 deg/s; first written at 0.6, which was a guess.
  ok('12c lip rates as A (-50.3 -53.3 -57.7 -53.5 -55.2 -54.2), within 2.0 (two methods)', [-50.3, -53.3, -57.7, -53.5, -55.2, -54.2].every((v, i) => near(ps[i].lipRate, v, 2.0)), ps.map((p) => p.lipRate));
  ok('12d peaks as score3 (4.87 5.34 5.99 5.29 5.57 5.78)', [4.87, 5.34, 5.99, 5.29, 5.57, 5.78].every((v, i) => near(ps[i].recPeak, v, 0.01)), ps.map((p) => p.recPeak));
  ok('12e record margins as face4 (-1.59 -1.87 -2.31 -1.74 -2.21 -2.52), within 0.2 (each pass its own lip frame here)', [-1.59, -1.87, -2.31, -1.74, -2.21, -2.52].every((v, i) => near(ps[i].recMargin, v, 0.2)), ps.map((p) => p.recMargin));
  ok('12f the sim margin at -2 is under the record by 0.2-0.5 there (face4: the sim reads 0.27-0.41 high in its frame)', ps.every((p) => p.simMargin - p.recMargin > 0 && p.simMargin - p.recMargin < 0.6), ps.map((p) => p.simMargin - p.recMargin));
  ok('12g band in on 4 of 6 (A: over +5.6 on two, briefly)', ps.filter((p) => p.bandOk).length === 4, ps.map((p) => [p.bandOk, p.bandHi]));
  ok('12h roll under 10 to the hit', ps.every((p) => p.rollOk === true), ps.map((p) => p.rollMax));
  ok('12i the sim peaks at -2 as score3 (its dry run on run 3: 4.52 4.94 5.72 5.12 5.25 5.47), the mean over the starts', [4.52, 4.94, 5.72, 5.12, 5.25, 5.47].every((v, i) => near(ps[i].simPeak, v, 0.01)), ps.map((p) => p.simPeak));
  // the lip rate by an independent path: hold/flights.js's frames, the mean of its thd over 0.02-0.04 s
  const F = require('C:/consonance-scratch/c-l291/hold/flights.js')(R + '/rec').filter((f) => Math.abs(f.row - 3634) <= 20);
  const want = F.map((f) => { const s = f.frames.filter((q) => q.t >= 0.02 - 1e-6 && q.t <= 0.04 + 1e-6 && isFinite(q.thd)); return s.reduce((a, q) => a + q.thd, 0) / s.length; });
  // a pin, not an independent answer: the sim's band verdicts as score4 gave them on its first run here (dryrun_run3_n23.out)
  ok('12l the sim band on run 3: in in OUT in in in', ps.map((p) => p.simBandOk).join() === 'true,true,false,true,true,true', ps.map((p) => [p.simLo, p.simHi]));
  ok('12k no jack on run 3: every kick within 1.5 m/s of 0', ps.every((p) => typeof p.kick === 'number' && Math.abs(p.kick) <= 1.5), ps.map((p) => p.kick));
  ok('12j the lip rate, the mean over the starts, as flights.js gives it', want.every((v, i) => near(ps[i].lipRate, v, 0.05)), [want, ps.map((p) => p.lipRate)]);
});

tryOk('13 the command line refuses a geometry with no lip row', () => {
  const R = 'C:/consonance-scratch/e-n23/runs/n23-run3';
  const r = cp.spawnSync(process.execPath, [path.join(__dirname, 'score4.js'), R + '/rec', R + '/after/changed/logs/custom_shaders_patch.log', '2'], { encoding: 'utf8' });
  const geoHasRow = M.loadGeo().lipRow !== null;
  ok('13a exit 3 with no lip row in the geometry, else 0', geoHasRow ? r.status === 0 : r.status === 3, [r.status, r.stderr.slice(0, 120)]);
  ok('13b the L0 line is printed when it scores', geoHasRow ? /^L0 /m.test(r.stdout) : true, r.stdout.slice(0, 200));
});

// car-to-car contact ("Ruled 03:2x (2)"): a pass with car 0's contact within 2 s before its lip or in its air is VOID, counted, not dropped
tryOk('14 car-to-car contact', () => {
  const os = require('os'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'score4-k-')), TAB = String.fromCharCode(9), NL = String.fromCharCode(10);
  const E = (t, car, kind, info) => ['E', t, car, kind, '0', '0', '0', '0', '0', info].join(TAB);
  fs.writeFileSync(path.join(dir, 'rec_0001.tsv'), [['H', 'cols_S', 't,car,p205,p209,x,y,z,pitch,roll'].join(TAB), E('5.000', '0', 'contact', 'depth=0.1;with=1;latched=nil'),
    E('5.400', '0', 'contact_end', 'contact_s=0.400'), E('6.000', '1', 'collision', 'depth=0.2'), E('9.000', '0', 'contact', 'depth=0.1;with=1;latched=nil')].join(NL) + NL);
  const R = M.loadRec(dir); fs.rmSync(dir, { recursive: true, force: true });
  ok('14a car 0 contact rows read as intervals, an unended one open to the end', Array.isArray(R.K) && R.K.length === 2 && R.K[0].from === 5 && near(R.K[0].to, 5.4, 1e-9) && R.K[1].from === 9 && R.K[1].to === Infinity, R.K);
  ok('14b a car 1 collision is not a car contact (stays in C)', R.C.length === 1 && R.C[0] === 6, R.C);
  const kOne = (K) => M.passes(mk({}), [], M.parseLog(acLine(3646, 3806)).acs, 2, GEO, K)[0];
  ok('14c no contacts: not void', kOne([]).contact === false, kOne([]).contact);
  ok('14d a contact 1.9 s before the lip: VOID', kOne([{ from: 8.1, to: 8.2 }]).contact === true);
  ok('14e a contact ended 2.1 s before the lip: counts', kOne([{ from: 7.5, to: 7.9 }]).contact === false);
  ok('14f a contact begun 3 s before and lasting to 1.5 s before: VOID', kOne([{ from: 7.0, to: 8.5 }]).contact === true);
  ok('14g a contact in the air: VOID', kOne([{ from: 10.9, to: 11.0 }]).contact === true);
  ok('14h a contact after the touchdown: counts', kOne([{ from: 11.5, to: 11.6 }]).contact === false);
  // two passes, the first void with its band out, the second clean: the void one is listed and counted, and no line judges it
  const two = [...mk({ t0: 10, alphaAt: () => 7 }), ...mk({ t0: 20 })], log = [startLine(2), acLine(3646, 3806), acLine(3646, 3806)].join(NL);
  const s = M.score4(two, [], log, 2, GEO, [{ from: 10.5, to: 10.6 }]), txt = s.lines.join(NL);
  ok('14i the void pass is listed as VOID for contact', /lip t 10\.000: VOID \(car-to-car contact\)/.test(txt), txt.split(NL).slice(0, 4));
  ok('14j the count line', /car-to-car contact: 1 of 2 passes VOID/.test(txt), txt);
  ok('14k R6-5 judges only the clean pass: HOLDS', /^R6-5 .*: HOLDS/m.test(txt), txt.split(NL).filter((l) => l.startsWith('R6-5')));
  ok('14l R6-1 counts one pass', /^R6-1 .*\(1 counted\)/m.test(txt), txt.split(NL).filter((l) => l.startsWith('R6-1')));
});

// the two survivors of the first mutant run (band floor -2; collisions before the lip counted), each pinned
tryOk('15 edges', () => {
  ok('15a alpha at -1.8 throughout: band OUT (the floor is -1.6, not -2)', one({ alphaAt: () => -1.8 }).bandOk === false, one({ alphaAt: () => -1.8 }).bandLo);
  ok('15b a collision 0.5 s before the lip does not stop the pass clearing', one({}, [-0.5]).clear === true, one({}, [-0.5]).clear);
});

// the jack (J0): B's log line for the lip, released 0.03-0.08 s before it, and a kick of 3 m/s or more in the record (the path's vertical
// speed at the lip less the ramp's, at the same speed)
const jackLine = (row, before, kind = 'released') => kind === 'released' ? `  1  2 [Lua: car_cphys] T-180 local AI: jack released ${before.toFixed(3)} s (6.5 m) before the lip at row ${row} after 0.40 s held, 452 km/h`
  : kind === 'early' ? `T-180 local AI: jack for the lip at row ${row} let go early, ${before.toFixed(3)} s before it; not held again` : `T-180 local AI: no jack for the lip at row ${row} (first in reach ${before.toFixed(3)} s before it)`;
tryOk('16 the jack (J0)', () => {
  const NL = String.fromCharCode(10), L = M.parseLog([jackLine(3646, 0.052), jackLine(3646, 0.02, 'early'), jackLine(3646, 0.05, 'none')].join(NL));
  ok('16a a release line', L.jacks.length === 3 && L.jacks[0].kind === 'released' && L.jacks[0].row === 3646 && near(L.jacks[0].before, 0.052, 1e-9), L.jacks);
  ok('16b let go early', L.jacks[1].kind === 'early', L.jacks[1]);
  ok('16c none', L.jacks[2].kind === 'none', L.jacks[2]);
  const pj = (opts, jl) => { const lg = M.parseLog([acLine(3646, 3806), ...jl].join(NL)); return M.passes(mk(opts), [], lg.acs, 2, GEO, [], lg.jacks)[0]; };
  const kicked = pj({ vy0: 5 }, [jackLine(3646, 0.05)]);
  // amended: the kick is now read against the car's own ground path before the lip, with gravity since the lip added back (it was
  // against the ramp's grade, which read -1.6..-1.9 on run 3's no-jack passes, test 12k); a flat run-up and vy0 5 then read 5.0
  ok('16d the kick read from the record: vy0 5 m/s off a flat run-up reads 4.9-5.1', kicked.kick >= 4.9 && kicked.kick <= 5.1, kicked.kick);
  ok('16e released in time with a kick: J0 HOLDS', M.judgeJack([kicked]).verdict === 'HOLDS', M.judgeJack([kicked]));
  const flat = pj({}, [jackLine(3646, 0.05)]);
  ok('16f released but no kick: J0 FAILS', M.judgeJack([flat]).verdict.startsWith('FAILS'), M.judgeJack([flat]));
  ok('16g a kick but no jack line: J0 FAILS', M.judgeJack([pj({ vy0: 5 }, [jackLine(3646, 0.05, 'none')])]).verdict.startsWith('FAILS'));
  ok('16h released 0.12 s before: J0 FAILS', M.judgeJack([pj({ vy0: 5 }, [jackLine(3646, 0.12)])]).verdict.startsWith('FAILS'));
  ok('16n a kick of 2.5 m/s: J0 FAILS', M.judgeJack([pj({ vy0: 2.5 }, [jackLine(3646, 0.05)])]).verdict.startsWith('FAILS'));
  ok('16o released 0.025 s before: J0 FAILS', M.judgeJack([pj({ vy0: 5 }, [jackLine(3646, 0.025)])]).verdict.startsWith('FAILS'));
  ok('16p released 0.09 s before: J0 FAILS', M.judgeJack([pj({ vy0: 5 }, [jackLine(3646, 0.09)])]).verdict.startsWith('FAILS'));
  const sj = M.score4(mk({ vy0: 5 }), [], [startLine(2), acLine(3646, 3806), jackLine(3646, 0.05)].join(NL), 2, GEO, []).lines.join(NL);
  ok('16q score4 reads the jack lines from the log: J0 HOLDS', /^J0 .*: HOLDS$/m.test(sj), sj.split(NL).filter((l) => l.startsWith('J0')));
  ok('16i released 0.03 s before (the edge): J0 HOLDS', M.judgeJack([pj({ vy0: 5 }, [jackLine(3646, 0.03)])]).verdict === 'HOLDS');
  ok('16j a line for another row is not this lip', M.judgeJack([pj({ vy0: 5 }, [jackLine(5000, 0.05)])]).verdict.startsWith('FAILS'));
  const lg = M.parseLog([acLine(3646, 3806), acLine(3646, 3806), jackLine(3646, 0.05), jackLine(3646, 0.05, 'none')].join(NL));
  const two = M.passes([...mk({ t0: 10, vy0: 5 }), ...mk({ t0: 20, vy0: 5 })], [], lg.acs, 2, GEO, [], lg.jacks);
  ok('16k jack lines go to the passes in order', two[0].jack.kind === 'released' && two[1].jack.kind === 'none', two.map((p) => p.jack));
  // amended: the kick no longer reads the geometry's ramp, so the case is a record with no ground 0.13 s before the lip
  const short = mk({ vy0: 5 }).filter((q) => q.t > 9.9), ps0 = M.passes(short, [], M.parseLog(acLine(3646, 3806)).acs, 2, GEO, [], M.parseLog(jackLine(3646, 0.05)).jacks);
  ok('16l no ground 0.13 s before the lip: no kick, J0 FAILS', ps0.length === 1 && ps0[0].kick === null && M.judgeJack(ps0).verdict.startsWith('FAILS'), ps0.map((p) => p.kick));
  // the reference window ends 0.09 s before the lip, before the earliest timed release (0.08 s): a kick from 0.06 s does not move it
  const late = mk({ vy0: 5 }).map((q) => (q.t > 9.94 && q.t <= 10 ? { ...q, y: (q.t - 9.94) * 5 - 0.3 } : q));
  const pl = M.passes(late, [], M.parseLog(acLine(3646, 3806)).acs, 2, GEO, [], [])[0];
  ok('16m a rise in the last 0.06 s on the ground does not move the reference', pl.kick >= 4.9 && pl.kick <= 5.1, pl.kick);
});

// the lip-rate risk (R6-7, "Ruled 03:4x (3)"): among passes with a lip rate of -55 deg/s or steeper, the band's top goes over 5.6, four
// of five (all, under five); no such pass: NO PASS
tryOk('18 the lip-rate risk (R6-7)', () => {
  const P = (lipRate, bandHi, bandOk = true) => ({ lipRate, bandHi, bandOk });
  ok('18a two steep passes, both over the top: HOLDS', M.judgeRisk([P(-56, 5.8), P(-60, 6.0), P(-45, 4.0)]).verdict === 'HOLDS', M.judgeRisk([P(-56, 5.8), P(-60, 6.0), P(-45, 4.0)]));
  ok('18b a steep pass that keeps the top: FAILS', M.judgeRisk([P(-56, 5.8), P(-57, 5.4)]).verdict === 'FAILS', M.judgeRisk([P(-56, 5.8), P(-57, 5.4)]));
  ok('18c -55 exactly counts as steep', M.judgeRisk([P(-55, 5.7)]).n === 1);
  ok('18d -54.9 does not', M.judgeRisk([P(-54.9, 5.7)]).n === 0);
  ok('18e no steep pass: NO PASS', M.judgeRisk([P(-45, 4.0)]).verdict === 'NO PASS');
  ok('18f a steep pass with its band VOID is not counted', M.judgeRisk([P(-60, null, null), P(-58, 5.9)]).n === 1);
  ok('18g exactly 5.6 is not over', M.judgeRisk([P(-58, 5.6)]).verdict === 'FAILS');
  ok('18h four of five over: HOLDS', M.judgeRisk([5.8, 5.9, 6.0, 5.7, 5.5].map((h) => P(-58, h))).verdict === 'HOLDS');
});

// the band against the sim (R6-5s): the record's band verdict on each pass equals the sim's from that pass's own lip state, four of five
tryOk('17 the band against the sim (R6-5s)', () => {
  const p = one();
  ok('17a the sim gives a band verdict and its range', typeof p.simBandOk === 'boolean' && typeof p.simLo === 'number' && typeof p.simHi === 'number', [p.simBandOk, p.simLo, p.simHi]);
  ok('17b agree on both: HOLDS', M.judgeBandSim([{ bandOk: true, simBandOk: true }, { bandOk: false, simBandOk: false }]).verdict === 'HOLDS');
  ok('17c disagree on one of two: FAILS', M.judgeBandSim([{ bandOk: true, simBandOk: true }, { bandOk: true, simBandOk: false }]).verdict === 'FAILS');
  ok('17d a VOID band is not counted', M.judgeBandSim([{ bandOk: null, simBandOk: false }, { bandOk: true, simBandOk: true }]).n === 1);
  ok('17e no pass', M.judgeBandSim([]).verdict === 'NO PASS');
  // the sim band re-derived here from the pinned sim itself: the road moved by the start's (dx, dy), the range from the start to 0.4 s
  // before the sim's own contact (closes two survivors of the mutant run: the window's end and the road's shift)
  const { flight } = require(path.join(__dirname, 'dep/sim.js'));
  const byHand = (lip, dx, dy, N, geo) => {
    const after = geo.after.map((a) => ({ x: a.x - dx, y: a.y - dy })), xL = geo.xLand - dx;
    const road = { xLand: xL, slopeDeg: geo.landingPitchDeg, yAt: (x) => { if (x < xL) return null; for (let k = 1; k < after.length; k++) if (after[k].x >= x) { const a = after[k - 1], b = after[k]; return a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x); } return -1e9; } };
    const r = flight({ lip, road, hold: (st) => 0.75 * (3.5 - st.alpha) - 0.2 * st.ad, N, slopeDeg: road.slopeDeg, merge: 2 }), w = r.tr.filter((q) => q.t <= r.contact - 0.4 + 1e-9);
    return { lo: Math.min(...w.map((q) => q.alpha)), hi: Math.max(...w.map((q) => q.alpha)), contact: r.contact };
  };
  const G2 = { ...GEO, xLand: 160 }, lip = { vh: 150, vy: 8, alpha: 0.5, thd: -50 };
  const h0 = byHand(lip, 0, 0, 2, G2), s0 = M.simBand(lip, 0, 0, 2, G2);
  ok('17f the sim band ends 0.4 s before the sim contact (by hand)', h0.contact !== null && near(s0.lo, h0.lo, 1e-9) && near(s0.hi, h0.hi, 1e-9), [s0, h0]);
  const h1 = byHand(lip, 40, 6, 2, G2), s1 = M.simBand(lip, 40, 6, 2, G2);
  ok('17g the sim band moves the road by the start offset (by hand)', near(s1.lo, h1.lo, 1e-9) && near(s1.hi, h1.hi, 1e-9) && !(near(h1.hi, h0.hi, 1e-6) && near(h1.lo, h0.lo, 1e-6)), [s1, h1, h0]);
});

console.log(`${n} checks, ${bad} failed${bad ? '' : ', PASS'}`);
process.exit(bad ? 1 : 0);

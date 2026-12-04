// score3.js (L291 run 3, pane C): run 3's lines. Prints score2.js's lines (run 2's, carried unchanged), then #1's two lines.
//   node score3.js <rec dir> <car log> <his_by_row.json> <N>
// Every file it rests on is pinned by sha256 (PINS); it refuses to score if one differs.
// #1 (P's lip row 3634; not a registered jump; where run 2 broke):
//   J1a, clears the far edge: on every #1 pass, no car-1 collision event after the lip up to and including the first frame whose
//        row reaches the landing row named by that flight's air-control line. A flight that ends before reaching it does not clear.
//   J1b, the swing: alpha's peak from 0.02 s to min(0.6 s, first collision - 0.03 s) less the sim's peak at N from the same lip
//        state (hold/sim.js, the hold as built, merge 2; started from each frame in 0.02..0.04 s and the peaks averaged, because
//        one frame's lip state jitters the sim's peak by about 0.3 deg on this record's ms time stamps), is in +0.5..+1.5 (+1, A's §2 and C's §0.6) on at least four of every five
//        passes; with fewer than five, on all. Under 0.4 s of window: VOID. If it fails, -0.5..+0.5 on the same bar is "the sim's own
//        swing (0)"; else "neither".
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process');
const D = Math.PI / 180, W = 0.03;
const PINS = {
  '../run2/score2.js': 'b534bb32e39fc3760ecbef5e95e884a835fc767517bcc002fb854a1ed0549f50',
  'dep/sim.js': '4dc6b9c673c4c506c598f55b5c80f966da4f803f53105aefedc36d5fee23cb4b',
  'dep/road.js': '888b9b52c1562f1cf288b65130b4fb1caa9a0d18acd31d1368bcd667121b88ca',
  'dep/flight.js': '0d34d07a7da5f64219002407db31f137cbfe3988338f645fae68a0b44d465eb4',
  'dep/limits.js': '905b4c34b1f41f6bb261316485516e44758a8ee051664779b5d1b6f71d8243fe',
  'dep/profile.csv': '32c0073373cce41a84a251faeb2bd7e3ba81ed958c8259819c7b61d83af1d8fe',
};
const J1 = { lipRow: 3634, near: 20, simLipRow: 3646, win: 0.6, collGap: 0.03, minWin: 0.4, t0: 0.02, t1: 0.04, slack: 1e-6, plus: [0.5, 1.5], zero: [-0.5, 0.5] };

function checkPins(pins = PINS) {
  const bad = [];
  for (const [f, want] of Object.entries(pins)) {
    const p = path.join(__dirname, f); let got = null;
    try { got = crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'); } catch (e) { got = 'unreadable'; }
    if (got !== want) bad.push(`${f}: ${got} (pinned ${want})`);
  }
  return bad;
}

// car 1's frames, and car 1's collision event times
function loadRec(dir) {
  const A = [], C = []; let cols;
  for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
    const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') cols = c[2].trim().split(',');
    if (c[0] === 'E' && c[2] === '1' && c[3] === 'collision') C.push(+c[1]);
    if (c[0] !== 'A' || c[2] !== '1') continue;
    const o = {}; cols.forEach((k, i) => { o[k] = +c[i + 1]; }); A.push(o);
  }
  return { A: A.sort((a, b) => a.t - b.t), C: C.sort((a, b) => a - b) };
}

// the car log's air-control lines, in order: {from, land} (land null when the line names no landing row)
function parseAC(text) {
  const out = [];
  for (const l of text.split(/\r?\n/)) {
    const m = /T-180 local AI: air control from row (-?\d+):(.*)$/.exec(l); if (!m) continue;
    const L = /landing row (-?\d+)/.exec(m[2]);
    out.push({ from: +m[1], land: L ? +L[1] : null });
  }
  return out;
}

let SIM = null;
// the sim's alpha peak from a lip state over its first `span` s
function simPeak(lip, span, N) {
  if (!SIM) SIM = { ...require('./dep/sim.js'), road: require('./dep/road.js')(J1.simLipRow) };
  const hold = (st) => 0.75 * (3.5 - st.alpha) - 0.2 * st.ad;
  const r = SIM.flight({ lip, road: SIM.road, hold, N, slopeDeg: SIM.road.slopeDeg, merge: 2 });
  let pk = -Infinity; for (const q of r.tr) if (q.t <= span + 1e-9 && q.alpha > pk) pk = q.alpha;
  return pk;
}

function nearIdx(F, q, dt) { let j = q; while (j > 0 && F[q].t - F[j].t < dt) j--; let m = q; while (m < F.length - 1 && F[m].t - F[q].t < dt) m++; return [j, m]; }

// every #1 flight of car 1, with J1a's and J1b's per-pass figures. Air-control lines are matched in order by start row (within 3),
// over every flight, as score2.js matches them.
function j1Flights(A, C, acs, N) {
  const out = []; let a0 = 0;
  for (let i = 1; i < A.length; i++) {
    if (!(A[i].p209 === 4 && A[i - 1].p209 !== 4)) continue;
    let k = i; while (k < A.length && A[k].p209 === 4) k++;
    const from = Math.round(A[i].p205); let ac = null;
    for (let q = a0; q < acs.length; q++) if (Math.abs(acs[q].from - from) <= 3) { ac = acs[q]; a0 = q + 1; break; }
    const L = A[i - 1]; if (Math.abs(L.p205 - J1.lipRow) > J1.near) continue;
    const fl = A.slice(i - 1, Math.min(k + 1, A.length)), fr = [];
    for (let q = 1; q < fl.length - 1; q++) {
      const [j, m] = nearIdx(fl, q, W), a = fl[j], b = fl[m], d = b.t - a.t; if (d <= 0) continue;
      const vh = Math.hypot(b.x - a.x, b.z - a.z) / d, vy = (b.y - a.y) / d, gam = Math.atan2(vy, vh) / D;
      fr.push({ t: fl[q].t - L.t, v: Math.hypot(vh, vy), gam, th: fl[q].pitch, alpha: gam - fl[q].pitch });
    }
    for (let q = 0; q < fr.length; q++) { const [j, m] = nearIdx(fr, q, W), d = fr[m].t - fr[j].t; fr[q].thd = d > 0 ? (fr[m].th - fr[j].th) / d : NaN; }
    const land = ac ? ac.land : null;
    let reach = null; if (land !== null) for (let q = i; q < k; q++) if (A[q].p205 >= land) { reach = A[q].t; break; }
    const c1 = C.find((c) => c > L.t);
    const clear = land === null ? null : reach !== null && !C.some((c) => c > L.t && c <= reach + 1e-6);
    const tColl = c1 === undefined ? null : c1 - L.t;
    const tEnd = Math.min(J1.win, tColl === null ? Infinity : tColl - J1.collGap);
    let recPeak = -Infinity; for (const q of fr) if (q.t >= J1.t0 - J1.slack && q.t <= tEnd + 1e-9 && q.alpha > recPeak) recPeak = q.alpha;
    const starts = fr.filter((q) => q.t >= J1.t0 - J1.slack && q.t <= J1.t1 + J1.slack && isFinite(q.thd));
    const lipOf = (p) => ({ vh: p.v * Math.cos(p.gam * D), vy: p.v * Math.sin(p.gam * D), alpha: p.alpha, thd: p.thd });
    const lip = starts.length ? lipOf(starts[0]) : null;
    let simPk = null, offset = null;
    if (starts.length && tEnd >= J1.minWin) { simPk = starts.reduce((a, p) => a + simPeak(lipOf(p), tEnd - p.t, N), 0) / starts.length; offset = recPeak - simPk; }
    out.push({ lipT: L.t, from, land, nStarts: starts.length, tReach: reach === null ? null : reach - L.t, tColl, clear, tEnd, recPeak, simPeak: simPk, offset, lip });
  }
  return out;
}

function judgeJ1a(ps) {
  const v = ps.filter((p) => p.clear !== null), clears = v.filter((p) => p.clear === true).length;
  return { n: v.length, clears, voids: ps.length - v.length, verdict: v.length === 0 ? 'NO PASS' : clears === v.length ? 'HOLDS' : 'FAILS' };
}
const meets = (hits, n) => (n < 5 ? hits === n : hits * 5 >= 4 * n);
function judgeJ1b(ps) {
  const v = ps.filter((p) => p.offset !== null && p.offset !== undefined);
  const hitsPlus = v.filter((p) => p.offset >= J1.plus[0] && p.offset <= J1.plus[1]).length;
  const hitsZero = v.filter((p) => p.offset >= J1.zero[0] && p.offset < J1.zero[1]).length;
  const verdict = v.length === 0 ? 'NO PASS' : meets(hitsPlus, v.length) ? '+1 HOLDS' : meets(hitsZero, v.length) ? 'FAILS: the sim\'s own swing (0)' : 'FAILS: neither';
  return { n: v.length, voids: ps.length - v.length, hitsPlus, hitsZero, verdict };
}

function score3(A, C, logText, N) {
  const ps = j1Flights(A, C, parseAC(logText), N), a = judgeJ1a(ps), b = judgeJ1b(ps), f = (x, d = 2) => (x === null || x === undefined ? '-' : x.toFixed(d));
  const lines = [`#1 (lip row ${J1.lipRow}, not a registered jump): ${ps.length} passes`];
  for (const p of ps) lines.push(`  #1 lip t ${f(p.lipT, 3)}: landing row ${p.land === null ? '- (no air-control line)' : p.land}, reached at ${f(p.tReach, 3)} s, first collision ${f(p.tColl, 3)} s: ${p.clear === null ? 'VOID' : p.clear ? 'CLEAR' : 'NOT CLEAR'}; alpha peak ${f(p.recPeak)} to ${f(p.tEnd)} s, sim at N ${N} ${f(p.simPeak)}, offset ${p.offset === null ? 'VOID' : f(p.offset)}${p.recPeak > 5.6 ? ' (over +5.6)' : ''}`);
  lines.push(`J1a (clears #1's far edge, every pass): ${a.verdict}: ${a.clears} of ${a.n} clear${a.voids ? `, ${a.voids} VOID` : ''}`);
  lines.push(`J1b (alpha's peak = the sim's at N + 1, within 0.5, four of five; all under five): ${b.verdict}: ${b.hitsPlus} of ${b.n} in +0.5..+1.5, ${b.hitsZero} in -0.5..+0.5${b.voids ? `, ${b.voids} VOID` : ''}`);
  return { lines, ps, a, b };
}

module.exports = { PINS, J1, checkPins, loadRec, parseAC, simPeak, j1Flights, judgeJ1a, judgeJ1b, score3 };

if (require.main === module) {
  const [dir, logF, hisF, n] = process.argv.slice(2);
  if (!dir || !logF || !hisF || n === undefined) { console.error('usage: node score3.js <rec dir> <car log> <his_by_row.json> <N>'); process.exit(2); }
  const bad = checkPins(); if (bad.length) { console.error('PIN MISMATCH, not scored:\n' + bad.join('\n')); process.exit(3); }
  process.stdout.write(cp.execFileSync(process.execPath, [path.join(__dirname, '../run2/score2.js'), dir, logF, hisF, n], { encoding: 'utf8' }));
  const { A, C } = loadRec(dir);
  console.log(score3(A, C, fs.readFileSync(logF, 'utf8'), Number(n)).lines.join('\n'));
}

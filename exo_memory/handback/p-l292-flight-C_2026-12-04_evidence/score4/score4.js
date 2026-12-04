// score4.js (L292 run 6, pane C): run 6's lines at L-S2's jump. No geometry in this file: the jump's lip row, the face (its distance
// along the line and its top, from the lip), the car's own landing distance and the road after it are in dep/ls2geo.json (scratch,
// pinned below by sha256). It refuses to score if a pinned file differs, or if the geometry has no lip row.
//   node score4.js <rec dir> <car log> <N>
// The lines of run 6, the jack run at stabilizer +5 (registered in p-l292-flight-C §A10; "Ruled 03:4x (3)"):
//   L0    the start line and every air-control line read stabilizer (WING_1) N, with the aim "3.5 in -1.6..5.6"
//   J0    the jack: each pass has its lip's jack line, released 0.03-0.08 s before the lip, and a kick of 3 m/s or more in the record
//         (the path's vertical speed over the starts, gravity since the lip added back, less the car's own ground path 0.13-0.09 s
//         before the lip at the same horizontal speed)
//   R6-1  the landing: the passes clear (each reaches the landing row its air-control line names with no collision first), four of
//         five (all, under five)
//   R6-2  the margin: the nose (3 m along the body, 0.3 m under) over the face's top as it reaches the face, record against the sim
//         from that pass's own lip state (the kick in it), within 1.0 m on four of five passes (all, under five)
//   R6-3  the lip pitch rate: the mean over the passes of each pass's mean body pitch rate over 0.02-0.04 s is in -65..-40 deg/s
//   R6-4  the swing: alpha's peak (0.02 s to min(0.6, first collision - 0.03)) less the sim's peak at N from the same lip is in -0.5..+0.5
//         on four of five passes (all, under five); under 0.4 s of window: VOID
//   R6-5  the band: alpha in -1.6..+5.6 at every frame from 0.02 s to the window's end, on every pass: 0.03 s before the first
//         collision if it comes before the flight ends, else 0.4 s before contact
//   R6-5s the band against the sim: each pass's band verdict equals the sim's from its own lip state (to 0.4 s before the sim's own
//         contact), four of five (all, under five); the lip-rate risk, stated as a prediction either way
//   R6-6  the roll: |roll| <= 10 deg from the lip to that same end, on every pass
//   R6-7  the lip-rate risk: among passes with a lip rate of -55 deg/s or steeper, the band's top goes over 5.6, four of five (all,
//         under five); no such pass: NO PASS
// A pass with car-to-car contact (car 0's contact rows, onset to its contact_end, open if it never ends) within 2 s before its lip or
// in its air, to the first ground frame after it, is VOID for every line: listed, counted, and judged by none ("Ruled 03:2x (2)").
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const D = Math.PI / 180, W = 0.03;
const PINS = {
  'dep/sim.js': '4dc6b9c673c4c506c598f55b5c80f966da4f803f53105aefedc36d5fee23cb4b',
  'dep/flight.js': '0d34d07a7da5f64219002407db31f137cbfe3988338f645fae68a0b44d465eb4',
  'dep/limits.js': '905b4c34b1f41f6bb261316485516e44758a8ee051664779b5d1b6f71d8243fe',
  'dep/ls2geo.json': '57aee3c1359f53930e3a1c8854d63cfbad508c091a46c1a51c62ab9dd537fe30',
};
const R6 = { near: 20, t0: 0.02, t1: 0.04, slack: 1e-6, win: 0.6, collGap: 0.03, minWin: 0.4, pre: 0.4, minBand: 0.1, band: [-1.6, 5.6],
  rate: [-65, -40], contactPre: 2, kickMin: 3.0, jackBefore: [0.03, 0.08], kickRef: [0.13, 0.09], riskRate: -55, swing: [-0.5, 0.5], plusOne: [0.5, 1.5], roll: 10, nose: 3, under: 0.3, marginTol: 1.0 };

function checkPins(pins = PINS) {
  const bad = [];
  for (const [f, want] of Object.entries(pins)) { let got;
    try { got = crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname, f))).digest('hex'); } catch (e) { got = 'unreadable'; }
    if (got !== want) bad.push(`${f}: ${got} (pinned ${want})`); }
  return bad;
}
function loadGeo(file = path.join(__dirname, 'dep/ls2geo.json')) { return JSON.parse(fs.readFileSync(file, 'utf8')); }

function loadRec(dir) {
  const A = [], C = [], K = []; let cols;
  for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
    const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') cols = c[2].trim().split(',');
    if (c[0] === 'E' && c[2] === '1' && c[3] === 'collision') C.push(+c[1]);
    if (c[0] === 'E' && c[2] === '0' && c[3] === 'contact') K.push({ from: +c[1], to: Infinity });
    if (c[0] === 'E' && c[2] === '0' && c[3] === 'contact_end') { const o = K.filter((k) => k.to === Infinity && k.from <= +c[1]).pop(); if (o) o.to = +c[1]; }
    if (c[0] !== 'A' || c[2] !== '1') continue;
    const o = {}; cols.forEach((k, i) => { o[k] = +c[i + 1]; }); A.push(o);
  }
  return { A: A.sort((a, b) => a.t - b.t), C: C.sort((a, b) => a - b), K };
}

// the start lines' values, the air-control lines in order: {from, land, stab, aim}, and the jack lines in order: {kind, before, row}
// (B's carout-jack 20_driver.lua jackStep: released / let go early / none, one per lip)
function parseLog(text) {
  const start = [], acs = [], jacks = [];
  for (const l of text.split(/\r?\n/)) {
    let m = /T-180 local AI: stabilizer \(WING_1\) (\S+) at the start/.exec(l); if (m) { start.push(m[1]); continue; }
    let j = /T-180 local AI: jack released (\d+\.\d+) s .*before the lip at row (-?\d+)/.exec(l);
    if (j) { jacks.push({ kind: 'released', before: +j[1], row: +j[2] }); continue; }
    j = /T-180 local AI: jack for the lip at row (-?\d+) let go early, (\d+\.\d+) s before it/.exec(l);
    if (j) { jacks.push({ kind: 'early', before: +j[2], row: +j[1] }); continue; }
    j = /T-180 local AI: no jack for the lip at row (-?\d+) \(first in reach (\d+\.\d+) s before it\)/.exec(l);
    if (j) { jacks.push({ kind: 'none', before: +j[2], row: +j[1] }); continue; }
    m = /T-180 local AI: air control from row (-?\d+):(.*)$/.exec(l); if (!m) continue;
    const L = /landing row (-?\d+)/.exec(m[2]), s = /stabilizer \(WING_1\) (\S+?);/.exec(m[2]), a = /pitch hold aim (\S+ in \S+)/.exec(m[2]);
    acs.push({ from: +m[1], land: L ? +L[1] : null, stab: s ? s[1] : null, aim: a ? a[1] : null });
  }
  return { start, acs, jacks };
}
function judgeL0(log, N) {
  const want = String(N), okStart = log.start.length > 0 && log.start.every((v) => Number(v) === Number(want));
  const okAir = log.acs.length > 0 && log.acs.every((a) => a.stab !== null && Number(a.stab) === Number(want) && a.aim === '3.5 in -1.6..5.6');
  return { verdict: okStart && okAir ? 'HOLDS' : 'FAILS', start: log.start.length, air: log.acs.length };
}

let SIMF = null;
function roadOf(geo) {
  const after = geo.after;
  return { xLand: geo.xLand, slopeDeg: geo.landingPitchDeg, yAt: (x) => { if (x < geo.xLand) return null; for (let k = 1; k < after.length; k++) if (after[k].x >= x) { const a = after[k - 1], b = after[k]; return a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x); } return -1e9; } };
}
function fly(lip, N, geo) {
  if (!SIMF) SIMF = require('./dep/sim.js').flight;
  const road = roadOf(geo), hold = (st) => 0.75 * (3.5 - st.alpha) - 0.2 * st.ad;
  return SIMF({ lip, road, hold, N, slopeDeg: road.slopeDeg, merge: 2 });
}
// the sim's alpha peak from a lip state over its first `span` s
function simPeak(lip, span, N, geo) { let pk = -Infinity; for (const q of fly(lip, N, geo).tr) if (q.t <= span + 1e-9 && q.alpha > pk) pk = q.alpha; return pk; }
// the sim's nose margin from a start frame at (dx, dy) from the lip frame
function simMargin(lip, dx, dy, N, geo) {
  const tr = fly(lip, N, geo).tr; let w = tr.find((q) => dx + q.x + R6.nose * Math.cos(q.th * D) >= geo.gap); if (!w) w = tr[tr.length - 1];
  return dy + w.y + R6.nose * Math.sin(w.th * D) - R6.under - geo.yTop;
}

// the sim's alpha range from a start frame at (dx, dy) from the lip frame, from its start to 0.4 s before its own contact with the
// landing road (moved by dx, dy so the start sits at the sim's origin); the whole flight if it has no contact
function simBand(lip, dx, dy, N, geo) {
  const g = { ...geo, xLand: geo.xLand - dx, gap: geo.gap - dx, after: geo.after.map((a) => ({ x: a.x - dx, y: a.y - dy })) };
  const r = fly(lip, N, g), end = r.contact === null || r.contact === undefined ? Infinity : r.contact - R6.pre;
  const w = r.tr.filter((q) => q.t <= end + 1e-9); if (!w.length) return null;
  return { lo: Math.min(...w.map((q) => q.alpha)), hi: Math.max(...w.map((q) => q.alpha)) };
}

function nearIdx(F, q, dt) { let j = q; while (j > 0 && F[q].t - F[j].t < dt) j--; let m = q; while (m < F.length - 1 && F[m].t - F[q].t < dt) m++; return [j, m]; }

function passes(A, C, acs, N, geo, K = [], jacks = []) {
  if (geo.lipRow === null || geo.lipRow === undefined) throw new Error('the geometry has no lip row');
  const out = []; let a0 = 0, j0 = 0;
  for (let i = 1; i < A.length; i++) {
    if (!(A[i].p209 === 4 && A[i - 1].p209 !== 4)) continue;
    let k = i; while (k < A.length && A[k].p209 === 4) k++;
    const from = Math.round(A[i].p205); let ac = null;
    for (let q = a0; q < acs.length; q++) if (Math.abs(acs[q].from - from) <= 3) { ac = acs[q]; a0 = q + 1; break; }
    const L = A[i - 1]; if (Math.abs(L.p205 - geo.lipRow) > R6.near) continue;
    const H = A[Math.min(i + 5, A.length - 1)], hn = Math.hypot(H.x - L.x, H.z - L.z) || 1, hx = (H.x - L.x) / hn, hz = (H.z - L.z) / hn;
    const fl = A.slice(i - 1, Math.min(k + 1, A.length)), fr = [];
    for (let q = 1; q < fl.length - 1; q++) {
      const [j, m] = nearIdx(fl, q, W), a = fl[j], b = fl[m], d = b.t - a.t; if (d <= 0) continue;
      const vh = Math.hypot(b.x - a.x, b.z - a.z) / d, vy = (b.y - a.y) / d, gam = Math.atan2(vy, vh) / D;
      fr.push({ t: fl[q].t - L.t, v: Math.hypot(vh, vy), gam, th: fl[q].pitch, alpha: gam - fl[q].pitch, roll: fl[q].roll,
        dx: (fl[q].x - L.x) * hx + (fl[q].z - L.z) * hz, dy: fl[q].y - L.y });
    }
    for (let q = 0; q < fr.length; q++) { const [j, m] = nearIdx(fr, q, W), d = fr[m].t - fr[j].t; fr[q].thd = d > 0 ? (fr[m].th - fr[j].th) / d : NaN; }
    const air = k < A.length ? A[k].t - L.t : (A[A.length - 1].t - L.t);
    const land = ac ? ac.land : null;
    const contact = K.some((c) => c.from <= L.t + air + 1e-9 && c.to >= L.t - R6.contactPre - 1e-9);
    let reach = null; if (land !== null) for (let q = i; q < k; q++) if (A[q].p205 >= land) { reach = A[q].t; break; }
    const clear = land === null ? null : reach !== null && !C.some((c) => c > L.t && c <= reach + 1e-6);
    const c1 = C.find((c) => c > L.t), tColl = c1 === undefined ? null : c1 - L.t;
    // the swing
    const tEnd = Math.min(R6.win, tColl === null ? Infinity : tColl - R6.collGap);
    let recPeak = -Infinity; for (const q of fr) if (q.t >= R6.t0 - R6.slack && q.t <= tEnd + 1e-9 && q.alpha > recPeak) recPeak = q.alpha;
    const starts = fr.filter((q) => q.t >= R6.t0 - R6.slack && q.t <= R6.t1 + R6.slack && isFinite(q.thd));
    const lipOf = (p) => ({ vh: p.v * Math.cos(p.gam * D), vy: p.v * Math.sin(p.gam * D), alpha: p.alpha, thd: p.thd });
    let sPk = null, offset = null;
    if (starts.length && tEnd >= R6.minWin) { sPk = starts.reduce((s, p) => s + simPeak(lipOf(p), tEnd - p.t, N, geo), 0) / starts.length; offset = recPeak - sPk; }
    const lipRate = starts.length ? starts.reduce((s, p) => s + p.thd, 0) / starts.length : null;
    // the band and the roll, to the window's end
    // a collision before the flight ends ends the window there; otherwise the window ends 0.4 s before contact (H1's window)
    const wEnd = tColl !== null && tColl <= air ? tColl - R6.collGap : air - R6.pre;
    let bandOk = null, bandLo = null, bandHi = null, rollOk = null, rollMax = null;
    if (wEnd >= R6.minBand) {
      const wb = fr.filter((q) => q.t >= R6.t0 - R6.slack && q.t <= wEnd + 1e-9);
      bandLo = Math.min(...wb.map((q) => q.alpha)); bandHi = Math.max(...wb.map((q) => q.alpha)); bandOk = bandLo >= R6.band[0] && bandHi <= R6.band[1];
      rollMax = Math.max(...fr.filter((q) => q.t <= wEnd + 1e-9).map((q) => Math.abs(q.roll))); rollOk = rollMax <= R6.roll;
    }
    // the margin: the record's nose as its horizontal distance first reaches the face, and the sim's from each start
    let recMargin = null;
    for (const q of fr) if (q.dx + R6.nose * Math.cos(q.th * D) >= geo.gap) { recMargin = q.dy + R6.nose * Math.sin(q.th * D) - R6.under - geo.yTop; break; }
    const sM = starts.length ? starts.reduce((s, p) => s + simMargin(lipOf(p), p.dx, p.dy, N, geo), 0) / starts.length : null;
    // the sim's band from each start (the mean of its range over the starts), to 0.4 s before its own contact
    let simLo = null, simHi = null, simBandOk = null;
    const sb = starts.map((p) => simBand(lipOf(p), p.dx, p.dy, N, geo)).filter((b) => b !== null);
    if (sb.length) { simLo = sb.reduce((s, b) => s + b.lo, 0) / sb.length; simHi = sb.reduce((s, b) => s + b.hi, 0) / sb.length; simBandOk = simLo >= R6.band[0] && simHi <= R6.band[1]; }
    // the jack: the next jack line for this lip row, in order. The kick: the path's vertical speed over the starts, gravity since the
    // lip added back, less what the car's own path on the ground 0.13-0.09 s before the lip (before the earliest release) gives at the
    // same horizontal speed. Against the ramp's mesh grade instead it read -1.3..-1.6 m/s on run 3's no-jack passes, where N2-3 #1's ramp
    // steepens at its end; against the car's own path, -0.13..+0.25 (kicknull.out)
    let jack = null;
    for (let q = j0; q < jacks.length; q++) if (Math.abs(jacks[q].row - geo.lipRow) <= R6.near) { jack = jacks[q]; j0 = q + 1; break; }
    let kick = null;
    { let b1 = i - 1; while (b1 > 0 && A[b1].t > L.t - R6.kickRef[1] + 1e-9) b1--; let b0 = b1; while (b0 > 0 && A[b0].t > L.t - R6.kickRef[0] + 1e-9) b0--;
      const dt = A[b1].t - A[b0].t, ground = A[b0].p209 !== 4 && A[b1].p209 !== 4 && L.t - A[b0].t >= R6.kickRef[0] - 0.02;
      if (starts.length && dt > 0 && ground) { const vyB = (A[b1].y - A[b0].y) / dt, vhB = Math.hypot(A[b1].x - A[b0].x, A[b1].z - A[b0].z) / dt;
        if (vhB > 0) kick = starts.reduce((s, p) => s + p.v * Math.sin(p.gam * D) + 9.81 * p.t - vyB * p.v * Math.cos(p.gam * D) / vhB, 0) / starts.length; } }
    out.push({ lipT: L.t, contact, jack, kick, simLo, simHi, simBandOk, from, land, tReach: reach === null ? null : reach - L.t, tColl, air, clear, tEnd, recPeak, simPeak: sPk, offset,
      lipRate, nStarts: starts.length, wEnd, bandOk, bandLo, bandHi, rollOk, rollMax, recMargin, simMargin: sM });
  }
  return out;
}

const meets = (hits, n) => (n < 5 ? hits === n : hits * 5 >= 4 * n);
function judgeClear(ps) { const v = ps.filter((p) => p.clear !== null && p.clear !== undefined), k = v.filter((p) => p.clear).length;
  return { n: v.length, clears: k, verdict: v.length === 0 ? 'NO PASS' : meets(k, v.length) ? 'HOLDS' : `FAILS: ${k} of ${v.length} clear` }; }
// J0: every pass has its lip's jack line, released 0.03-0.08 s before the lip, and a kick of 3 m/s or more in the record
function judgeJack(ps) { const ok = (p) => p.jack && p.jack.kind === 'released' && p.jack.before >= R6.jackBefore[0] - 1e-9 && p.jack.before <= R6.jackBefore[1] + 1e-9 && typeof p.kick === 'number' && p.kick >= R6.kickMin;
  const bad = ps.filter((p) => !ok(p)).length; return { n: ps.length, bad, verdict: ps.length === 0 ? 'NO PASS' : bad === 0 ? 'HOLDS' : `FAILS: ${bad} of ${ps.length} without a timed release and a kick of 3 m/s` }; }
// R6-7: the lip-rate risk. Among passes with a lip rate of -55 deg/s or steeper and a band read, the band's top is over 5.6, four of five
// (all, under five)
function judgeRisk(ps) { const v = ps.filter((p) => typeof p.lipRate === 'number' && p.lipRate <= R6.riskRate + 1e-9 && p.bandOk !== null && p.bandOk !== undefined && typeof p.bandHi === 'number'), hits = v.filter((p) => p.bandHi > R6.band[1]).length;
  return { n: v.length, hits, verdict: v.length === 0 ? 'NO PASS' : meets(hits, v.length) ? 'HOLDS' : 'FAILS' }; }
// R6-5s: the record's band verdict equals the sim's from the same lip state, four of five (all, under five)
function judgeBandSim(ps) { const v = ps.filter((p) => p.bandOk !== null && p.bandOk !== undefined && p.simBandOk !== null && p.simBandOk !== undefined), hits = v.filter((p) => p.bandOk === p.simBandOk).length;
  return { n: v.length, hits, verdict: v.length === 0 ? 'NO PASS' : meets(hits, v.length) ? 'HOLDS' : 'FAILS' }; }
function judgeRate(ps) { const v = ps.filter((p) => p.lipRate !== null && p.lipRate !== undefined); if (!v.length) return { n: 0, verdict: 'NO PASS' };
  const m = v.reduce((s, p) => s + p.lipRate, 0) / v.length; return { n: v.length, mean: m, verdict: m >= R6.rate[0] && m <= R6.rate[1] ? 'HOLDS' : 'FAILS' }; }
function judgeSwing(ps) { const v = ps.filter((p) => p.offset !== null && p.offset !== undefined);
  const hits = v.filter((p) => p.offset >= R6.swing[0] && p.offset <= R6.swing[1]).length, plusOne = v.filter((p) => p.offset >= R6.plusOne[0] && p.offset <= R6.plusOne[1]).length;
  return { n: v.length, hits, plusOne, verdict: v.length === 0 ? 'NO PASS' : meets(hits, v.length) ? 'HOLDS' : 'FAILS' }; }
function judgeBand(ps) { const v = ps.filter((p) => p.bandOk !== null && p.bandOk !== undefined), out = v.filter((p) => !p.bandOk).length;
  return { n: v.length, out, verdict: v.length === 0 ? 'NO PASS' : out === 0 ? 'HOLDS' : `FAILS: ${out} of ${v.length} out` }; }
function judgeRoll(ps) { const v = ps.filter((p) => p.rollOk !== null && p.rollOk !== undefined), over = v.filter((p) => !p.rollOk).length;
  return { n: v.length, over, verdict: v.length === 0 ? 'NO PASS' : over === 0 ? 'HOLDS' : `FAILS: ${over} of ${v.length} over 10` }; }
function judgeMargin(ps) { const v = ps.filter((p) => typeof p.recMargin === 'number' && typeof p.simMargin === 'number');
  const hits = v.filter((p) => Math.abs(p.recMargin - p.simMargin) <= R6.marginTol + 1e-9).length;
  return { n: v.length, hits, verdict: v.length === 0 ? 'NO PASS' : meets(hits, v.length) ? 'HOLDS' : 'FAILS' }; }

function score4(A, C, logText, N, geo, K = []) {
  const log = parseLog(logText), all = passes(A, C, log.acs, N, geo, K, log.jacks), ps = all.filter((p) => !p.contact), l0 = judgeL0(log, N), f = (x, d = 2) => (x === null || x === undefined ? '-' : x.toFixed(d));
  const v = l0.verdict === 'HOLDS' ? '' : ' (VOID for the trim: L0 fails)';
  const lines = [`L0 ${l0.verdict}: ${log.start.length} start line(s) [${log.start.join(', ')}], ${log.acs.length} air-control line(s), against N ${N}`,
    `L-S2 passes: ${all.length}; car-to-car contact: ${all.length - ps.length} of ${all.length} passes VOID (within 2 s before the lip or in the air)`];
  for (const p of all) lines.push(p.contact ? `  lip t ${f(p.lipT, 3)}: VOID (car-to-car contact), judged by no line` : `  lip t ${f(p.lipT, 3)}: ${p.clear === null ? 'VOID' : p.clear ? 'CLEAR' : 'NOT CLEAR'} (landing row ${p.land === null ? '-' : p.land}, reached ${f(p.tReach, 3)}, first collision ${f(p.tColl, 3)}, air ${f(p.air, 2)}); lip rate ${f(p.lipRate, 1)} (${p.nStarts} starts); peak ${f(p.recPeak)} sim ${f(p.simPeak)} offset ${f(p.offset)}; band ${p.bandOk === null ? 'VOID' : p.bandOk ? 'in' : 'OUT'} ${f(p.bandLo)}..${f(p.bandHi)} to ${f(p.wEnd)} s; roll max ${f(p.rollMax, 1)}; nose margin record ${f(p.recMargin)} sim ${f(p.simMargin)}; jack ${p.jack ? `${p.jack.kind} ${f(p.jack.before, 3)} s before` : 'no line'}, kick ${f(p.kick)} m/s; sim band ${p.simBandOk === null ? '-' : p.simBandOk ? 'in' : 'OUT'} ${f(p.simLo)}..${f(p.simHi)}`);
  const j = judgeJack(ps), s5 = judgeBandSim(ps), r7 = judgeRisk(ps), a = judgeClear(ps), b = judgeMargin(ps), c = judgeRate(ps), d = judgeSwing(ps), e = judgeBand(ps), g = judgeRoll(ps);
  lines.push(`J0 (the jack: a release 0.03-0.08 s before the lip and a kick of 3 m/s, every pass): ${j.verdict}`);
  lines.push(`R6-1 (the passes clear the landing, four of five): ${a.verdict} - ${a.clears} clear (${a.n} counted)`);
  lines.push(`R6-2 (nose margin, record within 1.0 m of the sim, four of five): ${b.verdict}: ${b.hits} of ${b.n}${v}`);
  lines.push(`R6-3 (mean lip pitch rate in -65..-40): ${c.verdict}${c.mean !== undefined ? `: ${c.mean.toFixed(1)} over ${c.n}` : ''}`);
  lines.push(`R6-4 (alpha's peak = the sim's at N, within 0.5, four of five): ${d.verdict}: ${d.hits} of ${d.n} (in +0.5..+1.5: ${d.plusOne})${v}`);
  lines.push(`R6-5 (alpha in -1.6..+5.6 to the window's end, every pass): ${e.verdict}${v}`);
  lines.push(`R6-5s (the band's verdict as the sim's from the same lip, four of five): ${s5.verdict}: ${s5.hits} of ${s5.n}${v}`);
  lines.push(`R6-6 (|roll| <= 10 to the window's end, every pass): ${g.verdict}`);
  lines.push(`R6-7 (the lip-rate risk: at -55 deg/s or steeper the band's top goes over 5.6, four of five): ${r7.verdict}: ${r7.hits} of ${r7.n}${v}`);
  return { lines, ps };
}

module.exports = { PINS, R6, checkPins, loadGeo, loadRec, parseLog, judgeL0, simPeak, simMargin, passes, judgeClear, judgeRate, judgeSwing, judgeBand, judgeRoll, judgeMargin, judgeJack, judgeBandSim, judgeRisk, simBand, score4 };

if (require.main === module) {
  const [dir, logF, n] = process.argv.slice(2);
  if (!dir || !logF || n === undefined) { console.error('usage: node score4.js <rec dir> <car log> <N>'); process.exit(2); }
  const bad = checkPins(); if (bad.length) { console.error('PIN MISMATCH, not scored:\n' + bad.join('\n')); process.exit(3); }
  const geo = loadGeo(); if (geo.lipRow === null || geo.lipRow === undefined) { console.error('the geometry has no lip row yet, not scored'); process.exit(3); }
  const { A, C, K } = loadRec(dir);
  console.log(score4(A, C, fs.readFileSync(logF, 'utf8'), Number(n), geo, K).lines.join('\n'));
}

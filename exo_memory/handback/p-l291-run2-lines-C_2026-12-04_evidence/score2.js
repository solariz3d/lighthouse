// score2.js (L291 run 2, pane C): the lines registered in p-l291-run2-lines-C before the run, scored from E's record and the car log.
// Read only. Written and tested before the run; its sha256 is in the registration, and the run is scored by this file unchanged.
//   node score2.js <rec dir> <car log> <his_by_row.json> <N, the stabilizer set>
// L0  every air-control line reports the stabilizer N and the aim 3.5 in -1.6..5.6 (else H1-H3 are VOID for the trim)
// H1  alpha in his band from the lip to 0.4 s before contact, on >= 4 of every 5 valid passes (all of them with fewer than 5)
// H1s the same bar on passes VOID only for the lip speed; never counted toward H1
// H2  alpha in his band from the lip to contact, on >= 2 of every 3 valid passes
// H3  air time within 0.25 s of his, on >= 2 of every 3 valid passes
// C1  P's separating test: in the 800 rows before the lips of #3 and #5, a slide at his speed with the cap in force
'use strict';
const fs = require('fs'), path = require('path');
const D = Math.PI / 180;
const BAND = [-1.6, 5.6], PRE = 0.4, W = 0.03;
// label, lip row (P's), his air time (s), lip window (km/h)
const JUMPS = [['#3', 12860, 1.64, [533.7, 589.9]], ['#5', 17001, 0.65, [570.9, 631.0]], ['#6', 23405, 1.57, [519.6, 574.4]]];
const SLIDE = { slipDeg: 6, slowG: -3, minS: 0.1, rows: 800, carOverHis: 1.05, targetOverHis: 1.02, before: 1.0 };

function loadRec(dir) {
  const A = []; let cols;
  for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
    const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') cols = c[2].trim().split(','); if (c[0] !== 'A' || c[2] !== '1') continue;
    const o = {}; cols.forEach((k, i) => { o[k] = +c[i + 1]; }); A.push(o);
  }
  return A.sort((a, b) => a.t - b.t);
}

// the car log's flight lines, in order: {from, end: 'contact' | 'contact (body)' | 'past …' | 'cap' | …, secs} and air-control lines {from, stab, aim}
function parseLog(text) {
  const ends = [], acs = [];
  for (const l of text.split(/\r?\n/)) {
    let m = /T-180 local AI: flight from row (-?\d+) ended at row (-?\d+) after ([\d.]+) s, (.*)$/.exec(l);
    if (m) { ends.push({ from: +m[1], to: +m[2], secs: +m[3], end: m[4].trim() }); continue; }
    m = /T-180 local AI: air control from row (-?\d+):(.*)$/.exec(l);
    if (m) {
      const s = /stabilizer \(WING_1\) (\S+?);/.exec(m[2]), a = /pitch hold aim ([-\d.]+) in ([-\d.]+)\.\.([-\d.]+)/.exec(m[2]);
      acs.push({ from: +m[1], stab: s ? s[1] : null, aim: a ? [+a[1], +a[2], +a[3]] : null });
    }
  }
  return { ends, acs };
}

const wrap = (d) => ((d + 540) % 360) - 180;
function nearIdx(F, q, dt) { let j = q; while (j > 0 && F[q].t - F[j].t < dt) j--; let m = q; while (m < F.length - 1 && F[m].t - F[q].t < dt) m++; return [j, m]; }

// every flight of car 1 at #3, #5 or #6, with its alpha (path pitch less body pitch, positions over +-W, as flights.js)
function flights(A, log) {
  const out = []; let e0 = 0, a0 = 0;
  for (let i = 1; i < A.length; i++) {
    if (!(A[i].p209 === 4 && A[i - 1].p209 !== 4)) continue;
    let k = i; while (k < A.length && A[k].p209 === 4) k++;
    const from = Math.round(A[i].p205);
    // the log's lines for this flight: the next ones in order whose start row is within 3 of the record's
    let end = null, ac = null;
    for (let q = e0; q < log.ends.length; q++) if (Math.abs(log.ends[q].from - from) <= 3) { end = log.ends[q]; e0 = q + 1; break; }
    for (let q = a0; q < log.acs.length; q++) if (Math.abs(log.acs[q].from - from) <= 3) { ac = log.acs[q]; a0 = q + 1; break; }
    const L = A[i - 1], J = JUMPS.find((j) => Math.abs(L.p205 - j[1]) <= 20);
    if (!J) continue;
    const fl = A.slice(i - 1, Math.min(k + 1, A.length)), fr = [];
    for (let q = 1; q < fl.length - 1; q++) {
      const [j, m] = nearIdx(fl, q, W), a = fl[j], b = fl[m], d = b.t - a.t; if (d <= 0) continue;
      const vh = Math.hypot(b.x - a.x, b.z - a.z) / d, vy = (b.y - a.y) / d;
      fr.push({ t: fl[q].t - L.t, alpha: Math.atan2(vy, vh) / D - fl[q].pitch, roll: fl[q].roll });
    }
    let j = i - 1; while (j > 0 && L.t - A[j].t < 0.1) j--; const P = A[j], dt0 = L.t - P.t;
    const kmh = dt0 > 0 ? Math.hypot(Math.hypot(L.x - P.x, L.z - P.z), L.y - P.y) / dt0 * 3.6 : NaN;
    const air = k < A.length ? A[k].t - L.t : NaN;
    out.push({ J, lipT: L.t, lipIdx: i - 1, from, kmh, air, frames: fr, end, ac, maxRoll: fr.length ? Math.max(...fr.map((q) => Math.abs(q.roll))) : NaN });
  }
  return out;
}

const inBand = (a) => a >= BAND[0] && a <= BAND[1];
function judge(p, N) {
  const [, , his, win] = p.J, why = [];
  const lipOk = p.kmh >= win[0] && p.kmh <= win[1];
  if (!lipOk) why.push(`lip ${p.kmh.toFixed(1)} km/h outside ${win[0]}-${win[1]}`);
  if (!(p.maxRoll <= 30)) why.push(`|roll| ${p.maxRoll.toFixed(1)} over 30`);
  const contact = p.end && p.end.end === 'contact';
  if (!contact) why.push(`ended by ${p.end ? JSON.stringify(p.end.end) : 'no log line'}, not contact`);
  const toPre = p.frames.filter((q) => q.t <= p.air - PRE), all = p.frames;
  const out1 = toPre.filter((q) => !inBand(q.alpha)), out2 = all.filter((q) => !inBand(q.alpha));
  const l0 = !!(p.ac && p.ac.stab !== null && Number(p.ac.stab) === N && p.ac.aim && p.ac.aim[0] === 3.5 && p.ac.aim[1] === BAND[0] && p.ac.aim[2] === BAND[1]);
  return {
    valid: why.length === 0, slowOnly: why.length === 1 && !lipOk, why, l0,
    h1: toPre.length > 0 && out1.length === 0, h2: all.length > 0 && out2.length === 0, h3: Math.abs(p.air - his) <= 0.25,
    outFirst: out1.length ? out1[0] : null, minA: Math.min(...all.map((q) => q.alpha)), maxA: Math.max(...all.map((q) => q.alpha)),
  };
}

// the bar: at least `num` of every `den` (with fewer than 5 passes for H1: all of them)
function bar(hits, n, num, den, allUnder5) {
  if (n === 0) return 'NO VALID PASS';
  if (allUnder5 && n < 5) return hits === n ? 'HOLDS' : 'FAILS';
  return hits * den >= num * n ? 'HOLDS' : 'FAILS';
}

// C1: the approach to one lip: frames back from the lip while the row stays within 800 of it and does not jump forward
function slide(A, lipIdx, lipRow, his) {
  let j0 = lipIdx; while (j0 > 0 && A[j0 - 1].p205 >= lipRow - SLIDE.rows && A[j0 - 1].p205 <= A[j0].p205 + 2 && A[j0].t - A[j0 - 1].t < 1) j0--;
  const Wn = A.slice(j0, lipIdx + 1);
  const g = Wn.map((r, q) => { const [a, b] = nearIdx(Wn, q, 0.1); const d = Wn[b].t - Wn[a].t; return d > 0 ? ((Wn[b].kmh - Wn[a].kmh) / 3.6) / d / 9.81 : 0; });
  // the slip as its mean size over +-0.1 s, the same window as the slowing: the record's slip flickers frame to frame through a slide
  // (run 1 before #5: 4 to 14 deg within 0.1 s), so a frame-level threshold would split one slide into pieces too short to count
  const absSlip = Wn.map((r) => Math.abs(wrap(r.hdg - r.vdir)));
  const slipM = Wn.map((r, q) => { const [a, b] = nearIdx(Wn, q, 0.1); let s = 0; for (let k = a; k <= b; k++) s += absSlip[k]; return s / (b - a + 1); });
  const hisAt = (r) => his[Math.round(r.p205)];
  const runs = []; let s = -1;
  for (let q = 0; q <= Wn.length; q++) {
    const on = q < Wn.length && slipM[q] >= SLIDE.slipDeg && g[q] <= SLIDE.slowG;
    if (on && s < 0) s = q; if (!on && s >= 0) { if (Wn[q - 1].t - Wn[s].t >= SLIDE.minS) runs.push([s, q - 1]); s = -1; }
  }
  const res = runs.map(([a, b]) => {
    const st = Wn[a], h = hisAt(st), carAtHis = st.kmh <= h * SLIDE.carOverHis;
    const span = Wn.filter((r) => r.t >= st.t - SLIDE.before && r.t <= Wn[b].t);
    const over = span.filter((r) => r.p204 > hisAt(r) * SLIDE.targetOverHis);
    let maxSlip = 0; for (let q = a; q <= b; q++) { const sl = wrap(Wn[q].hdg - Wn[q].vdir); if (Math.abs(sl) > Math.abs(maxSlip)) maxSlip = sl; }
    return { t0: st.t, t1: Wn[b].t, row: st.p205, kmh: st.kmh, his: h, carAtHis, capInForce: over.length === 0, targetOver: over.length, maxSlip, minG: Math.min(...g.slice(a, b + 1)) };
  });
  const atHis = res.filter((r) => r.carAtHis && r.capInForce);
  const verdict = atHis.length ? 'SLIDES AT HIS SPEED' : res.length ? 'SLIDES, CAP NOT IN FORCE OR OVER HIS SPEED (VOID for C1)' : 'NO SLIDE';
  return { rows: [Wn[0].p205, Wn[Wn.length - 1].p205], frames: Wn.length, slides: res, verdict };
}

function score(A, logText, his, N) {
  const log = parseLog(logText), P = flights(A, log), lines = [], R = P.map((p) => ({ p, j: judge(p, N) }));
  const f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : String(x));
  lines.push(`flights at #3/#5/#6: ${P.length}; car log: ${log.ends.length} flight-end lines, ${log.acs.length} air-control lines`);
  for (const { p, j } of R) {
    lines.push(`${p.J[0]} lip t ${p.lipT.toFixed(3)} from row ${p.from}: lip ${p.kmh.toFixed(1)} km/h, air ${f2(p.air)} s (his ${p.J[2]}), end ${p.end ? JSON.stringify(p.end.end) : 'none in the log'}, |roll| max ${f2(p.maxRoll)}, stabilizer ${p.ac ? p.ac.stab : 'no line'}`);
    lines.push(`   ${j.valid ? 'VALID' : 'VOID: ' + j.why.join('; ')}; L0 ${j.l0 ? 'ok' : 'FAIL'}; alpha ${f2(j.minA)}..${f2(j.maxA)}; to 0.4 s before contact in band ${j.h1}${j.outFirst ? ' (first out at ' + j.outFirst.t.toFixed(2) + ' s, ' + j.outFirst.alpha.toFixed(1) + ')' : ''}; whole flight ${j.h2}; air - his ${f2(p.air - p.J[2])}`);
  }
  const V = R.filter((r) => r.j.valid), S = R.filter((r) => r.j.slowOnly);
  const l0All = R.length > 0 && R.every((r) => r.j.l0);
  const h1 = V.filter((r) => r.j.h1).length, h2 = V.filter((r) => r.j.h2).length, h3 = V.filter((r) => r.j.h3).length, h1s = S.filter((r) => r.j.h1).length;
  lines.push(`L0 ${l0All ? 'OK' : 'FAILS (H1-H3 VOID for the trim)'}: ${R.filter((r) => r.j.l0).length} of ${R.length} flights report stabilizer ${N} and the aim`);
  lines.push(`H1 ${bar(h1, V.length, 4, 5, true)}: ${h1} of ${V.length} valid passes in band to 0.4 s before contact`);
  lines.push(`H1s (apart): ${h1s} of ${S.length} slow-lip passes; H2 ${bar(h2, V.length, 2, 3, false)}: ${h2} of ${V.length}; H3 ${bar(h3, V.length, 2, 3, false)}: ${h3} of ${V.length}`);
  lines.push(`share in band to 0.4 s before contact, every #3/#5/#6 flight ended by contact: ${R.filter((r) => r.p.end && r.p.end.end === 'contact' && r.j.h1).length} of ${R.filter((r) => r.p.end && r.p.end.end === 'contact').length}`);
  const C = [];
  for (const { p } of R.filter((r) => r.p.J[0] !== '#6')) {
    const s = slide(A, p.lipIdx, p.J[1], his); C.push({ lab: p.J[0], s });
    lines.push(`C1 ${p.J[0]} lip t ${p.lipT.toFixed(3)}: rows ${s.rows.join('-')} (${s.frames} frames): ${s.verdict}`);
    for (const x of s.slides) lines.push(`   slide ${x.t0.toFixed(2)}-${x.t1.toFixed(2)} s from row ${x.row}: ${x.kmh.toFixed(0)} km/h against his ${f2(x.his)}, slip to ${x.maxSlip.toFixed(1)}, ${x.minG.toFixed(1)} g; target over his on ${x.targetOver} frames`);
  }
  return { lines, R, C, l0All, h1, nValid: V.length };
}

module.exports = { parseLog, flights, judge, bar, slide, score, JUMPS, SLIDE, BAND };

if (require.main === module) {
  const [dir, logF, hisF, n] = process.argv.slice(2);
  if (!dir || !logF || !hisF || n === undefined) { console.error('usage: node score2.js <rec dir> <car log> <his_by_row.json> <N>'); process.exit(2); }
  const r = score(loadRec(dir), fs.readFileSync(logF, 'utf8'), JSON.parse(fs.readFileSync(hisF, 'utf8')), Number(n));
  console.log(r.lines.join('\n'));
}

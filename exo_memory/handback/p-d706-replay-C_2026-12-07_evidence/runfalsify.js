'use strict';
// runfalsify.js (pane C, D706 replay; registered at 3a1db511d, p-d706-replay-C section 1): F1 on the eleven car23 records (car 1) and
// F3' on car0a and car0c2 (car 0), by falsify.js's rules. Prints bands, rates, angles, rows and counts only.
//   node runfalsify.js <E's p1 dir>
const path = require('path');
const { readRec } = require('./recread');
const Fz = require('./falsify');
const P1 = process.argv[2];
if (!P1) { console.error('usage: node runfalsify.js <p1 dir>'); process.exit(2); }
const KEEP = ['t', 'kmh', 'hdg', 'vdir', 'clutch', 'brake', 'gas', 'p209', 'p205', 'st0', 'st1', 'st2', 'st3'];
const load = (name, car) => readRec(path.join(P1, name, 'rec'), car, KEEP).map((q) => ({ t: q.t, kmh: q.kmh, hdg: q.hdg, vdir: q.vdir, clutch: q.clutch,
  brake: q.brake, gas: q.gas, m: q.p209, row: q.p205, ld: [0, 1, 2, 3].filter((k) => q['st' + k] > 0.012).length, rec: name }));
const f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : '-'), f3 = (x) => (Number.isFinite(x) ? x.toFixed(3) : '-');
const med = (a) => { const b = a.filter(Number.isFinite).sort((x, y) => x - y); return b.length ? b[b.length >> 1] : NaN; };

// ---- F1
const RECS = ['car23', 'car23b', 'car23c', 'car23d-000', 'car23d-010', 'car23d-020', 'car23e-055', 'car23e-070', 'car23e-085', 'car23f-a', 'car23f-b'];
const S = [];
let signCheck = null;
for (const r of RECS) {
  const F = load(r, '1');
  const all = Fz.passes(F, (q) => q.m === 1).flatMap(Fz.rates);
  if (r === 'car23e-070') {   // P section 33.1's rows: beta / r, medians over passes, no other filter
    signCheck = [305, 314, 323].map((row) => { const Q = all.filter((q) => q.row === row && Math.abs(q.r) > 0.05); return `${row}: ${f2(med(Q.map((q) => q.beta / q.r)))} s (n ${Q.length})`; });
  }
  const U = Fz.passes(F, Fz.f1Keep).flatMap(Fz.rates);
  const used = U.filter(Fz.f1Use);
  console.log(`F1 ${r}: ${F.length} frames; ${U.length} on the line, four loaded, >= 20 km/h, press 0, windows inside a pass; ${used.length} with |rdot| <= 0.5`);
  S.push(...used);
}
console.log(`F1 sign check, car23e-070, beta / r at P 33.1's rows (P: -0.17 / -0.21 / -0.20 s): ${signCheck.join('; ')}`);
const o1 = Fz.f1(S);
for (const b of o1.bands) {
  if (!b.readable) { console.log(`F1 band ${b.band}: ${b.n} frames, UNREAD`); continue; }
  console.log(`F1 band ${b.band}: ${b.n} frames; tau_beta ${f3(b.tau)} s; |e| p90 ${f2(b.p90)} deg, p99 ${f2(b.p99)}, max ${f2(b.max)}; explained share ${f3(b.share)}; broken ${b.broken.join(',') || 'none'}`);
  console.log(`   per record: ${b.per.map((x) => `${x.rec} ${f3(x.tau)} (${x.n})`).join('; ')}`);
}
console.log(`F1: ${o1.verdict}`);

// ---- F3'
const T = [];
for (const r of ['car0a', 'car0c2']) {
  const F = load(r, '0');
  const U = Fz.passes(F, Fz.f3Keep).flatMap(Fz.rates);
  console.log(`F3' ${r}: ${F.length} frames; ${U.length} four loaded, >= 20 km/h, brake <= 0.05, windows inside a pass; pressed ${U.filter((q) => Fz.f3Group(q) === 'pressed').length}, free ${U.filter((q) => Fz.f3Group(q) === 'free').length}`);
  T.push(...U);
}
const o3 = Fz.f3(T);
for (const c of o3.rows.sort((a, b) => a.key.localeCompare(b.key, 'en', { numeric: true }))) {
  if (c.nP === 0) continue;
  console.log(`F3' cell ${c.key}: pressed ${c.nP}, free ${c.nF}${c.readable ? `; delta ${f2(c.delta)} deg; gas pressed ${f2(c.gasP)} / free ${f2(c.gasF)}` : '; unread'}`);
}
console.log(`F3': ${o3.verdict}${o3.why ? ' (' + o3.why + ')' : `; weighted median delta ${f2(o3.delta)} deg; ${o3.same} of ${o3.readableCells} readable cells share its sign`}`);

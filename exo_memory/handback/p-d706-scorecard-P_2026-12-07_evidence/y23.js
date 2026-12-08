// y23.js (pane P, D706): B's car23 section 2.2 rows Y and C (and L, a reading), on one car of E's record. The fit is why0c2.js part (1):
// grip frames (all four tyres loaded, |slip| < 15 deg, 209 1 or 6, |203| >= 0.02), by speed band, the rate (+-0.05 s) at the lag
// (0-0.6 s) that fits best, gain through 0. Frames on the timed laps only (lap 2 on, each lap from its 'lap' event's end less its
// time); ALL=1 reads every frame instead, as a reading. A band with fewer than 100 frames is "not reached".
//   Y: yaw rate per unit 203 inside his band (P section 21.1's fit +-30%) in at least 2 of the 3 bands; wrong if in fewer than 2 read.
//   C: the course rate's best lag in 0.26-0.60 s in at least 2 of 3; wrong if under 0.26 s in 2 or more.
// Numbers and rows only; no position printed.  usage: CAR=1 [ALL=1] node y23.js <rec dir>
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2], CAR = process.env.CAR || '1';
let ix = null, ixE = null; const F = [], L = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] === 'H' && c[1] === 'cols_E') { ixE = {}; c[2].split(',').forEach((k, j) => { ixE[k] = j + 1; }); continue; }
  if (c[0] === 'E' && ixE && c[ixE.car] === CAR && c[ixE.kind] === 'lap') { const m = /lap=(\d+);ms=(\d+)/.exec(c[ixE.info]); if (m) L.push({ lap: +m[1], s: +m[2] / 1000, t1: +c[ixE.t] }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== CAR) continue;
  const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), m: g('p209'), kmh: g('kmh'), u: g('p203'), hdg: g('hdg'), vdir: g('vdir'), ld: [0, 1, 2, 3].filter((k) => g('st' + k) > 0.012).length });
}
const wrap = (a) => ((a + 540) % 360) - 180, D = Math.PI / 180;
const bs = (t) => { let lo = 0, hi = F.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (F[m].t <= t) lo = m; else hi = m - 1; } return F[lo]; };
const rate = (t, k) => { const a = bs(t - 0.05), b = bs(t + 0.05); return b.t > a.t ? wrap(b[k] - a[k]) * D / (b.t - a.t) : NaN; };
for (const q of F) { q.ry = rate(q.t, 'hdg'); q.rc = rate(q.t, 'vdir'); q.slip = Math.abs(wrap(q.hdg - q.vdir)); }
const T = L.filter((x) => x.lap >= 2).map((x) => [x.t1 - x.s, x.t1]);
console.log(`car ${CAR}: ${F.length} A frames, t ${F[0].t.toFixed(3)}-${F[F.length - 1].t.toFixed(3)}; lap events ${L.length} (${L.map((x) => `lap ${x.lap} ${x.s.toFixed(3)} s`).join(', ') || 'none'}); ` +
  (process.env.ALL === '1' ? 'ALL=1: every frame read (a reading, not the registered rows)' : `timed laps read: ${T.length}`));
const inT = (t) => process.env.ALL === '1' || T.some(([a, b]) => t >= a && t <= b);
const his = { '20-80': [-1.36, -1.77, -0.95], '80-150': [-1.87, -2.43, -1.31], '150-250': [-3.28, -4.26, -2.30] };
let yRead = 0, yIn = 0, cRead = 0, cIn = 0, cUnder = 0;
for (const [lo, hi] of [[20, 80], [80, 150], [150, 250]]) {
  const S = F.filter((q) => inT(q.t) && (q.m === 1 || q.m === 6) && q.ld === 4 && q.slip < 15 && q.kmh >= lo && q.kmh < hi && Math.abs(q.u) >= 0.02);
  const key = `${lo}-${hi}`, [hf, hlo, hhi] = his[key];
  if (S.length < 100) { console.log(`  ${key} km/h: ${S.length} frames, not reached (fewer than 100)`); continue; }
  const fit = (k) => { let best = null; for (let tau = 0; tau <= 0.6001; tau += 0.02) { let sxy = 0, sxx = 0, syy = 0, n = 0;
    for (const q of S) { const y = bs(q.t + tau)[k]; if (!Number.isFinite(y)) continue; sxy += q.u * y; sxx += q.u * q.u; syy += y * y; n++; }
    const r = sxy / Math.sqrt(sxx * syy); if (!best || Math.abs(r) > Math.abs(best.r)) best = { tau, K: sxy / sxx, r, n }; } return best; };
  const y = fit('ry'), c = fit('rc'); const yi = y.K >= hlo && y.K <= hhi; yRead++; if (yi) yIn++; cRead++; const ci = c.tau >= 0.2599 && c.tau <= 0.6001; if (ci) cIn++; if (c.tau < 0.2599) cUnder++;
  console.log(`  ${key} km/h: ${S.length} frames | Y yaw ${y.K.toFixed(2)} per unit at ${y.tau.toFixed(2)} s (corr ${y.r.toFixed(2)}); his ${hf} band ${hlo} ... ${hhi}: ${yi ? 'inside' : 'outside'}; ${(y.K / hf).toFixed(1)}x his` +
    ` | C course ${c.K.toFixed(2)} per unit, best lag ${c.tau.toFixed(2)} s (corr ${c.r.toFixed(2)}): ${ci ? 'inside 0.26-0.60' : c.tau < 0.2599 ? 'under 0.26' : 'over 0.60'} | L yaw lag ${y.tau.toFixed(2)} s`);
}
console.log(`Y: inside in ${yIn} of ${yRead} bands read; ${yRead === 0 ? 'not reached' : yIn >= 2 ? 'PASS' : 'WRONG as worded (inside in fewer than 2 of the bands read)'}${yRead > 0 && yRead < 2 ? `; only ${yRead} band reached, so the pass (2 of 3) cannot be met` : ''}`);
console.log(`C: lag inside 0.26-0.60 s in ${cIn} of ${cRead}; under 0.26 in ${cUnder}; ${cRead === 0 ? 'not reached' : cUnder >= 2 ? 'WRONG (under 0.26 in 2 or more)' : cIn >= 2 ? 'PASS' : 'neither pass nor wrong'}`);

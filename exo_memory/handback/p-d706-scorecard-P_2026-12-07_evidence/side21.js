// side21.js (pane P, D706): car21's rows from B's car21 hand-back sections 4 and 4a, on one car of E's record, over its timed laps
// (lap 2 on, from the 'lap' events, with no pit frames; the out-lap and pit laps are not scored):
//  - the +-10 deg rows: per row range, the median |drift| over ground frames (209 = 1, all four tyres loaded), against his p50 +-10 and
//    against his band; drift = the record's heading less its velocity's direction (hdg - vdir), folded to 0-90 deg (his script.lua's
//    atan(lvx / |lvz|) is the car's local angle; the record carries no local velocity); a spin = a ground frame at |hdg - vdir| > 90;
//  - R9 on every section of C's table (the band per section, as r9c2.js);
//  - D1, the drunk row: on the ground above 100 km/h, 203 going from <= -0.8 to >= +0.8, or the reverse, within 0.5 s; per lap.
// Numbers and rows only; no position printed.  usage: CAR=1 node side21.js <rec dir>
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2], CAR = process.env.CAR || '1';
const S = [[9150, 200, 0.4, 3.4], [200, 1650, 22.1, 34.8], [1650, 2000, 23.0, 54.1], [2000, 2200, 50.6, 71.9], [2200, 2700, 22.6, 50.4], [2700, 3100, 20.3, 32.8],
  [3100, 3450, 4.6, 21.1], [3450, 3700, 39.0, 74.8], [3700, 4050, 19.8, 47.8], [4050, 4450, 4.3, 15.1], [4450, 4750, 24.2, 31.3], [4750, 4980, 13.2, 41.4],
  [4980, 5200, 15.8, 56.8], [5200, 5502, 0.6, 1.1], [5502, 5700, 1.9, 4.4], [5700, 6250, 18.2, 69.8], [6250, 6800, 9.2, 76.2], [6800, 7230, 7.5, 54.1],
  [7230, 7700, 29.1, 36.8], [7700, 8100, 1.3, 32.9], [8100, 8400, 21.6, 48.7], [8400, 9150, 20.9, 45.4]];
const ROWS = [['R9-CH, the Chicane', 3450, 3700, 39.0, 74.8], ['R9-BS, the Bus Stop', 2000, 2200, 50.6, 71.9], ['R9-CX, Cup Corner\'s exit', 7550, 7750, 30.4, 38.5]];
let ix = null, ixE = null; const F = [], L = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] === 'H' && c[1] === 'cols_E') { ixE = {}; c[2].split(',').forEach((k, j) => { ixE[k] = j + 1; }); continue; }
  if (c[0] === 'E' && ixE && c[ixE.car] === CAR && c[ixE.kind] === 'lap') { const m = /lap=(\d+);ms=(\d+)/.exec(c[ixE.info]); if (m) L.push({ lap: +m[1], s: +m[2] / 1000, t1: +c[ixE.t] }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== CAR) continue;
  const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), r: g('p205'), m: g('p209'), kmh: g('kmh'), u: g('p203'), hdg: g('hdg'), vdir: g('vdir'), ld: [0, 1, 2, 3].every((k) => g('st' + k) > 0.012) });
}
F.sort((a, b) => a.t - b.t);
const laps = L.map((p) => ({ ...p, t0: p.t1 - p.s })).filter((p) => p.lap >= 2).map((p) => ({ ...p, W: F.filter((q) => q.t >= p.t0 && q.t < p.t1) }))
  .filter((p) => !p.W.some((q) => q.m === 6));
console.log(`car ${CAR}: ${F.length} A frames; 203 on 209 = 1 from ${F.reduce((m, q) => (q.m === 1 ? Math.min(m, q.u) : m), Infinity).toFixed(3)} to ${F.reduce((m, q) => (q.m === 1 ? Math.max(m, q.u) : m), -Infinity).toFixed(3)}; timed laps: ${laps.map((p) => `${p.lap} ${p.s.toFixed(3)}`).join(', ') || 'none'}`);
const ang = (q) => Math.abs(((q.hdg - q.vdir + 540) % 360) - 180);
const gnd = (q) => q.m === 1 && q.ld && Number.isFinite(q.r);
const inR = (r, a, b) => (a < b ? r >= a && r < b : r >= a || r < b);
const med = (xs) => { const s = xs.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; };
const score = (W, a, b) => { const G = W.filter((q) => gnd(q) && inR(q.r, a, b)); return { n: G.length, spin: G.filter((q) => ang(q) > 90).length, med: med(G.map((q) => (ang(q) > 90 ? 180 - ang(q) : ang(q)))) }; };
const all = laps.flatMap((p) => p.W);
console.log('\nthe +-10 deg rows (section median |drift| on the timed laps\' ground frames):');
for (const [n, a, b, p50, p90] of ROWS) { const x = score(all, a, b), lo = Math.max(0, 2 * p50 - p90);
  const per = laps.map((p) => { const y = score(p.W, a, b); return `lap ${p.lap} ${y.med.toFixed(1)}`; }).join(', ');
  console.log(`  ${n} (rows ${a}-${b}): ${x.n} frames, median ${x.med.toFixed(1)} deg; his p50 ${p50} +-10 = ${(p50 - 10).toFixed(1)}-${(p50 + 10).toFixed(1)} -> ` +
    `${x.spin ? 'SPIN' : Math.abs(x.med - p50) <= 10 ? 'INSIDE' : x.med < p50 ? 'OUTSIDE (under)' : 'OUTSIDE (over)'}; band ${lo.toFixed(1)}-${p90} -> ${x.spin ? 'spin' : x.med < lo ? 'low' : x.med > p90 ? 'high' : 'in'}` +
    `; spin frames ${x.spin}; per lap: ${per}`); }
console.log('\nR9 per section (C\'s table):');
for (const [k, [a, b, p50, p90]] of S.entries()) { const x = score(all, a, b); if (!x.n) { console.log(`  ${k + 1} (rows ${a}-${b}): no ground frames`); continue; } const lo = Math.max(0, 2 * p50 - p90);
  console.log(`  ${k + 1} (rows ${a}-${b}): median ${x.med.toFixed(1)} against ${lo.toFixed(1)}-${p90} -> ${x.spin ? `SPIN (${x.spin} frames)` : x.med < lo ? 'low' : x.med > p90 ? 'high' : 'in'}`); }
console.log('\nD1, lock-to-lock swings (ground, over 100 km/h, 203 from <= -0.8 to >= +0.8 or the reverse within 0.5 s):');
for (const p of laps) { const ev = []; let lastN = -1e9, lastP = -1e9;
  for (const q of p.W) { if (!(q.m === 1 && q.kmh > 100)) { lastN = lastP = -1e9; continue; }
    if (q.u <= -0.8) { if (q.t - lastP <= 0.5) { ev.push(q); lastP = -1e9; } lastN = q.t; }
    else if (q.u >= 0.8) { if (q.t - lastN <= 0.5) { ev.push(q); lastN = -1e9; } lastP = q.t; } }
  const big = p.W.filter((q) => q.m === 1 && q.kmh > 100 && Math.abs(q.u) >= 0.8).length;
  console.log(`  lap ${p.lap}: ${ev.length} swing(s)${ev.length ? ' at ' + ev.map((q) => `row ${q.r.toFixed(0)} ${q.kmh.toFixed(0)} km/h`).join('; ') : ''}; ground frames over 100 km/h with |203| >= 0.8: ${big} -> ${ev.length ? 'RED' : 'green'}`); }

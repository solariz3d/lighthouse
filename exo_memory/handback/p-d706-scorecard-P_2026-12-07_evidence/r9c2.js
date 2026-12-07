// r9c2.js (pane P, D706): R9 as B section 11.5 registered it, on car 0's ground frames (209 = 1, all four tyres loaded): per C's
// section (rows as B's table prints them), the median |drift| (drift = hdg - vdir folded to 0-90: his script.lua:171 atan(lvx / |lvz|)),
// against his band [max(0, 2 p50 - p90), p90]; low / in / high; spin = any ground frame at |hdg - vdir| > 90. Sections are printed by
// their number in B's table (1-22) and rows. usage: node r9c2.js <rec dir>
'use strict';
const fs = require('fs'), path = require('path');
const S = [[9150, 200, 0.4, 3.4], [200, 1650, 22.1, 34.8], [1650, 2000, 23.0, 54.1], [2000, 2200, 50.6, 71.9], [2200, 2700, 22.6, 50.4], [2700, 3100, 20.3, 32.8],
  [3100, 3450, 4.6, 21.1], [3450, 3700, 39.0, 74.8], [3700, 4050, 19.8, 47.8], [4050, 4450, 4.3, 15.1], [4450, 4750, 24.2, 31.3], [4750, 4980, 13.2, 41.4],
  [4980, 5200, 15.8, 56.8], [5200, 5502, 0.6, 1.1], [5502, 5700, 1.9, 4.4], [5700, 6250, 18.2, 69.8], [6250, 6800, 9.2, 76.2], [6800, 7230, 7.5, 54.1],
  [7230, 7700, 29.1, 36.8], [7700, 8100, 1.3, 32.9], [8100, 8400, 21.6, 48.7], [8400, 9150, 20.9, 45.4]];
const sec = (r) => S.findIndex(([a, b]) => (a < b ? r >= a && r < b : r >= a || r < b));
let ix = null; const G = S.map(() => ({ d: [], spin: 0, n: 0 }));
for (const f of fs.readdirSync(process.argv[2]).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(process.argv[2], f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '0') continue; const g = (k) => +c[ix[k]];
  if (g('p209') !== 1 || ![0, 1, 2, 3].every((k) => g('st' + k) > 0.012)) continue;
  const s = sec(g('p205')); if (s < 0) continue; const a = Math.abs(((g('hdg') - g('vdir') + 540) % 360) - 180);
  G[s].n++; if (a > 90) G[s].spin++; G[s].d.push(a > 90 ? 180 - a : a); }
for (const [k, [a, b, p50, p90]] of S.entries()) { const x = G[k]; if (!x.n) continue; const d = x.d.sort((p, q) => p - q), med = d[d.length >> 1], lo = Math.max(0, 2 * p50 - p90);
  console.log(`section ${k + 1} (rows ${a}-${b}): ${x.n} ground frames; median |drift| ${med.toFixed(1)} deg against his band ${lo.toFixed(1)}-${p90.toFixed(1)}; spin frames ${x.spin} -> ` +
    (x.spin ? 'SLID (spin)' : med < lo ? 'SLID low' : med > p90 ? 'SLID high' : 'in the band')); }
console.log(`sections not reached on the ground: ${S.map((s, k) => (G[k].n ? null : k + 1)).filter(Boolean).join(', ')}`);

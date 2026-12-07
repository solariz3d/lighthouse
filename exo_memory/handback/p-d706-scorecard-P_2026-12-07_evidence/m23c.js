// m23c.js (pane P, D706): car23c's rows on one car of E's record, per traversal of rows 150-400 on the line (209 = 1).
//  - which way it misses (the chair's 19:49:24Z): per pass, the largest + and the largest - 206 over rows 280-340, with their rows;
//    + is the inside of the turn at rows 250-330 (the side the car's course turns toward there; B section 10 reads it so);
//  - B section 9.4's W350: on every pass that reaches row 345 on the line, |206| <= 3 m at the frame nearest row 350 (within 2 rows);
//  - when it first goes over 8 m (row, side), and the slip and tyres there; 206 every 10 rows from 160 to 360;
//  - N as section 9.4 (= 6.3): at rows 250-300 no frame past 90 deg, never 0.2 s all four unloaded, never over 8 m.
// Slip is |hdg - vdir| folded to 0-180. Numbers and rows only; no position printed.
// usage: CAR=1 node m23c.js <rec dir>
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2], CAR = process.env.CAR || '1';
let ix = null; const F = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== CAR) continue; const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), m: g('p209'), r: g('p205'), o: g('p206'), kmh: g('kmh'), hdg: g('hdg'), vdir: g('vdir'), ld: [0, 1, 2, 3].filter((k) => g('st' + k) > 0.012).length });
}
const wrap = (a) => ((a + 540) % 360) - 180; for (const q of F) q.slip = Math.abs(wrap(q.hdg - q.vdir));
const inW = (q) => q.m === 1 && q.r >= 150 && q.r <= 400;
const T = []; for (let i = 0; i < F.length; i++) if (inW(F[i]) && !(i > 0 && inW(F[i - 1]) && F[i].t - F[i - 1].t < 0.1)) { let k = i; while (k + 1 < F.length && inW(F[k + 1]) && F[k + 1].t - F[k].t < 0.1) k++; if (F[k].r >= 250) T.push(F.slice(i, k + 1)); i = k; }
const ROWS = [160, 180, 200, 220, 240, 250, 260, 270, 280, 290, 300, 310, 320, 330, 340, 350, 360];
const f2 = (x) => (x >= 0 ? '+' : '') + x.toFixed(2);
console.log(`car ${CAR}: ${F.length} A frames; ${T.length} traversal(s) of rows 150-400 on the line that reach row 250`);
let nOk = 0, wN = 0, wOk = 0; const col = {}; const sides = [];
for (const W of T) {
  const S = W.filter((q) => q.r >= 250 && q.r <= 300); const spin = S.filter((q) => q.slip > 90); const o8 = S.filter((q) => Math.abs(q.o) > 8);
  let unl = null; for (let j = 0; j < S.length && !unl; j++) if (S[j].ld === 0) { let k = j; while (k < S.length && S[k].ld === 0) k++; if (S[k - 1].t - S[j].t >= 0.2) unl = S[j]; j = k; }
  const n = !spin.length && !unl && !o8.length; if (n) nOk++;
  const M = W.filter((q) => q.r >= 280 && q.r <= 340); const hi = M.reduce((b, q) => (q.o > b.o ? q : b), M[0]); const lo = M.reduce((b, q) => (q.o < b.o ? q : b), M[0]);
  if (M.length) sides.push([hi.o, lo.o]);
  const at = (r) => W.reduce((b, q) => (Math.abs(q.r - r) < Math.abs(b.r - r) ? q : b));
  const reach345 = W.some((q) => q.r >= 345); let w = 'not read (does not reach row 345 on the line)';
  if (reach345) { wN++; const q = at(350); if (Math.abs(q.r - 350) <= 2) { const ok = Math.abs(q.o) <= 3; if (ok) wOk++; w = `${f2(q.o)} m at row ${q.r.toFixed(0)}: ${ok ? 'within 3 m' : 'OVER 3 m'}`; } else w = `no frame within 2 rows of 350 (nearest row ${q.r.toFixed(0)}): OVER (not within)`; }
  const first8 = W.find((q) => Math.abs(q.o) > 8);
  const row = ROWS.map((r) => { const q = at(r); const ok = Math.abs(q.r - r) <= 2; if (ok) (col[r] = col[r] || []).push(q.o); return ok ? f2(q.o) : '-'; });
  console.log(`\npass at t ${W[0].t.toFixed(1)} (rows ${W[0].r.toFixed(0)}-${W[W.length - 1].r.toFixed(0)} on the line; ${at(250).kmh.toFixed(0)} km/h at row 250)`);
  console.log(`  N (rows 250-300): ${spin.length} past 90${spin.length ? ' (first row ' + spin[0].r.toFixed(0) + ')' : ''}; all four unloaded 0.2 s ${unl ? 'at row ' + unl.r.toFixed(0) : 'never'}; over 8 m ${o8.length ? 'from row ' + o8[0].r.toFixed(0) : 'never'} -> ${n ? 'holds' : 'FAILS'}`);
  console.log(`  rows 280-340: largest + (inside) ${M.length ? f2(hi.o) + ' m at row ' + hi.r.toFixed(0) : '-'}; most outside (smallest) ${M.length ? f2(lo.o) + ' m at row ' + lo.r.toFixed(0) : '-'}`);
  console.log(`  W350: ${w}`);
  console.log(`  first over 8 m: ${first8 ? 'row ' + first8.r.toFixed(0) + ', ' + (first8.o > 0 ? 'inside (+)' : 'outside (-)') + ' ' + f2(first8.o) + ' m, slip ' + first8.slip.toFixed(1) + ' deg, ' + first8.ld + ' tyres, ' + first8.kmh.toFixed(0) + ' km/h' : 'never on rows 150-400'}`);
  console.log(`  206 at rows ${ROWS.join(' ')}: ${row.join(' ')}`);
  console.log(`  largest slip rows 160-360: ${Math.max(...W.filter((q) => q.r >= 160 && q.r <= 360).map((q) => q.slip)).toFixed(1)} deg`);
}
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
console.log(`\nmedian 206 per row over the passes: ${ROWS.map((r) => (col[r] ? r + ' ' + f2(med(col[r])) : r + ' -')).join('; ')}`);
if (sides.length) console.log(`rows 280-340 over the passes: largest + ${f2(Math.min(...sides.map((s) => s[0])))}..${f2(Math.max(...sides.map((s) => s[0])))} m; largest - ${f2(Math.min(...sides.map((s) => s[1])))}..${f2(Math.max(...sides.map((s) => s[1])))} m`);
console.log(`N holds on ${nOk} of ${T.length} -> ${T.length && nOk === T.length ? 'HOLDS' : T.length ? 'FAILS' : 'not reached'}; W350: ${wOk} of ${wN} passes reaching row 345 within 3 m -> ${wN === 0 ? 'WRONG (no pass reaches row 345)' : wOk === wN ? 'HOLDS' : 'WRONG'}`);

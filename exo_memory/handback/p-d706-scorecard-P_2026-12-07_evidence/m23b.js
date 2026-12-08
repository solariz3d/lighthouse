// m23b.js (pane P, D706): car23b's model row and N, per traversal of rows 150-340 on the line (209 = 1), on one car of E's record.
//  - the chair's row (librarian 2026-12-06 "13:12", registered before the run): at rows 250-300, no frame past 90 deg of body slip, AND
//    the offset there 3-8 m (B section 7.2's model band; read here as the largest |206| over rows 250-300 inside 3-8 m);
//  - B section 6.3's N: at rows 250-300 no frame past 90, the tyres never 0.2 s with all four unloaded, never more than 8 m off;
//  - the line's width at the model's own rows: 206 (m, signed) at rows 160-330 every 10 rows (the frame nearest each row), beside
//    B's diag23b.out trace (course lag 0.26 s, nominal gain), and the largest |206| and slip over rows 160-330.
// Slip is |hdg - vdir| folded to 0-180 (spin past 90). Numbers and rows only; no position printed.
// usage: CAR=1 node m23b.js <rec dir>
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
const MODEL = { 160: 0.50, 170: 0.49, 180: 0.47, 190: 0.44, 200: 0.37, 210: 0.19, 220: -0.16, 230: -0.67, 240: -1.28, 250: -1.92, 260: -2.45, 270: -2.92, 280: -3.36, 290: -3.81, 300: -4.25, 310: -4.65, 320: -4.92, 330: -5.02 };
const inW = (q) => q.m === 1 && q.r >= 150 && q.r <= 340;
const T = []; for (let i = 0; i < F.length; i++) if (inW(F[i]) && !(i > 0 && inW(F[i - 1]) && F[i].t - F[i - 1].t < 0.1)) { let k = i; while (k + 1 < F.length && inW(F[k + 1]) && F[k + 1].t - F[k].t < 0.1) k++; if (F[k].r >= 250) T.push(F.slice(i, k + 1)); i = k; }
console.log(`car ${CAR}: ${F.length} A frames; ${T.length} traversal(s) of rows 150-340 on the line that reach row 250`);
let nOk = 0, mOk = 0; const widths = {};
for (const W of T) {
  const S = W.filter((q) => q.r >= 250 && q.r <= 300); const spin = S.filter((q) => q.slip > 90); const over8 = S.filter((q) => Math.abs(q.o) > 8);
  let unl = null; for (let j = 0; j < S.length && !unl; j++) if (S[j].ld === 0) { let k = j; while (k < S.length && S[k].ld === 0) k++; if (S[k - 1].t - S[j].t >= 0.2) unl = S[j]; j = k; }
  const big = S.reduce((b, q) => (Math.abs(q.o) > Math.abs(b.o) ? q : b), S[0] || { o: NaN, r: NaN });
  const reached300 = W.some((q) => q.r >= 300);
  const n = !spin.length && !unl && !over8.length; const mrow = !spin.length && Math.abs(big.o) >= 3 && Math.abs(big.o) <= 8; if (n) nOk++; if (mrow) mOk++;
  const at = (r) => W.reduce((b, q) => (Math.abs(q.r - r) < Math.abs(b.r - r) ? q : b));
  const row = Object.keys(MODEL).map(Number).map((r) => { const q = at(r); const ok = Math.abs(q.r - r) <= 2; if (ok) (widths[r] = widths[r] || []).push(q.o); return ok ? q.o.toFixed(2) : '-'; });
  const all = W.filter((q) => q.r >= 160 && q.r <= 330); const mx = all.reduce((b, q) => (Math.abs(q.o) > Math.abs(b.o) ? q : b)); const ms = Math.max(...all.map((q) => q.slip));
  console.log(`\npass at t ${W[0].t.toFixed(1)} (${at(250).kmh.toFixed(0)} km/h at row 250)${reached300 ? '' : ', did not reach row 300'}:`);
  console.log(`  rows 250-300: ${spin.length} frames past 90${spin.length ? ' (first row ' + spin[0].r.toFixed(0) + ')' : ''}; all four unloaded 0.2 s ${unl ? 'at row ' + unl.r.toFixed(0) : 'never'}; over 8 m ${over8.length ? 'from row ' + over8[0].r.toFixed(0) : 'never'}; largest |206| ${Math.abs(big.o).toFixed(2)} m (${big.o.toFixed(2)}) at row ${big.r.toFixed(0)}`);
  console.log(`  the chair's row (no spin AND largest |206| 3-8 m): ${mrow ? 'holds' : 'FAILS'}; N: ${n ? 'holds' : 'FAILS'}`);
  console.log(`  206 at rows ${Object.keys(MODEL).join(' ')}: ${row.join(' ')}`);
  console.log(`  rows 160-330: largest |206| ${Math.abs(mx.o).toFixed(2)} m at row ${mx.r.toFixed(0)}; largest slip ${ms.toFixed(1)} deg`);
}
console.log(`\nthe model (B diag23b.out, lag 0.26 s, nominal G), 206 at the same rows: ${Object.values(MODEL).map((x) => x.toFixed(2)).join(' ')}; largest |206| at rows 250-300 4.25 m`);
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
console.log(`the car, median 206 per row over the passes: ${Object.keys(MODEL).map((r) => (widths[r] ? med(widths[r]).toFixed(2) : '-')).join(' ')}`);
console.log(`the chair's row holds on ${mOk} of ${T.length}; N holds on ${nOk} of ${T.length}; so the chair's row ${T.length && mOk === T.length ? 'HOLDS' : T.length ? 'FAILS' : 'not reached'}, N ${T.length && nOk === T.length ? 'HOLDS' : T.length ? 'FAILS' : 'not reached'}`);

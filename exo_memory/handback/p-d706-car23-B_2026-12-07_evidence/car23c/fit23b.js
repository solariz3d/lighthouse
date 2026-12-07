'use strict';
// fit23b.js (pane B, D706, p-d706-car23-B section 9.2 P1): the model plant's yaw (k, dead time d, lag T_y) and course lag tau_c, fitted
// to car23b's real passes (ext23b.js's json) over rows 150-345. The yaw rate follows -k |G(v)| 203(t - d) through a first-order lag T_y,
// each pass from its own first yaw rate, driven by its own 203 and speed; the course rate follows the recorded yaw rate (clamped at
// a_max / V) through a lag tau_c, from its own first course rate. Grids as registered: k 0.60-1.60 by 0.02 (the RMS is quadratic in k,
// so k is solved per (d, T_y) and snapped to the grid), d 0-0.20 by 0.01, T_y 0.02-0.50 by 0.01, tau_c 0.10-0.60 by 0.01. Steps of
// 0.01 s. Prints the fit, its RMS and the record's own spread. Numbers only.
//   node fit23b.js <c23b.json>
const fs = require('fs');
const P = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const KMH = [50, 115, 200, 285], GT = [2.42, 3.93, 5.03, 7.31];   // the law's table (section 6.1), the plant's |G| at k = 1
const G = (kmh) => { if (kmh <= KMH[0]) return GT[0]; for (let n = 1; n < KMH.length; n++) if (kmh <= KMH[n]) return GT[n - 1] + (GT[n] - GT[n - 1]) * (kmh - KMH[n - 1]) / (KMH[n] - KMH[n - 1]); return GT[GT.length - 1]; };
const A_MAX = 147.1, DT = 0.01, R0 = 150, R1 = 345;
// each pass resampled every 0.01 s from its first frame at row >= 150 to its last at row <= 345; the column also kept 0.2 s before
const S = P.map((W) => {
  const i0 = W.findIndex((q) => q.r >= R0); let i1 = W.length - 1; while (W[i1].r > R1) i1--;
  const at = (t) => { let lo = 0, hi = W.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (W[m].t <= t) lo = m; else hi = m - 1; } return W[lo]; };
  const t0 = W[i0].t, t1 = W[i1].t, n = Math.floor((t1 - t0) / DT) + 1, pre = 20;
  const s = { yaw: [], crs: [], kmh: [], u: [], r: [] };
  for (let j = -pre; j < n; j++) { const q = at(t0 + j * DT); s.u.push(q.u); if (j >= 0) { s.yaw.push(q.yaw); s.crs.push(q.crs); s.kmh.push(q.kmh); s.r.push(q.r); } }
  s.pre = pre; return s;
});
const nAll = S.reduce((a, s) => a + s.yaw.length, 0);
// the record's own spread: each pass's yaw / course at each row against the 17 passes' median at that row
const med = (a) => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; };
const byRow = (key) => { const m = {}; for (const s of S) s.r.forEach((r, j) => { (m[r] = m[r] || []).push(s[key][j]); }); let se = 0, n = 0; for (const r in m) { const md = med(m[r]); for (const x of m[r]) { se += (x - md) ** 2; n++; } } return Math.sqrt(se / n); };
// the yaw fit
let best = null;
for (let d = 0; d <= 0.2001; d += 0.01) for (let Ty = 0.02; Ty <= 0.5001; Ty += 0.01) {
  const nd = Math.round(d / DT), a = DT / Ty;
  let sxy = 0, sxx = 0; const XS = [], HS = [];
  for (const s of S) {
    const X = [], H = []; let x = 0, h = s.yaw[0];
    for (let j = 0; j < s.yaw.length; j++) { X.push(x); H.push(h); const u = s.u[s.pre + j - nd]; x += (-G(s.kmh[j]) * u - x) * a; h += (0 - h) * a; }
    for (let j = 0; j < X.length; j++) { sxy += X[j] * (s.yaw[j] - H[j]); sxx += X[j] * X[j]; }
    XS.push(X); HS.push(H);
  }
  let k = Math.round(Math.min(1.6, Math.max(0.6, sxy / sxx)) / 0.02) * 0.02;
  let se = 0; S.forEach((s, i) => { for (let j = 0; j < s.yaw.length; j++) se += (k * XS[i][j] + HS[i][j] - s.yaw[j]) ** 2; });
  const rms = Math.sqrt(se / nAll);
  if (!best || rms < best.rms) best = { d, Ty, k, kFree: sxy / sxx, rms };
}
// the course fit, driven by the recorded yaw rate
let bc = null;
for (let tc = 0.1; tc <= 0.6001; tc += 0.01) {
  let se = 0;
  for (const s of S) { let w = s.crs[0]; for (let j = 0; j < s.crs.length; j++) { se += (w - s.crs[j]) ** 2; const v = s.kmh[j] / 3.6, lim = A_MAX / v; w += (Math.max(-lim, Math.min(lim, s.yaw[j])) - w) * DT / tc; } }
  const rms = Math.sqrt(se / nAll); if (!bc || rms < bc.rms) bc = { tc, rms };
}
// no-model baselines: the yaw RMS about 0 and the course RMS with the course rate equal to the yaw rate
let s0 = 0, s1 = 0; for (const s of S) for (let j = 0; j < s.yaw.length; j++) { s0 += s.yaw[j] ** 2; s1 += (s.crs[j] - s.yaw[j]) ** 2; }
console.log(`P1: ${S.length} passes, rows ${R0}-${R1}, ${nAll} samples at ${DT} s`);
console.log(`P1 yaw:    k ${best.k.toFixed(2)} (free ${best.kFree.toFixed(3)}), dead time d ${best.d.toFixed(2)} s, lag T_y ${best.Ty.toFixed(2)} s; RMS ${best.rms.toFixed(3)} rad/s (yaw about 0: ${Math.sqrt(s0 / nAll).toFixed(3)}; the passes' spread about their median by row: ${byRow('yaw').toFixed(3)})`);
console.log(`P1 course: tau_c ${bc.tc.toFixed(2)} s; RMS ${bc.rms.toFixed(3)} rad/s (course = yaw: ${Math.sqrt(s1 / nAll).toFixed(3)}; spread ${byRow('crs').toFixed(3)})`);
console.log(`P1 lag sum d + T_y + tau_c = ${(best.d + best.Ty + bc.tc).toFixed(2)} s (the model's: 0 + 0.08 + 0.26 = 0.34 s)`);
// the fit's edges: RMS at the model's own lags, for comparison
fs.writeFileSync(process.argv[2].replace(/\.json$/, '_fit.json'), JSON.stringify({ k: best.k, d: best.d, Ty: best.Ty, tc: bc.tc }));

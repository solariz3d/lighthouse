'use strict';
// ol23b.js (pane B, D706, section 9.2, a reading after P2 failed, not a step of the tune): is P2's miss the fitted plant's or the closed
// loop's? Each pass's own recorded 203 drives P1's fitted plant open-loop from row 150 (its own yaw and course rate there). The model's
// course angle differs from the car's by the integral of (model course rate - recorded course rate); its offset from the car's by the
// integral of V (sin(a_car + da) - sin(a_car)), where a_car = asin(d206/dt / V) from the record. Prints the median over the passes of
// the model's 206 and the car's at rows 160-350 by 10, and the course-angle difference. Numbers only.
//   node ol23b.js <c23b.json> <c23b_fit.json>
const fs = require('fs');
const P = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), fit = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const KMH = [50, 115, 200, 285], GT = [2.42, 3.93, 5.03, 7.31];
const G = (kmh) => { if (kmh <= KMH[0]) return GT[0]; for (let n = 1; n < KMH.length; n++) if (kmh <= KMH[n]) return GT[n - 1] + (GT[n] - GT[n - 1]) * (kmh - KMH[n - 1]) / (KMH[n] - KMH[n - 1]); return GT[GT.length - 1]; };
const DT = 0.002, A_MAX = 147.1;
const med = (a) => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; };
const rows = []; for (let r = 160; r <= 350; r += 10) rows.push(r);
const M = {}, C = {}, DA = {}, YM = {}, YC = {};
for (const W of P) {
  const at = (t) => { let lo = 0, hi = W.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (W[m].t <= t) lo = m; else hi = m - 1; } return W[lo]; };
  const i0 = W.findIndex((q) => q.r >= 150);
  let r = W[i0].yaw, wc = W[i0].crs, da = 0, dOff = 0;
  const seen = {};
  for (let j = i0; j < W.length - 1; j++) {
    const q = W[j], dt = W[j + 1].t - q.t; if (dt <= 0 || dt > 0.05) continue;
    const v = q.kmh / 3.6;
    const ud = at(q.t - fit.d).u;
    r += (-fit.k * G(q.kmh) * ud - r) * dt / fit.Ty;
    const lim = A_MAX / v; wc += (Math.max(-lim, Math.min(lim, r)) - wc) * dt / fit.tc;
    // the car's course angle to the line from its offset's rate over +-0.05 s
    const a = at(q.t - 0.05), b = at(q.t + 0.05); const aCar = Math.asin(Math.max(-1, Math.min(1, ((b.o - a.o) / Math.max(1e-6, b.t - a.t)) / v)));
    dOff += v * (Math.sin(aCar + da) - Math.sin(aCar)) * dt;
    da += (wc - q.crs) * dt;
    if (rows.includes(q.r) && !seen[q.r]) { seen[q.r] = 1; (M[q.r] = M[q.r] || []).push(q.o + dOff); (C[q.r] = C[q.r] || []).push(q.o); (DA[q.r] = DA[q.r] || []).push(da * 180 / Math.PI); (YM[q.r] = YM[q.r] || []).push(r); (YC[q.r] = YC[q.r] || []).push(q.yaw); }
  }
}
const f = (x) => (x >= 0 ? '+' : '') + x.toFixed(2);
console.log(`open loop, P1's plant (k ${fit.k}, d ${fit.d}, T_y ${fit.Ty}, tau_c ${fit.tc}) driven by each pass's own 203 from row 150; medians of ${P.length} passes`);
console.log('row        ' + rows.map((r) => String(r).padStart(6)).join(''));
console.log('car 206    ' + rows.map((r) => f(med(C[r])).padStart(6)).join(''));
console.log('model 206  ' + rows.map((r) => f(med(M[r])).padStart(6)).join(''));
console.log('course, deg (model - car) ' + rows.map((r) => f(med(DA[r]))).join(' '));
console.log('yaw car    ' + rows.map((r) => f(med(YC[r])).padStart(6)).join(''));
console.log('yaw model  ' + rows.map((r) => f(med(YM[r])).padStart(6)).join(''));

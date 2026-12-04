// lutcheck.js (L291 air pitch, pane C): the trim's step from the car's own aero tables (inferred, not measured): with aero.ini's
// WING_0 (body, 2 m2 at z -0.05, wing_body_AOA_CL.lut, AOA = alpha) and WING_1 (fin, 1 m2 at z -3.5, wing_fin_AOA_CL.lut,
// AOA = N + alpha, the sign of my L286 trim_model.js), the nose-up moment at 150 m/s is q (g CLfin(N + alpha) 3.5 + CLbody(alpha) 2 x 0.05);
// its zero is the trim alpha, its slope the stiffness. Compared with the fit on the N2-3 run (fit.out: -7.17 deg, 31.55 deg/s2/deg).
'use strict';
const fs = require('fs');
const D = 'C:/consonance-scratch/e-n23/car/b_d691_t180_ai/data/';
const lut = (f) => fs.readFileSync(D + f, 'utf8').trim().split(/\r?\n/).map((l) => l.split('|').map(Number));
const BODY = lut('wing_body_AOA_CL.lut'), FIN = lut('wing_fin_AOA_CL.lut');
const at = (t, a) => { if (a <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (a <= t[i][0]) { const [x0, y0] = t[i - 1], [x1, y1] = t[i]; return y0 + (y1 - y0) * (a - x0) / (x1 - x0); } return t[t.length - 1][1]; };
const q = 0.5 * 1.225 * 150 * 150, I = 850 / 12 * (0.8 * 0.8 + 3.8 * 3.8);
const M = (N, g, a) => q * (g * at(FIN, N + a) * 3.5 + at(BODY, a) * 2 * 0.05);
const trim = (N, g) => { let lo = -20, hi = 20; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (M(N, g, m) > 0) hi = m; else lo = m; } return (lo + hi) / 2; };
for (const g of [1, 0.72, 0.6]) {
  const t6 = trim(6, g), k = (M(6, g, t6 + 0.5) - M(6, g, t6 - 0.5)) / I * 180 / Math.PI;
  const row = [6, 2, 0, -1, -2, -3, -4, -5, -6].map((N) => `${N}: ${trim(N, g).toFixed(2)}`).join('  ');
  console.log(`fin gain ${g}: trim alpha at N 6 ${t6.toFixed(2)} deg (fit -7.17), stiffness ${k.toFixed(1)} deg/s2 per deg at 150 m/s (fit 31.55); per step ${((trim(-2, g) - trim(6, g)) / -8).toFixed(3)} deg`);
  console.log(`   trim alpha by N: ${row}`);
}

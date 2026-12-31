// why.js <run folder> <speeds csv> [E-83's speeds csv]: by stretch, the table's own time beside the drive's, and what the foot did while the car was under what was asked
const fs = require('fs'), path = require('path'), L = 'C:/consonance-scratch/e-l418/driver/real/', { road } = require(L + 'hands_laps.js'), { ofRun } = require(L + 'lap_numbers.js');
const [run, csv, old, step = 600] = process.argv.slice(2), line = 'C:/consonance-scratch/e-l418-out/drive1/car/line/t180_', R = road(line + 'profile_thunderhead_raceway__no_dogbowls.csv', line + 'up_thunderhead_raceway__no_dogbowls.csv'), n = R.n;
const T = (f) => f && fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split(/\r?\n/).slice(1).map((l) => +l.split(',')[1]) : null, A = T(csv), B = T(old);
const S = ofRun(run, R, 13).filter((s) => s.row >= 300 && s.row < 9600);
const time = (t, a, b) => { let s = 0; for (let k = a; k < b; k++) s += 3.6 / t[k % n]; return s; };
for (let a = 300; a < 9600; a += +step) { const b = Math.min(9600, a + +step), c = { t: 0, under: 0, flat: 0, lift: 0, brake: 0, over: 0, nose: 0 };
  for (let i = 1; i < S.length; i++) { const s = S[i]; if (s.row < a || s.row >= b) continue; const dt = s.t - S[i - 1].t; if (dt > 0.5) continue; const ask = A[Math.round(s.row) % n] / 3.6; c.t += dt; if (s.v < ask - 2) { c.under += dt; if (s.brake > 0.05) c.brake += dt; else if (s.gas > 0.95) c.flat += dt; else c.lift += dt; } else if (s.v > ask + 2) c.over += dt; }
  console.log(`${a}-${b}: table ${time(A, a, b).toFixed(2)}${B ? ', the old one ' + time(B, a, b).toFixed(2) : ''}; driven ${c.t.toFixed(2)}; over 7 km/h under what is asked ${c.under.toFixed(2)} s: flat ${c.flat.toFixed(2)}, foot off ${c.lift.toFixed(2)}, brake ${c.brake.toFixed(2)}; over it ${c.over.toFixed(2)}`); }

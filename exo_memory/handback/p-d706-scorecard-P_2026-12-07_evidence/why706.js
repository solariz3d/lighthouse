// why706.js <rec dir> <profile csv> <t0> <t1> [step 0.25] (pane P, D706): car 1 every step s from t0 to t1: the profile row (B's rec706
// placement), the horizontal distance to the line, the height over the line, km/h, the mode (p209), written steer 203, slip (hdg - vdir),
// the yaw rate, wheels on (st > 0.012), the ground ray; and car 1's events in the span (no positions). Read only.
'use strict';
const fs = require('fs'), path = require('path');
const R = require(process.env.B706 || path.join(__dirname, '..', 'p-d706-readers-B_2026-12-07_evidence', 'rec706.js'));
const [dir, prof, a0, a1, sa = '0.25'] = process.argv.slice(2); const t0 = +a0, t1 = +a1, st = +sa;
const P = R.readProfile(prof); let cols; const F = [], E = [];
for (const f of fs.readdirSync(dir).filter(f => /^rec_\d+\.tsv$/.test(f)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const a = l.split('\t'); if (a[0] === 'H' && a[1] === 'cols_S') { cols = a[2].split(','); continue; }
  if (a[0] === 'E' && a[2] === '1' && +a[1] >= t0 && +a[1] <= t1 && a[3] !== 'collision') E.push(`${(+a[1]).toFixed(3)} ${a[3]} ${a[9] || ''}`);
  if (a[0] !== 'A' || a[2] !== '1') continue; const o = {}; cols.forEach((c, i) => o[c] = +a[i + 1]); if (o.t >= t0 - 30 && o.t <= t1 + 1) F.push(o); }
F.sort((p, q) => p.t - q.t); R.placeAll(F, P);
const wrap = (x) => ((x + 540) % 360) - 180, f = (x, d, w) => (Number.isFinite(x) ? x.toFixed(d) : 'na').padStart(w);
console.log('    t      row   offH m  dy m   km/h mode  w203   slip  yaw/s  on  ground');
let k = 0;
for (let t = t0; t <= t1 + 1e-9; t += st) { while (k < F.length - 1 && F[k].t < t) k++; const q = F[k], p = F[Math.max(0, k - 5)];
  const L = R.lineAt(P, q.row), yaw = wrap(q.hdg - p.hdg) / (q.t - p.t), on = [0, 1, 2, 3].filter(i => q['st' + i] > 0.012).length;
  console.log(`${f(q.t, 2, 7)} ${f(q.row, 1, 8)} ${f(q.off, 1, 7)} ${f(q.y - L.pt.y, 2, 6)} ${f(q.kmh, 0, 6)} ${f(q.p209, 0, 4)} ${f(q.p203, 3, 6)} ${f(wrap(q.hdg - q.vdir), 1, 6)} ${f(yaw, 0, 6)} ${String(on).padStart(3)} ${f(q.ground, 2, 7)}`); }
console.log('events:'); for (const e of E) console.log('  ' + e.slice(0, 110));

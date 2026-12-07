// c12.js <rec dir> (pane P, D706): car 1's channel 12 (the override) around each takeoff over 400 km/h: first and last frame over 0
// relative to the takeoff event, and whether it is over 0 within the first 1.0 s of the flight; the put-backs' times (a move over
// 20 m between frames under 0.25 s apart). No positions are printed.
'use strict';
const fs = require('fs'), path = require('path'); const dir = process.argv[2]; let cols; const F = [], T = [];
for (const f of fs.readdirSync(dir).filter(f => /^rec_\d+\.tsv$/.test(f)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const a = l.split('\t'); if (a[0] === 'H' && a[1] === 'cols_S') { cols = a[2].split(','); continue; }
  if (a[0] === 'E' && a[2] === '1' && a[3] === 'takeoff' && +a[9].split('=')[1] > 400) T.push(+a[1]);
  if (a[0] !== 'A' || a[2] !== '1') continue; const o = {}; cols.forEach((c, i) => o[c] = +a[i + 1]); F.push(o); }
F.sort((p, q) => p.t - q.t);
for (const t0 of T) { const w = F.filter(o => o.t >= t0 - 1 && o.t <= t0 + 2.5 && o.c12 > 0);
  console.log(`takeoff ${t0.toFixed(3)}: c12 over 0 on ${w.length} frames, ${w.length ? (w[0].t - t0).toFixed(3) + ' .. ' + (w[w.length - 1].t - t0).toFixed(3) + ' s (' + (w[w.length - 1].t - w[0].t).toFixed(2) + ' s)' : '-'}; in first 1.0 s: ${w.some(o => o.t <= t0 + 1) ? 'yes' : 'NO'}`); }
for (let i = 1; i < F.length; i++) { const a = F[i - 1], b = F[i]; if (b.t - a.t < 0.25 && Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) > 20) console.log(`put-back at t ${b.t.toFixed(3)}`); }
console.log(`last frame t ${F[F.length - 1].t.toFixed(3)}, km/h ${F[F.length - 1].kmh.toFixed(1)}`);

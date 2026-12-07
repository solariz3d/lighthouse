// lkmiss.js <rec dir> (pane P, D706): car 1's frames where all four lk read 0 while every wheel's suspension is compressed (st > 0.05 m)
// over 100 km/h: loadK reading "off" on the road. Stretches and their length; rows are not printed.
'use strict';
const fs = require('fs'), path = require('path'); const dir = process.argv[2]; let cols; const F = [];
for (const f of fs.readdirSync(dir).filter(f => /^rec_\d+\.tsv$/.test(f)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const a = l.split('\t'); if (a[0] === 'H' && a[1] === 'cols_S') { cols = a[2].split(','); continue; } if (a[0] !== 'A' || a[2] !== '1') continue;
  const o = {}; cols.forEach((c, i) => o[c] = +a[i + 1]); F.push(o); }
F.sort((p, q) => p.t - q.t);
const miss = o => [0, 1, 2, 3].every(k => o['lk' + k] === 0 && o['st' + k] > 0.05) && o.kmh > 100;
let n = 0, runs = [], s = -1;
F.forEach((o, i) => { const m = miss(o); if (m) n++; if (m && s < 0) s = i; if (!m && s >= 0) { runs.push(F[i - 1].t - F[s].t); s = -1; } });
const long = runs.filter(d => d >= 0.3);
console.log(`${path.basename(path.dirname(dir))}: ${F.length} frames; ${n} frames all lk 0 with every st > 0.05 m over 100 km/h; ${runs.length} stretches, ${long.length} of 0.3 s or more (longest ${runs.length ? Math.max(...runs).toFixed(2) : 0} s)`);

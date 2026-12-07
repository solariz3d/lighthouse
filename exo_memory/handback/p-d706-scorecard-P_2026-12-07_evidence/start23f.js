// start23f.js (pane P, D706): for each pass (209 = 1 at rows 150-159), the start of its stretch of 209 = 1 (where arm b's beta*_rl
// starts at the car's beta, B 15.1): the row, mode before, km/h, 206, beta, beta* (p215, deg), and 206 / beta at rows 60, 80, 100.
'use strict';
const fs = require('fs'), path = require('path'); const [dir] = process.argv.slice(2), D = Math.PI / 180;
let ix = null; const F = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const g = (k) => (ix[k] ? +c[ix[k]] : NaN);
  F.push({ t: g('t'), m: g('p209'), r: g('p205'), o: g('p206'), kmh: g('kmh'), s: g('p215'), b: ((g('vdir') - g('hdg') + 540) % 360) - 180 });
}
F.sort((a, b) => a.t - b.t); const f = (x, n = 2) => (Number.isFinite(x) ? (x >= 0 ? '+' : '') + x.toFixed(n) : '-');
let k = 0;
for (let i = 1; i < F.length; i++) { const q = F[i]; if (!(q.m === 1 && q.r >= 150 && q.r < 160 && F[i - 1].r < 150)) continue;
  let j = i; while (j > 0 && F[j - 1].m === 1 && q.t - F[j - 1].t < 120 && F[j].t - F[j - 1].t <= 0.1) j--;
  const s = F[j], p = F[j - 1]; const at = (R) => { let b = null; for (let n = j; n <= i; n++) if (Math.abs(F[n].r - R) <= 1 && (!b || Math.abs(F[n].r - R) < Math.abs(b.r - R))) b = F[n]; return b ? `${R}: 206 ${f(b.o)} beta ${f(b.b, 1)} beta* ${f(b.s / D, 1)}` : `${R}: -`; };
  console.log(`pass ${++k} (t ${q.t.toFixed(1)}): stretch starts t ${s.t.toFixed(1)} at row ${s.r.toFixed(0)}, after mode ${p ? p.m : '-'} (gap ${p ? (s.t - p.t).toFixed(2) : '-'} s); ${s.kmh.toFixed(0)} km/h, 206 ${f(s.o)}, beta ${f(s.b, 1)}, beta* ${f(s.s / D, 1)} | ${at(20)} | ${at(60)} | ${at(100)}`);
  while (i + 1 < F.length && F[i + 1].r >= 150 && F[i + 1].r < 160) i++; }

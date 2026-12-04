// airatt.js (L291, pane C): car 1's attitude through each flight (channel 209 = 4) of an E record, as alpha = path pitch - body pitch
// (deg, + = nose under the path), with gas through the flight. Relative numbers only.  node airatt.js <rec dir>
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2], F = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
  if (l[0] !== 'A') continue; const c = l.split('\t'); if (c[2] !== '1') continue;
  F.push({ t: +c[1], x: +c[5], y: +c[6], z: +c[7], kmh: +c[8], gas: +c[11], row: +c[35], mode: +c[39], pitch: +c[40], roll: +c[41] });
}
F.sort((a, b) => a.t - b.t);
const D = Math.PI / 180;
for (let i = 1; i < F.length; i++) {
  if (!(F[i].mode === 4 && F[i - 1].mode !== 4)) continue;
  let k = i; while (k < F.length && F[k].mode === 4) k++;
  const L = F[i - 1], fl = F.slice(i - 1, k + 1), out = [];
  for (let q = 2; q < fl.length; q++) {
    const a = fl[q - 2], b = fl[q], dt = b.t - a.t; if (!(dt > 0)) continue;
    const vh = Math.hypot(b.x - a.x, b.z - a.z) / dt, vy = (b.y - a.y) / dt;
    out.push({ t: fl[q - 1].t - L.t, alpha: Math.atan2(vy, vh) / D - fl[q - 1].pitch, gas: fl[q - 1].gas, roll: fl[q - 1].roll });
  }
  const at = (T) => { const p = out.find((o) => o.t >= T); return p ? p.alpha.toFixed(1) : '-'; };
  const late = out.filter((o) => o.t >= 0.3), mean = late.reduce((s, o) => s + o.alpha, 0) / Math.max(1, late.length);
  console.log(`lip t ${L.t.toFixed(1)} row ${L.row} ${L.kmh.toFixed(0)} km/h, air ${(F[k - 1].t - L.t).toFixed(2)} s; alpha at 0.1/0.2/0.4/0.6/0.8/1.0/1.2 s: ${[0.1,0.2,0.4,0.6,0.8,1.0,1.2].map(at).join(' ')}; mean from 0.3 s ${mean.toFixed(1)}; min ${Math.min(...out.map(o=>o.alpha)).toFixed(1)} max ${Math.max(...out.map(o=>o.alpha)).toFixed(1)}; gas max ${Math.max(...out.map(o=>o.gas)).toFixed(2)}; |roll| max ${Math.max(...out.map(o=>Math.abs(o.roll))).toFixed(0)}`);
}

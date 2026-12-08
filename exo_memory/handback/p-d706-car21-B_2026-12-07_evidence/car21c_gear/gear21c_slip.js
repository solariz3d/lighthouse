// node gear21c_slip.js <rec dir>: the AI car's four-wheel slip ratio (wheel speed x r / car speed - 1) on lifts (gas < 0.25, brake < 0.15),
// road rows over 100 km/h, by arm and engaged gear; r is the median v/w on c21 and ped road rows with gas 0.3-0.8 and no brake
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const files = fs.readdirSync(dir).filter(f => /^rec_\d+\.tsv$/.test(f)).sort();
let cols = null; const S = [];
for (const f of files) for (const line of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const p = line.split('\t');
  if (p[0] === 'H' && p[1] === 'cols_S') cols = p[2].split(',');
  else if (p[0] === 'S' && cols && p[2] === '1') { const o = {}; cols.forEach((c, j) => o[c] = +p[j + 1]); o.w = (o.wv0 + o.wv1 + o.wv2 + o.wv3) / 4; S.push(o); }
}
const ARM = { 1: 'v3g', 2: 'v3', 3: 'gear', 4: 'ped', 5: 'c21' };
const road = o => o.ground !== -1 && o.kmh > 100 && o.w > 20;
const rr = S.filter(o => (o.p217 === 4 || o.p217 === 5) && road(o) && o.gas >= 0.3 && o.gas <= 0.8 && o.brake === 0).map(o => o.kmh / 3.6 / o.w).sort((a, b) => a - b);
const r = rr[rr.length >> 1];
process.stdout.write(`rolling radius from ${rr.length} rows (not printed)\n`);
const g = {};
for (const o of S) {
  if (!road(o) || o.gas >= 0.25 || o.brake >= 0.15) continue;
  const k = ARM[o.p217] + ' gear ' + o.gear;
  (g[k] = g[k] || []).push(o.w * r / (o.kmh / 3.6) - 1);
}
for (const k of Object.keys(g).sort()) {
  const a = g[k].sort((x, y) => x - y);
  process.stdout.write(`${k}: lift rows ${a.length}, slip median ${(100 * a[a.length >> 1]).toFixed(1)}%, min ${(100 * a[0]).toFixed(1)}%, under -10%: ${a.filter(x => x < -0.1).length}\n`);
}

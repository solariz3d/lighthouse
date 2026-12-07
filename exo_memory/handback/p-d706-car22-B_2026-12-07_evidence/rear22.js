'use strict';
// rear22.js: as peak22.js, for the REAR: the rear wheel's slip off the velocity is 211 x 180 deg (updateSteer's driftOffset); share past
// his REAR peak under car21's mapping and under x rho. Fractions only. usage: node rear22.js <car data dir> <rec dir>
const fs = require('fs'), path = require('path');
const [D, REC] = process.argv.slice(2);
const ini = fs.readFileSync(path.join(D, 'tyres.ini'), 'utf8');
const key = (s, k) => ini.split(/^\[/m).find((x) => x.startsWith(s + ']')).match(new RegExp('^' + k + '=([^\\s;]+)', 'm'))[1];
const lut = fs.readFileSync(path.join(D, key('REAR', 'DY_CURVE')), 'utf8').split(/\r?\n/).map((l) => l.split('|').map(Number)).filter((r) => r.length === 2 && r.every(Number.isFinite));
const muAt = (fz) => { if (fz <= lut[0][0]) return lut[0][1]; for (let i = 1; i < lut.length; i++) if (fz <= lut[i][0]) return lut[i - 1][1] + (lut[i][1] - lut[i - 1][1]) * (fz - lut[i - 1][0]) / (lut[i][0] - lut[i - 1][0]); return lut[lut.length - 1][1]; };
const ap = +key('REAR', 'FRICTION_LIMIT_ANGLE') * Math.PI / 180, m = 850, g = 9.81;
const rho = (kmh) => { const v = kmh / 3.6, n = m * g + 200 * v, fz = n / 4, gy = Math.min(4, Math.max(1, n / (m * g))); return 300 * v * gy / (3 * muAt(fz) * fz / ap); };
let ix = null; const F = [];
for (const f of fs.readdirSync(REC).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(REC, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue;
  const q = (k) => +c[ix[k]];
  if (q('p209') === 1 && [0, 1, 2, 3].every((k) => q('st' + k) > 0.012)) F.push({ kmh: q('kmh'), o: Math.abs(q('p211')) });
}
const pct = (a, b) => (b ? (100 * a / b).toFixed(1) + '%' : '-');
console.log('km/h | frames | rear past his peak: car21 mapping | car22 mapping (x rho) | median |211| x 180 / his rear peak, car21');
for (const [a, b] of [[20, 80], [80, 150], [150, 250], [250, 320], [320, 400], [400, 500]]) {
  const B = F.filter((x) => x.kmh >= a && x.kmh < b);
  const s = B.map((x) => x.o * Math.PI / ap).sort((x, y) => x - y);
  console.log(`${a}-${b} | ${B.length} | ${pct(B.filter((x) => x.o * Math.PI > ap).length, B.length)} | ${pct(B.filter((x) => x.o * Math.PI * rho(x.kmh) > ap).length, B.length)} | ${s.length ? s[s.length >> 1].toFixed(2) : '-'}`);
}

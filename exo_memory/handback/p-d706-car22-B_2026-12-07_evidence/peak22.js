'use strict';
// peak22.js (pane B, D706 car22 registration): his tyre's peak against car21's steer, printed as RATIOS and FRACTIONS only (his
// tyres.ini values stay in this process). For each speed band, on flat road in steady state (load (m g + suction v) / 4 per wheel):
//   rho = car21's small-slip force slope / the brush law's (3 mu(Fz) Fz / alpha_peak), per wheel, the factor car22 puts on the command;
//   of car21's ground frames (209 = 1, all four st > 0.012) in the band: the share whose front slip |203| x 108 deg would be past his
//   FRONT peak under car21's mapping (rho = 1) and under car22's (x rho).
// usage: node peak22.js <car data dir> <rec dir>
const fs = require('fs'), path = require('path');
const [D, REC] = process.argv.slice(2);
if (!REC) { console.error('usage: node peak22.js <car data dir> <rec dir>'); process.exit(2); }
const ini = fs.readFileSync(path.join(D, 'tyres.ini'), 'utf8');
const sec = (s) => { const b = ini.split(/^\[/m).find((x) => x.startsWith(s + ']')); if (!b) throw new Error('no [' + s + ']'); return b; };
const key = (s, k) => { const m = sec(s).match(new RegExp('^' + k + '=([^\\s;]+)', 'm')); if (!m) throw new Error('no ' + s + ' ' + k); return m[1]; };
const lutOf = (name) => fs.readFileSync(path.join(D, name), 'utf8').split(/\r?\n/).map((l) => l.split('|').map(Number)).filter((r) => r.length === 2 && r.every(Number.isFinite));
const muAt = (lut, fz) => { if (fz <= lut[0][0]) return lut[0][1]; for (let i = 1; i < lut.length; i++) if (fz <= lut[i][0]) return lut[i - 1][1] + (lut[i][1] - lut[i - 1][1]) * (fz - lut[i - 1][0]) / (lut[i][0] - lut[i - 1][0]); return lut[lut.length - 1][1]; };
const same = (k) => key('FRONT', k) === key('REAR', k);
console.log('FRONT and REAR equal: ' + ['FRICTION_LIMIT_ANGLE', 'FALLOFF_LEVEL', 'FALLOFF_SPEED', 'DY_CURVE', 'DX_CURVE', 'COMBINED_FACTOR'].map((k) => `${k} ${same(k) ? 'yes' : 'NO'}`).join(', '));
console.log('FRONT DY_CURVE is tire_lat_curve.lut: ' + (key('FRONT', 'DY_CURVE') === 'tire_lat_curve.lut' ? 'yes' : 'NO') + '; FRONT DX_CURVE is tire_long_curve.lut: ' + (key('FRONT', 'DX_CURVE') === 'tire_long_curve.lut' ? 'yes' : 'NO'));
const lat = lutOf(key('FRONT', 'DY_CURVE')), ap = +key('FRONT', 'FRICTION_LIMIT_ANGLE') * Math.PI / 180;
const m = 850, g = 9.81, KMH = 3.6;
const rho = (kmh) => { const v = kmh / KMH, n = m * g + 200 * v, fz = n / 4, gy = Math.min(4, Math.max(1, n / (m * g))); return (300 * v * gy) / (3 * muAt(lat, fz) * fz / ap); };
// car21's frames
let ix = null; const F = [];
for (const f of fs.readdirSync(REC).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(REC, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue;
  const q = (k) => +c[ix[k]];
  if (q('p209') === 1 && [0, 1, 2, 3].every((k) => q('st' + k) > 0.012)) F.push({ kmh: q('kmh'), u: Math.abs(q('p203')) });
}
const pct = (a, b) => (b ? (100 * a / b).toFixed(1) + '%' : '-');
console.log(`car21 ground frames (car 1, 209 = 1, all four loaded): ${F.length}`);
console.log('km/h | rho at mid-band (car22 command factor) | frames | past his front peak: car21 mapping | car22 mapping (x rho)');
for (const [a, b] of [[20, 80], [80, 150], [150, 250], [250, 320], [320, 400], [400, 500]]) {
  const B = F.filter((x) => x.kmh >= a && x.kmh < b), r = rho((a + b) / 2);
  const past = (k) => B.filter((x) => x.u * 108 * Math.PI / 180 * k > ap).length;
  console.log(`${a}-${b} | ${r.toFixed(2)} | ${B.length} | ${pct(past(1), B.length)} | ${pct(B.filter((x) => x.u * 108 * Math.PI / 180 * rho(x.kmh) > ap).length, B.length)}`);
}

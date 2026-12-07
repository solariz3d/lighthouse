'use strict';
// circle22.js (pane B, D706 car22 registration): where the friction circle bites car21's drive and brake, on flat road in steady state
// (load (m g + suction v) / 4 per wheel), as SPEEDS and RATIOS only:
//   the speed under which full gas (5000 N a wheel) exceeds his peak mu(Fz) Fz (the drive is then cut by the circle);
//   per band, car21's full-pedal brake force a wheel (400 N per m/s x v) over mu(Fz) Fz.
// usage: node circle22.js <car data dir>
const fs = require('fs'), path = require('path');
const D = process.argv[2];
if (!D) { console.error('usage: node circle22.js <car data dir>'); process.exit(2); }
const ini = fs.readFileSync(path.join(D, 'tyres.ini'), 'utf8');
const key = (s, k) => { const b = ini.split(/^\[/m).find((x) => x.startsWith(s + ']')); const m = b && b.match(new RegExp('^' + k + '=([^\\s;]+)', 'm')); if (!m) throw new Error('no ' + s + ' ' + k); return m[1]; };
const lut = fs.readFileSync(path.join(D, key('FRONT', 'DY_CURVE')), 'utf8').split(/\r?\n/).map((l) => l.split('|').map(Number)).filter((r) => r.length === 2 && r.every(Number.isFinite));
const muAt = (fz) => { if (fz <= lut[0][0]) return lut[0][1]; for (let i = 1; i < lut.length; i++) if (fz <= lut[i][0]) return lut[i - 1][1] + (lut[i][1] - lut[i - 1][1]) * (fz - lut[i - 1][0]) / (lut[i][0] - lut[i - 1][0]); return lut[lut.length - 1][1]; };
const m = 850, g = 9.81;
const fmax = (kmh) => { const fz = (m * g + 200 * kmh / 3.6) / 4; return muAt(fz) * fz; };
let cut = 0;
for (let k = 0; k <= 700; k += 1) if (5000 > fmax(k)) cut = k;
console.log(`full gas exceeds his peak force below about ${cut + 1} km/h${cut >= 700 ? ' (everywhere scanned)' : ''}`);
console.log('km/h | car21 full-pedal brake a wheel / his peak | full gas / his peak');
for (const k of [50, 100, 150, 200, 250, 300, 350, 400, 450]) console.log(`${k} | ${(400 * k / 3.6 / fmax(k)).toFixed(2)} | ${(5000 / fmax(k)).toFixed(2)}`);

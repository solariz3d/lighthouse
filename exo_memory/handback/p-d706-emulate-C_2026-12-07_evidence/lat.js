// lat.js (pane C, D706 emulate): per wheel, the scripted lateral force (script_opponent.lua:131, 300 N per m/s x clamp(g_y, 1, 4)) at his tyres'
// peak slip angle (tyres.ini FRICTION_LIMIT_ANGLE), against his tyre's peak lateral force mu(Fz) x Fz (DY_CURVE: mu by load), on flat road
// in steady state, both with the shared aero (script.lua:403-413, which both cars run). Prints RATIOS by speed only, never the
// tune's values. usage: node lat.js <his car data dir>
const fs = require('fs'), path = require('path');
const D = process.argv[2], ini = fs.readFileSync(path.join(D, 'tyres.ini'), 'utf8');
const key = (sec, k) => { const s = ini.split(/^\[/m).find((b) => b.startsWith(sec + ']')); return +s.match(new RegExp('^' + k + '=([^\\s;]+)', 'm'))[1]; };
const lut = fs.readFileSync(path.join(D, 'tire_lat_curve.lut'), 'utf8').split(/\r?\n/).map((l) => l.split('|').map(Number)).filter((r) => r.length === 2 && r.every(Number.isFinite));
const mu = (fz) => { for (let i = 1; i < lut.length; i++) if (fz <= lut[i][0]) return lut[i - 1][1] + (lut[i][1] - lut[i - 1][1]) * (fz - lut[i - 1][0]) / (lut[i][0] - lut[i - 1][0]); return lut[lut.length - 1][1]; };
const m = +fs.readFileSync(path.join(D, 'car.ini'), 'utf8').match(/^TOTALMASS=([\d.]+)/m)[1], g = 9.81, a = key('FRONT', 'FRICTION_LIMIT_ANGLE') * Math.PI / 180;
const fall = key('FRONT', 'FALLOFF_LEVEL');
console.log('kmh | scripted force at his peak slip / his peak | at 30 deg slip: scripted / his past-peak level | his peak growth from 100 km/h | scripted growth');
let r0, s0;
for (const kmh of [50, 100, 150, 200, 250, 300, 350, 400, 450]) {
  const v = kmh / 3.6, down = 200 * v, fz = (m * g + down) / 4, gy = Math.min(4, Math.max(1, (m * g + down) / (m * g)));
  const his = mu(fz) * fz, ai = 300 * v * Math.sin(a) * gy, ai30 = 300 * v * Math.sin(Math.PI / 6) * gy;
  if (kmh === 100) { r0 = his; s0 = 300 * v * gy; }
  console.log(`${kmh} | ${(ai / his).toFixed(2)} | ${(ai30 / (his * fall)).toFixed(2)} | ${r0 ? (his / r0).toFixed(2) : '-'} | ${s0 ? (300 * v * gy / s0).toFixed(2) : '-'}`);
}

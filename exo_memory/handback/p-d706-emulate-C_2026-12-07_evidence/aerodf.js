// aerodf.js (pane C, D706): the vertical force of aero.ini [WING_1] (the setup's "Stabilizer Angle") at the copy's pinned click and at
// the other clicks seen (his TH setups, car11's pin, the aero.ini default), at 300 and 450 km/h, from G#200's own aero data (unpacked
// data.acd; the copy's aero.ini is byte-equal). AC's wing model: F = 0.5 rho v^2 CHORD SPAN CL(aoa) CL_GAIN, aoa = the wing angle with
// the car level (no pitch, no yaw, no ground-height lut on this wing). Prints ratios and % of the car's weight only, never a file value.
//   node aerodf.js
'use strict';
const fs = require('fs'), path = require('path');
const D = path.join(__dirname, 'g200_data');
const sec = (file, name) => { const s = fs.readFileSync(path.join(D, file), 'utf8').split(/^\[/m).find((b) => b.startsWith(name + ']'));
  if (!s) throw new Error('no [' + name + '] in ' + file); return s; };
const num = (s, k) => { const m = s.match(new RegExp('^' + k + '=[ \\t]*([-\\d.eE+]+)', 'm')); if (!m) throw new Error('no ' + k);
  const v = Number(m[1]); if (!Number.isFinite(v)) throw new Error('bad ' + k); return v; };
const str = (s, k) => { const m = s.match(new RegExp('^' + k + '=[ \\t]*([^;\\r\\n]*)', 'm')); return m ? m[1].trim() : ''; };
const lut = (f) => fs.readFileSync(path.join(D, f), 'utf8').split(/\r?\n/).map((l) => l.replace(/;.*/, '').trim()).filter(Boolean).map((l) => {
  const [a, b] = l.split('|').map(Number); if (!Number.isFinite(a) || !Number.isFinite(b)) throw new Error('bad lut row in ' + f); return [a, b]; });
const at = (L, x) => { if (x <= L[0][0]) return { v: L[0][1], clamp: x < L[0][0] }; const n = L.length; if (x >= L[n - 1][0]) return { v: L[n - 1][1], clamp: x > L[n - 1][0] };
  for (let i = 1; i < n; i++) if (x <= L[i][0]) { const t = (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0]); return { v: L[i - 1][1] + t * (L[i][1] - L[i - 1][1]), clamp: false }; } };
const wingF = (name, angle, v) => { const s = sec('aero.ini', name); const L = lut(str(s, 'LUT_AOA_CL'));
  if (str(s, 'LUT_GH_CL')) throw new Error(name + ' has a ground-height lut; not modelled');
  const c = at(L, angle); return { F: 0.5 * RHO * v * v * num(s, 'CHORD') * num(s, 'SPAN') * c.v * num(s, 'CL_GAIN'), clamp: c.clamp }; };
const RHO = 1.225;   // sea-level air at 15 C; AC's own density moves with the session's temperature, and every ratio here is free of it
const mass = num(sec('car.ini', 'BASIC'), 'TOTALMASS'), W = mass * 9.81;
const su = (p) => { const s = fs.readFileSync(p, 'utf8').split(/^\[/m).find((b) => b.startsWith('WING_1]')); return { min: num(s, 'MIN'), max: num(s, 'MAX'), step: num(s, 'STEP') }; };
const copy = su('C:/consonance-scratch/e-d706/car19f-p70/b_d691_t180_ai/data/setup.ini'), g = su(path.join(D, 'setup.ini'));
if (copy.min !== copy.max) throw new Error('copy not pinned');
const def = num(sec('aero.ini', 'WING_1'), 'ANGLE'), def0 = num(sec('aero.ini', 'WING_0'), 'ANGLE');
const cases = [['the copy\'s pin (= his s06 and s08)', 0], ['his s04', 5], ['his s00, s01, s02, s10', 7], ['car11\'s pin', 9], ['aero.ini default (no setup loaded)', (def - copy.min) / g.step]];
console.log(`aero.ini sections: ${fs.readFileSync(path.join(D, 'aero.ini'), 'utf8').match(/^\[[^\]]+\]/gm).join(' ')}; WING_1 NAME ${/LATERAL/i.test(str(sec('aero.ini', 'WING_1'), 'NAME')) ? 'says lateral' : 'other'}`);
console.log(`G#200's setup range covers every case: ${cases.every(([, k]) => copy.min + k * g.step >= g.min && copy.min + k * g.step <= g.max)}`);
for (const kmh of [300, 450]) {
  const v = kmh / 3.6, base = wingF('WING_1', copy.min, v), w0 = wingF('WING_0', def0, v);
  console.log(`\n${kmh} km/h (rho ${RHO}): WING_1 at the copy's pin = ${(100 * base.F / W).toFixed(2)}% of the car's weight; WING_0 (body) = ${(100 * w0.F / W).toFixed(2)}%`);
  for (const [lab, k] of cases) { const x = wingF('WING_1', copy.min + k * g.step, v);
    console.log(`  ${lab}, ${k >= 0 ? '+' : ''}${k} clicks: WING_1 ${(100 * x.F / W).toFixed(2)}% of weight; minus the pin's = ${(100 * (x.F - base.F) / W).toFixed(2)}% of weight = ${((x.F - base.F) / (base.F + w0.F) * 100).toFixed(1)}% of the copy's total vertical aero${x.clamp ? ' (lut clamped)' : ''}`); }
}
fs.writeFileSync(path.join(__dirname, 'aerodf.local.txt'), `scratch only: TOTALMASS-based weight N ${W.toFixed(0)}\n`);

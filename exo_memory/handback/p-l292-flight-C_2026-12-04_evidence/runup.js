// runup.js: the lip speed his rule's press window can give. From 315 km/h at the hairpin exit (P: row 5123, -1.83 s) over the 199 m to
// the lip row (5322), with the car's own ground gain on gas alone (run 3, groundacc.out medians by speed; held at 1.74 g above 550), a
// climb cost of 1 m/s2 (P: 21 vs 22 m/s2 with the ramp), plus a constant press of 0, +0.3, +0.6, +1.2 g. Then: the constant gain a
// 199 m run-up from 315 km/h would need to reach 600 and 820 km/h.
'use strict';
const g = 9.81, gain = (kmh) => (kmh < 450 ? 2.55 : kmh < 500 ? 2.10 : 1.74) * g;
for (const press of [0, 0.3, 0.6, 1.2]) { let v = 315 / 3.6, x = 0, t = 0; const dt = 0.001;
  while (x < 199) { const a = gain(v * 3.6) - 1 + press * g; v += a * dt; x += v * dt; t += dt; }
  console.log(`press +${press.toFixed(1)} g: lip ${(v * 3.6).toFixed(0)} km/h after ${t.toFixed(2)} s`); }
const v0 = 315 / 3.6; for (const k of [600, 820]) { const v = k / 3.6, a = (v * v - v0 * v0) / (2 * 199); console.log(`to ${k} km/h over 199 m: a constant ${(a / g).toFixed(1)} g`); }
for (const k of [600, 820]) { const v = k / 3.6, a = 2.5 * g; console.log(`to ${k} km/h at a constant 2.5 g from 315: ${((v * v - v0 * v0) / (2 * a)).toFixed(0)} m`); }

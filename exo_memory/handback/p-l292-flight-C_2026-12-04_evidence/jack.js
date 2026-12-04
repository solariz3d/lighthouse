// jack.js (L292, pane C; scratch, geometry via window.js): at his lip speed (452.9 km/h on the ramp's 7.47 deg, P's profile), the
// nose margin over A's face top and alpha's range (0.02 s to 0.4 s before contact) with a vertical kick of 0 (the AI as built) and his
// 4.1, 5.2 and 6.3 m/s added at the lip. The kick steepens the path, not the body, so lip alpha is 0.5 plus the path's rise.
'use strict';
const { one } = require('./window.js'); const D = Math.PI / 180, v = 452.9 / 3.6, ramp = 7.47;
const Ns = [-4, -2, 0, 2, 4, 6], rates = [-5, -20, -35, -45, -50, -55, -60];
for (const kick of [0, 4.1, 5.2, 6.3]) {
  const vh = v * Math.cos(ramp * D), vy = v * Math.sin(ramp * D) + kick, pj = Math.atan2(vy, vh) / D, kmh = Math.hypot(vh, vy) * 3.6, a0 = 0.5 + (pj - ramp);
  console.log(`\n== kick ${kick} m/s: path ${pj.toFixed(2)} deg, lip alpha ${a0.toFixed(2)}; N: margin m [alpha range] (* = clears and in band)`);
  for (const thd of rates) console.log(`lip rate ${String(thd).padStart(3)}: ` + Ns.map((N) => { const o = one(kmh, N, thd, a0, pj); return `${N}: ${o.m.toFixed(2)} [${o.lo.toFixed(1)}..${o.hi.toFixed(1)}]${o.m > 0 && o.inBand ? '*' : ''}`; }).join(' | '));
}

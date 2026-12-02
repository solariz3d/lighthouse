// c4.js: pane C, L279 read. C4: past 30° of roll, the low side in the section (rho, as levelRoll reads it): its angle to the section's level against -(|rho| + the high
// side's fall from its lateral); the world's angle beside it (differs where the road climbs or falls); the hull at the same station.
'use strict';
const fs = require('fs'), P = JSON.parse(fs.readFileSync('s_tip.json', 'utf8')), S = ['right(col0)', 'left(colK-1)'];
console.log('s | rho high | high fall from X | low in-section to level | -(|rho| + high fall) | diff | low world to level | low drop alongN (underside 3 m) | skin most above low apron | skin deepest alongN low | road clearance');
for (const st of P.stations) {
  const hi = st[S[0]].rho >= st[S[1]].rho ? st[S[0]] : st[S[1]], lo = hi === st[S[0]] ? st[S[1]] : st[S[0]];
  if (Math.abs(hi.rho) <= 30) continue;
  const want = -(Math.abs(hi.rho) + hi.apron_below_X);
  console.log(`${st.s} | ${hi.rho.toFixed(2)} | ${hi.apron_below_X.toFixed(3)} | ${lo.inSection_to_level.toFixed(3)} | ${want.toFixed(3)} | ${(lo.inSection_to_level - want).toFixed(4)} | ${lo.apron_to_level.toFixed(2)} | ${lo.drop_alongN} | ${lo.skin_most_above_apron} | ${lo.skin_deepest_alongN} | ${st.road.leastClearance}`);
}

// c1.js: pane C, L279 read. C1 (his track, my stations: tip against base), C2 (the mirrored copy swaps sides on the tip), C4 (past 30°: the low side's level, the hull).
'use strict';
const fs = require('fs'), rd = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const B = rd('s_base.json'), P = rd('s_tip.json'), PM = rd('sm_tip.json'), BM = rd('sm_base.json');
const SIDES = ['right(col0)', 'left(colK-1)'], F = ['roll_X_to_level', 'rim', 'apron_to_level', 'apron_below_X', 'apron_to_edgeSeg', 'width_across', 'drop_world', 'drop_alongN', 'skin_most_above_apron', 'skin_deepest_alongN'];
const run = (x) => x.width_across * Math.cos((x.apron_below_X * Math.PI) / 180);
const f = (x, n = 3) => (x === null || x === undefined ? '-' : Number(x).toFixed(n));
let fa = [], fb = [], fc = [], fd = [], fdRun = [], c2 = { n: 0, worst: 0, at: null }, c2b = { n: 0, worst: 0 };
console.log('s | roll(high) | base low/high toEdgeSeg | tip low/high toEdgeSeg | base low/high to level | tip low/high to level | tip low run along X, width across | tip low drop alongN | skin above apron low/high | road clearance base/tip');
P.stations.forEach((st, i) => {
  const b = B.stations[i]; const hiK = st[SIDES[0]].roll_X_to_level >= st[SIDES[1]].roll_X_to_level ? SIDES[0] : SIDES[1], loK = hiK === SIDES[0] ? SIDES[1] : SIDES[0];
  const tl = st[loK], th = st[hiK], bl = b[loK], bh = b[hiK], roll = th.roll_X_to_level;
  if (Math.abs(roll) > 1e-3) { const d = Math.abs(tl.apron_to_edgeSeg - th.apron_to_edgeSeg); if (d > 0.01) fa.push([st.s, d]); }
  for (const k of ['apron_to_level', 'apron_below_X', 'apron_to_edgeSeg', 'width_across', 'drop_world', 'drop_alongN']) { const d = Math.abs(th[k] - bh[k]); if (d > 0.001) fb.push([st.s, k, th[k], bh[k]]); }
  if (tl.apron_to_level > bl.apron_to_level + 0.001) fc.push([st.s, tl.apron_to_level, bl.apron_to_level]);
  for (const x of [tl, th]) { if (Math.abs(x.width_across - 2) > 0.01) fd.push([st.s, x.width_across]); if (Math.abs(run(x) - 2) > 0.01) fdRun.push([st.s, run(x)]); }
  console.log(`${st.s} | ${f(roll, 2)} | ${f(bl.apron_to_edgeSeg, 2)} / ${f(bh.apron_to_edgeSeg, 2)} | ${f(tl.apron_to_edgeSeg, 4)} / ${f(th.apron_to_edgeSeg, 4)} | ${f(bl.apron_to_level, 2)} / ${f(bh.apron_to_level, 2)} | ${f(tl.apron_to_level, 2)} / ${f(th.apron_to_level, 2)} | ${f(run(tl))}, ${f(tl.width_across)} | ${f(tl.drop_alongN)} | ${f(tl.skin_most_above_apron, 3)} / ${f(th.skin_most_above_apron, 3)} | ${f(b.road.leastClearance, 3)} / ${f(st.road.leastClearance, 3)}`);
  // C2: the mirrored copy swaps sides
  for (const [x, y, acc] of [[st, PM.stations[i], c2], [b, BM.stations[i], c2b]]) for (const [k0, k1] of [[SIDES[0], SIDES[1]], [SIDES[1], SIDES[0]]]) for (const k of F) { if (x[k0][k] === null) continue; const d = Math.abs(x[k0][k] - y[k1][k]); acc.n++; if (d > acc.worst) { acc.worst = d; acc.at = [st.s, k0, k, x[k0][k], y[k1][k]]; } }
});
console.log(`C1(a) low side's angle below its edge surface = the high side's within 0.01°, where the roll is not 0: ${fa.length ? 'FAIL ' + JSON.stringify(fa) : 'holds at every station'}`);
console.log(`C1(b) the high side = 0.4.42's within 0.001 (6 fields): ${fb.length ? 'FAIL ' + JSON.stringify(fb) : 'holds'}`);
console.log(`C1(c) the low side never nearer level than 0.4.42's: ${fc.length ? 'FAIL ' + JSON.stringify(fc) : 'holds'}`);
console.log(`C1(d) as registered, width across (the plank's own length in the section) 2.000 ± 0.01: ${fd.length ? 'FAILS AS WORDED at ' + fd.length + ' side-stations, e.g. ' + JSON.stringify(fd.slice(0, 3)) : 'holds'}`);
console.log(`C1(d) read as the plank's run along X (W, the width the code sets): ${fdRun.length ? 'FAIL ' + JSON.stringify(fdRun) : 'holds, 2.000 ± 0.01 on both sides at every station'}`);
console.log(`C2 mirrored copy, tip: ${c2.n} values, worst |diff| ${c2.worst.toFixed(4)} ${c2.at ? JSON.stringify(c2.at) : ''}; base: ${c2b.n} values, worst ${c2b.worst.toFixed(4)}`);

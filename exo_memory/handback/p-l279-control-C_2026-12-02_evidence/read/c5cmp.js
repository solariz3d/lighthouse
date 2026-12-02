// c5cmp.js: pane C, L279 read. C5 on my S-bend: the preview (edgejob runJob) against plankAt, both sides' fall from X (the mirror, in the road's frame), the mirrored
// fixture swapping sides, the high side against 2406936; and the unequal-rim fixture's B per side (A's named deviation).
'use strict';
const rd = (f) => require('./' + f), tip = rd('c5_tip_sbend.json'), tm = rd('c5_tip_sbendm.json'), base = rd('c5_base_sbend.json'), un = rd('c5_tip_edgeuneq.json');
let worstPv = 0, worstMir = 0, worstSwap = 0, worstHigh = 0, lowMoved = [];
tip.stations.forEach((st, i) => {
  for (const k of ['right', 'left']) worstPv = Math.max(worstPv, Math.abs(st[k].diff));
  worstMir = Math.max(worstMir, Math.abs(st.right.preview_belowX - st.left.preview_belowX));
  for (const [a, b] of [['right', 'left'], ['left', 'right']]) for (const f of ['preview_belowX', 'belowSeg', 'toLevel', 'rim']) worstSwap = Math.max(worstSwap, Math.abs(st[a][f] - tm.stations[i][b][f]));
  const hi = st.right.rho >= st.left.rho ? 'right' : 'left', lo = hi === 'right' ? 'left' : 'right';
  if (Math.abs(st.right.rho) > 1e-3) { worstHigh = Math.max(worstHigh, Math.abs(st[hi].preview_belowX - base.stations[i][hi].preview_belowX), Math.abs(st[hi].toLevel - base.stations[i][hi].toLevel)); lowMoved.push(`${st.s}: ${base.stations[i][lo].toLevel} -> ${st[lo].toLevel}`); }
});
console.log(`sbend (tip): preview against plankAt, worst |diff| ${worstPv.toFixed(4)}° over ${tip.stations.length} stations x 2 sides`);
console.log(`sbend (tip): the two sides' fall from X, worst |right - left| ${worstMir.toFixed(4)}° (both turns, both signs of bank)`);
console.log(`sbend mirrored (tip): every value swaps sides, worst |diff| ${worstSwap.toFixed(4)}`);
console.log(`sbend: the high side against 2406936 (fall from X and to level), worst |diff| ${worstHigh.toFixed(4)}°; the low side to level, 2406936 -> tip: ${lowMoved.join('; ')}`);
for (const st of un.stations) { const hi = st.right.rho >= st.left.rho ? 'right' : 'left', lo = hi === 'right' ? 'left' : 'right'; console.log(`edgeuneq s ${st.s}: rho ${st[hi].rho}; high (${hi}) rim ${st[hi].rim} fall from X ${st[hi].preview_belowX} B ${st[hi].belowSeg}; low (${lo}) rim ${st[lo].rim} fall from X ${st[lo].preview_belowX} B ${st[lo].belowSeg}; B high - B low ${(st[hi].belowSeg - st[lo].belowSeg).toFixed(4)}`); }

// rccmp.js: pane C, L279. The intervention read. (1) 0.4.42 with the roll forced to 0 (str_zero.json) against the v0.4.41 control (st_v0441.json), every apron
// value at every station and side: if the roll in plankAt is the whole of Q1's change on this track, they agree. (2) 0.4.42 with |roll| on both sides (str_abs.json):
// each low side against the same station's high side (a mirror of it, in the road's frame: below X and below the edge segment).
'use strict';
const fs = require('fs'), rd = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const F = ['apron_to_level', 'apron_below_X', 'apron_to_edgeSeg', 'width_across', 'drop_world', 'drop_alongN'];
const z = rd('str_zero.json'), c = rd('st_v0441.json'), a = rd('str_abs.json');
let n = 0, worst = 0, at = null;
z.stations.forEach((st, i) => { for (const k of ['right(col0)', 'left(colK-1)']) for (const f of F) { const d = Math.abs(st[k][f] - c.stations[i][k][f]); n++; if (d > worst) { worst = d; at = [st.s, k, f, st[k][f], c.stations[i][k][f]]; } } });
console.log(`(1) 0.4.42 with roll 0 against v0.4.41: ${n} values, worst |diff| ${worst.toFixed(4)} ${at ? JSON.stringify(at) : ''}`);
console.log('(2) 0.4.42 with |roll| on both sides: each station, below X and below the edge segment, right / left');
for (const st of a.stations) { const R = st['right(col0)'], L = st['left(colK-1)']; console.log(`   s ${st.s}: right ${R.apron_below_X} / ${R.apron_to_edgeSeg}   left ${L.apron_below_X} / ${L.apron_to_edgeSeg}   width ${R.width_across} / ${L.width_across}`); }

// mircmp.js: pane C, L279. Each station's side k on the track against the OTHER side on its mirrored copy (piece.js mirrored): a mirror swaps the road's right and
// left, so the right edge's numbers should reappear on the mirror's left edge, unchanged in sign (angles to level, drops) since the bank is negated with the turn.
'use strict';
const fs = require('fs'), rd = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const F = ['X_to_level', 'edgeSeg_to_level', 'apron_to_level', 'apron_below_X', 'apron_to_edgeSeg', 'width_across', 'drop_world', 'drop_alongN'];
for (const t of ['v0441', 'v0442']) {
  const a = rd(`st_${t}.json`), m = rd(`stm_${t}.json`); let worst = 0, at = null, n = 0;
  a.stations.forEach((st, i) => { const mm = m.stations[i]; for (const [k, kk] of [['right(col0)', 'left(colK-1)'], ['left(colK-1)', 'right(col0)']]) for (const f of F) { const d = Math.abs(mm[kk][f] - st[k][f]); n++; if (d > worst) { worst = d; at = [st.s, k, f, st[k][f], mm[kk][f]]; } } });
  console.log(`${t}: ${n} values, each side against the mirror's other side; worst |diff| ${worst.toFixed(4)} at ${JSON.stringify(at)}`);
}
for (const st of rd('stm_v0442.json').stations) if ([600, 2000].includes(st.s)) for (const [k, v] of Object.entries(st)) if (k !== 's') console.log(`mirror v0.4.42 s ${st.s} ${k} (world ${v.worldHand}): X to level ${v.X_to_level}, apron to level ${v.apron_to_level}, below the edge segment ${v.apron_to_edgeSeg}`);

// cmpall.js (pane B, D680 role 3, Q1): every Q1 comparison, each on the tracks both sides hold; the marker file (.t180b-builder.json, its `written` time) counted apart.
'use strict';
const path = require('path'), Q = path.join(__dirname, 'q1');
const L = (n) => require(path.join(Q, `${n}.json`));
const PAIRS = [['base_none', 'tip_none', 'Q1 no knobs: base vs branch'], ['base_w3', 'tip_w3', 'Q1 width 3 only: base vs branch'], ['base_none', 'base_none_again', 'time control: base vs base'],
  ['tip_none', 'tip_thin', 'red control: branch none vs underside 1.4999'], ['tip_none', 'tip_steep', 'red control: branch none vs slope 25.01'], ['base_none', 'base_w3', 'sanity: width 3 changes the base export']];
const isMarker = (n) => /\.t180b-builder\.json$/.test(n);
for (const [A, B, label] of PAIRS) {
  const a = L(A), b = new Map(L(B).map((x) => [x.id, x])), c = { label, tracks: 0, refusedSame: 0, refusedOther: [], built: 0, files: 0, equal: 0, markerOnly: 0, differ: 0, diffs: {} };
  for (const x of a) {
    const y = b.get(x.id); if (!y) continue; c.tracks++;
    if (x.refused || y.refused) { if (x.refused === y.refused) c.refusedSame++; else c.refusedOther.push(`${x.id} ${x.refused}/${y.refused}`); continue; }
    c.built++;
    for (const n of new Set([...Object.keys(x.files), ...Object.keys(y.files)])) {
      c.files++;
      const same = x.files[n] && y.files[n] && x.files[n].sha === y.files[n].sha;
      if (same) c.equal++; else if (isMarker(n)) c.markerOnly++; else { c.differ++; const ext = n.replace(/^.*\./, '.'); c.diffs[ext] = (c.diffs[ext] || 0) + 1; }
    }
  }
  console.log(JSON.stringify(c));
}

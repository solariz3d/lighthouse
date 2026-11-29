// cmp680.js <base.json> <tip.json> [label]: pane C, D680 merge. Compares nodes680.js's two outputs file by file and node by node; prints counts only.
// Classes as A's export-apron-tunable.test.js `kind`: plank (1ROAD_/1GRIPnnn_APRON_), skin (…SKIN…), apronOther (other …APRON…), other.
'use strict';
const fs = require('fs');
const [, , A, B, LABEL = ''] = process.argv;
const a = JSON.parse(fs.readFileSync(A, 'utf8')), b = JSON.parse(fs.readFileSync(B, 'utf8'));
if (a.length !== b.length) { console.error(`different file counts: ${a.length} / ${b.length}`); process.exit(1); }
const kind = (n) => (/^1(ROAD|GRIP\d{3})_APRON_/.test(n) ? 'plank' : /SKIN/.test(n) ? 'skin' : /APRON/.test(n) ? 'apronOther' : 'other');
const c = { files: a.length, built: 0, filesEqual: 0, filesDiffer: 0, refusedSame: 0, refusedDiffer: 0, builtOneSide: 0, nodeSetDiffer: 0 };
const k = {}; for (const x of ['plank', 'skin', 'apronOther', 'other']) k[x] = { equal: 0, differ: 0 };
for (let i = 0; i < a.length; i++) {
  const x = a[i], y = b[i];
  if (x.refused || y.refused) {
    if (x.refused && y.refused) { if (x.refused === y.refused) c.refusedSame++; else c.refusedDiffer++; } else c.builtOneSide++;
    continue;
  }
  c.built++;
  const names = new Set([...Object.keys(x.nodes), ...Object.keys(y.nodes)]); let same = true;
  if (Object.keys(x.nodes).length !== Object.keys(y.nodes).length || [...names].some((n) => !(n in x.nodes) || !(n in y.nodes))) { c.nodeSetDiffer++; same = false; }
  for (const n of names) { const eq = x.nodes[n] !== undefined && x.nodes[n] === y.nodes[n]; k[kind(n)][eq ? 'equal' : 'differ']++; if (!eq) same = false; }
  if (same) c.filesEqual++; else c.filesDiffer++;
}
const refusals = {}; for (const x of a) if (x.refused) refusals[x.refused] = (refusals[x.refused] || 0) + 1;
console.log(JSON.stringify({ label: LABEL, ...c, byClass: k, baseRefusals: refusals }));

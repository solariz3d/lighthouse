// cmp685.js (pane B, D685): all.out (build685.js rows, base and branch) -> per document and mode: same outcome?, which files differ (the builder stamp, which
// holds the time it was written, set apart), and for the AI line: same bytes?, size, point count, first and last point moved how far.
'use strict';
const rows = require('fs').readFileSync(process.argv[2] || 'all.out', 'utf8').split('\n').filter((l) => l.startsWith('{')).map((l) => JSON.parse(l));
const key = (r) => r.doc + ' ' + r.mode, by = {}; for (const r of rows) (by[key(r)] = by[key(r)] || {})[r.tree] = r;
const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]).toFixed(3);
const tally = {};
for (const [k, { base, br }] of Object.entries(by)) {
  if (!base || !br) { console.log(k, 'MISSING', !!base, !!br); continue; }
  let s;
  if (base.err || br.err) s = base.err === br.err ? 'same refusal: ' + String(base.err).split(' ')[0] : `OUTCOME DIFFERS base ${base.err} | br ${br.err}`;
  else {
    const diff = Object.keys({ ...base.files, ...br.files }).filter((f) => base.files[f] !== br.files[f]);
    const other = diff.filter((f) => f !== '.t180b-builder.json' && f !== 'ai/fast_lane.ai');
    const a = base.ai[0], b = br.ai[0];
    const ai = !a && !b ? 'no AI line on either' : !a || !b ? 'AI LINE ON ONE ONLY' : a.sha === b.sha ? 'AI byte-equal' : `AI differs: size ${a.size}->${b.size}, n ${a.n}->${b.n}, first moved ${d(a.p0, b.p0)} m, last moved ${d(a.pN, b.pN)} m`;
    s = `${other.length ? 'OTHER FILES DIFFER: ' + other.join(',') : 'all other files byte-equal'}; ${ai}`;
  }
  const cls = s.replace(/[0-9.]+ m/g, '# m').replace(/size \d+->\d+, n \d+->\d+/, 'size/n').replace(/: \S+$/, '');
  tally[base.mode + ' | ' + cls] = (tally[base.mode + ' | ' + cls] || 0) + 1;
  console.log(k.padEnd(52), s);
}
console.log('\nTALLY'); for (const [c, n] of Object.entries(tally)) console.log(String(n).padStart(3), c);

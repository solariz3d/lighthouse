// c3.js: pane C, L279 read (C3). exp_base.jsonl against exp_tip.jsonl: per fixture, the kn5's sha and every file's sha.
'use strict';
const fs = require('fs'), rd = (f) => fs.readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const B = new Map(rd('exp_base.jsonl').map((x) => [x.fixture, x])), P = rd('exp_tip.jsonl');
for (const t of P) {
  const b = B.get(t.fixture);
  if (t.error || b.error) { console.log(`${t.fixture}: ERROR base ${b.error || '-'} | tip ${t.error || '-'}`); continue; }
  const bf = new Map(b.files), diff = t.files.filter(([f, s]) => bf.get(f) !== s).map(([f]) => f), missing = b.files.filter(([f]) => !t.files.some(([g]) => g === f)).map(([f]) => f);
  console.log(`${t.fixture} ${JSON.stringify(t.edge)}: kn5 ${t.kn5Sha === b.kn5Sha ? 'SAME' : 'DIFFERS'} (${t.kn5Bytes} B), ${t.files.length} files, ${diff.length} differ${diff.length ? ' ' + JSON.stringify(diff) : ''}${missing.length ? ', missing ' + JSON.stringify(missing) : ''}, ${t.ms} ms`);
}

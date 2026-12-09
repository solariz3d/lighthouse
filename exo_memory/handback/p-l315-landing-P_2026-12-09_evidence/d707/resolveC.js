// D707 (P), TRIAL ONLY: resolve C's merge onto the trial E merge. design-tokens: ONE walker, C's (its planted page/d.css fixture tests it), with
// E's amendment note kept as the comment; MAP: E's settings line and C's drive line, both.
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
function blocks(file, pick) {
  const p = path.join(dir, file), lines = fs.readFileSync(p, 'utf8').split('\n'), out = [];
  let i = 0, n = 0;
  while (i < lines.length) {
    if (!lines[i].startsWith('<<<<<<< ')) { out.push(lines[i++]); continue; }
    const ours = [], theirs = []; i++;
    while (!lines[i].startsWith('=======')) ours.push(lines[i++]); i++;
    while (!lines[i].startsWith('>>>>>>> ')) theirs.push(lines[i++]); i++;
    out.push(...pick(ours, theirs)); n++;
  }
  if (n !== 1) throw new Error(`${file}: expected 1 conflict block, found ${n}`);
  fs.writeFileSync(p, out.join('\n'));
}
blocks('app/test/design-tokens.test.js', (o, t) => {
  if (o.length !== 6 || t.length !== 3 || !o[1].includes('AMENDED (D707, pane E)')) throw new Error('design-tokens block shape');
  return [t[0], o[1], o[2], t[1], t[2]];
});
blocks('MAP.md', (o, t) => { if (o.length !== 1 || t.length !== 1) throw new Error('MAP block shape'); return [o[0], t[0]]; });
console.log('resolved 2 files');

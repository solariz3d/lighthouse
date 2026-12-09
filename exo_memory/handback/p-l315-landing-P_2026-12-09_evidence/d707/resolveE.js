// D707 (P), TRIAL ONLY: resolve the E-into-da8901b merge's three doc conflicts the way the landing would, to reach C's merge.
// index.html head comment: the fold's Build sentence + E's live list. MAP: the fold's hub line + E's settings line. CHANGELOG: E's entry, then the fold's hub entry.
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
blocks('app/home/index.html', (o, t) => {
  if (o.length !== 2 || t.length !== 2) throw new Error('index.html block shape');
  return [o[0], t[1]];
});
blocks('MAP.md', (o, t) => { if (o.length !== 1 || t.length !== 2) throw new Error('MAP block shape'); return [o[0], t[1]]; });
blocks('CHANGELOG.md', (o, t) => { if (o.length !== 1 || t.length !== 3) throw new Error('CHANGELOG block shape'); return [t[0], t[1], o[0]]; });
console.log('resolved 3 files');

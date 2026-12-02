// o_anchors2_where.js (scratch): for each static anchor o_anchors2.js could not place exactly once in its guessed target,
// where the anchor DOES occur in the whole tree (every tracked .js/.cjs file under src, app, test, tools), at <rev>.
//   usage: node o_anchors2_where.js <repo> <rev> <anchors2 output file>
'use strict';
const fs = require('fs'), { execFileSync } = require('child_process');
const [repo, rev, file] = process.argv.slice(2);
const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
const L = fs.readFileSync(file, 'utf8').split('\n'); const s = L.findIndex((l) => l.startsWith('## static anchors NOT')), e = L.findIndex((l) => l.startsWith('## dynamic'));
const rows = L.slice(s + 1, e).filter(Boolean).map((l) => JSON.parse(l));
const files = git('ls-tree', '-r', '--name-only', rev, '--', 'src', 'app', 'test', 'tools').split('\n').filter((f) => /\.(c?js)$/.test(f));
const text = new Map(files.map((f) => [f, git('show', `${rev}:${f}`)]));
const out = { exactlyOnceSomewhereElse: 0, notExactlyOnceAnywhere: [] };
for (const r of rows) {
  if (r.from.length >= 100) { out.notExactlyOnceAnywhere.push({ ...r, note: 'anchor clipped at 100 chars in the report; re-check by hand' }); continue; }
  const where = [...text].map(([f, t]) => [f, t.split(r.from).length - 1]).filter(([f, n]) => n > 0 && f !== r.h);
  if (where.some(([, n]) => n === 1)) { out.exactlyOnceSomewhereElse++; continue; }
  out.notExactlyOnceAnywhere.push({ h: r.h, line: r.line, from: r.from, guessedTarget: r.target, where });
}
console.log(JSON.stringify(out, null, 1));

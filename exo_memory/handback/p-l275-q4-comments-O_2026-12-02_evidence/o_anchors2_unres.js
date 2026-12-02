// o_anchors2_unres.js (scratch): the static anchors whose target file o_anchors2.js could not name: count each in EVERY
// tracked .js/.cjs file (src, app, test, tools, scripts; the harness itself left out) at <rev> and at <cmp>, and list any
// file where the exactly-once status differs between the two, or the anchor occurs exactly once nowhere at <rev>.
//   usage: node o_anchors2_unres.js <repo> <rev> <cmp> <anchors2 output file>
'use strict';
const fs = require('fs'), { execFileSync } = require('child_process');
const [repo, rev, cmp, file] = process.argv.slice(2);
const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
const L = fs.readFileSync(file, 'utf8').split('\n'); const s = L.findIndex((l) => l.startsWith('## dynamic')), e = L.findIndex((l) => l.startsWith('## exactly-once'));
const rows = L.slice(s + 1, e).filter(Boolean).map((l) => JSON.parse(l)).filter((r) => typeof r.full === 'string');
const load = (r) => new Map(git('ls-tree', '-r', '--name-only', r, '--', 'src', 'app', 'test', 'tools', 'scripts').split('\n').filter((f) => /\.c?js$/.test(f)).map((f) => [f, git('show', `${r}:${f}`)]));
const A = load(rev), B = load(cmp);
const out = { unresolvedStatic: rows.length, exactlyOnceSomewhereAtRev: 0, statusChanged: [], nowhereOnce: [] };
for (const r of rows) {
  const cnt = (M) => new Map([...M].filter(([f]) => f !== r.h).map(([f, t]) => [f, t.split(r.full).length - 1]).filter(([, n]) => n > 0));
  const a = cnt(A), b = cnt(B);
  if ([...a.values()].some((n) => n === 1)) out.exactlyOnceSomewhereAtRev++; else out.nowhereOnce.push({ h: r.h, line: r.line, from: r.full.slice(0, 90), at: [...a] });
  for (const f of new Set([...a.keys(), ...b.keys()])) if ((a.get(f) === 1) !== (b.get(f) === 1)) out.statusChanged.push({ h: r.h, line: r.line, f, [rev]: a.get(f) || 0, [cmp]: b.get(f) || 0, from: r.full.slice(0, 90) });
}
console.log(JSON.stringify(out, null, 1));

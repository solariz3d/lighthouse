// o_anchors.js (pane O, L275 Q4; scratch): the mutation harnesses' anchors after a comments-only change. A harness applies
// each mutant by EXACT string replacement and counts it applied only when the string occurs exactly once. Comment edits
// leave every code byte equal (o_check.js), so the one way they can change a harness's result is an anchor that spans
// comment text. This takes every string literal (6 chars or more, no ${}) in every *mutation*.test.js and inner_run.js
// at <base>, and counts its occurrences in every file changed since <base>, before and after. A literal that occurred exactly
// once and no longer does (or the reverse) changes whether a mutant applies, and is listed.
//   usage: node o_anchors.js <tree> <base>
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { comments } = require('./o_strip.js');
const [tree, base] = process.argv.slice(2);
const git = (...a) => execFileSync('git', ['-C', tree, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
const harnesses = git('ls-tree', '-r', '--name-only', base, 'test', 'app/test').split('\n').filter((f) => /mutation\.test\.js$|inner_run\.js$/.test(f));
const lits = new Set(), from = new Map(); // literal -> the harness files that hold it
for (const h of harnesses) {
  const t = git('show', `${base}:${h}`);
  let s = '', at = 0; for (const c of comments(t, 'js')) { s += t.slice(at, c.start) + c.text.replace(/[^\n]/g, ' '); at = c.end; } s += t.slice(at);
  const re = /'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\$]|\\.|\$(?!\{))*`/g;
  for (const m of s.matchAll(re)) { let v; try { v = Function('"use strict"; return ' + m[0])(); } catch (e) { continue; } if (typeof v === 'string' && v.length >= 6) { lits.add(v); if (!from.has(v)) from.set(v, new Set()); from.get(v).add(t); } }
}
const changed = git('diff', '--name-only', base).split('\n').filter(Boolean);
const count = (hay, needle) => { let n = 0, k = 0; while ((k = hay.indexOf(needle, k)) >= 0) { n++; k += 1; } return n; };
const moved = [];
let pairs = 0;
for (const f of changed) {
  const before = git('show', `${base}:${f}`), after = fs.readFileSync(path.join(tree, f), 'utf8').split('\r\n').join('\n');
  for (const v of lits) { const b = count(before, v); if (!b && !after.includes(v)) continue; pairs++; const a = count(after, v); if ((a === 1) !== (b === 1)) { const named = [...from.get(v)].some((h) => h.includes(path.basename(f))); moved.push({ f, literal: v.slice(0, 120), before: b, after: a, harnessNamesFile: named }); } }
}
console.log(JSON.stringify({ harnessFiles: harnesses.length, literals: lits.size, changedFiles: changed.length, literalFilePairsPresent: pairs, countsMoved: moved }, null, 1));
process.exit(moved.some((m) => m.harnessNamesFile) ? 1 : 0);

// o_titles.js (pane O, L275 Q4b; scratch): does any test runner select the renamed test by its title? The mutation harnesses
// pass --test-name-pattern from each mutant's `pattern` (a regex) or `caughtBy` (escaped, read literally: inner_run.js
// narrowArgs). Every string literal in every *mutation*.test.js, inner_run.js and scripts/*.{js,cjs} at <tree> is tried
// against the OLD and the NEW title, as a regex and as a literal substring. Any literal whose answer differs is listed.
//   usage: node o_titles.js <tree> <base-sha>
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { comments } = require('./o_strip.js');
const [tree, base] = process.argv.slice(2);
const git = (...a) => execFileSync('git', ['-C', tree, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
const titleAt = (src, prefix) => { const k = src.indexOf("test('" + prefix); if (k < 0) throw new Error('no title ' + prefix); const e = src.indexOf("', async", k); return Function('"use strict"; return ' + src.slice(k + 5, e + 1))(); };
const F = 'app/test/core-pieces-ui.test.js';
const oldT = titleAt(git('show', `${base}:${F}`), 'row 14d'), newT = titleAt(fs.readFileSync(path.join(tree, F), 'utf8'), 'row 14d');
const runners = git('ls-files').split('\n').filter((f) => /mutation\.test\.js$|inner_run\.js$|^scripts\/.*\.c?js$/.test(f));   // .github/ is YAML: grepped apart
const lits = new Map();
for (const f of runners) {
  const t = fs.readFileSync(path.join(tree, f), 'utf8');
  let s = '', at = 0; for (const c of comments(t, 'js')) { s += t.slice(at, c.start) + c.text.replace(/[^\n]/g, ' '); at = c.end; } s += t.slice(at);
  for (const m of s.matchAll(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\$]|\\.|\$(?!\{))*`/g)) { let v; try { v = Function('"use strict"; return ' + m[0])(); } catch (e) { continue; } if (typeof v === 'string' && v.length >= 2) { if (!lits.has(v)) lits.set(v, new Set()); lits.get(v).add(f); } }
}
const differ = [];
for (const [v, fs_] of lits) {
  const lit = (t) => t.includes(v); let rx = null; try { rx = new RegExp(v); } catch (e) { /* not a regex */ }
  const a = [lit(oldT), rx ? rx.test(oldT) : null], b = [lit(newT), rx ? rx.test(newT) : null];
  if (a[0] !== b[0] || a[1] !== b[1]) differ.push({ literal: v.slice(0, 80), in: [...fs_], old: a, new: b });
}
console.log(JSON.stringify({ oldTitle: oldT.slice(0, 90) + '…', newTitle: newT.slice(0, 90) + '…', runnerFiles: runners.length, literals: lits.size, answerDiffers: differ }, null, 1));

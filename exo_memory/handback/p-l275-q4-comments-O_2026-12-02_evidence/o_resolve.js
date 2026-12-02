// o_resolve.js (pane O, L275 Q4 rebase; scratch): resolve a rebase conflict by taking the UPSTREAM side (HEAD during a rebase:
// b354083's file, so Q1's and Q3's code whole) and re-applying the replayed commit's own hunks to it, each matched by its exact
// old text. A hunk whose old text is not found exactly once is NOT applied and is reported for a hand resolution.
//   usage: node o_resolve.js <tree> <parent> <commit> <file>...      writes each resolved file (CRLF, as the worktree holds them)
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const [tree, parent, commit, ...files] = process.argv.slice(2);
const git = (...a) => execFileSync('git', ['-C', tree, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
const count = (h, n) => h.split(n).length - 1;
for (const f of files) {
  let t = git('show', `HEAD:${f}`);
  const diff = git('diff', '-U0', '--no-color', parent, commit, '--', f).split('\n');
  const parentLines = git('show', `${parent}:${f}`).split('\n');
  const hunks = []; let h = null;
  for (const l of diff) {
    const m = /^@@ -(\d+)(?:,(\d+))? \+\d+(?:,\d+)? @@/.exec(l);
    if (m) { h = { at: +m[1], n: m[2] === undefined ? 1 : +m[2], old: [], neu: [] }; hunks.push(h); continue; }
    if (!h || l.startsWith('---') || l.startsWith('+++')) continue;
    if (l.startsWith('-')) h.old.push(l.slice(1)); else if (l.startsWith('+')) h.neu.push(l.slice(1));
  }
  const notApplied = [];
  for (const k of hunks) {
    if (k.old.length) {
      const o = k.old.join('\n') + '\n', c = count(t, o);
      if (c !== 1) { notApplied.push({ at: k.at, found: c, old: k.old.join(' / ').slice(0, 140) }); continue; }
      t = t.replace(o, () => (k.neu.length ? k.neu.join('\n') + '\n' : ''));
    } else { // a pure insertion after parent line k.at
      const anchor = parentLines[k.at - 1] + '\n', c = count(t, anchor);
      if (c !== 1) { notApplied.push({ at: k.at, found: c, insert: k.neu.join(' / ').slice(0, 140) }); continue; }
      t = t.replace(anchor, () => anchor + k.neu.join('\n') + '\n');
    }
  }
  fs.writeFileSync(path.join(tree, f), t.split('\n').join('\r\n'));
  console.log(JSON.stringify({ f, hunks: hunks.length, applied: hunks.length - notApplied.length, notApplied }));
}

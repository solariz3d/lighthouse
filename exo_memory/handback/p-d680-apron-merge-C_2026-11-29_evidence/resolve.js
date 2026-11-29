'use strict';
// resolve.js <worktree>: resolves the D680 merge's two conflicts by position only, keeping both sides' lines.
// MAP.md: O left the shared line as base and ADDED an edgelay.js line; A rewrote the shared line. Keep A's shared line, then O's added line.
// CHANGELOG.md: two separate entries; keep O's, then A's. Refuses if the hunks are not the shapes it expects.
// The worktree checks out with CRLF (core.autocrlf=true), so every line end is matched as \r?\n and the file's own ending is kept.
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const W = path.resolve(process.argv[2]);
const RE = /^<<<<<<< HEAD(\r?\n)([\s\S]*?)^=======\r?\n([\s\S]*?)^>>>>>>> origin\/d680-apron-tunable-a\r?\n/m;
const MARK = /^(<<<<<<<|=======|>>>>>>>)/m;
const lines = (s) => s.split(/\r?\n/).filter(Boolean);
const base = lines(execSync('git show 0ba1da9:MAP.md', { cwd: W, encoding: 'utf8', windowsHide: true }));
let map = fs.readFileSync(path.join(W, 'MAP.md'), 'utf8');
if (!RE.test(map)) throw new Error('MAP.md: no conflict hunk of the expected form');
map = map.replace(RE, (m, eol, ours, theirs) => {
  const o = lines(ours), a = lines(theirs);
  if (o.length !== 2 || a.length !== 1) throw new Error('MAP.md hunk is not the expected shape: ' + o.length + '/' + a.length);
  if (!base.includes(o[0])) throw new Error('O\'s first MAP line is not the base line');
  if (!/^- `edgelay\.js`/.test(o[1])) throw new Error('O\'s second MAP line is not the edgelay line');
  return a[0] + eol + o[1] + eol;
});
if (MARK.test(map)) throw new Error('MAP.md still has markers');
let ch = fs.readFileSync(path.join(W, 'CHANGELOG.md'), 'utf8');
if (!RE.test(ch)) throw new Error('CHANGELOG.md: no conflict hunk of the expected form');
ch = ch.replace(RE, (m, eol, ours, theirs) => ours + theirs);
if (MARK.test(ch)) throw new Error('CHANGELOG.md still has markers');
fs.writeFileSync(path.join(W, 'MAP.md'), map); fs.writeFileSync(path.join(W, 'CHANGELOG.md'), ch);
console.log('resolved MAP.md and CHANGELOG.md');

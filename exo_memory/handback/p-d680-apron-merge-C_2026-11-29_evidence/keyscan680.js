// keyscan680.js <key.md> <repo> <base> <head>: pane C, D680 merge. The reference key's terms (each `[T#] = <name>`, its first underscore part when 6 letters or more,
// and any quoted display name), case-insensitive, with _ and space as one, against every line <base>..<head> adds. Prints counts only, never a term or a line:
// { lines, hits: { file: n }, control } where control is the hit count on one synthetic line carrying the first term (it must be > 0, or the scan saw nothing).
'use strict';
const fs = require('fs'), { execFileSync } = require('child_process');
const [, , KEY, REPO, BASE, HEAD] = process.argv;
if (!KEY || !REPO || !BASE || !HEAD) { console.error('usage: keyscan680.js <key.md> <repo> <base> <head>'); process.exit(2); }
const key = fs.readFileSync(KEY, 'utf8'), terms = new Set();
for (const m of key.matchAll(/^- \[T\d+\] = ([^,(\s]+)/gm)) { terms.add(m[1]); const first = m[1].split('_')[0]; if (first.length >= 6) terms.add(first); }
for (const m of key.matchAll(/"([^"]{4,})"/g)) { terms.add(m[1]); const w = m[1].match(/^[A-Za-z]{6,}/); if (w) terms.add(w[0]); }
if (terms.size < 5) { console.error(`only ${terms.size} terms read from the key: refusing`); process.exit(2); }
const norm = (s) => s.toLowerCase().replace(/[_\s]+/g, ' ');
const pats = [...terms].map(norm);
const hitsIn = (line) => pats.filter((p) => norm(line).includes(p)).length;
const diff = execFileSync('git', ['-C', REPO, 'diff', '--unified=0', '--no-color', `${BASE}..${HEAD}`], { encoding: 'utf8', maxBuffer: 1 << 28, windowsHide: true });
let file = null, lines = 0; const hits = {};
for (const l of diff.split('\n')) {
  if (l.startsWith('+++ ')) { file = l.slice(6); continue; }
  if (!l.startsWith('+') || l.startsWith('+++')) continue;
  lines++; const n = hitsIn(l.slice(1)); if (n) hits[file] = (hits[file] || 0) + n;
}
console.log(JSON.stringify({ terms: terms.size, lines, hits, control: hitsIn(`a line naming ${[...terms][0]} here`) }));

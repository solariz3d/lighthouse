// shrink2.js <handback> <evidence-dir>: join the runs table, and move the intake race's checks out to intake-race.md.
'use strict';
const fs = require('fs');
const path = require('path');
const [file, ev] = process.argv.slice(2);
const L = fs.readFileSync(file, 'utf8').split('\n');
const idx = (pred, from = 0) => { const i = L.findIndex((l, k) => k >= from && pred(l)); if (i < 0) throw new Error('anchor missing'); return i; };
const rerun = idx((l) => l.startsWith("| that row's module alone, 3 times"));
if (L[rerun + 1] !== '') throw new Error('expected the stray blank after the rerun row');
L.splice(rerun + 1, 1);
const pStart = idx((l) => l.startsWith('**The full-bin red is a race'));
const pEnd = idx((l) => l.startsWith('  the row build both sides'), pStart);
const para = L.slice(pStart, pEnd + 1);
fs.writeFileSync(path.join(ev, 'intake-race.md'), '# The whole-bin red: intake_light_tests::key_absent_the_librarian_intake_is_todays (D757 rust, A)\n\n' + para.join('\n') + '\n');
L.splice(pStart, pEnd - pStart + 1,
  '**The full-bin red is a race against the live room, not this branch. The lander should expect it.** The row computes',
  'the librarian intake twice and compares. Both times the strings differ only in the shelf budget, `22192` against `22183`',
  '(swapped in rerun 3). That budget is the limit less the by-path index of the *live room* checkout, which other seats were',
  'writing to. This branch has 0 diff lines touching intake code. The row alone was red in 1 of 3 runs. The checks, each with',
  'its path:line, are in `_evidence/intake-race.md`. I give GREEN on that basis, with the red stated, not hidden.');
fs.writeFileSync(file, L.join('\n'));
console.log('bytes now', Buffer.byteLength(L.join('\n')));

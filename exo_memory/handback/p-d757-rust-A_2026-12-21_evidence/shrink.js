// shrink.js <handback> <evidence-dir>: move the per-row detail out to test-rows.md, and the intake paragraph below the runs table.
'use strict';
const fs = require('fs');
const path = require('path');
const [file, ev] = process.argv.slice(2);
const L = fs.readFileSync(file, 'utf8').split('\n');
const idx = (pred, from = 0) => { const i = L.findIndex((l, k) => k >= from && pred(l)); if (i < 0) throw new Error('anchor missing'); return i; };
const rowsStart = idx((l) => l.startsWith('The 4 leave_wiring reds of the first try'));
const rowsEnd = idx((l) => l.startsWith('`the_close_completes_either_way'), rowsStart);
const detail = L.slice(rowsStart, rowsEnd + 1);
fs.writeFileSync(path.join(ev, 'test-rows.md'), '# Test rows changed or removed in main.rs (D757 rust, A)\n\n' + detail.join('\n') + '\n');
L.splice(rowsStart, rowsEnd - rowsStart + 1,
  'Test rows: 4 leave_wiring rows went red on the first try (each pinned the removed save). 2 were re-pointed with renames, 1',
  'was trimmed and 1 was removed, and 9 rows were removed with the code they pinned. Each is named with its reason in',
  '`_evidence/test-rows.md`.');
const pStart = idx((l) => l.startsWith('**The full-bin red is a race'));
const pEnd = idx((l) => l.startsWith('  the row build both sides'), pStart);
const para = L.splice(pStart, pEnd - pStart + 1);
const tEnd = idx((l) => l.startsWith('| `node --test consonance/ui/wake-at-launch.test.js`'));
L.splice(tEnd + 1, 0, '', ...para);
fs.writeFileSync(file, L.join('\n'));
console.log('bytes now', Buffer.byteLength(L.join('\n')));

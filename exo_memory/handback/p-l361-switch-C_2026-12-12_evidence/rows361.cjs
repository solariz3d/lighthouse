'use strict';
// C L361: the four rows in turn, each its own fresh Chrome, under the one exclusive hold this runs inside. Stops at the first failure.
const { spawnSync } = require('child_process');
for (const row of ['D0', 'a', 'a0', 'b']) {
  const r = spawnSync(process.execPath, ['C:/consonance-scratch/c-l361/bench361.cjs', 'C:/consonance-scratch/c-l361/wt', row, '8', `C:/consonance-scratch/c-l361/row-${row}.json`], { stdio: 'inherit', windowsHide: true });
  if (r.status !== 0) { console.error(`ROW ${row} FAILED (${r.status})`); process.exit(1); }
}
console.log('ALL ROWS DONE');

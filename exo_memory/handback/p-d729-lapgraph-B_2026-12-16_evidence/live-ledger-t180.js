// The live ledger with D724's and D725's sha columns set to their t180 shas, read in this worktree (its refs are the room's), the fixed
// reader against the base reader. The worktree's LAP.md is restored from git afterwards.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const wt = process.argv[2], live = 'C:/Users/nname/Desktop/lighthouse/exo_memory/loop/LAP.md';
const lap = path.join(wt, 'exo_memory/loop/LAP.md');
const text = fs.readFileSync(live, 'utf8').split('\n').map((l) => {
  if (l.startsWith('| D724 |')) return l.replace(/\| 92a323016 \|\s*$/, '| 4c023bd |');
  if (l.startsWith('| D725 |')) return l.replace(/\| c5ab1350f \|\s*$/, '| b7b840924b |');
  return l;
}).join('\n');
const shas = text.split('\n').filter((l) => /^\| D72[45] \|/.test(l)).map((l) => l.split('|').slice(-2, -1)[0].trim());
fs.writeFileSync(lap, text);
try {
  const fixed = require(path.join(wt, 'consonance/tools/lap-open.js'));
  const baseSrc = spawnSync('git', ['-C', wt, 'show', 'HEAD:consonance/tools/lap-open.js'], { encoding: 'utf8' }).stdout;
  const bf = path.join(wt, 'consonance/tools/lap-open.base.tmp.js'); fs.writeFileSync(bf, baseSrc);
  const base = require(bf); fs.rmSync(bf);
  console.log('sha columns now:', JSON.stringify(shas));
  console.log('base  reader, open on D:', JSON.stringify(base.openLaps(wt, 'D').map((r) => r.id)));
  console.log('fixed reader, open on D:', JSON.stringify(fixed.openLaps(wt, 'D').map((r) => r.id)));
} finally {
  spawnSync('git', ['-C', wt, 'checkout', '--', 'exo_memory/loop/LAP.md']);
  console.log('LAP.md restored:', spawnSync('git', ['-C', wt, 'status', '--short', '--', 'exo_memory/loop/LAP.md'], { encoding: 'utf8' }).stdout === '');
}

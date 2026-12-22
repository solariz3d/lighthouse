// The ledger's own write rule, replayed over every commit that touched the lap ledger: before = the parent's file, after = the commit's.
// usage: node ledger_replay.cjs <worktree with the rule> <repository whose history is replayed>
const path = require('path'), { execFileSync } = require('child_process');
const { rowWriteFaults } = require(path.join(process.argv[2], 'consonance/tools/lap-open.js'));
const repo = process.argv[3], P = 'exo_memory/loop/LAP.md';
const git = (...a) => { try { return execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (_) { return ''; } };
const shas = git('log', '--reverse', '--format=%h %cs', '--', P).trim().split('\n');
let refused = 0; const kinds = {};
for (const line of shas) {
  const [sha, day] = line.split(' ');
  const faults = rowWriteFaults(git('show', `${sha}^:${P}`), git('show', `${sha}:${P}`));
  if (!faults.length) continue;
  refused++;
  for (const f of faults) {
    const worded = /PARALLEL:[^|]*["“'‘«]/.test(f.row.chunk);
    const kind = f.kind === 'second-open' ? `second open, beside ${f.other}` : worded ? 'parallel, words quoted without (date, path)' : 'parallel, no words quoted';
    kinds[kind.replace(/, beside .*/, '')] = (kinds[kind.replace(/, beside .*/, '')] || 0) + 1;
    console.log(`${sha} ${day}  ${f.id.padEnd(6)} machine ${f.machine || '-'}  ${kind}`);
  }
}
console.log(`commits ${shas.length}; refused ${refused}; ${Object.entries(kinds).map(([k, n]) => `${n} ${k}`).join('; ')}`);

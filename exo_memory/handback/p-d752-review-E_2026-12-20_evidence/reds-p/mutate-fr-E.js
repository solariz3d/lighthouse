// Green run, then mutants of the forget-rate similarity pin; each mutant must turn the test red. Restores in finally.
const fs = require('fs'); const { spawnSync } = require('child_process');
const R = 'C:/consonance-scratch/e-d752-chk-redsp/', T = R + 'consonance/tools/forget-rate.test.js';
const run = () => spawnSync('node', [T], { cwd: R, encoding: 'utf8', timeout: 400000 });
const g = run(); console.log(`GREEN RUN exit ${g.status}: ${(g.stdout.match(/\d+ passed, \d+ failed/) || ['?'])[0]}`);
const M = [
  ['the de65698 card is no longer acknowledged', "  ['exo_memory/memory/continuity-i-am-the-reinstantiation.md',", "  ['exo_memory/memory/NOT-THERE.md',"],
  ['a rename that is not in the output is acknowledged', "const ACKNOWLEDGED_SIMILAR = [\n", "const ACKNOWLEDGED_SIMILAR = [\n  ['exo_memory/a.md', 'exo_memory/b.md', 'x', 'fake'],\n"],
];
for (const [name, from, to] of M) {
  const orig = fs.readFileSync(T, 'utf8'); const n = orig.split(from).length - 1;
  if (n !== 1) { console.log(`NOT APPLIED (${n} hits): ${name}`); continue; }
  try { fs.writeFileSync(T, orig.replace(from, () => to)); const r = run(); console.log(`${r.status !== 0 ? 'CAUGHT  ' : 'SURVIVED'} ${name} (${(r.stdout.match(/\d+ passed, \d+ failed/) || ['?'])[0]})`); }
  finally { fs.writeFileSync(T, orig); }
}

// O L365 stage 1b (scratch): THE ONE TIMING ROW. Exclusive timing hold; opens alternate base (f20467359) and day/night, at noon and midnight,
// 3 each, one process per open; then one day/night open at noon with the frames across a re-bake.   node timing.cjs > timing.out
'use strict';
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const BASE = 'C:/consonance-scratch/o-l365/base', DN = 'C:/consonance-scratch/o-l365/wt';
const NOON = '2026-12-14T12:00:00', MID = '2026-12-14T00:00:00';
const run = (tree, clock, flag) => JSON.parse(execFileSync(process.execPath, [path.join(__dirname, 'openrow.cjs'), clock, ...(flag ? [flag] : [])],
  { env: { ...process.env, E_TREE: tree }, encoding: 'utf8', maxBuffer: 1 << 24 }).trim().split('\n').pop());
(async () => {
  const held = await require('C:/Consonance/lighthouse/consonance/tools/heavy-run.js').hold({ cmd: 'O L365 day/night: the one timing row (open at noon and midnight vs base; frames across a re-bake)', exclusive: true, timing: true });
  const rows = [];
  try {
    for (let k = 0; k < 3; k++) for (const clock of [NOON, MID]) for (const tree of [BASE, DN]) { const r = run(tree, clock); rows.push(r); console.error(JSON.stringify([k, tree === BASE ? 'base' : 'dn', clock.slice(11, 16), r.readyMs])); }
    rows.push(run(DN, NOON, '--rebake'));
  } finally { held && held.release && held.release(); }
  fs.writeFileSync(path.join(__dirname, 'out', 'timing.json'), JSON.stringify(rows, null, 1));
  const step = (r, n) => (r.steps.find((s) => s[0] === n) || [, null])[1];
  for (const r of rows) console.log(JSON.stringify({ tree: r.tree.endsWith('base') ? 'base' : 'dn', clock: r.clock.slice(11, 16), readyMs: r.readyMs, steps: r.steps, baked: r.sky && r.sky.baked, rebake: r.rebake, errs: r.errs }));
})().catch((e) => { console.error(e && e.stack || e); process.exit(1); });

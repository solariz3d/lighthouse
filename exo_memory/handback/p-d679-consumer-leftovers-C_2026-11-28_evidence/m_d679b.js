'use strict';
// m_d679b.js <worktree>: D679's row-DELETION mutants. m_d679.js renamed a key to `..._DROPPED`, which leaves an EXCLUDE entry no rule reaches
// with no UNREACHABLE: prefix, so the drift check (gen-consumer.js:2416) refused every build and ~33 build rows went red besides the row
// written for it. Deleting the entry (its key line and its reason line) leaves no drift, so here only a row that reads the shipped set can bite.
// Run it under heavy-run --run. It refuses unless the generator is the green file, and restores the bytes after each mutant.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { spawnSync } = require('child_process');
const W = path.resolve(process.argv[2]);
const GREEN = '7da76eb1efda2651d262f87597ad1f6737a11b92a24237d5af8dccc4565da947';
const GC = path.join(W, 'consonance/tools/gen-consumer.js'), TEST = path.join(W, 'consonance/tools/gen-consumer.test.js');
const raw = fs.readFileSync(GC, 'utf8');
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
if (sha(raw) !== GREEN) { console.log('REFUSED: gen-consumer.js is not the green file (' + sha(raw).slice(0, 12) + ')'); process.exit(4); }
const run = () => {
  const r = spawnSync(process.execPath, ['--test', TEST], { encoding: 'utf8', windowsHide: true, cwd: W });
  const out = (r.stdout + r.stderr).replace(/\x1b\[[0-9;]*m/g, '');
  const fails = [...new Set((out.match(/^✖ .*$/gm) || []).filter((l) => !/^✖ failing/.test(l)).map((l) => l.slice(2).replace(/ \([\d.]+ms\)$/, '')))];
  return { code: r.status, fails };
};
// Delete the key line and the reason line that follows it. NOT APPLIED unless the key line occurs exactly once.
const del = (key) => (s) => {
  const lines = s.split('\n'); const at = lines.map((l, i) => (l === key ? i : -1)).filter((i) => i >= 0);
  if (at.length !== 1) return null;
  lines.splice(at[0], 2); return lines.join('\n');
};
const M = [
  ['the clean_ui row DELETED (key and reason)', del(String.raw`  'exo_memory/research/clean_ui_design_sources_2026-11-26.md':`), /D679: the track builder's research/],
  ['one game row DELETED (the navmesh note; key and reason)', del(String.raw`  'exo_memory/research/path_following_with_inertia_on_a_navmesh_2026-11-15.md':`), /D679: the game's research/],
];
const control = run();
console.log('CONTROL unmutated: exit ' + control.code + ', failing rows ' + control.fails.length);
if (control.code !== 0) process.exit(2);
let applied = 0, caught = 0, na = 0, byRow = 0;
for (const [name, f, row] of M) {
  const m = f(raw);
  if (m === null) { na++; console.log('NOT APPLIED  ' + name); continue; }
  applied++; fs.writeFileSync(GC, m);
  let r; try { r = run(); } finally { fs.writeFileSync(GC, raw); }
  const red = r.code !== 0, mine = r.fails.some((l) => row.test(l));
  if (red) caught++; if (mine) byRow++;
  console.log((red ? 'CAUGHT       ' : 'SURVIVED     ') + name + (red ? (mine ? '  [its D679 row is red]' : '  [its D679 row is NOT among the reds]') : '') + '; red rows ' + r.fails.length);
  for (const l of r.fails) console.log('               red: ' + l.slice(0, 150));
}
console.log('applied ' + applied + ' / caught ' + caught + ' / NOT APPLIED ' + na + '; caught by the row written for it: ' + byRow + ' of ' + applied);
console.log('generator is the green file after: ' + (sha(fs.readFileSync(GC, 'utf8')) === GREEN));

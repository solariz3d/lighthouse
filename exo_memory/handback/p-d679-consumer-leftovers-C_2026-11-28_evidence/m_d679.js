'use strict';
// m_d679.js <worktree>: D679's own mutants against gen-consumer.test.js. Run it under heavy-run --run, which holds the slot. Each mutant edits the
// worktree's gen-consumer.js at an anchor that must match exactly once (else NOT APPLIED), runs the test file, restores the bytes, and names the
// failing rows, so "caught" says WHICH row bit. It refuses unless the generator is the green file.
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
const M = [
  ['the clean_ui row dropped (E\'s L246 note ships)', String.raw`  'exo_memory/research/clean_ui_design_sources_2026-11-26.md':`, String.raw`  'exo_memory/research/clean_ui_design_sources_2026-11-26.md_DROPPED':`, /D679: the track builder's research/],
  ['one game row dropped (the navmesh note ships)', String.raw`  'exo_memory/research/path_following_with_inertia_on_a_navmesh_2026-11-15.md':`, String.raw`  'exo_memory/research/path_following_with_inertia_on_a_navmesh_2026-11-15.md_DROPPED':`, /D679: the game's research/],
  ['one game row marked UNREACHABLE (declared, not live)', String.raw`    'research for the game, a product build (a runner\'s foot contact`, String.raw`    'UNREACHABLE: research for the game, a product build (a runner\'s foot contact`, /D679: the game's research/],
  ['mutant 0: tauri.conf.json\'s rule becomes kind:code', String.raw`to: 'consonance/src-tauri/tauri.conf.json', kind: 'config'`, String.raw`to: 'consonance/src-tauri/tauri.conf.json', kind: 'code'`, /D679: tauri\.conf\.json goes through the transform its OWN manifest rule names/],
];
const control = run();
console.log('CONTROL unmutated: exit ' + control.code + ', failing rows ' + control.fails.length);
if (control.code !== 0) process.exit(2);
let applied = 0, caught = 0, na = 0, byRow = 0;
for (const [name, from, to, row] of M) {
  const n = raw.split(from).length - 1;
  if (n !== 1) { na++; console.log('NOT APPLIED  ' + name + ' (anchor x' + n + ')'); continue; }
  applied++; fs.writeFileSync(GC, raw.replace(from, to));
  let r; try { r = run(); } finally { fs.writeFileSync(GC, raw); }
  const red = r.code !== 0, mine = r.fails.some((l) => row.test(l));
  if (red) caught++; if (mine) byRow++;
  console.log((red ? 'CAUGHT       ' : 'SURVIVED     ') + name + (red ? (mine ? '  [its D679 row is red]' : '  [its D679 row is NOT among the reds]') : ''));
  for (const l of r.fails) console.log('               red: ' + l.slice(0, 150));
}
console.log('applied ' + applied + ' / caught ' + caught + ' / NOT APPLIED ' + na + '; caught by the row written for it: ' + byRow + ' of ' + applied);
console.log('generator is the green file after: ' + (sha(fs.readFileSync(GC, 'utf8')) === GREEN));

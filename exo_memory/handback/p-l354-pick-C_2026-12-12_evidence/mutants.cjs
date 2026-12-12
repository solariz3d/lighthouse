// C L354: planted faults. Each is one edit in the mut tree (a worktree of the branch, nothing else runs in it), the named test files run, the edit undone.
// A fault is CAUGHT when its files fail.   node mutants.cjs <mutTree>
'use strict';
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const T = path.resolve(process.argv[2]);
const PICK = 'app/test/home-world-pick.test.js', CTL = 'app/test/home-controller.test.js';
const M = [
  ['the world worn is not disposed', 'app/home/page.js', "if (was && !was.stub) { try {", "if (false) { try {", [PICK]],
  ['dispose after the new world is made', 'app/home/page.js', [["  if (was && !was.stub) { try { if (typeof was.dispose === 'function') was.dispose(); }", "  const later = () => { if (was && !was.stub) { try { if (typeof was.dispose === 'function') was.dispose(); }"],
    ["for the switch: ${e && e.message ? e.message : e}`); } }", "for the switch: ${e && e.message ? e.message : e}`); } } };"],
    ["  const w = world = startWorld();\r\n  bindWorld(w)", "  const w = world = startWorld(); later();\r\n  bindWorld(w)"]], null, [PICK]],
  ['the choice not handed to create', 'app/home/page.js', 'const w = W.create(worldSlot, { invoke, home, store, world: home.state.world });', 'const w = W.create(worldSlot, { invoke, home, store });', [PICK]],
  ['a world not built is choosable in the row', 'app/home/settings/page.js', 'disabled: !w.built,', 'disabled: false,', [PICK]],
  ['setWorld takes any listed world', 'app/home/controller.js', "(id === DEFAULTS.world || built.includes(id))", 'true', [CTL, PICK]],
  ['the world not saved', 'app/home/controller.js', 'fx: state.fx, world: state.world }));', 'fx: state.fx }));', [CTL, PICK]],
  ['no cover for the switch', 'app/home/page.js', 'if (!switching || cover || !window.T180Intro) return;', 'return;', [PICK]],
  ['the cover over Settings too', 'app/home/page.js', 'if (on) coverSwitch();', 'coverSwitch();', [PICK]],
  ['a switch while the race has the world released', 'app/home/page.js', '  if (race && race.released) return;\r\n  const was', '  const was', [PICK]],
  ['the open\'s intro back on worldEl', 'app/home/page.js', "el: $('t180-world', worldSlot) }), still: !fxOn()", 'el: worldEl }), still: !fxOn()', [PICK]],
  ['the entry takes a world not built', 'app/home/world/entry.js', 'if (world !== undefined && !WORLDS_BUILT.includes(world)) throw', 'if (false) throw', [PICK]],
];
let caught = 0;
for (const [name, file, a, b, files] of M) {
  const p = path.join(T, file), orig = fs.readFileSync(p, 'utf8');
  let t = orig; const pairs = Array.isArray(a) ? a : [[a, b]];
  for (const [x, y] of pairs) { const n = t.split(x).length - 1; if (n !== 1) { console.log(`SETUP ${name}: ${n} matches for ${JSON.stringify(x.slice(0, 60))}`); process.exitCode = 1; } t = t.replace(x, () => y); }
  fs.writeFileSync(p, t);
  let r;
  try { r = spawnSync(process.execPath, ['--test', '--test-concurrency=1', ...files], { cwd: T, encoding: 'utf8', timeout: 600000 }); }
  finally { fs.writeFileSync(p, orig); }
  const out = (r.stdout || '') + (r.stderr || '');
  const pass = +((out.match(/ℹ pass (\d+)/) || [])[1] || 0), fail = +((out.match(/ℹ fail (\d+)/) || [])[1] || 0);
  const red = out.split(/\r?\n/).filter((l) => /✖/.test(l) && !/failing tests/.test(l)).map((l) => l.replace(/\x1b\[[0-9;]*m/g, '').trim().slice(0, 90));
  const ok = fail > 0; if (ok) caught++;
  console.log(`${ok ? 'CAUGHT' : 'MISSED'}  ${name}  (pass ${pass}, fail ${fail})  ${[...new Set(red)].slice(0, 3).join(' | ')}`);
}
console.log(`caught ${caught} of ${M.length}`);

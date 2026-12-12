// C L338: each fault planted alone in the scratch copy's world.js (C:\consonance-scratch\c-l338\mut), the light rows run against it; the copy restored after.
//   node mutants.cjs   (run under heavy-run --exclusive: the rows draw the world on the GPU)
'use strict';
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const TREE = 'C:/consonance-scratch/c-l338/mut', F = path.join(TREE, 'app/home/world/world.js'), ORIG = fs.readFileSync(F, 'utf8');
const M = [
  ['ring quads cast light again', "export const LIT_KINDS = ['bar', 'blade'];", "export const LIT_KINDS = ['bar', 'blade', 'ring'];"],
  ['every car and deck takes the set', 'mesh.material = on || b === dark ? b : unlit(b);', 'mesh.material = b;'],
  ['the set does not move to the new slot', '      slotReach(slots[i], true);\r\n', ''],
  ['the floor loses the set', '!(LIT_FLOOR && o.material === groundMat)', '!(false && o.material === groundMat)'],
  ['SSR traced everywhere (unmasked)', '{ metalnessNode: ssrWhere, roughnessNode: mr.g, camera, reflectNonMetals: false }', '{ metalnessNode: mr.r, roughnessNode: mr.g, camera, reflectNonMetals: true }'],
];
const rows = [];
try {
  for (const [name, a, b] of M) {
    const n = ORIG.split(a).length - 1; if (n !== 1) { rows.push(`${name}: NOT APPLIED (${n} matches)`); continue; }
    fs.writeFileSync(F, ORIG.replace(a, b));
    const r = spawnSync(process.execPath, ['--test', 'app/test/home-world-light.test.js'], { cwd: TREE, encoding: 'utf8' });
    const out = (r.stdout + r.stderr).replace(/\x1b\[[0-9;]*m/g, '');
    const failed = out.split('\n').filter((l) => /^✖ row/.test(l.trim())).map((l) => l.trim().slice(0, 60));
    rows.push(`${name}: ${r.status === 0 ? 'NOT CAUGHT' : 'caught'} — failing: ${failed.join(' | ') || '(none listed)'}`);
  }
} finally { fs.writeFileSync(F, ORIG); }
console.log(rows.join('\n'));

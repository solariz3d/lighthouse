// E's varied mutants: on the TOOL (forget-rate.js), not the test's list. Each must turn forget-rate.test.js red.
const fs = require('fs'); const { spawnSync } = require('child_process');
const R = 'C:/consonance-scratch/e-d752-chk-redsp/', TOOL = R + 'consonance/tools/forget-rate.js', T = R + 'consonance/tools/forget-rate.test.js';
const M = [
  ['F1 a similarity rename is filed as a blob rename', 'cls.RENAMED_SIMILAR.push({ p: p, to: similar, bytes: bytes });', 'cls.RENAMED.push({ p: p, to: similar, bytes: bytes });'],
  ['F2 a similarity rename is filed as a deletion', "if (similar && ePath.has(similar)) {", "if (false && similar && ePath.has(similar)) {"],
  ['F3 the printed rename names the wrong side', "say('            ' + f.p + (f.to ? '  ->  ' + f.to : ''))", "say('            ' + (f.to || f.p) + (f.to ? '  ->  ' + f.p : ''))"],
];
for (const [name, from, to] of M) {
  const orig = fs.readFileSync(TOOL, 'utf8'); const n = orig.split(from).length - 1;
  if (n !== 1) { console.log(`NOT APPLIED (${n} hits): ${name}`); continue; }
  try { fs.writeFileSync(TOOL, orig.replace(from, () => to)); const r = spawnSync('node', [T], { cwd: R, encoding: 'utf8', timeout: 600000 });
    console.log(`${r.status !== 0 ? 'CAUGHT  ' : 'SURVIVED'} ${name} (${(r.stdout.match(/\d+ passed, \d+ failed/) || ['?'])[0]})`); }
  finally { fs.writeFileSync(TOOL, orig); }
}

// String-replace mutants over D752 reds-p's two code changes; each must turn its test file red. Restores in finally.
const fs = require('fs'); const { spawnSync } = require('child_process'); const path = require('path');
const R = 'C:/consonance-scratch/e-d752-chk-redsp/';
const LL = [R + 'consonance/tools/landed-live.js', R + 'consonance/tools/install-manifest.test.js', ['node', '--test']];
const M = [
  ['ll: requiresOf reads the raw text again', LL, 'for (const m of commentLinesBlanked(text).matchAll(', 'for (const m of String(text).matchAll('],
  ['ll: a // line is code', LL, "if (t.startsWith('//')) return '';", "if (t.startsWith('//')) return rest;"],
  ['ll: an indented // line is code (no trim)', LL, 'const t = rest.trimStart();', 'const t = rest;'],
  ['ll: an unclosed block line is code', LL, "if (close < 0) return '';", 'if (close < 0) return rest;'],
  ['ll: code after a closed block is dropped', LL, 'return commentLinesBlanked(rest.slice(close + 2));', "return '';"],
  ['ll: a block never closes', LL, '    inBlock = false;\n    return commentLinesBlanked', '    return commentLinesBlanked'],
  ['ll: a block is never opened', LL, "inBlock = true; rest = t.slice(2);", "return rest;"],
];
let caught = 0; const out = [];
for (const [name, [file, test, cmd], from, to] of M) {
  const orig = fs.readFileSync(file, 'utf8');
  const n = orig.split(from).length - 1;
  if (n !== 1) { out.push(`NOT APPLIED (${n} hits): ${name}`); continue; }
  try {
    fs.writeFileSync(file, orig.replace(from, () => to));
    const r = spawnSync(cmd[0], cmd.slice(1).concat([test]), { cwd: R, encoding: 'utf8', timeout: 120000 });
    const red = r.status !== 0;
    if (red) caught++;
    out.push(`${red ? 'CAUGHT  ' : 'SURVIVED'} ${name}`);
  } finally { fs.writeFileSync(file, orig); }
}
console.log(out.join('\n')); console.log(`${caught} of ${M.length} caught`);

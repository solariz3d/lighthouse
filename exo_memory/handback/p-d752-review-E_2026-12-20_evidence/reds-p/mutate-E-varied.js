// E's varied mutants: the QUIET direction (a real require dropped because a comment marker sits MID-line). Same harness shape as P's mutate.js.
const fs = require('fs'); const { spawnSync } = require('child_process');
const R = 'C:/consonance-scratch/e-d752-chk-redsp/';
const LL = R + 'consonance/tools/landed-live.js', T = R + 'consonance/tools/install-manifest.test.js';
const M = [
  ['V1 a line with // anywhere is a comment line', "if (t.startsWith('//')) return '';", "if (t.includes('//')) return '';"],
  ['V2 a block opened mid-line blanks the code before it', "if (!t.startsWith('/*')) return rest;", "if (!t.includes('/*')) return rest;"],
  ['V3 the whole line holding a block close is blanked', 'return commentLinesBlanked(rest.slice(close + 2));', "return '';"],
];
for (const [name, from, to] of M) {
  const orig = fs.readFileSync(LL, 'utf8'); const n = orig.split(from).length - 1;
  if (n !== 1) { console.log(`NOT APPLIED (${n} hits): ${name}`); continue; }
  try { fs.writeFileSync(LL, orig.replace(from, () => to));
    const r = spawnSync('node', ['--test', T], { cwd: R, encoding: 'utf8', timeout: 120000 });
    const fails = (r.stdout.match(/^✖ (?!failing).*$/gm) || []).map((s) => s.replace(/\s*\(\d.*$/, '')).filter((v, i, a) => a.indexOf(v) === i);
    console.log(`${r.status !== 0 ? 'CAUGHT  ' : 'SURVIVED'} ${name}${fails.length ? '\n    by: ' + fails.join('\n    by: ') : ''}`); }
  finally { fs.writeFileSync(LL, orig); }
}

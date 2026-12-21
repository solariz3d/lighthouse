// Property: every target the installed base finds, head finds too (same how, target, base dir), over a generated corpus.
'use strict';
delete process.env.CONSONANCE_DREAM;
const path = require('path');
const B = require(path.resolve(process.argv[2], 'hooks/delete-gate.js')), H = require(path.resolve(process.argv[3], 'hooks/delete-gate.js'));
const dels = ['rm -rf wt', 'rm -r "w t"', "Remove-Item -Recurse -Force 'wt'", 'ri -rec wt,other', 'git -C sub worktree remove wt', 'rd -Recurse -Path "a b"', 'rm -Recurse wt/*', 'del -recurse ~/x'];
const cds = ['', 'cd sub && ', 'cd "s p" && ', "Set-Location 'q r'; ", 'cd && ', 'pushd -Path sub; ', 'cd - ; '];
const wraps = [(s) => s, (s) => `bash -c "${s}"`, (s) => `pwsh -c '${s}'`, (s) => `(${s})`, (s) => `{ ${s}; }`, (s) => `echo "$(${s})"`, (s) => `x & ${s}`, (s) => `${s} # don't`, (s) => `echo "a;b" && ${s}`, (s) => `git commit -m "${s}"`, (s) => `\`${s}\``];
const seps = [' && ', '; ', '\n', ' || ', ' | '];
let n = 0, bad = 0, grew = 0, rng = 12345; const rnd = (k) => { rng = (rng * 1103515245 + 12345) & 0x7fffffff; return rng % k; };
const key = (t) => `${t.how}\0${t.target}\0${t.base}`;
const cwd = 'C:/fixture/cwd';
for (let i = 0; i < 20000; i++) {
  const parts = []; const k = 1 + rnd(3);
  for (let j = 0; j < k; j++) parts.push(wraps[rnd(wraps.length)](cds[rnd(cds.length)] + dels[rnd(dels.length)]));
  let c = parts[0]; for (let j = 1; j < k; j++) c += seps[rnd(seps.length)] + parts[j];
  const bt = new Set(B.deleteTargets(c, cwd).map(key)), ht = new Set(H.deleteTargets(c, cwd).map(key)); n++;
  const missing = [...bt].filter((x) => !ht.has(x));
  if (missing.length) { bad++; if (bad <= 5) console.log('MISSING on head:', JSON.stringify(c), missing.map((m) => m.split('\0').join(' | '))); }
  if (ht.size > bt.size) grew++;
}
console.log(`commands ${n} · base targets missing on head in ${bad} · head finds more in ${grew}`);

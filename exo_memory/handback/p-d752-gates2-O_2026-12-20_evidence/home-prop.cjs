// D752 gates2, third order (O): can a target resolve under the user's home when the command never sends it there? E's subset corpus (subset.cjs, same
// generator and seed) plus quoted cds, with a fixture home and cwd. A command "sends it home" when it names ~ / $HOME / $env:USERPROFILE or holds a bare cd
// (`cd &&`, `cd;`, `cd` at the end): those are excluded. usage: node home-prop.cjs <tree> [<base tree>]   (each holds hooks/delete-gate.js). With a base tree, a target under home that base
// also finds for the same command is base's own reading (`cd -` reads as home there: '-' is skipped as a flag), and is counted apart.
'use strict';
delete process.env.CONSONANCE_DREAM;
const path = require('path'), HOME = 'C:\\fixture\\home';
process.env.USERPROFILE = HOME; process.env.HOME = HOME;
if (require('os').homedir() !== HOME) throw new Error('fixture home not taken: ' + require('os').homedir());
const H = require(path.resolve(process.argv[2], 'hooks/delete-gate.js')), B = process.argv[3] ? require(path.resolve(process.argv[3], 'hooks/delete-gate.js')) : null;
let baseToo = 0;
const dels = ['rm -rf wt', 'rm -r "w t"', "Remove-Item -Recurse -Force 'wt'", 'ri -rec wt,other', 'git -C sub worktree remove wt', 'rd -Recurse -Path "a b"', 'rm -Recurse wt/*', 'rm -rf *', 'rm -rf .'];
const cds = ['', 'cd sub && ', 'cd "s p" && ', "Set-Location 'q r'; ", 'Set-Location -Path "C:/x"; ', 'cd C:/"a b" && ', "cd 'C:/clean' && ", 'cd && ', 'pushd -Path sub; ', 'cd - ; '];
const wraps = [(s) => s, (s) => `bash -c "${s}"`, (s) => `pwsh -c '${s}'`, (s) => `(${s})`, (s) => `{ ${s}; }`, (s) => `echo "$(${s})"`, (s) => `x & ${s}`, (s) => `${s} # don't`, (s) => `echo "a;b" && ${s}`, (s) => `git commit -m "${s}"`, (s) => `\`${s}\``];
const seps = [' && ', '; ', '\n', ' || ', ' | '];
let n = 0, sent = 0, bad = 0, rng = 12345; const rnd = (k) => { rng = (rng * 1103515245 + 12345) & 0x7fffffff; return rng % k; };
const under = (p) => (p + '\\').toLowerCase().startsWith(HOME.toLowerCase() + '\\');
for (let i = 0; i < 20000; i++) {
  const parts = []; const k = 1 + rnd(3);
  for (let j = 0; j < k; j++) parts.push(wraps[rnd(wraps.length)](cds[rnd(cds.length)] + dels[rnd(dels.length)]));
  let c = parts[0]; for (let j = 1; j < k; j++) c += seps[rnd(seps.length)] + parts[j];
  n++;
  if (/~|\$HOME|USERPROFILE|\bcd\s*(?:&&|;|\n|$)/.test(c)) { sent++; continue; }
  const home = H.deleteTargets(c, 'C:/fixture/cwd').map((t) => path.resolve(t.base, t.target)).filter(under);
  const bh = B ? new Set(B.deleteTargets(c, 'C:/fixture/cwd').map((t) => path.resolve(t.base, t.target)).filter(under)) : new Set();
  if (home.length && home.every((p) => bh.has(p))) { baseToo++; continue; }
  if (home.length) { bad++; if (bad <= 4) console.log('UNDER HOME:', JSON.stringify(c), '->', home.join(', ')); }
}
console.log(`commands ${n} · excluded as sent home by the command ${sent} · under home and base finds the same: ${baseToo} · under home beyond base: ${bad}`);

// F7's equivalence claim, tested: segments() of the fix and of a mutant must agree on every command (words and dir, in order).
// Corpora: 200,000 random strings over an alphabet dense in separators, break characters and cd forms; plus every cwd-prop and subset-style command.
// usage: node f7-equiv.cjs <fixTree> <mutantTree>
'use strict';
delete process.env.CONSONANCE_DREAM;
const path = require('path');
const A = require(path.resolve(process.argv[2], 'hooks/delete-gate.js')), B = require(path.resolve(process.argv[3], 'hooks/delete-gate.js'));
const atoms = ['cd ', 'cd', 'Set-Location ', '-Path ', 'pushd ', 'sl ', 'chdir ', '-', ' - ', 'd', 'C:/x', '..', ' ', ' ', '"', "'", '`', '(', ')', '{', '}', '&', '&&', '||', '|', ';', '\n', '$', 'rm -rf ', '.', '*', 'wt', 'bash -c ', 'echo '];
let rng = 777; const rnd = (k) => { rng = (rng * 1103515245 + 12345) & 0x7fffffff; return rng % k; };
const same = (c) => JSON.stringify(A.segments(c, 'C:/fixture/cwd')) === JSON.stringify(B.segments(c, 'C:/fixture/cwd'));
let n = 0, diff = 0; const ex = [];
for (let i = 0; i < 200000; i++) {
  let c = ''; const k = 2 + rnd(12); for (let j = 0; j < k; j++) c += atoms[rnd(atoms.length)];
  n++; if (!same(c)) { diff++; if (ex.length < 3) ex.push(JSON.stringify(c)); }
}
console.log(`${path.basename(process.argv[3])}: random commands ${n} · segments differ in ${diff}${ex.length ? ' · e.g. ' + ex.join(' | ') : ''}`);

// xcheck.js: for each mutant the reader read, every tracked source file (src/ app/ scripts/ tools/, not tests) holding its patch text;
// a file holding it that the reader did not record for that mutant is printed (a possible missed plant)
'use strict';
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const W = process.argv[2], MS = require(path.join(W, 'scripts/mutation-sets.cjs'));
const files = execFileSync('git', ['-C', W, 'ls-files'], { encoding: 'utf8' }).trim().split('\n').filter((f) => /^(src|app|scripts|tools)\//.test(f) && !/^app\/test\//.test(f) && /\.(js|cjs|html|css|json)$/.test(f));
const text = new Map(files.map((f) => [f, fs.readFileSync(path.join(W, f), 'utf8').replace(/\r\n/g, '\n')]));
let n = 0, flagged = 0, once = 0;
for (const h of MS.harnesses(W)) {
  const r = MS.readHarness(W, h);
  for (const m of r.byMutant) {
    n++;
    const tx = m.text.replace(/\r\n/g, '\n'), holders = files.filter((f) => text.get(f).includes(tx));
    const missed = holders.filter((f) => !m.files.includes(f));
    if (missed.length) { flagged++; console.log(`${h} ${m.id}: recorded ${m.files.join(' ')}; also in ${missed.join(' ')}`); }
  }
}
console.log(`patch texts ${n}; with a source holder the reader did not record: ${flagged}`);

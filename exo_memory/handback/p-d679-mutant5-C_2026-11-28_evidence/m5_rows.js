'use strict';
// m5_rows.js <worktree>: applies the harness's own mutant 5 (read from dev/mutation/mutate-gen-consumer.js, not retyped) to the worktree's
// gen-consumer.js, runs gen-consumer.test.js, restores the bytes, and names every red row, so "caught" says WHICH row bit.
// Run it under heavy-run --run. It refuses unless the generator is the green file.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { spawnSync } = require('child_process');
const W = path.resolve(process.argv[2]);
const GREEN = '7da76eb1efda2651d262f87597ad1f6737a11b92a24237d5af8dccc4565da947';
const GC = path.join(W, 'consonance/tools/gen-consumer.js'), TEST = path.join(W, 'consonance/tools/gen-consumer.test.js');
const raw = fs.readFileSync(GC, 'utf8');
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
if (sha(raw) !== GREEN) { console.log('REFUSED: gen-consumer.js is not the green file (' + sha(raw).slice(0, 12) + ')'); process.exit(4); }
const h = fs.readFileSync(path.join(W, 'dev/mutation/mutate-gen-consumer.js'), 'utf8');
const M = eval('[' + h.split('const MUTANTS = [')[1].split('\n];')[0] + ']');
const m = M[5];
const n = raw.split(m.from).length - 1;
console.log('mutant 5: ' + m.name + '; anchor x' + n);
if (n !== 1) { console.log('NOT APPLIED'); process.exit(3); }
fs.writeFileSync(GC, raw.replace(m.from, m.to));
let r;
try { r = spawnSync(process.execPath, ['--test', TEST], { encoding: 'utf8', windowsHide: true, cwd: W }); } finally { fs.writeFileSync(GC, raw); }
const out = (r.stdout + r.stderr).replace(/\x1b\[[0-9;]*m/g, '');
const fails = [...new Set((out.match(/^✖ .*$/gm) || []).filter((l) => !/^✖ failing/.test(l)).map((l) => l.slice(2).replace(/ \([\d.]+ms\)$/, '')))];
console.log('exit ' + r.status + '; red rows ' + fails.length);
for (const l of fails) console.log('  red: ' + l.slice(0, 170));
const row = fails.some((l) => /^a bare directory reference is not dangling; a dated file is/.test(l));
console.log('the bare-directory row (gen-consumer.test.js:181) is red: ' + row);
const msg = out.match(/a bare directory was flagged[^\n]*/);
if (msg) console.log('  its message: ' + msg[0].slice(0, 170));
console.log('generator is the green file after: ' + (sha(fs.readFileSync(GC, 'utf8')) === GREEN));

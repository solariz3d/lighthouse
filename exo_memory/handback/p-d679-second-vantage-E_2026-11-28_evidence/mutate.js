// mutate.js (pane E, D679 second-vantage): three mutants of the mended line in resolveRepo, each run against second-vantage.test.js;
// the file is restored after each (and checked byte-equal to the mend at the end). Each mutant's line, as written, is printed.
// The regexes use [0-9], never a backslash class: the first version's "\\d" reached the file as /d/ (the letter d), so its M1
// and M3 tested something else (mutants.txt, kept as the record of that slip). usage: node mutate.js <worktree>
'use strict';
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const F = path.join(process.argv[2], 'consonance/tools/second-vantage.js'), T = path.join(process.argv[2], 'consonance/tools/second-vantage.test.js');
const orig = fs.readFileSync(F, 'utf8');
const LINE = '.map(s => s.toLowerCase()))];';
if (orig.split(LINE).length !== 2) throw new Error('anchor not found once');
const M = [
  ['M1 the old filter back (a letter AND a digit)', '.filter(s => /[a-f]/i.test(s) && /[0-9]/.test(s)).map(s => s.toLowerCase()))];', [/ALL DIGITS/, /ALL LETTERS/]],
  ['M2 a letter required', '.filter(s => /[a-f]/i.test(s)).map(s => s.toLowerCase()))];', [/ALL DIGITS/]],
  ['M3 a digit required', '.filter(s => /[0-9]/.test(s)).map(s => s.toLowerCase()))];', [/ALL LETTERS/]],
];
try {
  for (const [name, rep, must] of M) {
    const mut = orig.replace(LINE, rep);
    fs.writeFileSync(F, mut);
    const line = mut.split(/\r?\n/).find((l) => l.includes('const shas = ')).trim();
    const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', T], { encoding: 'utf8', windowsHide: true });
    const red = (r.stdout.match(/^not ok \d+ - .*$/gm) || []).map((l) => l.replace(/^not ok \d+ - /, ''));
    const caught = must.every((re) => red.some((l) => re.test(l)));
    console.log(`${name}: ${caught ? 'CAUGHT' : 'MISSED'}\n  line: ${line}\n  red ${red.length}: ${red.join(' | ')}`);
  }
} finally { fs.writeFileSync(F, orig); }
console.log(`restored: ${fs.readFileSync(F, 'utf8') === orig}`);

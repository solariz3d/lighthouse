// o_stripdiff.js (scratch): for a file, the stripped text at <base> and in <tree>, and the lines that differ (positional, same line count required).
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'); const { strip, langOf } = require('./o_strip.js');
const [tree, base, ...files] = process.argv.slice(2);
for (const f of files) {
  const a = strip(execFileSync('git', ['-C', tree, 'show', `${base}:${f}`], { encoding: 'utf8', maxBuffer: 1 << 28 }), langOf(f)).split('\n');
  const b = strip(fs.readFileSync(path.join(tree, f), 'utf8').split('\r\n').join('\n'), langOf(f)).split('\n');
  const d = []; for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) d.push(i + 1);
  console.log(JSON.stringify({ f, linesBefore: a.length, linesAfter: b.length, differingStrippedLines: d }));
}

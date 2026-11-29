'use strict';
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const F = path.join(process.argv[2], 'consonance/tools/second-vantage.js'), T = path.join(process.argv[2], 'consonance/tools/second-vantage.test.js');
const orig = fs.readFileSync(F, 'utf8'), LINE = ".map(s => s.toLowerCase()))];";
const mut = orig.replace(LINE, ".filter(s => /[a-f]/i.test(s) && /\d/.test(s)).map(s => s.toLowerCase()))];");
try { fs.writeFileSync(F, mut); console.log('mutant line:', mut.split('\n').find((l) => l.includes('.filter(s =>')).trim());
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', T], { encoding: 'utf8', windowsHide: true });
  fs.writeFileSync(process.argv[3], r.stdout + r.stderr);
} finally { fs.writeFileSync(F, orig); console.log('restored', fs.readFileSync(F, 'utf8') === orig); }

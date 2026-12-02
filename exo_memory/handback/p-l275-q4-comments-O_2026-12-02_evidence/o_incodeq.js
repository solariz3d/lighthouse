// o_incodeq.js (scratch): code lines (comments stripped) where the person is named and a quote opens within 40 chars after.
'use strict';
const fs = require('fs'); const { strip, langOf } = require('./o_strip.js');
const files = fs.readFileSync(process.argv[3], 'utf8').split('\n').filter(Boolean);
const re = /(the user|the keeper|\bhis\b|\bhe\b)[^\n]{0,40}?:\s*\\?["'“]/i;
let n = 0; const fl = {};
for (const f of files) { const s = strip(fs.readFileSync(process.argv[2] + '/' + f, 'utf8').split('\r\n').join('\n'), langOf(f)); for (const l of s.split('\n')) if (re.test(l)) { n++; fl[f] = (fl[f] || 0) + 1; } }
console.log(JSON.stringify({ lines: n, files: Object.keys(fl).length, byFile: fl }));

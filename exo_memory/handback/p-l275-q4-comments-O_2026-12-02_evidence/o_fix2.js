'use strict';
const fs = require('fs'), path = require('path');
const T = 'C:/Consonance/t180-wt-o-l275';
const F = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const byFile = new Map();
for (const [f, a, b] of F) { if (!byFile.has(f)) byFile.set(f, []); byFile.get(f).push([a, b]); }
for (const [f, reps] of byFile) {
  const p = path.join(T, f), raw = fs.readFileSync(p, 'utf8'), crlf = raw.includes('\r\n');
  let t = raw.split('\r\n').join('\n'); const bad = [];
  for (const [a, b] of reps) { const n = t.split(a).length - 1; if (n !== 1) { bad.push(n + 'x: ' + a.slice(0, 70)); continue; } t = t.replace(a, () => b); }
  if (bad.length) { console.log('NOT WRITTEN', f, bad); continue; }
  fs.writeFileSync(p, crlf ? t.split('\n').join('\r\n') : t); console.log('ok', f, reps.length);
}

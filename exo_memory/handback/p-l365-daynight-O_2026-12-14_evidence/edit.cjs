// O L365 (scratch): exact replacements in one file, each anchor found exactly once, CRLF kept. node edit.cjs <file> <edits.cjs>
'use strict';
const fs = require('fs'), [file, editsPath] = process.argv.slice(2);
let s = fs.readFileSync(file, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
for (const e of require(require('path').resolve(editsPath))) {
  if (!Array.isArray(e)) { const i = s.indexOf(e.from); if (i < 0 || s.indexOf(e.from, i + 1) >= 0) { console.error('range start not once: ' + e.from.slice(0, 90)); process.exit(1); } const j = s.indexOf(e.to, i); if (j < 0) { console.error('range end missing: ' + e.to.slice(0, 90)); process.exit(1); } s = s.slice(0, i) + e.with + s.slice(j + e.to.length); continue; }
  const [a, b] = e;
  const n = s.split(a).length - 1; if (n !== 1) { console.error(`anchor found ${n} times: ${a.slice(0, 90)}`); process.exit(1); }
  s = s.replace(a, () => b);
}
fs.writeFileSync(file, crlf ? s.replace(/\n/g, '\r\n') : s); console.log('ok', file);

// twin9.js <source csv> <out csv>: the nine-column twin of a ten-column profile, column 10 dropped (Ruled 00:4x (2) item 1). Refuses
// unless every line (header included) has exactly 10 fields; keeps each line's ending as it was; then reads both files back and checks
// that the twin's line k equals the first nine fields of the source's line k, on every line. Prints counts and both sha256.
'use strict';
const fs = require('fs'), crypto = require('crypto');
const [src, out] = process.argv.slice(2);
if (fs.existsSync(out)) { console.error('EXISTS ' + out); process.exit(1); }
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const text = fs.readFileSync(src, 'utf8');
const parts = text.split(/(\r?\n)/);            // [line, eol, line, eol, ..., last]
const outParts = [];
for (let k = 0; k < parts.length; k += 2) {
  const line = parts[k], eol = parts[k + 1] || '';
  if (line === '' && k === parts.length - 1) { outParts.push(line); break; }   // after the last line ending
  const f = line.split(',');
  if (f.length !== 10) { console.error(`REFUSED: line ${k / 2 + 1} has ${f.length} fields, not 10`); process.exit(2); }
  outParts.push(f.slice(0, 9).join(','), eol);
}
fs.writeFileSync(out, outParts.join(''), { flag: 'wx' });
// read back and compare, line by line
const a = fs.readFileSync(src, 'utf8').split(/\r?\n/), b = fs.readFileSync(out, 'utf8').split(/\r?\n/);
if (a.length !== b.length) { console.error(`DIFFER: ${a.length} lines against ${b.length}`); process.exit(3); }
let bad = 0, rows = 0;
for (let k = 0; k < a.length; k++) {
  if (a[k] === '' && b[k] === '') continue;
  rows++;
  if (a[k].split(',').slice(0, 9).join(',') !== b[k] || b[k].split(',').length !== 9) bad++;
}
console.log(`header source: ${a[0]}`);
console.log(`header twin:   ${b[0]}`);
console.log(`lines compared ${rows} (header + ${rows - 1} rows), differing ${bad}`);
console.log(`source sha256 ${sha(fs.readFileSync(src))}`);
console.log(`twin   sha256 ${sha(fs.readFileSync(out))}`);
process.exit(bad ? 3 : 0);

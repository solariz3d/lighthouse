// mut5.js <src dir>: two deliberate breaks for the last two rows changed.
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const edits = [
  ['test_scratch.rs', '            end_tree(pid);\n            // The wait above ends', '            // The wait above ends'],
  ['main.rs', '    "Consonance is closing its seats.\\0".encode_utf16().collect()', '    "Consonance is closing its seats.".encode_utf16().collect()'],
];
for (const [f, a, b] of edits) {
  const p = path.join(dir, f);
  const s = fs.readFileSync(p, 'utf8');
  if (s.split(a).length !== 2) throw new Error(`${f}: marker there ${s.split(a).length - 1} times`);
  fs.writeFileSync(p, s.replace(a, b));
}
console.log('2 breaks applied');

// D707 (P): read CM's Values.data (LZF, read only) and print one key's value; never writes. node lzf.js <file> <key regex>
'use strict';
const fs = require('fs');
const b = fs.readFileSync(process.argv[2]), out = [];
for (let i = 1; i < b.length;) {   // byte 0 is a header byte, not LZF
  const c = b[i++];
  if (c < 32) { for (let k = 0; k <= c; k++) out.push(b[i++]); continue; }
  let len = c >> 5; if (len === 7) len += b[i++];
  const ref = out.length - ((c & 0x1f) << 8) - b[i++] - 1;
  if (ref < 0) throw new Error(`bad back-reference at ${i}`);
  for (let k = 0; k < len + 2; k++) out.push(out[ref + k]);
}
const text = Buffer.from(out).toString('utf8'), re = new RegExp(process.argv[3]);
const lines = text.split('\n');
console.log(`decoded ${out.length} B, ${lines.length} lines, header ${JSON.stringify(lines[0])}`);
for (const l of lines) if (re.test(l.split('\t')[0])) console.log(l.split('\t')[0], '=>', (l.split('\t')[1] || '').slice(0, 400));

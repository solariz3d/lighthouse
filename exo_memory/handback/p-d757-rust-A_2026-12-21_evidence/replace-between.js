// replace-between.js <file> <start-prefix> <end-prefix> <replacement-file> — replace the lines from the one starting with
// <start-prefix> through the first later line starting with <end-prefix> (inclusive) with the replacement file's lines.
// The start must match exactly one line, or nothing is written. Prints the removed span.
'use strict';
const fs = require('fs');
const [file, startP, endP, repl] = process.argv.slice(2);
const raw = fs.readFileSync(file, 'utf8');
const eol = raw.includes('\r\n') ? '\r\n' : '\n';
const lines = raw.split(/\r?\n/);
const starts = lines.map((l, i) => (l.startsWith(startP) ? i : -1)).filter((i) => i >= 0);
if (starts.length !== 1) { console.error(`start matched ${starts.length}, nothing written`); process.exit(1); }
const s = starts[0];
let e = s;
while (e < lines.length && !lines[e].startsWith(endP)) e++;
if (e >= lines.length) { console.error('no end, nothing written'); process.exit(1); }
const add = fs.readFileSync(repl, 'utf8').replace(/\r?\n$/, '').split(/\r?\n/);
console.log(`replaced lines ${s + 1}-${e + 1} (${e - s + 1}) with ${add.length}; first="${lines[s].slice(0, 80)}" last="${lines[e].slice(0, 80)}"`);
lines.splice(s, e - s + 1, ...add);
fs.writeFileSync(file, lines.join(eol));

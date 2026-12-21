// remove-fns.js <file> <fn-name>... — remove 4-space-indented fns (tests or helpers) by exact name, with their ///, // and
// #[..] lines directly above (stopping at a blank line), through the closing `    }`, plus one blank line after.
// Each name must match exactly one `    fn <name>(` line, or nothing is written.
'use strict';
const fs = require('fs');
const [file, ...names] = process.argv.slice(2);
const raw = fs.readFileSync(file, 'utf8');
const eol = raw.includes('\r\n') ? '\r\n' : '\n';
const lines = raw.split(/\r?\n/);
const spans = [];
for (const n of names) {
  const hits = lines.map((l, i) => (l.startsWith(`    fn ${n}(`) ? i : -1)).filter((i) => i >= 0);
  if (hits.length !== 1) { console.error(`${n}: ${hits.length} matches, nothing written`); process.exit(1); }
  let s = hits[0];
  while (s > 0 && /^    (\/\/|#\[)/.test(lines[s - 1])) s--;
  let e = hits[0];
  while (e < lines.length && !/^    \}\s*$/.test(lines[e])) e++;
  if (lines[e + 1] !== undefined && lines[e + 1].trim() === '') e++;
  spans.push([s, e, n]);
}
spans.sort((a, b) => b[0] - a[0]);
for (const [s, e, n] of spans) {
  console.log(`cut ${n}: lines ${s + 1}-${e + 1} (${e - s + 1}) first="${lines[s].trim().slice(0, 80)}"`);
  lines.splice(s, e - s + 1);
}
fs.writeFileSync(file, lines.join(eol));

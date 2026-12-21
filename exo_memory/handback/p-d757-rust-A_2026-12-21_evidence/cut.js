// cut.js <file> <item-regex>... — remove top-level Rust items (with their /// and #[..] lines above) by a regex matched
// at the start of a line (column 0). Each regex must match exactly one line, or nothing is written.
// An item ends at its own line when that line ends with ';', else at the first later line that is exactly '}' (or '};').
// One blank line after the item goes with it. Prints each removed span.
'use strict';
const fs = require('fs');
const [file, ...pats] = process.argv.slice(2);
const raw = fs.readFileSync(file, 'utf8');
const eol = raw.includes('\r\n') ? '\r\n' : '\n';
let lines = raw.split(/\r?\n/);
const spans = [];
for (const p of pats) {
  const re = new RegExp('^' + p);
  const hits = lines.map((l, i) => (re.test(l) ? i : -1)).filter((i) => i >= 0);
  if (hits.length !== 1) { console.error(`${p}: matched ${hits.length} lines, nothing written`); process.exit(1); }
  const at = hits[0];
  let s = at;
  while (s > 0 && /^(\/\/\/|#\[)/.test(lines[s - 1])) s--;
  let e = at;
  if (!/;\s*$/.test(lines[at])) {
    e = at + 1;
    while (e < lines.length && !/^\}\;?\s*$/.test(lines[e])) e++;
    if (e >= lines.length) { console.error(`${p}: no closing brace, nothing written`); process.exit(1); }
  }
  if (e + 1 < lines.length && lines[e + 1].trim() === '') e++;
  spans.push([s, e, p]);
}
spans.sort((a, b) => a[0] - b[0]);
for (let i = 1; i < spans.length; i++) if (spans[i][0] <= spans[i - 1][1]) { console.error(`overlap: ${spans[i - 1][2]} / ${spans[i][2]}`); process.exit(1); }
for (const [s, e, p] of spans.slice().reverse()) {
  console.log(`cut ${p}: lines ${s + 1}-${e + 1} (${e - s + 1}) first="${lines[s].slice(0, 70)}" item="${lines.slice(s, e + 1).find((l) => /^(pub |fn |impl|const|static|struct|enum|mod )/.test(l)) || ''}"`.slice(0, 220));
  lines.splice(s, e - s + 1);
}
fs.writeFileSync(file, lines.join(eol));
console.log(`removed ${spans.reduce((n, [s, e]) => n + e - s + 1, 0)} lines in ${spans.length} items`);

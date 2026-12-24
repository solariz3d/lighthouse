// The red rows of a node --test TAP file, with the test file each stands in: node tap-reds.js <tap file> [files]
// Top-level rows only; a row marked TODO or SKIP is not a red. "files" prints only the list of files, one a line.
const fs = require('fs'), L = fs.readFileSync(process.argv[2], 'utf8').split(/\r?\n/), only = process.argv[3] === 'files';
const reds = []; let ok = 0, todo = 0;
for (let i = 0; i < L.length; i++) { const m = /^(ok|not ok) (\d+) - (.*)$/.exec(L[i]); if (!m) continue;
  if (m[1] === 'ok') { ok++; continue; } if (/# (TODO|SKIP)/i.test(m[3])) { todo++; continue; }
  let file = '?'; for (let j = i + 1; j < Math.min(L.length, i + 400) && !/^(ok|not ok) \d+ - /.test(L[j]); j++) { const q = /^\s+location: '(.*?):\d+:\d+'/.exec(L[j]); if (q) { file = q[1].replace(/\\\\/g, '/').replace(/\\/g, '/').replace(/^.*?\/(app\/test|test)\//, '$1/'); break; } }
  reds.push({ n: m[2], name: m[3], file }); }
if (only) { console.log([...new Set(reds.map((r) => r.file))].sort().join('\n')); } else {
  console.log(`ok ${ok}, red ${reds.length}, todo or skipped and not ok ${todo}`); const by = {}; for (const r of reds) (by[r.file] = by[r.file] || []).push(r);
  for (const f of Object.keys(by).sort()) { console.log(`${f}: ${by[f].length}`); for (const r of by[f]) console.log(`   ${r.n} ${r.name.slice(0, 150)}`); } }

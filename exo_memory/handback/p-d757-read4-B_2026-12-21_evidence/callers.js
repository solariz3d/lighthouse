// callers.js <tree> <gone-items.txt> — B's D757 read4: for each Rust item the diff removed, is it still defined,
// and is it named anywhere outside exo_memory (code, tests, ui, tools)? Read only.
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const [tree, list] = process.argv.slice(2);
const names = fs.readFileSync(list, 'utf8').split(/\r?\n/).filter(Boolean);
const grep = (args) => { try { return execFileSync('git', ['-C', tree, 'grep', '-n', ...args], { encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (e) { if (e.status === 1) return ''; throw e; } };
let stillDefined = 0, named = 0, clean = 0;
for (const n of names) {
  const def = grep(['-E', `(fn|const|static|struct|enum|type) ${n}\\b`, '--', 'consonance/src-tauri/src']).trim();
  const hits = grep(['-w', n, '--', '.', ':!exo_memory']).split('\n').filter(Boolean);
  if (def) { stillDefined++; console.log(`DEFINED  ${n}  (${def.split('\n').length} def)`); continue; }
  if (hits.length) { named++; console.log(`NAMED    ${n}  ${hits.length} hit(s)`); for (const h of hits.slice(0, 6)) console.log('    ' + h.slice(0, 200)); continue; }
  clean++;
}
console.log(`\nitems ${names.length}: still defined ${stillDefined}, gone but named ${named}, gone and unnamed ${clean}`);

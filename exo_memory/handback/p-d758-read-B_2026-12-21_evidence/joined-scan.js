// joined-scan.js <tree> <gone-items.txt> — the varied check: every tracked .rs/.js/.ts/.json/.html/.ps1 file outside exo_memory,
// with concat!("a", "b") pieces and JS 'a' + 'b' pieces joined, searched for each removed name. Read only.
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs'); const path = require('path');
const [tree, list] = process.argv.slice(2);
const names = fs.readFileSync(list, 'utf8').split(/\r?\n/).filter(Boolean);
const files = execFileSync('git', ['-C', tree, 'ls-files', '--', '.', ':!exo_memory'], { encoding: 'utf8', maxBuffer: 1 << 26 })
  .split('\n').filter((f) => /\.(rs|js|mjs|cjs|ts|json|html|ps1|toml)$/.test(f));
const hits = {}; let scanned = 0;
for (const f of files) {
  let t; try { t = fs.readFileSync(path.join(tree, f), 'utf8'); } catch { continue; }
  scanned++;
  const j = t.replace(/"\s*,\s*"/g, '').replace(/'\s*\+\s*'/g, '').replace(/"\s*\+\s*"/g, '');
  if (j === t) continue; // only files where a join changed something can hold a hit the plain grep missed
  for (const n of names) {
    const re = new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    const a = (t.match(re) || []).length, b = (j.match(re) || []).length;
    if (b > a) (hits[n] = hits[n] || []).push(`${f}: ${b - a} more after joining`);
  }
}
process.stdout.write(`files scanned ${scanned}\n` + (Object.keys(hits).length ? Object.entries(hits).map(([n, l]) => `${n}\n  ${l.join('\n  ')}`).join('\n') : 'no name appears only after joining') + '\n');

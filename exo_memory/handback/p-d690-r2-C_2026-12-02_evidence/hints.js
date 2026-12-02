// D690 R2: read every data/ai_hints.ini under an AC tracks folder (read-only) and report, per section kind, the files, keys and value ranges.
// No track names are printed. Run: node hints.js <content/tracks>
'use strict';
const fs = require('fs');
const path = require('path');
const root = process.argv[2];
const files = [];
(function walk(d, depth) {
  if (depth > 4) return;
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, depth + 1); else if (e.name.toLowerCase() === 'ai_hints.ini') files.push(p);
  }
})(root, 0);
const kinds = {};
for (const f of files) {
  let kind = null;
  const seen = new Set();
  for (const raw of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    const l = raw.replace(/;.*$/, '').trim();
    if (!l) continue;
    const s = /^\[([A-Za-z_]+?)_?(\d+)?\]$/.exec(l);
    if (s) { kind = s[1].toUpperCase(); const k = kinds[kind] || (kinds[kind] = { files: 0, sections: 0, keys: {} }); k.sections++; if (!seen.has(kind)) { k.files++; seen.add(kind); } continue; }
    const kv = /^([A-Za-z_]+)\s*=\s*(.*)$/.exec(l);
    if (!kv || !kind) continue;
    const key = kv[1].toUpperCase(), v = Number(kv[2]);
    const r = kinds[kind].keys[key] || (kinds[kind].keys[key] = { n: 0, min: Infinity, max: -Infinity, nonNum: 0 });
    r.n++;
    if (Number.isFinite(v)) { r.min = Math.min(r.min, v); r.max = Math.max(r.max, v); } else r.nonNum++;
  }
}
console.log(`${files.length} ai_hints.ini files`);
for (const [k, v] of Object.entries(kinds)) {
  console.log(`[${k}_n]  in ${v.files} files, ${v.sections} sections`);
  for (const [key, r] of Object.entries(v.keys)) console.log(`   ${key.padEnd(8)} n ${r.n}  range ${r.min} .. ${r.max}${r.nonNum ? `  (${r.nonNum} not numbers)` : ''}`);
}

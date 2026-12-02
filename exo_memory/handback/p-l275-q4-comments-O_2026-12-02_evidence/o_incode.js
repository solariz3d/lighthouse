// o_incode.js (scratch): the same patterns as o_find.js, read in the CODE (the file with comments stripped: strings, test
// names, identifiers), which a comments-only change cannot touch. Counts lines by category, and lists files.
//   usage: node o_incode.js <tree> <list-file> [--json out]
'use strict';
const fs = require('fs'), path = require('path');
const { strip, langOf } = require('./o_strip.js');
const CATS = {
  user: /\b(the user|the keeper|keeper|solariz\w*)\b/i,
  pronoun: /\b(he|his|him|himself)\b/,
  lapid: /\b(L|D)\d{2,4}[a-z]?\b/,
  roomword: /\b(pane [A-Z]|librarian|packet|hand-?backs?)\b/i,
  roompath: /exo_memory|handback\/|briefs\/|\blighthouse\b|C:\\\\?Consonance|Consonance-tools/i,
};
const [tree, list, ...flags] = process.argv.slice(2);
const files = fs.readFileSync(list, 'utf8').split('\n').filter(Boolean);
const tot = {}, rows = [];
for (const f of files) {
  const s = strip(fs.readFileSync(path.join(tree, f), 'utf8').split('\r\n').join('\n'), langOf(f));
  s.split('\n').forEach((l) => { const c = Object.keys(CATS).filter((k) => CATS[k].test(l)); if (!c.length) return; for (const k of c) tot[k] = (tot[k] || 0) + 1; rows.push({ f, cats: c, text: l.trim().slice(0, 200) }); });
}
const byFile = {}; for (const r of rows) byFile[r.f] = (byFile[r.f] || 0) + 1;
console.log(JSON.stringify({ codeLinesHit: rows.length, files: Object.keys(byFile).length, byCategory: tot }, null, 1));
const j = flags.indexOf('--json'); if (j >= 0) fs.writeFileSync(flags[j + 1], JSON.stringify(rows, null, 1));

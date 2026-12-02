// o_find.js (scratch): lists the comments in scope that carry a reference to the person, a room id or a room path.
//   usage: node o_find.js <tree> <list-file> [--json out] [--files]   (prints counts by category, and by file with --files)
'use strict';
const fs = require('fs'), path = require('path');
const { comments, langOf } = require('./o_strip.js');
const CATS = {
  user: /\b(the user|the keeper|keeper|solariz\w*|the person who (asked|made|uses)|the owner)\b/i,
  pronoun: /\b(he|his|him|himself)\b/i,
  said: /\b(he|she|they) (said|asked|wrote|typed|wanted|called|reported|found|noticed)\b|\bhis (word|words|ask|request|report|answer|catch|tracks?|eye|run|test|save|saves|machine|app|game|folder)\b/i,
  lapid: /\b(L|D|K)\d{2,4}[a-z]?\b/,
  roomword: /\b(pane|panes|seat|seats|chair|librarian|packet|hand-?backs?|the room|cycle \d+)\b/i,
  roompath: /exo_memory|handback\/|briefs\/|loop\/|\blighthouse\b|\bconsonance\b|C:\\\\?Consonance/i,
};
const [tree, list, ...flags] = process.argv.slice(2);
const files = fs.readFileSync(list, 'utf8').split('\n').filter(Boolean);
const tot = {}, byFile = {}, hits = [];
for (const f of files) {
  const t = fs.readFileSync(path.join(tree, f), 'utf8');
  for (const c of comments(t, langOf(f))) {
    const cats = Object.keys(CATS).filter((k) => CATS[k].test(c.text));
    if (!cats.length) continue;
    for (const k of cats) tot[k] = (tot[k] || 0) + 1;
    byFile[f] = (byFile[f] || 0) + 1;
    hits.push({ f, line: c.line, cats, text: c.text });
  }
}
console.log(JSON.stringify({ commentsHit: hits.length, filesHit: Object.keys(byFile).length, byCategory: tot }, null, 1));
if (flags.includes('--files')) for (const [f, k] of Object.entries(byFile).sort((a, b) => b[1] - a[1])) console.log(k, f);
const j = flags.indexOf('--json'); if (j >= 0) fs.writeFileSync(flags[j + 1], JSON.stringify(hits, null, 1));

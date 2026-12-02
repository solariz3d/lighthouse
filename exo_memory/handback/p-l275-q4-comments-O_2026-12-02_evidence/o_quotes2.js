// o_quotes.js (pane O, L275 Q4; scratch): his quotes that outlived their attribution. At <base>, every quoted fragment
// (10+ chars) in a comment whose preceding 160 chars name him (the user, his, he, him, the keeper, a message time) is taken
// as his words. Then every comment in <tree> is searched for any of those fragments (whitespace and comment markers
// joined across lines). A hit is a quote of his still in a comment.  usage: node o_quotes.js <tree> <base-dir> <list> [--json out]
'use strict';
const fs = require('fs'), path = require('path');
const { comments, langOf } = require('./o_strip.js');
const [tree, baseDir, list, ...flags] = process.argv.slice(2);
const files = fs.readFileSync(list, 'utf8').split('\n').filter(Boolean);
const flat = (t) => t.replace(/\r/g, '').replace(/\s*\n\s*(\*(?!\/)|\/\/\/?|#)?\s*/g, ' ').replace(/\s+/g, ' ');
// runs of adjacent comments (only whitespace between) joined, so an attribution split over two // lines is seen
const blocksOf = (t, lang) => { const b = []; for (const c of comments(t, lang)) { const p = b[b.length - 1]; if (p && /^\s*$/.test(t.slice(p.end, c.start))) { p.text += '\n' + c.text; p.end = c.end; } else b.push({ ...c }); } return b; };
const WHO = /\b(the user|his|he|him|the keeper|keeper)\b|\b\d{1,2}:\d\dZ?\b/i;
const frags = new Set();
for (const f of files) {
  const t = fs.readFileSync(path.join(baseDir, f), 'utf8');
  for (const c of blocksOf(t, langOf(f))) {
    const x = flat(c.text);
    for (const m of x.matchAll(/["“]([^"”]{10,})["”]/g)) if (WHO.test(x.slice(Math.max(0, m.index - 160), m.index))) frags.add(m[1].trim());
  }
}
const rows = [];
for (const f of files) {
  const t = fs.readFileSync(path.join(tree, f), 'utf8');
  for (const c of blocksOf(t, langOf(f))) { const x = flat(c.text); for (const q of frags) if (x.includes(q)) rows.push({ f, line: c.line, quote: q.slice(0, 140) }); }
}
console.log(JSON.stringify({ attributedQuotesAtBase: frags.size, stillInComments: rows.length, files: new Set(rows.map((r) => r.f)).size }));
for (const r of rows) console.log(r.f + ':' + r.line, '|', r.quote);
const j = flags.indexOf('--json'); if (j >= 0) fs.writeFileSync(flags[j + 1], JSON.stringify(rows, null, 1));

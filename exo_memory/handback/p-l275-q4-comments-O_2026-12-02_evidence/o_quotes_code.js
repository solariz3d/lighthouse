// o_quotes_code.js (pane O, L275 Q4b; scratch): his quotes OUTSIDE comments. Two nets:
//   A. every quote that base attributed to him in a COMMENT (as o_quotes2.js: the person named in the 160 chars before),
//      searched for in the code (comments stripped) of <tree>;
//   B. every quote in the CODE itself whose 160 chars before name him (the user, his, he, him, the keeper, a time).
// Prints file:line and the fragment; the reader judges app labels from his words.  usage: node o_quotes_code.js <tree> <base-dir> <list>
'use strict';
const fs = require('fs'), path = require('path');
const { comments, langOf } = require('./o_strip.js');
const [tree, baseDir, list] = process.argv.slice(2);
const files = fs.readFileSync(list, 'utf8').split('\n').filter(Boolean);
const WHO = /\b(the user|his|he|him|the keeper|keeper)\b|\b\d{1,2}:\d\dZ?\b/i;
const flat = (t) => t.replace(/\r/g, '').replace(/\s*\n\s*(\*(?!\/)|\/\/\/?|#)?\s*/g, ' ').replace(/\s+/g, ' ');
const blocksOf = (t, lang) => { const b = []; for (const c of comments(t, lang)) { const p = b[b.length - 1]; if (p && /^\s*$/.test(t.slice(p.end, c.start))) { p.text += '\n' + c.text; p.end = c.end; } else b.push({ ...c }); } return b; };
const frags = new Set();
for (const f of files) {
  const t = fs.readFileSync(path.join(baseDir, f), 'utf8');
  for (const c of blocksOf(t, langOf(f))) { const x = flat(c.text); for (const m of x.matchAll(/["“]([^"”]{10,})["”]/g)) if (WHO.test(x.slice(Math.max(0, m.index - 160), m.index))) frags.add(m[1].trim()); }
}
const out = new Set();
for (const f of files) {
  const t = fs.readFileSync(path.join(tree, f), 'utf8').split('\r\n').join('\n'), cs = comments(t, langOf(f));
  const inC = (k) => cs.some((c) => c.start <= k && k < c.end), lineOf = (k) => t.slice(0, k).split('\n').length;
  for (const q of frags) { let k = -1; while ((k = t.indexOf(q, k + 1)) >= 0) if (!inC(k)) out.add(`A ${f}:${lineOf(k)} | ${q.slice(0, 120)}`); }
  for (const m of t.matchAll(/\\?["“]([^"”\n\\]{10,})\\?["”]/g)) { if (inC(m.index)) continue; const pre = t.slice(Math.max(0, m.index - 160), m.index); const l = pre.lastIndexOf('\n'); if (WHO.test(pre.slice(l + 1)) && /\b(the user|the keeper)\b[^"'\n]{0,30}:\s*\\?$|\b\d{1,2}:\d\dZ?\b[^"'\n]{0,6}:?\s*\\?$/i.test(pre)) out.add(`B ${f}:${lineOf(m.index)} | ${m[1].slice(0, 120)}`); }
}
for (const r of [...out].sort()) console.log(r);
console.error('rows', out.size, 'attributed fragments at base', frags.size);

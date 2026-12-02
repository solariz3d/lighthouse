// o_quotes_ctx.js (pane O, L275 Q4d; scratch): for every quote base attributed to him that is still in a comment of <tree>
// and appears NOWHERE in the code (so it is not the app's own text), print the base's 140 chars before it: who said it.
//   usage: node o_quotes_ctx.js <tree> <base-dir> <list>
'use strict';
const fs = require('fs'), path = require('path');
const { comments, strip, langOf } = require('./o_strip.js');
const [tree, baseDir, list] = process.argv.slice(2);
const files = fs.readFileSync(list, 'utf8').split('\n').filter(Boolean);
const WHO = /\b(the user|his|he|him|the keeper|keeper)\b|\b\d{1,2}:\d\dZ?\b/i;
const flat = (t) => t.replace(/\r/g, '').replace(/\s*\n\s*(\*(?!\/)|\/\/\/?|#)?\s*/g, ' ').replace(/\s+/g, ' ');
const blocksOf = (t, lang) => { const b = []; for (const c of comments(t, lang)) { const p = b[b.length - 1]; if (p && /^\s*$/.test(t.slice(p.end, c.start))) { p.text += '\n' + c.text; p.end = c.end; } else b.push({ ...c }); } return b; };
const ctx = new Map();
for (const f of files) {
  const t = fs.readFileSync(path.join(baseDir, f), 'utf8');
  for (const c of blocksOf(t, langOf(f))) { const x = flat(c.text); for (const m of x.matchAll(/["“]([^"”]{10,})["”]/g)) { const pre = x.slice(Math.max(0, m.index - 140), m.index); if (WHO.test(pre) && !ctx.has(m[1].trim())) ctx.set(m[1].trim(), `${f}: …${pre}`); } }
}
let code = ''; const now = [];
for (const f of files) { const t = fs.readFileSync(path.join(tree, f), 'utf8').split('\r\n').join('\n'); code += strip(t, langOf(f)) + '\n'; for (const c of blocksOf(t, langOf(f))) now.push([f, c.line, flat(c.text)]); }
const seen = new Set();
for (const [q, where] of ctx) {
  if (code.includes(q.slice(0, 40))) continue;
  for (const [f, line, x] of now) if (x.includes(q) && !seen.has(q)) { seen.add(q); console.log(`== ${f}:${line} "${q.slice(0, 110)}"\n   base: ${where.slice(-200)}`); }
}
console.error('quotes attributed at base, still in a comment, not in code:', seen.size);

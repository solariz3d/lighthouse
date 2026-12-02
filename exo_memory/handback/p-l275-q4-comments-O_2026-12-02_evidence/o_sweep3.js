// o_sweep2.js (scratch): a second, wider sweep of the COMMENTS after the edits, for what o_find.js's patterns miss:
// his typing (lowercase informal words inside quotes), message times, pane letters, room ids of any shape, room paths,
// "his"/"he"/"him" anywhere. Prints each hit as file:line [kind] and the matched fragment only.
//   usage: node o_sweep2.js <tree> <list-file> [--json out]
'use strict';
const fs = require('fs'), path = require('path');
const { comments, langOf } = require('./o_strip.js');
const K = {
  informalQuote: /["“][^"”\n]{0,200}\b(i|im|dont|cant|doesnt|isnt|wont|didnt|wasnt|thats|lets|u|ur|pls|lol|gonna|wanna|kinda|idk|ok so|maybe)\b[^"”\n]{0,200}["”]/,
  msgTime: /\b(the user|his|he|keeper)\b[^.\n]{0,40}\b\d{1,2}:\d\d\b|\b\d{1,2}:\d\dZ?\b[^.\n]{0,6}["“]/i,
  person: /\b(the keeper|keeper|solariz\w*|his|him|himself|he)\b/,
  userHistory: /\bthe user\b[^.\n]{0,30}(\b20\d\d-\d\d-\d\d\b|asked|said|wanted|wrote|typed|reported|found|noticed|call\b|pick|rule|ruling|word|words|screenshot|drawing|track|tracks|saved|game|machine)/i,
  paneLetter: /\bpane [A-Z]\b|\b[A-Z]'s (read|build|score|probe|bench|measure|repair|call|row|plan)\b|\b(librarian|the chair|hand-?back|packet)\b/i,
  roomId: /\b[LD]\d{2,3}[a-z]?\b/,
  roomPath: /exo_memory|handback\/|briefs\/|\bloop\/|\blighthouse\b|Consonance|G:\\/i,
};
const [tree, list, ...flags] = process.argv.slice(2);
const files = fs.readFileSync(list, 'utf8').split('\n').filter(Boolean);
const rows = [], tot = {};
for (const f of files) {
  const t = fs.readFileSync(path.join(tree, f), 'utf8');
  const blocks = []; // runs of adjacent comments (only whitespace between) joined, so a phrase split over two // lines is one text
  for (const c of comments(t, langOf(f))) { const p = blocks[blocks.length - 1]; if (p && /^\s*$/.test(t.slice(p.end, c.start))) { p.text += '\n' + c.text; p.end = c.end; } else blocks.push({ ...c }); }
  for (const c of blocks) for (const [k, re] of Object.entries(K)) {
    const x = c.text.replace(/\r/g, '').replace(/\s*\n\s*(\*(?!\/)|\/\/\/?|#)?\s*/g, ' ');   // the comment's lines joined
    const m = re.exec(x); if (!m) continue;
    tot[k] = (tot[k] || 0) + 1; rows.push({ f, line: c.line, k, frag: x.slice(Math.max(0, m.index - 60), m.index + m[0].length + 60).replace(/\s+/g, ' ') });
  }
}
console.log(JSON.stringify(tot));
const j = flags.indexOf('--json'); if (j >= 0) fs.writeFileSync(flags[j + 1], JSON.stringify(rows, null, 1));

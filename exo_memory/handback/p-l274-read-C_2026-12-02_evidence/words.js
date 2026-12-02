// words.js <file>: pane C, L274 reader. The chair's chat words, case-insensitive, each counted two ways: as a substring (the chair's literal list)
// and as a whole word (letters on neither side). Whole-word hits are printed with context. A planted control line is checked first, so a pattern
// that cannot match is seen, not taken as a clean result.
'use strict';
const fs = require('fs');
const text = fs.readFileSync(process.argv[2], 'utf8').replace(/\r/g, '');
const lines = text.split('\n');
const WORDS = ['i think', 'rlly', 'tho', 'ye', 'lol', 'kinda', 'u', 'lmao', 'lmfao', 'bro', 'gonna', 'wanna', 'tbh', 'idk', 'imo', 'yeah', 'yep', 'nah', 'pls', 'cuz', 'goofy', 'kinda', 'sorta', 'ngl', 'fr', 'rn', 'doesnt', 'dont', 'cant', 'wont', 'isnt', 'thats', 'im', 'ive'];
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const whole = (w) => new RegExp(`(^|[^A-Za-z])${esc(w)}(?=$|[^A-Za-z])`, 'gi');
const CONTROL = 'i think it works tho, rlly, ye lol kinda u know, doesnt matter';
for (const w of [...new Set(WORDS)]) if (!whole(w).test(CONTROL) && ['i think', 'rlly', 'tho', 'ye', 'lol', 'kinda', 'u', 'doesnt'].includes(w)) console.log('CONTROL MISSED', w);
console.log('control checked');
for (const w of [...new Set(WORDS)]) {
  const sub = lines.filter((l) => l.toLowerCase().includes(w + (w === 'u' ? ' ' : ''))).length;
  const hits = [];
  lines.forEach((l, i) => { for (const m of l.matchAll(whole(w))) hits.push(`${i + 1}: …${l.slice(Math.max(0, m.index - 40), m.index + w.length + 40)}…`); });
  console.log(`== "${w}": substring lines ${sub}; whole-word hits ${hits.length}`);
  for (const h of hits.slice(0, 12)) console.log('   ' + h);
}

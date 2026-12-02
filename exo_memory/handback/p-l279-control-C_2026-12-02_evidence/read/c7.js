// c7.js: pane C, L279 read (C7). The diff's added lines and the commit message, against: a lap id (\bL\d{3}\b), "lap", his name, and every 5-word run of his
// quoted words at 05:29, 05:52, 05:54 and 05:56 (the brief's lines 124-129, only the text inside double quotes). Words lower-cased, punctuation dropped.
'use strict';
const fs = require('fs');
const src = fs.readFileSync('his_words_src.txt', 'utf8'), quotes = [...src.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
const words = (t) => t.toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean);
const grams = new Set(); for (const q of quotes) { const w = words(q); for (let i = 0; i + 5 <= w.length; i++) grams.add(w.slice(i, i + 5).join(' ')); }
const added = fs.readFileSync('diff.txt', 'utf8').split('\n').filter((l) => l.startsWith('+') && !l.startsWith('+++')).map((l) => l.slice(1));
const msg = fs.readFileSync('msg.txt', 'utf8').split('\n');
for (const [name, lines] of [['diff added lines', added], ['commit message', msg]]) {
  const lap = lines.filter((l) => /\bL\d{3}\b/.test(l)), lapWord = lines.filter((l) => /\blaps?\b/i.test(l)), nm = lines.filter((l) => /solariz|zach/i.test(l));
  const hits = []; lines.forEach((l, i) => { const w = words(l); for (let j = 0; j + 5 <= w.length; j++) { const g = w.slice(j, j + 5).join(' '); if (grams.has(g)) hits.push([i, g]); } });
  console.log(`${name}: ${lines.length} lines; lap id ${lap.length}; the word lap ${lapWord.length}${lapWord.length ? ' ' + JSON.stringify(lapWord.map((l) => l.trim().slice(0, 120))) : ''}; his name ${nm.length}; 5-word runs of his ${hits.length}${hits.length ? ' ' + JSON.stringify(hits) : ''}`);
}
console.log(`his quotes read: ${quotes.length}, 5-word runs: ${grams.size}`);

// ngram.js <his-quotes.txt> <changelog> <n>: pane C, L274 reader. His quoted words, as the room records them (one per line, collected by git grep from
// lines that attribute a quote to him), split into word runs of n; every run that also appears in the changelog (lower case, punctuation and digit
// grouping dropped) is printed with the changelog line and the quote it came from. A run of common words matches by chance, so each hit is read by
// hand, not counted as his. Control: the old changelog (98ff3b0) must show the quotes A removed.
'use strict';
const fs = require('fs');
const [QF, CF, NS] = process.argv.slice(2), N = Number(NS) || 5;
const norm = (s) => s.toLowerCase().replace(/[’']/g, '').replace(/(\d),(\d)/g, '$1$2').replace(/(\d)\s+m\b/g, '$1m').replace(/[^a-z0-9]+/g, ' ').trim();
const quotes = [...new Set(fs.readFileSync(QF, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l.split(/\s+/).length >= N))];
const lines = fs.readFileSync(CF, 'utf8').replace(/\r/g, '').split('\n').map((l, i) => ({ i: i + 1, t: ' ' + norm(l) + ' ' }));
const STOP = new Set(['the', 'a', 'an', 'of', 'to', 'and', 'in', 'on', 'it', 'is', 'that', 'this', 'for', 'at', 'as', 'be', 'with', 'or', 'so', 'if', 'by', 'its', 'not', 'are', 'was', 'from']);
const hits = new Map();
for (const q of quotes) {
  const w = norm(q).split(' ');
  for (let k = 0; k + N <= w.length; k++) {
    const run = w.slice(k, k + N);
    if (run.filter((x) => !STOP.has(x)).length < 3) continue;   // a run of mostly common words says nothing
    const key = ' ' + run.join(' ') + ' ';
    for (const l of lines) if (l.t.includes(key)) {
      const id = `${l.i}|${run.join(' ')}`;
      if (!hits.has(id)) hits.set(id, { line: l.i, run: run.join(' '), quote: q.slice(0, 160) });
    }
  }
}
const byLine = new Map();
for (const h of hits.values()) { const a = byLine.get(h.line) || []; a.push(h); byLine.set(h.line, a); }
console.log(`quotes ${quotes.length}; n ${N}; changelog lines hit ${byLine.size}`);
for (const [ln, hs] of [...byLine].sort((a, b) => a[0] - b[0])) {
  console.log(`:${ln}`);
  for (const h of hs.slice(0, 4)) console.log(`   "${h.run}"  <- "${h.quote}"`);
}

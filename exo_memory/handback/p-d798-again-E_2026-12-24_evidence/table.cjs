'use strict';
// every run in this folder as one table: each place, main's readings, the joined branch's, the gain, and how far each side moved between its own readings
const fs = require('fs'), dir = __dirname + '/', runs = fs.readdirSync(dir).filter((f) => /^(day|drive|walk|slow|night)\d-[AB]\.json$/.test(f)).map((f) => ({ g: f.match(/^[a-z]+/)[0], side: f.at(-6), f, r: JSON.parse(fs.readFileSync(dir + f, 'utf8')) }));
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : '-'), span = (a) => Math.max(...a) - Math.min(...a);
for (const g of [...new Set(runs.map((x) => x.g))]) {
  const of = runs.filter((x) => x.g === g), ids = [...new Set(of.flatMap((x) => x.r.spells.map((s) => s.id)))];
  console.log(`\n== ${g}: ${of[0].r.window}, ${of[0].r.clock}, slowed ${of[0].r.slow}; ${of.map((x) => x.f).join(' ')}`);
  for (const id of ids) {
    const s = { A: [], B: [] }; for (const x of of) for (const q of x.r.spells) if (q.id === id && q.frames) s[x.side].push(q); if (!s.A.length || !s.B.length) { console.log(`${id}: one side only`); continue; }
    const col = (k) => { const a = s.A.map((q) => q[k]), b = s.B.map((q) => q[k]); return `${k} ${a.map(f2).join(' ')} -> ${b.map(f2).join(' ')} (gain ${f2(mean(a) - mean(b))}, spread ${f2(Math.max(span(a), span(b)))})`; };
    console.log(`${id}\n   ${['median', 'low1', 'low01', 'longest', 'scriptOwn', 'card'].map(col).join('\n   ')}\n   draws ${s.A.map((q) => q.draws).join(' ')} -> ${s.B.map((q) => q.draws).join(' ')}; card load ${[...s.A, ...s.B].map((q) => (q.gpu ? q.gpu.load : '-')).join(' ')}; limit ${s.A[0].limit} -> ${s.B[0].limit}`);
  }
  for (const w of ['open', 'end']) for (const [n, get] of [['page', (m) => m.page.privateMB], ['drawing process', (m) => m.drawing.privateMB], ['card held', (m) => m.drawing.cardMB]]) console.log(`memory ${w}, ${n}, MB: ${of.filter((x) => x.side === 'A').map((x) => get(x.r.memory[w])).join(' ')} -> ${of.filter((x) => x.side === 'B').map((x) => get(x.r.memory[w])).join(' ')}`);
  console.log(`open, s: ${of.filter((x) => x.side === 'A').map((x) => (x.r.opened / 1000).toFixed(1)).join(' ')} -> ${of.filter((x) => x.side === 'B').map((x) => (x.r.opened / 1000).toFixed(1)).join(' ')}; faults ${of.map((x) => x.r.errors.length).join(' ')}`);
}

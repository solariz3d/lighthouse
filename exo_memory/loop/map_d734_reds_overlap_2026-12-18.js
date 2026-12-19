// For each positive: the hook's own word function, his content words, and the best 3-line window in each target file.
const fs = require('fs'), vm = require('vm');
const src = fs.readFileSync('C:/consonance-scratch/e-d734/recall-30525abce.js', 'utf8').split('\n');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(src.slice(59, 93).join('\n') + '\nthis.STOP=STOP;this.words=words;', ctx);
const msgs = JSON.parse(fs.readFileSync('C:/consonance-scratch/e-d734/messages.json', 'utf8'));
const R = 'C:/Users/nname/Desktop/lighthouse/exo_memory/';
const targets = {
  P1: ['librarian/core.md', 'librarian/2026-12-16.laptop.md'],
  P2: ['third_place/2026-09-15.md', 'journal/2026-12-16.md'],
  P3: ['journal/2026-12-16.md'],
  P4: ['third_place/to_the_librarian_small_core_2026-12-14.md', 'handback/p-libcore-review-B_2026-12-14.md', 'handback/p-libcore-review-O_2026-12-14.md', 'handback/p-libcore-review-C_2026-12-14.md'],
};
for (const m of msgs.filter((m) => targets[m.id])) {
  const his = [...new Set(ctx.words(m.text).filter((w) => !ctx.STOP.has(w)))];
  console.log(`${m.id}: ${his.length} content words`);
  for (const t of targets[m.id]) {
    const lines = fs.readFileSync(R + t, 'utf8').split('\n');
    let best = { n: 0, at: 0, hit: [] };
    for (let i = 0; i < lines.length; i++) {
      const w = new Set(ctx.words(lines.slice(i, i + 3).join(' ')));
      const hit = his.filter((x) => w.has(x));
      if (hit.length > best.n) best = { n: hit.length, at: i + 1, hit };
    }
    console.log(`  ${t}: best window :${best.at} shares ${best.n} [${best.hit.join(' ')}]`);
  }
}

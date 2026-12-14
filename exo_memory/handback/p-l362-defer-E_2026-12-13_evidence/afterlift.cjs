// L362 defer (E), condition (a): per launch, the Reflection Point's phase (pick runs: summary.reflect, after og opened; open and glide runs: the open phase,
// summary.open2), its intro-off time, and the frames after it: count, over 25 ms, over 50 ms, the worst. Run in the ev folder with a file prefix (defer2 or after).
const fs = require('fs'), pre = process.argv[2] || 'defer2';
for (const f of fs.readdirSync('.').filter((f) => new RegExp('^' + pre + '-(pick|open|glide)(60-\\d|U)\\.json$').test(f)).sort()) {
  const s = JSON.parse(fs.readFileSync(f)).summary, p = /pick/.test(f) ? s.reflect : s.open2;
  if (!p || !p.afterIntro) { console.log(f, 'NO PHASE'); continue; }
  console.log(f.padEnd(24), 'lift', s.items && s.items.introLiftS, '| intro off', p.introOffS, '| after: frames', p.afterIntro.frames, '>25ms', p.afterIntro.over25, '>50ms', p.afterIntro.over50, 'max', p.afterIntro.max);
}

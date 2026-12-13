// the hand-back's table, from the trace JSONs: node table.cjs <dir with the runs' .json>
const fs = require('fs'), path = require('path'), dir = process.argv[2] || '.';
const runs = ['before-cold1', 'after-cold1', 'before-cold2', 'after-cold2', 'before-fill', 'after-fill', 'before-warm', 'after-warm'];
for (const f of runs) {
  let j; try { j = require(path.resolve(dir, f + '.json')); } catch (e) { console.log(f, 'missing'); continue; }
  const s = j.summary, m = Object.fromEntries(j.marks.map((x) => [x[0], x[1]]));
  const row = (p) => { const ph = s[p]; return `max ${ph.max} | >25 ${ph.over25} >50 ${ph.over50} >100 ${ph.over100} | sync ${ph.pipeSyncTotal} | intro off ${ph.introOffS} s | after intro >25 ${ph.afterIntro ? ph.afterIntro.over25 : '-'} max ${ph.afterIntro ? ph.afterIntro.max : '-'}`; };
  const out = fs.existsSync(path.resolve(dir, f + '.out')) ? fs.readFileSync(path.resolve(dir, f + '.out'), 'utf8') : ''; console.log(`${f}: page errors ${(out.match(/errors (\d+)/) || [])[1]} (the run's own count, its .out)`);
  console.log(`  OPEN    ${row('open2')}`); console.log(`  CYCLE   max ${s.cycle.max} | >25 ${s.cycle.over25} >50 ${s.cycle.over50} | sync ${s.cycle.pipeSyncTotal}`); console.log(`  REFLECT ${row('reflect')}`);
  for (const p of ['open2', 'reflect']) { const a = p === 'open2' ? 0 : m.reflect;
    for (const w of s[p].worst.slice(0, 3)) { const pipes = j.syncAll.filter((x) => x.t >= a + w.atS * 1000 - 150 && x.t <= a + w.atS * 1000 + 20).map((x) => x.label.replace('renderPipeline_', ''));
      console.log(`    ${p} ${w.atS}s ${w.ms}ms steps ${JSON.stringify(w.steps)} tex ${w.texMB} | pipes ${JSON.stringify(pipes).slice(0, 170)} | ${(w.gpu || []).slice(0, 2).map((x) => x[0].replace(/^.*::/, '') + ' ' + x[1]).join(', ')}`); } }
}

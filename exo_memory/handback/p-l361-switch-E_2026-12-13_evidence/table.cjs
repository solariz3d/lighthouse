// the switch table, from the trace JSONs: node table.cjs <dir with the runs' .json>
const path = require('path'), dir = process.argv[2] || '.';
const runs = [['main 0c34de74c', 'before-settled'], ['main 0c34de74c', 'before2-settled'], ['main 0c34de74c', 'before3'], ['main 0c34de74c', 'before4'], ['main 0c34de74c, early', 'before2-early'],
  ['fix 967fd8960', 'after-settled'], ['fix 967fd8960', 'after-settled2'], ['fix 967fd8960', 'after-settled3'], ['fix 967fd8960, early', 'after-early']];
for (const [lab, f] of runs) {
  let j; try { j = require(path.resolve(dir, f + '.json')); } catch (e) { console.log(f, 'missing'); continue; }
  const s = j.summary, sw = s.sw.map((p) => `${p.max} ms, ${p.over25} over 25${p.worst[0] ? ' (worst at ' + p.worst[0].atS + ' s)' : ''}`);
  console.log(`${lab} [${f}]\n  SW1 ${sw[0]}\n  SW2 ${sw[1]}\n  SW3 ${sw[2]}\n  load: intro lets go at ${s.reflect.introOffS} s, worst frame under it ${s.reflect.max} ms at ${s.reflect.worst[0] && s.reflect.worst[0].atS} s`);
  for (const [k, p] of s.sw.entries()) for (const w of p.worst.slice(0, 2)) console.log(`    SW${k + 1} ${w.atS}s ${w.ms}ms ${w.cause} | fx ${JSON.stringify(w.fx || [])} | pipes ${JSON.stringify(w.pipes).slice(0, 120)} | ${(w.gpu || []).slice(0, 3).map((x) => x[0].replace(/^.*::/, '') + ' ' + x[1]).join(', ')}`);
}

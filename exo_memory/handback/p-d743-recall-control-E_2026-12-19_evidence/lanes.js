// D743 recall-control (E): where each target sits in the diagnostic pools, by lane, with D734's own TARGET/FILE rules (score.js :9-22, verbatim).
// A pool label path:line is read as the passage line..line+2 (the 3-line window D734's score.js :52 uses for a top3 row).
const fs = require('fs');
const src = fs.readFileSync(__dirname + '/../e-d734/replay/score.js', 'utf8').split('\n').slice(8, 22).join('\n');
const { TARGET, FILE } = new Function(src + '; return { TARGET, FILE };')();
const old = __dirname + '/../e-d743-recall-rerun-ev/diag/';
const lab = (l) => { const m = l.match(/^(.*\.md):(\d+)$/); return { path: m[1], s: +m[2], e: +m[2] + 2 }; };
const hits = (arr, rule) => arr.map((l, i) => [i + 1, l]).filter(([, l]) => rule && rule(lab(l))).map(([i, l]) => '#' + i + ' ' + l.replace(/^exo_memory\//, ''));
for (const id of ['P2', 'P3', 'P4', 'Q1']) {
  const d = JSON.parse(fs.readFileSync(`${__dirname}/diag/${id}.json`, 'utf8'));
  let same; try { same = JSON.stringify(JSON.parse(fs.readFileSync(old + id + '.json', 'utf8')).pool) === JSON.stringify(d.a); } catch (e) { same = 'err ' + e.message; }
  console.log(id, '| a', d.a.length, 'b', d.b.length, 'pool', d.pool.length, '| lane A == rerun pool:', same);
  console.log('   target  A:', hits(d.a, TARGET[id]).join(', ') || 'none', '| B:', hits(d.b, TARGET[id]).join(', ') || 'none');
  console.log('   file    A:', hits(d.a, FILE[id]).join(', ') || 'none', '| B:', hits(d.b, FILE[id]).join(', ') || 'none');
}

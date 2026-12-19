// D744 lane-reach (E): per message, over its N samples, where the target sits, with D734's TARGET/FILE rules (score.js :9-22,
// read verbatim as lanes.js does) and lanes.js's label reading unchanged (a label path:line is the passage line..line+2).
// Usage: node lanes744.js [diagDir] [ledger]   (default diag/ and data-D/recall_ledger.jsonl)
const fs = require('fs');
const src = fs.readFileSync(__dirname + '/../e-d734/replay/score.js', 'utf8').split('\n').slice(8, 22).join('\n');
const { TARGET, FILE } = new Function(src + '; return { TARGET, FILE };')();
const lab = (l) => { const m = l.match(/^(.*\.md):(\d+)$/); return { path: m[1], s: +m[2], e: +m[2] + 2 }; };
const dir = process.argv[2] || __dirname + '/diag';
const led = (() => { try { return fs.readFileSync(process.argv[3] || __dirname + '/data-D/recall_ledger.jsonl', 'utf8').trim().split('\n').map(JSON.parse); } catch (e) { return []; } })();
const out = { per: {}, reach: 0, samples: 0 };
for (const id of ['P2', 'P3', 'P4']) {
  const files = fs.readdirSync(dir).filter((f) => f.startsWith(id + '-') && f.endsWith('.json'));
  const r = { n: files.length, tA: 0, tB: 0, tPool: 0, fA: 0, fB: 0, fPool: 0, setsB: new Set(), listsB: new Set(), setsA: new Set(), nB: [], fileRanksB: [] };
  for (const f of files) {
    const d = JSON.parse(fs.readFileSync(dir + '/' + f, 'utf8'));
    const any = (arr, rule) => arr.some((l) => rule(lab(l)));
    const tA = any(d.a, TARGET[id]), tB = any(d.b, TARGET[id]);
    r.tA += tA; r.tB += tB; r.tPool += any(d.pool, TARGET[id]);
    r.fA += any(d.a, FILE[id]); r.fB += any(d.b, FILE[id]); r.fPool += any(d.pool, FILE[id]);
    d.b.forEach((l, i) => { if (FILE[id](lab(l))) r.fileRanksB.push(i + 1); });
    r.setsB.add(JSON.stringify([...d.b].sort())); r.listsB.add(JSON.stringify(d.b)); r.setsA.add(JSON.stringify(d.a)); r.nB.push(d.b.length);
  }
  const rows = led.filter((x) => (x.reason || '').startsWith('diag') && x.scout && r.n && true);
  out.per[id] = { N: r.n, target_pool: r.tPool, target_A: r.tA, target_B: r.tB, file_pool: r.fPool, file_A: r.fA, file_B: r.fB,
    distinct_B_sets: r.setsB.size, distinct_B_ordered: r.listsB.size, distinct_A: r.setsA.size, laneB_len: [Math.min(...r.nB), Math.max(...r.nB)], file_ranks_B: r.fileRanksB.sort((a, b) => a - b) };
  out.reach += r.tPool; out.samples += r.n;
}
// The scout, from the ledger rows in order (P2's N, then P3's, then P4's, as run744.js fires them).
const sc = led.map((x) => x.scout || {});
out.scout = { rows: led.length, status: {}, verdict: {}, distinct_words_sha: new Set(sc.map((s) => s.words_sha256)).size, n_words: [Math.min(...sc.map((s) => s.n_words)), Math.max(...sc.map((s) => s.n_words))], ms: [Math.min(...sc.map((s) => s.ms)), Math.max(...sc.map((s) => s.ms))] };
for (const s of sc) { out.scout.status[s.status] = (out.scout.status[s.status] || 0) + 1; out.scout.verdict[s.verdict || '(blank)'] = (out.scout.verdict[s.verdict || '(blank)'] || 0) + 1; }
console.log(JSON.stringify(out, null, 1));

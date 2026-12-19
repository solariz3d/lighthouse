// D743 recall-control (E): score743.js unchanged but for its output names, and the ledger row count checked against the messages.
// D743 recall-rerun (E): score742.js unchanged but for its output names.
// D742 recall-control (pane E): D734's score.js rules unchanged (TARGET, FILE, passages, verdict), over out-A only, with the reader's row.
'use strict';
const fs = require('fs'), path = require('path');
const HERE = __dirname; const RUN = process.argv[2] || HERE;   // RUN: the folder holding out-A/ and data-A/ (D734's replay folder, to check the scorer)
const src = fs.readFileSync(path.join(HERE, '..', 'e-d734', 'replay', 'score.js'), 'utf8');
// take the rule block (cover .. verdict) verbatim from D734's scorer
const a = src.indexOf('const cover ='), b = src.indexOf("const ids =");
const { passages, verdict } = new Function('fs', 'path', src.slice(a, b) + '; return { passages, verdict };')(fs, path);
const ids = ['P1', 'P2', 'P3', 'P4', 'Q1', 'Q2', 'Q3', 'Q4'];
const msgs = JSON.parse(fs.readFileSync(path.join(HERE, 'messages.json'), 'utf8'));
const led = fs.readFileSync(path.join(RUN, 'data-A', 'recall_ledger.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
if (led.length !== msgs.length) throw new Error('ledger rows ' + led.length + ' != messages ' + msgs.length);
const rows = [];
for (const id of ids) {
  const ps = passages(path.join(RUN, 'out-A', `${id}.out`));
  const L = led[msgs.findIndex((m) => m.id === id)] || {};
  rows.push({ id, verdict: verdict(id, ps), picks: ps.map((p) => `${p.path.replace(/^exo_memory\//, '')}:${p.s}-${p.e}`), reason: L.reason, n_files: L.n_files, n_pool: L.n_candidates, reader: L.reader });
}
fs.writeFileSync(path.join(HERE, RUN === HERE ? 'score743c.json' : 'score743c-check.json'), JSON.stringify(rows, null, 1));
for (const r of rows) console.log(r.id, '|', r.verdict.rank, r.verdict.result, '| n', r.verdict.n, '|', r.reason, '| files', r.n_files, 'pool', r.n_pool, '| reader', r.reader && `${r.reader.status} ${r.reader.ms}ms named ${r.reader.named} dropped ${r.reader.dropped} tok ${r.reader.tokens && JSON.stringify(r.reader.tokens)} $${r.reader.cost_usd}`, '\n   ', r.picks.join(', '));

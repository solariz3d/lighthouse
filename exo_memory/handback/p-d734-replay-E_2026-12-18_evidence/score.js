// D734 replay (pane E): score the outputs by the first control's rules (../rules.md, written before the first replay), unchanged.
// A passage line in the hook's output is "- <path>:<s>[-<e>]". Rank = its place in the printed order (1..3), "-" when absent.
'use strict';
const fs = require('fs');
const path = require('path');
const HERE = __dirname;
const E = path.dirname(HERE);

const cover = (p, file, line) => p.path === file && p.s <= line && line <= p.e;
const overlap = (p, file, a, b) => p.path === file && p.s <= b && a <= p.e;
const TARGET = {
  P1: (p) => cover(p, 'exo_memory/librarian/2026-12-16.laptop.md', 112) || cover(p, 'exo_memory/librarian/core.md', 8),
  P2: (p) => overlap(p, 'exo_memory/third_place/2026-09-15.md', 166, 185) || cover(p, 'exo_memory/journal/2026-12-16.md', 3),
  P3: (p) => cover(p, 'exo_memory/journal/2026-12-16.md', 3),
  P4: (p) => /^exo_memory\/handback\/p-libcore-review-.*_2026-12-14\.md$/.test(p.path) || p.path === 'exo_memory/third_place/to_the_librarian_small_core_2026-12-14.md',
};
const FILE = {   // same file, any line: the file-only reading, reported, not counted
  P1: (p) => ['exo_memory/librarian/2026-12-16.laptop.md', 'exo_memory/librarian/core.md'].includes(p.path),
  P2: (p) => ['exo_memory/third_place/2026-09-15.md', 'exo_memory/journal/2026-12-16.md'].includes(p.path),
  P3: (p) => p.path === 'exo_memory/journal/2026-12-16.md',
  P4: TARGET.P4,
};

function passages(file) {
  const t = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const ps = [];
  for (const l of t.split('\n')) {
    const m = /^- (\S+?):(\d+)(?:-(\d+))?$/.exec(l);
    if (m) ps.push({ path: m[1], s: +m[2], e: +(m[3] || m[2]) });
  }
  return ps;
}
function verdict(id, ps) {
  if (id.startsWith('Q')) return { n: ps.length, rank: '-', result: ps.length <= 1 ? 'pass' : `FAIL (${ps.length} passages)` };
  const i = ps.findIndex(TARGET[id]);
  const fi = ps.findIndex(FILE[id]);
  return { n: ps.length, rank: i >= 0 ? i + 1 : '-', result: i >= 0 ? 'HIT' : (fi >= 0 ? 'MISS (file-only at rank ' + (fi + 1) + ')' : 'MISS') };
}

const ids = ['P1', 'P2', 'P3', 'P4', 'Q1', 'Q2', 'Q3', 'Q4'];
const rows = [];
// The diagnostic's ledger: one row per message, in run order; top3 holds every chosen passage there (the widened slice).
const diag = fs.readFileSync(path.join(HERE, 'data-D', 'recall_ledger.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const msgs = JSON.parse(fs.readFileSync(path.join(E, 'messages.json'), 'utf8'));
for (const id of ids) {
  const old = passages(path.join(E, 'out', `${id}.out`));
  const a = passages(path.join(HERE, 'out-A', `${id}.out`));
  const b = passages(path.join(HERE, 'out-B', `${id}.out`));
  const d = diag[msgs.findIndex((m) => m.id === id)];
  let dr = '-';
  if (id.startsWith('P') && d) {
    const k = d.top3.findIndex((t) => TARGET[id]({ path: t.path, s: t.line, e: t.line + 2 }));
    const kf = d.top3.findIndex((t) => FILE[id]({ path: t.path }));
    dr = k >= 0 ? `${k + 1} of ${d.top3.length}` : (kf >= 0 ? `file-only ${kf + 1} of ${d.top3.length}` : `absent of ${d.top3.length}`);
  }
  rows.push({ id, old: verdict(id, old), A: verdict(id, a), B: verdict(id, b), diag: dr,
    topA: a.map((p) => `${p.path.replace(/^exo_memory\//, '')}:${p.s}-${p.e}`), topB: b.map((p) => `${p.path.replace(/^exo_memory\//, '')}:${p.s}-${p.e}`),
    diagReason: d && d.reason, diagNfiles: d && d.n_files });
}
fs.writeFileSync(path.join(HERE, 'score.json'), JSON.stringify(rows, null, 1));
for (const r of rows) console.log(r.id, '| old', r.old.rank, r.old.result, '| A', r.A.rank, r.A.result, '| B', r.B.rank, r.B.result, '| diag', r.diag, '| files', r.diagNfiles, '\n   A:', r.topA.join(', '), '\n   B:', r.topB.join(', '));

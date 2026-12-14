// A L365 7b-0: SCORE one layout's read against the measured corpus (src/doc/corpus.json), and print the layout's own make-up.
//   node score.cjs <reads dir> <read file name without .read.json> <corpus.json> [label]
// The read is made by tools/read_track.cjs with READ_PROFILE=1 (the corpus's own reader); the per-word measures are made by tools/corpus.cjs's build()
// run on this ONE layout, so a word is measured exactly as the corpus measured it. Output: one JSON line (numbers and the label only).
// THE RULE (research/t180_real_track_research_2026-12-14.md, "The scoring rule"): for every word class the layout uses (3 words or more) and every
// quantity (length, radius, heading, width, bank, climb angle, climb height), the layout's MEDIAN lies inside the corpus's p10-p90 for that class;
// every jump's gap and drop lie inside the corpus's; no run-to-run transition is one the corpus never saw; the lap length lies among the real layouts'.
'use strict';
const fs = require('fs'), path = require('path'), C = require('./tools/corpus.cjs');
const [dir, file, corpusPath, label] = process.argv.slice(2);
if (!dir || !file || !corpusPath) { console.error('usage: node score.cjs <reads dir> <name> <corpus.json> [label]'); process.exit(2); }
const corpus = JSON.parse(fs.readFileSync(corpusPath, 'utf8'));
C.LAYOUTS.length = 0; C.LAYOUTS.push([file, label || 'layout']);
const one = C.build(dir), r = JSON.parse(fs.readFileSync(path.join(dir, file + '.read.json'), 'utf8'));
const Q = ['length_m', 'radius_m', 'heading_deg', 'width_m', 'bank_deg', 'climb_deg', 'climb_m'];
const rows = [], out = [];
for (const [k, v] of Object.entries(one.classes)) {
  const ref = corpus.classes[k]; if (!ref) { out.push(`${k}: a class the corpus does not have`); continue; }
  if (k === 'jump') { for (const q of ['gap_m', 'drop_m']) { const a = v[q], b = ref[q]; const ok = a.p10 >= b.p10 && a.p90 <= b.p90; rows.push([k, q, a.p50, b.p10, b.p90, ok]); if (!ok) out.push(`jump ${q}: ${a.p10}..${a.p90} outside ${b.p10}..${b.p90} (n ${v.n})`); } continue; }
  if (v.n < 3) continue;
  for (const q of Q) { const a = v[q], b = ref[q]; if (!a || !b) continue; const ok = a.p50 >= b.p10 && a.p50 <= b.p90; rows.push([k, q, a.p50, b.p10, b.p90, ok]); if (!ok) out.push(`${k} ${q}: median ${a.p50} outside ${b.p10}..${b.p90} (n ${v.n})`); }
}
const unseen = [];
for (const [from, t] of Object.entries(one.transitions)) for (const [to, n] of Object.entries(t.counts)) { const p = ((corpus.transitions[from] || {}).p || {})[to] || 0; if (p === 0) unseen.push(`${from}>${to} x${n}`); }
// the make-up: each class's share of the lap by LENGTH (the corpus counts words; a designer lays metres), the jumps, the height range, the width
const share = {}; let tot = 0; const WORD = /^(flat|bowl\+?|pipe\+?)-(straight|sweep[LR]|turn[LR]|tight[LR])(\/up|\/down)?(\^wall|\^inv)?$/;
const shape = {}, slope = {};
for (const w of r.text) { const len = w.to - w.from + 4; const m = WORD.exec(w.w); const k = /^JUMP/.test(w.w) ? 'jump' : !m ? 'other' : m[4] === '^inv' ? 'inversion' : m[4] === '^wall' ? 'wall-ride' : m[2].replace(/[LR]$/, '');
  share[k] = (share[k] || 0) + len; tot += len; if (m) { const s = m[1].replace('+', ''); shape[s] = (shape[s] || 0) + len; const sl = m[3] ? m[3].slice(1) : 'level'; slope[sl] = (slope[sl] || 0) + len; } }
const pc = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, +(100 * v / tot).toFixed(1)]));
const S = r.stations.filter((s) => s.c), ys = S.map((s) => s.c[1]), ws = S.map((s) => s.width).filter(Number.isFinite).sort((a, b) => a - b);
const jumps = r.stations.filter((s) => s.jump).map((s) => [Math.round(s.gap_m), Math.round(s.drop_m)]);
const lens = corpus.layouts.map((l) => l.readM).sort((a, b) => a - b);
const runMax = (k) => { const R = one.runs[k]; return R && R.length_m ? R.length_m.p90 : null; };
console.log(JSON.stringify({ label: label || 'layout', end: r.end, walked_m: r.walked_m, words: r.text.length, counted: one.layouts[0].words,
  lengthAmongReal: r.walked_m >= lens[0] && r.walked_m <= lens[lens.length - 1], checks: rows.length, outside: out.length, outsideList: out, unseenTransitions: unseen,
  sharePct: pc(share), shapePct: pc(shape), slopePct: pc(slope), jumps, heightRange_m: +(Math.max(...ys) - Math.min(...ys)).toFixed(0), width_p10_50_90: [0.1, 0.5, 0.9].map((q) => ws[Math.floor(q * (ws.length - 1))]),
  cornersTight: one.corners.tight ? { n: one.corners.tight.n, len: one.corners.tight.length_m, head: one.corners.tight.heading_deg } : null,
  straightRun: one.runs.straight ? one.runs.straight.length_m : null, classN: Object.fromEntries(Object.entries(one.classes).map(([k, v]) => [k, v.n])) }));

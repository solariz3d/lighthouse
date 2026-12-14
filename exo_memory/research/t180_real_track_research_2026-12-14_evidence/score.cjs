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
// TEST 6 (addendum 4, 2026-12-14): the lap's make-up, which the class medians of test 1 cannot see. Each figure is held inside the real layouts' min-max.
//   share by LENGTH of each of the four level classes (straight, sweep, turn, tight), in % of the lap;
//   straightOver224: the share of the lap that lies in straight RUNS longer than 224 m (the corpus's p90 of a straight run); longestStraight in m;
//   hardPct: tight + wall-ride + inversion together (a layout with many wall-rides has fewer plain tight corners);
//   heightRange in m, and per km of lap; kvRms: the RMS of the vertical curvature d(atan(grade))/ds in 1/m, as the builder's findings §7g took it
const klassOf = (w) => { const m = WORD.exec(w.w); return /^JUMP/.test(w.w) ? 'jump' : !m ? 'other' : m[4] === '^inv' ? 'inversion' : m[4] === '^wall' ? 'wall-ride' : m[2].replace(/[LR]$/, ''); };
let run = 0, longRun = 0, over = 0; const flush = () => { if (run > 224) over += run; if (run > longRun) longRun = run; run = 0; };
for (const w of r.text) { if (klassOf(w) === 'straight') run += w.to - w.from + 4; else flush(); } flush();
const G = r.stations.filter((s) => s.c && !s.jump && !s.junction && s.grade != null), kv = [];
for (let i = 1; i < G.length - 1; i++) { const ds = G[i + 1].d - G[i - 1].d; if (ds > 0 && ds <= 16) kv.push((Math.atan(G[i + 1].grade / 100) - Math.atan(G[i - 1].grade / 100)) / ds); }
const kvMean = kv.reduce((a, v) => a + v, 0) / (kv.length || 1), kvRms = Math.sqrt(kv.reduce((a, v) => a + (v - kvMean) ** 2, 0) / (kv.length || 1));
const hr = Math.max(...ys) - Math.min(...ys), sp = pc(share);
const six = { straightPct: sp.straight || 0, sweepPct: sp.sweep || 0, turnPct: sp.turn || 0, tightPct: sp.tight || 0, hardPct: +((sp.tight || 0) + (sp['wall-ride'] || 0) + (sp.inversion || 0)).toFixed(1), straightOver224Pct: +(100 * over / tot).toFixed(1), longestStraight_m: longRun,
  heightRange_m: +hr.toFixed(0), heightPerKm: +(hr / (r.walked_m / 1000)).toFixed(1), kvRms: +kvRms.toExponential(2) };
// TEST 5: per class, the share of this layout's WORDS outside the corpus's p10-p90 on radius, width and bank (each word measured as corpus.cjs measures it)
const St = r.stations.filter((x) => x.c && !x.jump && !x.junction), byD = new Map(St.map((x) => [x.d, x])), medOf = (a) => C.pct(a, 0.5), five = {};
for (const w of r.text) { const k = klassOf(w); if (k === 'jump' || k === 'other' || !corpus.classes[k]) continue; const st = []; for (let d = w.from; d <= w.to; d += 1) { const x = byD.get(d); if (x) st.push(x); } if (!st.length) continue;
  const ks = st.filter((x) => x.k != null), v = { radius_m: ks.length ? medOf(ks.map((x) => 1 / Math.max(Math.abs(x.k), 1e-9))) : NaN, width_m: medOf(st.map((x) => x.width)), bank_deg: medOf(st.map((x) => x.up)) };
  const f = five[k] = five[k] || { n: 0, radius_m: 0, width_m: 0, bank_deg: 0 }; f.n++;
  for (const q of ['radius_m', 'width_m', 'bank_deg']) { const b = corpus.classes[k][q]; if (b && Number.isFinite(v[q]) && (v[q] < b.p10 || v[q] > b.p90)) f[q]++; } }
const fivePct = Object.fromEntries(Object.entries(five).map(([k, f]) => [k, { n: f.n, radius: k === 'straight' ? null : +(100 * f.radius_m / f.n).toFixed(0), width: +(100 * f.width_m / f.n).toFixed(0), bank: +(100 * f.bank_deg / f.n).toFixed(0) }]));
// with a 5th argument (a file of the REAL layouts' output lines from this script), each figure is held inside their min-max
let test6 = null; const realFile = process.argv[6];
if (realFile) { const real = fs.readFileSync(realFile, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((x) => x.end === 'closed' && x.six && x.inBand !== false);
  test6 = {}; for (const k of Object.keys(six)) { const v = real.map((x) => +x.six[k]), lo = Math.min(...v), hi = Math.max(...v); test6[k] = { value: +six[k], min: lo, max: hi, ok: +six[k] >= lo && +six[k] <= hi }; }
  const rj = real.flatMap((x) => x.jumps || []), gaps = rj.map((j) => j[0]), drops = rj.map((j) => j[1]);   // TEST 2, as revised: a jump inside the REAL jumps' min-max
  const jumpsOutsideReal = rj.length ? jumps.filter((j) => j[0] < Math.min(...gaps) || j[0] > Math.max(...gaps) || j[1] < Math.min(...drops) || j[1] > Math.max(...drops)) : [];
  test6.outside = Object.entries(test6).filter(([, t]) => t && t.ok === false).map(([k]) => k); test6.realLayouts = real.length; test6.jumpsOutsideReal = jumpsOutsideReal; test6.realJumps = rj.length ? { n: rj.length, gap: [Math.min(...gaps), Math.max(...gaps)], drop: [Math.min(...drops), Math.max(...drops)] } : null; }
console.log(JSON.stringify({ label: label || 'layout', end: r.end, walked_m: r.walked_m, words: r.text.length, counted: one.layouts[0].words, six, test6, fivePct,
  lengthAmongReal: r.walked_m >= lens[0] && r.walked_m <= lens[lens.length - 1], checks: rows.length, outside: out.length, outsideList: out, unseenTransitions: unseen,
  sharePct: pc(share), shapePct: pc(shape), slopePct: pc(slope), jumps, heightRange_m: +(Math.max(...ys) - Math.min(...ys)).toFixed(0), width_p10_50_90: [0.1, 0.5, 0.9].map((q) => ws[Math.floor(q * (ws.length - 1))]),
  cornersTight: one.corners.tight ? { n: one.corners.tight.n, len: one.corners.tight.length_m, head: one.corners.tight.heading_deg } : null,
  straightRun: one.runs.straight ? one.runs.straight.length_m : null, classN: Object.fromEntries(Object.entries(one.classes).map(([k, v]) => [k, v.n])) }));

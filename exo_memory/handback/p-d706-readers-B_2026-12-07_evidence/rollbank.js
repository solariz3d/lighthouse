// rollbank.js (pane B, D706; rewritten on D from p-l296-landing-B section 16.3-16.4 and section 19.7 row 5, L's rollbank.js
// ddf60ffa086ca548 not being on D).
//   table: the road's own roll by row: the median roll of the frames with all four wheels loaded (every lk over 0) and |steer| <= 0.2,
//          in 10-row bins (rows 10b .. 10b+9), from the records given (section 16.4: runs 10, 10b and 11). Written as JSON. A bin of
//          fewer than MIN_N (5) frames is left out (test706.js: with every bin kept, two of run 11's passes read 8-10 deg over
//          section 16.3's figures, from bins of 3-4 frames at rows 5560-5609; from 5 to 20 frames the result is the same).
//   score: per jump pass (rec706.js passes(); touchdown as flt.js), over touchdown + 0.2 .. + 2.0 s: max |roll - road| (road = the
//          table's bin at the frame's row; frames on a row with no bin are counted, not scored) and max |roll|. Row 5 registers
//          <= 25 deg / <= 45 deg. roll - road is not wrapped (a car upside down reads past 180, as section 16.3's 197.4).
// No positions are printed. usage: node rollbank.js table <out.json> <profile csv> <rec dir> [<rec dir> ...]
//                               node rollbank.js score <table.json> <profile csv> <rec dir> [top row 5502] [car 1]
'use strict';
const fs = require('fs');
const R = require('./rec706.js');
const [cmd, tbl, prof, ...rest] = process.argv.slice(2);
const STEER_MAX = 0.2, BIN = 10, MIN_N = 5, W0 = 0.2, W1 = 2.0;
if (!['table', 'score'].includes(cmd) || !tbl || !prof || !rest.length) throw new Error('usage: node rollbank.js table <out.json> <profile> <rec dir>... | score <table.json> <profile> <rec dir> [top] [car]');
const P = R.readProfile(prof);
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; };
const f = (x, d = 1, w = 7) => (Number.isFinite(x) ? x.toFixed(d) : 'na').padStart(w);
if (cmd === 'table') {
  const bins = {};
  for (const dir of rest) for (const q of R.placeAll(R.readRecord(dir), P)) {
    if (!Number.isFinite(q.row) || !q.lk.every((v) => v > 0) || !(Math.abs(q.steer) <= STEER_MAX) || !Number.isFinite(q.roll)) continue;
    const b = Math.floor(q.row / BIN) * BIN; (bins[b] = bins[b] || []).push(q.roll);
  }
  const out = { bin: BIN, steerMax: STEER_MAX, minN: MIN_N, from: rest.length, rows: {} };
  for (const b of Object.keys(bins).map(Number).sort((x, y) => x - y)) if (bins[b].length >= MIN_N) out.rows[b] = { roll: +med(bins[b]).toFixed(3), n: bins[b].length };
  fs.writeFileSync(tbl, JSON.stringify(out) + '\n');
  console.log(`table of ${Object.keys(out.rows).length} bins from ${rest.length} records -> ${tbl}`);
  console.log('bin centre  roll  (rows 5550-5769)');
  for (let b = 5550; b < 5770; b += BIN) if (out.rows[b]) console.log(`${String(b + BIN / 2).padStart(10)} ${f(out.rows[b].roll)}  n ${out.rows[b].n}`);
} else {
  const T = JSON.parse(fs.readFileSync(tbl, 'utf8')), [dir, topA = '5502', car = '1'] = rest, top = +topA;
  const F = R.placeAll(R.readRecord(dir, car), P);
  console.log(`${F.length} frames of car ${car}; top row ${top}; window +${W0} .. +${W1} s; table ${tbl} (${Object.keys(T.rows).length} bins)`);
  console.log('pass  t touch   frames  no bin  max|roll-road|  at +s   max|roll|  at +s');
  R.passes(F, P, top).forEach((p, n) => {
    if (p.td < 0) { console.log(`${String(n + 1).padStart(4)}  no touchdown found`); return; }
    const t0 = F[p.td].t; let nf = 0, nb = 0, mr = -1, mrt = NaN, ma = -1, mat = NaN;
    for (let k = p.td; k < F.length && F[k].t <= t0 + W1; k++) {
      const q = F[k]; if (q.t < t0 + W0) continue; nf++;
      if (Math.abs(q.roll) > ma) { ma = Math.abs(q.roll); mat = q.t - t0; }
      const b = T.rows[Math.floor(q.row / T.bin) * T.bin];
      if (!b) { nb++; continue; }
      const d = Math.abs(q.roll - b.roll); if (d > mr) { mr = d; mrt = q.t - t0; }
    }
    console.log(`${String(n + 1).padStart(4)} ${f(t0, 3, 9)} ${String(nf).padStart(7)} ${String(nb).padStart(7)} ${f(mr, 1, 14)} ${f(mrt, 2, 7)} ${f(ma, 1, 10)} ${f(mat, 2, 7)}`);
  });
}

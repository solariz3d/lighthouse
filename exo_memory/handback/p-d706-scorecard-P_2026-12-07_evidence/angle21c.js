'use strict';
// angle21c.js (pane P, D706): where the car slides and he does not. For one lap window of car 1, per TH row: his lap A's slip angle
// (ref_rows.tsv, scratch) against the car's frames on that row (mode 1, on the ground), and per section and his corners:
// - his rows without a slide: |beta| under HIS (default SL, 15 deg, section 37's slide line) and not in the air;
// - on those rows, the car's time sliding (|beta| >= SL), s; its time-weighted mean |beta| there and his;
// - the excess, deg*s: the integral of (car |beta| - his |beta|) over the car's sliding frames on those rows;
// - the row where the car's median |beta| is largest there, and that angle; the rows where the car's median is a slide and his is not.
// Prints rows, seconds, degrees and km/h only; never a position.
// usage: [SL=15] [HIS=SL] node angle21c.js <ref_rows.tsv> <car rec dir> <label> <t0> <t1>   (the window [t0, t1) in the record's seconds)
const fs = require('fs'), path = require('path');
const [refF, dir, label, t0s, t1s] = process.argv.slice(2);
if (!(t1s > '')) { console.error('usage: [SL=15] [HIS=SL] node angle21c.js <ref_rows.tsv> <car rec dir> <label> <t0> <t1>'); process.exit(2); }
const T0 = +t0s, T1 = +t1s, SL = +(process.env.SL || 15), HIS = +(process.env.HIS || SL), N = 9629;
if (!(T1 > T0)) { console.error('the window is empty'); process.exit(2); }
const wrap = (d) => ((d + 540) % 360) - 180;
const med = (a) => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); const n = s.length; return n ? (n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };
// his lap A
const H = new Map();
for (const l of fs.readFileSync(refF, 'utf8').split(/\r?\n/)) { const c = l.split('\t'); if (c[0] !== 'A') continue; H.set(+c[1], { v: +c[4], b: +c[5], air: +c[12] }); }
if (!H.size) { console.error('no rows in ' + refF); process.exit(2); }
// the car
let ix = null; const F = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), r: g('p205'), m: g('p209'), kmh: g('kmh'), b: wrap(g('vdir') - g('hdg')),
    gnd: g('ground') > -0.5 && [0, 1, 2, 3].filter((k) => g('st' + k) > 0.012).length >= 3 });
}
if (!ix) { console.error('no cols_S header in ' + dir); process.exit(2); }
F.sort((a, b) => a.t - b.t); for (let i = 0; i < F.length; i++) F[i].dt = i + 1 < F.length ? Math.min(F[i + 1].t - F[i].t, 0.05) : 0;
const W = F.filter((q) => q.t >= T0 && q.t < T1 && q.m === 1 && q.gnd && q.r >= 1 && q.r <= N);
const byRow = new Map(); for (const q of W) { if (!byRow.has(q.r)) byRow.set(q.r, []); byRow.get(q.r).push(q); }
const rowsIn = (a, b) => { const o = []; if (a <= b) for (let r = a; r < b; r++) o.push(r); else { for (let r = a; r <= N; r++) o.push(r); for (let r = 1; r < b; r++) o.push(r); } return o; };
const calm = (h) => h && !h.air && Math.abs(h.b) < HIS;
function win(a, b) {
  const R = rowsIn(a, b); let calmRows = 0, carRows = 0, tSl = 0, tAll = 0, bc = 0, bh = 0, ex = 0, kmh = 0; const both = []; let peak = { r: '-', b: -Infinity };
  for (const r of R) { const h = H.get(r); if (!calm(h)) continue; calmRows++; const a = byRow.get(r); if (!a || !a.length) continue; carRows++;
    for (const q of a) { const cb = Math.abs(q.b); tAll += q.dt; bc += cb * q.dt; bh += Math.abs(h.b) * q.dt;
      if (cb >= SL) { tSl += q.dt; ex += (cb - Math.abs(h.b)) * q.dt; kmh += q.kmh * q.dt; } }
    const mb = med(a.map((q) => Math.abs(q.b))); if (mb > peak.b) peak = { r, b: mb, h: Math.abs(h.b) }; if (mb >= SL) both.push(r); }
  // the rows where the car's median is a slide and his is not, as runs of consecutive rows
  const runs = []; for (const r of both) { const last = runs[runs.length - 1]; if (last && (r === last[1] + 1 || (last[1] === N && r === 1))) last[1] = r; else runs.push([r, r]); }
  return { calmRows, carRows, tSl, tAll, bc: tAll ? bc / tAll : NaN, bh: tAll ? bh / tAll : NaN, ex, kmh: tSl ? kmh / tSl : NaN, peak, rowsSl: both.length,
    runs: runs.sort((x, y) => (y[1] - y[0]) - (x[1] - x[0])).slice(0, 3) };
}
const SEC = [[9150, 200], [200, 1650], [1650, 2000], [2000, 2200], [2200, 2700], [2700, 3100], [3100, 3450], [3450, 3700], [3700, 4050], [4050, 4450], [4450, 4750], [4750, 4980], [4980, 5200], [5200, 5502], [5502, 5700], [5700, 6250], [6250, 6800], [6800, 7230], [7230, 7700], [7700, 8100], [8100, 8400], [8400, 9150]];
const COR = [['BusStop', 1921, 2409], ['Chicane', 3446, 3924], ['CupCorner', 7182, 7619], ['CupExit', 7628, 7816]];
const f1 = (x) => (Number.isFinite(x) ? x.toFixed(1) : '-'), f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : '-');
const rowsSeen = new Set(W.map((q) => q.r)).size, lap = win(1, N + 1);
console.log(`${label}: window ${T0.toFixed(3)}-${T1.toFixed(3)} s (${(T1 - T0).toFixed(3)} s); ${W.length} ground frames in mode 1 on ${rowsSeen} of ${N} rows; slide line ${SL} deg; his rows counted without a slide under ${HIS} deg`);
console.log(`the lap: his rows without a slide ${lap.calmRows}, the car on ${lap.carRows} of them; there the car slides ${f2(lap.tSl)} s of ${f2(lap.tAll)} s; mean |beta| car ${f1(lap.bc)} / his ${f1(lap.bh)} deg; excess ${f1(lap.ex)} deg*s; rows where its median is a slide ${lap.rowsSl}`);
const head = '| where (rows) | his rows without a slide (the car on) | car sliding there, s | mean |beta| car / his, deg | excess deg*s | car km/h while sliding there | its worst row: car / his median |beta| | rows where its median slides | longest runs of those rows |';
const out = (lab, w) => `| ${lab} | ${w.calmRows} (${w.carRows}) | ${f2(w.tSl)} | ${f1(w.bc)} / ${f1(w.bh)} | ${f1(w.ex)} | ${f1(w.kmh)} | ${w.peak.r}: ${f1(w.peak.b)} / ${f1(w.peak.h)} | ${w.rowsSl} | ${w.runs.map((x) => `${x[0]}-${x[1]}`).join(', ') || '-'} |`;
console.log('\nby section\n' + head + '\n|' + '---|'.repeat(9));
const S = SEC.map(([a, b], i) => ({ i: i + 1, a, b, w: win(a, b) }));
for (const s of S) console.log(out(`${s.i} (${s.a}-${s.b})`, s.w));
console.log('\nhis corners\n' + head + '\n|' + '---|'.repeat(9));
for (const [n, a, b] of COR) console.log(out(`${n} (${a}-${b})`, win(a, b)));
console.log('\nranked by the car\'s sliding time where he does not slide\n| rank | section | s | excess deg*s | mean |beta| car / his |');
S.slice().sort((x, y) => y.w.tSl - x.w.tSl).forEach((s, k) => console.log(`| ${k + 1} | ${s.i} | ${f2(s.w.tSl)} | ${f1(s.w.ex)} | ${f1(s.w.bc)} / ${f1(s.w.bh)} |`));
console.log(`\ncheck: the sections' sliding times sum to ${f2(S.reduce((u, s) => u + s.w.tSl, 0))} s against the lap's ${f2(lap.tSl)} s; excess ${f1(S.reduce((u, s) => u + s.w.ex, 0))} against ${f1(lap.ex)}`);
console.log('TSV\t' + label + '\t' + S.map((s) => [s.i, s.w.tSl.toFixed(3), s.w.ex.toFixed(1), s.w.bc.toFixed(2), s.w.bh.toFixed(2)].join(':')).join('\t'));

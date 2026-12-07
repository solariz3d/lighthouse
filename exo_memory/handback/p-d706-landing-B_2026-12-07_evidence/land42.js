// land42.js (pane B, D706, A's section 4.2): per jump pass, the state at touchdown (the law's offset 206 and the roll) set against the
// slip after it, and A's section 4.4 falsifier scored as written. Read only; no position is printed.
//   touchdown : B's rec706.js passes() (the first frame with a wheel loaded after the jump's flight), as A's runout.js and summary.js
//   206       : the law's signed offset from its own line at the touchdown frame, m (published as self.pubOffset in every car read)
//   roll      : the record's roll at the touchdown frame, deg (as A's section 2.2; the road has no bins at rows 5500-5540 and reads
//               -0.4 to -0.2 at 5543-5556)
//   slip      : hdg - vdir, wrapped, deg (A's summary.js); "slip +0.4" is the nearest frame to touchdown + 0.4 s; "first >15" is the
//               first frame in (td, td + 0.4] with |slip| over 15
//   |203|     : the most the written steer (203) reaches in (td, td + 0.4], the landing recovery's output
//   brake     : the most the written brake (202) reaches in [td, td + 0.25]
//   max slip 2: max |slip| over [td, td + 2.0] and when, for context
// A's falsifier (p-d706-tumble-A section 4.4, as written):
//   F-a: "A pass that touches down 1.5 m or more off the law's line, with written steer within +-0.05 through +0.4 s, and still passes
//         15 deg of slip by +0.4 s."
//   F-b: "a pass that touches down within 0.7 m and 13 deg of roll, under the same recovery, and passes 15 deg by +0.4 s."
//   Either refutes the steer as the driver of pass 1's slide.
// usage: node land42.js <profile csv> <label>=<rec dir> [<label>=<rec dir> ...]   (top row 5502, car 1)
'use strict';
const fs = require('fs'), path = require('path');
const R = require('C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d706-readers-B_2026-12-07_evidence/rec706.js');
const [prof, ...runs] = process.argv.slice(2);
if (!prof || !runs.length) throw new Error('usage: node land42.js <profile csv> <label>=<rec dir> ...');
const TOP = 5502, W = 0.4, WB = 0.25, W2 = 2.0;
const COLS = ['t', 'car', 'x', 'y', 'z', 'kmh', 'steer', 'coll', 'lk0', 'lk1', 'lk2', 'lk3', 'hdg', 'vdir', 'pitch', 'roll', 'p202', 'p203', 'p206', 'p209'];
const P = R.readProfile(prof);
const wrap = (a) => ((a + 540) % 360) - 180;
const fx = (x, d, w) => (Number.isFinite(x) ? x.toFixed(d) : 'na').padStart(w);
function load(dir) {
  let ix = null; const F = [];
  for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort())
    for (const line of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
      const c = line.split('\t');
      if (c[0] === 'H' && c[1] === 'cols_S') {
        ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; });
        const miss = COLS.filter((k) => !(k in ix)); if (miss.length) throw new Error(`${f}: no column ${miss.join(', ')}`);
        continue;
      }
      if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue;
      const q = {}; for (const k of COLS) { const v = c[ix[k]]; q[k] = v === undefined || v === '' || v === 'na' ? NaN : +v; }
      q.lk = [q.lk0, q.lk1, q.lk2, q.lk3]; F.push(q);
    }
  if (!F.length) throw new Error('no A lines for car 1 in ' + dir);
  F.sort((a, b) => a.t - b.t);
  return R.placeAll(F, P) || F;
}
const all = [];
console.log('run      pass  t td     row     km/h   206 m  roll  mode | slip +0.4  first>15  max|203|  brake | max slip 2.0 at  | F-a F-b');
for (const arg of runs) {
  const j = arg.indexOf('='), label = arg.slice(0, j), dir = arg.slice(j + 1);
  const F = load(dir);
  R.passes(F, P, TOP).forEach((p, n) => {
    if (p.td < 0) { console.log(`${label.padEnd(8)} ${String(n + 1).padStart(4)}  no touchdown found`); return; }
    const td = F[p.td], t0 = td.t;
    let f15 = NaN, m203 = 0, mb = 0, ms2 = 0, ms2t = NaN;
    for (let k = p.td; k < F.length && F[k].t <= t0 + W2 + 1e-9; k++) {
      const q = F[k], dt = q.t - t0, s = Math.abs(wrap(q.hdg - q.vdir));
      if (dt > 0 && dt <= W + 1e-9) { if (isNaN(f15) && s > 15) f15 = dt; m203 = Math.max(m203, Math.abs(q.p203)); }
      if (dt <= WB + 1e-9) mb = Math.max(mb, q.p202);
      if (s > ms2) { ms2 = s; ms2t = dt; }
    }
    const q4 = F[R.at(F, t0 + W)], s4 = Math.abs(q4.t - (t0 + W)) <= 0.03 ? wrap(q4.hdg - q4.vdir) : NaN;
    const off = Math.abs(td.p206), roll = Math.abs(td.roll), slid = !isNaN(f15);
    const Fa = off >= 1.5 && m203 <= 0.05 && slid, Fb = off <= 0.7 && roll <= 13 && slid;
    all.push({ label, n: n + 1, off, roll, slid, s4, m203, Fa, Fb });
    console.log(`${label.padEnd(8)} ${String(n + 1).padStart(4)} ${fx(t0, 3, 9)} ${fx(td.row, 1, 7)} ${fx(td.kmh, 0, 6)} ${fx(td.p206, 2, 7)} ${fx(td.roll, 1, 6)} ${fx(td.p209, 0, 4)} |` +
      ` ${fx(s4, 1, 9)} ${isNaN(f15) ? '   never' : fx(f15, 2, 8)} ${fx(m203, 3, 9)} ${fx(mb, 2, 6)} | ${fx(ms2, 1, 8)} ${fx(ms2t, 2, 5)}   |  ${Fa ? 'FIRE' : ' -  '} ${Fb ? 'FIRE' : ' -  '}`);
  });
}
const grp = (name, f) => { const g = all.filter(f), s = g.filter((x) => x.slid).length; console.log(`${name.padEnd(44)} ${String(g.length).padStart(3)} passes, ${s} past 15 deg by +0.4 s`); };
console.log('');
grp('|206| >= 1.5 m at touchdown', (x) => x.off >= 1.5);
grp('|206| 0.7-1.5 m', (x) => x.off > 0.7 && x.off < 1.5);
grp('|206| <= 0.7 m', (x) => x.off <= 0.7);
grp('|206| <= 0.7 m and |roll| <= 13 deg (F-b set)', (x) => x.off <= 0.7 && x.roll <= 13);
grp('|roll| > 13 deg at touchdown', (x) => x.roll > 13);
grp('|roll| <= 13 deg', (x) => x.roll <= 13);
grp('|206| >= 1.5 m and max|203| <= 0.05 (F-a set)', (x) => x.off >= 1.5 && x.m203 <= 0.05);
console.log(`\nF-a fires on ${all.filter((x) => x.Fa).length} of ${all.length} passes; F-b fires on ${all.filter((x) => x.Fb).length} of ${all.length}`);

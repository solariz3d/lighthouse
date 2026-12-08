'use strict';
// f1rows.js (scratch, a reading after F1 scored, not a bar): F1's frames at 250-320 km/h, per record, tau_beta and the mean beta at
// |r| < 0.05 (the angle held with no turn), in row windows: rows < 200, 200-280, 280-400, and the drift part 211's median |211|.
// Rows, angles, rates and counts only.
const path = require('path');
const { readRec } = require('./recread');
const Fz = require('./falsify');
const P1 = process.argv[2];
const RECS = ['car23', 'car23b', 'car23c', 'car23d-000', 'car23d-010', 'car23d-020', 'car23e-055', 'car23e-070', 'car23e-085', 'car23f-a', 'car23f-b'];
const W = [[0, 200], [200, 280], [280, 400]];
const f3 = (x) => (Number.isFinite(x) ? x.toFixed(3) : '-'), f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : '-');
console.log('record: per row window (rows < 200 | 200-280 | 280-400): tau_beta s (frames, of them |r| >= 0.2) ; mean beta deg at |r| < 0.05 ; median |211|');
for (const r of RECS) {
  const F = readRec(path.join(P1, r, 'rec'), '1', ['t', 'kmh', 'hdg', 'vdir', 'clutch', 'p209', 'p205', 'p211', 'st0', 'st1', 'st2', 'st3'])
    .map((q) => ({ t: q.t, kmh: q.kmh, hdg: q.hdg, vdir: q.vdir, clutch: q.clutch, m: q.p209, row: q.p205, d: q.p211, ld: [0, 1, 2, 3].filter((k) => q['st' + k] > 0.012).length }));
  const S = Fz.passes(F, Fz.f1Keep).flatMap(Fz.rates).filter(Fz.f1Use).filter((q) => Fz.bandOf(q.kmh) === 3);
  const cells = W.map(([a, b]) => {
    const B = S.filter((q) => q.row >= a && q.row < b);
    const z = B.filter((q) => Math.abs(q.r) < 0.05), turn = B.filter((q) => Math.abs(q.r) >= 0.2).length;
    const ds = B.map((q) => Math.abs(q.d)).filter(Number.isFinite).sort((x, y) => x - y);
    return `${f3(Fz.tauOf(B))} (${B.length}, ${turn}) ; ${f2(z.reduce((s, q) => s + q.beta, 0) / z.length * 180 / Math.PI)} ; ${f3(ds[ds.length >> 1])}`;
  });
  console.log(`${r}: ${cells.join(' | ')}`);
}

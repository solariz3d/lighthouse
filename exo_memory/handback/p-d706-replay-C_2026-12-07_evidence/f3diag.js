'use strict';
// f3diag.js (scratch, a reading, not a bar): car 0's pressed frames (clutch <= 0.5) in car0a and car0c2 by speed band, at each of F3''s
// filters in turn, and their rows. Counts and rows only.
const path = require('path');
const { readRec } = require('./recread');
const Fz = require('./falsify');
const P1 = process.argv[2];
for (const name of ['car0a', 'car0c2']) {
  const F = readRec(path.join(P1, name, 'rec'), '0', ['t', 'kmh', 'hdg', 'vdir', 'clutch', 'brake', 'gas', 'p205', 'st0', 'st1', 'st2', 'st3'])
    .map((q) => ({ ...q, row: q.p205, ld: [0, 1, 2, 3].filter((k) => q['st' + k] > 0.012).length }));
  const pr = F.filter((q) => q.clutch <= 0.5);
  const by = (A) => Fz.BANDS.map((b, k) => A.filter((q) => Fz.bandOf(q.kmh) === k).length).join('/');
  const rows = (A) => { const r = A.map((q) => q.row).filter(Number.isFinite).sort((a, b) => a - b); return r.length ? `${r[0]}..${r[r.length - 1]} (median ${r[r.length >> 1]})` : '-'; };
  console.log(`${name} pressed frames by band 20-80/80-150/150-250/250-320/320+ and below 20:`);
  console.log(`  all ${by(pr)} (<20: ${pr.filter((q) => q.kmh < 20).length}); rows ${rows(pr.filter((q) => q.kmh >= 80))} at >= 80 km/h`);
  const l4 = pr.filter((q) => q.ld === 4); console.log(`  four loaded ${by(l4)}`);
  const nb = l4.filter((q) => q.brake <= 0.05); console.log(`  and brake <= 0.05 ${by(nb)}`);
  const U = Fz.passes(F, Fz.f3Keep).flatMap(Fz.rates).filter((q) => q.clutch <= 0.5);
  console.log(`  and windows inside a pass ${by(U)}`);
  console.log(`  and |rdot| <= 0.5 ${by(U.filter((q) => Math.abs(q.rdot) <= 0.5))}; and |r| >= 0.1 ${by(U.filter((q) => Math.abs(q.rdot) <= 0.5 && Math.abs(q.r) >= 0.1))}`);
}

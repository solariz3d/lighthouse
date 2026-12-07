'use strict';
// ext23b.js (pane B, D706, car23c's registration p-d706-car23-B section 9.2): car23b's passes over rows 140-370 on the line (209 = 1),
// from E's record, car 1, as P's m23b.js finds them (consecutive frames under 0.1 s apart, reaching row 250). Per frame: t, row (205),
// km/h, 203, 206, 211, 213, the yaw and course rates (rad/s, hdg and vdir over +-0.05 s, as P's line23.js) and the signed slip
// (hdg - vdir, deg). Numbers and rows only: no position is read out or written. Writes <out>.json.
//   node ext23b.js <rec dir> <out.json>
const fs = require('fs'), path = require('path');
const [dir, out] = process.argv.slice(2);
if (!out) { console.error('usage: node ext23b.js <rec dir> <out.json>'); process.exit(2); }
let ix = null; const F = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), m: g('p209'), r: g('p205'), kmh: g('kmh'), u: g('p203'), o: g('p206'), d: g('p211'), ff: g('p213'), hdg: g('hdg'), vdir: g('vdir'),
    ld: [0, 1, 2, 3].filter((k) => g('st' + k) > 0.012).length });
}
if (!F.length) throw new Error('no car 1 frames');
const wrap = (a) => ((a + 540) % 360) - 180, D = Math.PI / 180;
const bs = (t) => { let lo = 0, hi = F.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (F[m].t <= t) lo = m; else hi = m - 1; } return F[lo]; };
const rate = (t, k) => { const a = bs(t - 0.05), b = bs(t + 0.05); return b.t > a.t ? wrap(b[k] - a[k]) * D / (b.t - a.t) : NaN; };
const inW = (q) => q.m === 1 && q.r >= 140 && q.r <= 370;
const P = [];
for (let i = 0; i < F.length; i++) if (inW(F[i]) && !(i > 0 && inW(F[i - 1]) && F[i].t - F[i - 1].t < 0.1)) {
  let k = i; while (k + 1 < F.length && inW(F[k + 1]) && F[k + 1].t - F[k].t < 0.1) k++;
  if (F[k].r >= 250) P.push(F.slice(i, k + 1).map((q) => ({ t: q.t, r: q.r, kmh: q.kmh, u: q.u, o: q.o, d: q.d, ff: q.ff, yaw: rate(q.t, 'hdg'), crs: rate(q.t, 'vdir'), slip: wrap(q.hdg - q.vdir), ld: q.ld })));
  i = k;
}
const dts = []; for (const W of P) for (let j = 1; j < W.length; j++) dts.push(W[j].t - W[j - 1].t);
dts.sort((a, b) => a - b);
fs.writeFileSync(out, JSON.stringify(P));
console.log(`car 1: ${F.length} frames; ${P.length} passes over rows 140-370 reaching row 250; frame step median ${dts[dts.length >> 1].toFixed(4)} s; rows per pass ${P.map((W) => W[0].r + '-' + W[W.length - 1].r).join(' ')}`);

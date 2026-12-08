// line23.js (pane P, D706): one car's line loop at a row window, per 0.05 s: speed, 206 (the offset from the line, m), 203 (the column),
// 211, the column's line part 203 - 211 (car23: 211 carries u - u_line, B car23 section 5.1), the yaw rate and the course rate (rad/s,
// +-0.05 s), the slip and the loaded tyres; 213 (car23b: the yaw law's feed-forward column, B car23 section 6.1). Numbers and rows only; no position printed.
// usage: CAR=1 FROM=t0 [TO=t1] WIN=a-b node line23.js <rec dir>
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2], CAR = process.env.CAR || '1', [ra, rb] = (process.env.WIN || '180-340').split('-').map(Number);
const t0 = +(process.env.FROM || 0), t1 = +(process.env.TO || 1e9);
let ix = null; const F = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== CAR) continue; const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), r: g('p205'), o: g('p206'), kmh: g('kmh'), u: g('p203'), d: g('p211'), ff: g('p213'), hdg: g('hdg'), vdir: g('vdir'), ld: [0, 1, 2, 3].filter((k) => g('st' + k) > 0.012).length });
}
const wrap = (a) => ((a + 540) % 360) - 180, D = Math.PI / 180;
const bs = (t) => { let lo = 0, hi = F.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (F[m].t <= t) lo = m; else hi = m - 1; } return F[lo]; };
const rate = (t, k) => { const a = bs(t - 0.05), b = bs(t + 0.05); return b.t > a.t ? wrap(b[k] - a[k]) * D / (b.t - a.t) : NaN; };
const i0 = F.findIndex((q) => q.t >= t0 && q.t <= t1 && q.r >= ra && q.r <= rb); if (i0 < 0) throw new Error('window not found');
let next = F[i0].t; const f = (x, n = 2) => (x >= 0 ? ' ' : '') + x.toFixed(n);
for (let i = i0; i < F.length && F[i].r >= ra - 5 && F[i].r <= rb && F[i].t <= t1; i++) { const q = F[i]; if (q.t < next) continue; next = q.t + 0.05;
  console.log(`t ${q.t.toFixed(2)} row ${q.r.toFixed(0).padStart(4)} ${q.kmh.toFixed(0)} km/h 206 ${f(q.o)} m | 203 ${f(q.u, 3)} 211 ${f(q.d, 3)} line part ${f(q.u - q.d, 3)} 213 ${f(q.ff, 3)} | yaw ${f(rate(q.t, 'hdg'))} course ${f(rate(q.t, 'vdir'))} | slip ${Math.abs(wrap(q.hdg - q.vdir)).toFixed(0)} tyres ${q.ld}`); }

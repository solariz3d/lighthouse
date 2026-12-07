// plant0a.js (pane P, D706): car 0's steady-column plant at any speed, and the circle (the chair's 12:49:10Z order; R5 reads only
// 150-300 km/h, where car0a never drove). Read only; rates and rows, no positions. A lines of car 0.
//   usage: node plant0a.js <rec dir>
// Per stretch t0:t1: the mean of 203, 207, km/h, the course rate (d vdir/dt over the stretch's frames, rad/s, + = vdir increasing),
// the heading rate likewise, and the radius v / rate. Then the steady-column fit at 30-300 km/h, as R5's but wider.
'use strict';
const fs = require('fs'), path = require('path');
const [dir] = process.argv.slice(2);
let ix = null, ixE = null; const F = [], C = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] === 'H' && c[1] === 'cols_E') { ixE = {}; c[2].split(',').forEach((k, j) => { ixE[k] = j + 1; }); continue; }
  if (c[0] === 'E' && ixE && c[ixE.car] === '0' && c[ixE.kind] === 'collision') { C.push(+c[ixE.t]); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '0') continue;
  const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), kmh: g('kmh'), hdg: g('hdg'), vdir: g('vdir'), steer: g('steer'), w203: g('p203'), w207: g('p207'), r: g('p205'), o: g('p206'), m: g('p209'), st: [0, 1, 2, 3].map((k) => g('st' + k)) });
}
F.sort((a, b) => a.t - b.t);
const wrap = (a) => ((a + 540) % 360) - 180, D = Math.PI / 180;
function stretch(t0, t1) {
  const W = F.filter((q) => q.t >= t0 && q.t <= t1); if (W.length < 2) return null;
  let dv = 0, dh = 0; for (let j = 1; j < W.length; j++) { dv += wrap(W[j].vdir - W[j - 1].vdir); dh += wrap(W[j].hdg - W[j - 1].hdg); }
  const T = W[W.length - 1].t - W[0].t, m = (k) => W.reduce((a, q) => a + q[k], 0) / W.length;
  const rc = dv * D / T, v = m('kmh') / 3.6;
  return { n: W.length, u: m('w203'), ask: m('w207'), steer: m('steer'), kmh: m('kmh'), rc, rh: dh * D / T, R: v / Math.abs(rc), row0: W[0].r, row1: W[W.length - 1].r, o0: W[0].o, o1: W[W.length - 1].o };
}
for (const [a, b] of (process.env.ST || '14:21,60:100,195:225,285:320').split(',').map((s) => s.split(':').map(Number))) {
  const s = stretch(a, b); if (!s) { console.log(`t ${a}-${b}: no frames`); continue; }
  console.log(`t ${a}-${b}: ${s.n} frames; 203 ${s.u.toFixed(3)}, game steer ${s.steer.toFixed(1)}, 207 ask ${s.ask.toFixed(3)} rad/s, ${s.kmh.toFixed(0)} km/h; ` +
    `course rate ${s.rc.toFixed(3)} rad/s, heading rate ${s.rh.toFixed(3)}; radius ${s.R.toFixed(0)} m; rate / 203 = ${(s.rc / s.u).toFixed(2)}; rows ${s.row0.toFixed(0)} -> ${s.row1.toFixed(0)}, 206 ${s.o0.toFixed(1)} -> ${s.o1.toFixed(1)}`);
}
// the steady-column fit, 30-300 km/h, ground, 203 within 0.02 over 0.3 s, |203| >= 0.01; the rate over +-0.05 s
const at = (t) => { let lo = 0, hi = F.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (F[m].t < t) lo = m + 1; else hi = m; } return F[lo]; };
const pts = [];
for (let j = 0; j < F.length; j++) { const q = F[j]; if (q.m !== 1 || q.kmh < 30 || q.kmh > 300 || !q.st.every((v) => v > 0.012) || Math.abs(q.w203) < 0.01) continue;
  let ok = true; for (let k = j; k >= 0 && F[k].t >= q.t - 0.3; k--) if (Math.abs(F[k].w203 - q.w203) > 0.02) { ok = false; break; } if (!ok) continue;
  const a = at(q.t - 0.05), b = at(q.t + 0.05); if (b.t <= a.t) continue; pts.push([q.w203, wrap(b.vdir - a.vdir) * D / (b.t - a.t), q.kmh]); }
for (const [lo, hi] of [[30, 80], [80, 150], [150, 300]]) { const P = pts.filter((p) => p[2] >= lo && p[2] < hi); if (!P.length) { console.log(`fit ${lo}-${hi} km/h: no frames`); continue; }
  const K = P.reduce((a, [u, r]) => a + u * r, 0) / P.reduce((a, [u]) => a + u * u, 0), us = P.map((p) => p[0]).sort((x, y) => x - y);
  console.log(`fit ${lo}-${hi} km/h: ${P.length} frames, 203 p10/p50/p90 ${us[Math.floor(P.length * 0.1)].toFixed(2)}/${us[P.length >> 1].toFixed(2)}/${us[Math.floor(P.length * 0.9)].toFixed(2)}; K through 0 = ${K.toFixed(2)} rad/s per unit`); }
const buckets = {}; for (const t of C) { const b = Math.floor(t / 30) * 30; buckets[b] = (buckets[b] || 0) + 1; }
console.log(`collision events of car 0 by 30 s: ${Object.entries(buckets).map(([k, v]) => `${k}: ${v}`).join(', ')}`);

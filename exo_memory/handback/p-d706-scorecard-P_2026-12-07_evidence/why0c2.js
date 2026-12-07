// why0c2.js (pane P, D706): car0c2's mechanism, from car 0's A lines. Read only; numbers and rows, no positions.
//   (1) the plant: yaw rate and course rate (+-0.05 s) per unit column (203) on grip frames (all four loaded, |slip| < 15 deg,
//       209 1 or 6), by speed band, at the lag tau (0-0.6 s) that fits best: gain through 0 and its correlation. The law assumes
//       K_HAT -2.0 (course rate per unit column).
//   (2) the loop on the line (209 = 1, all four loaded, over 100 km/h): the period of 203's swings (sign changes about its mean
//       over 3 s), the lag of the course rate behind the ask (207) and of the yaw rate behind 203, by cross-correlation (the ask and the course rate share a sign; 203 and the yaw rate are opposite, K < 0).
//   (3) R6: sign flips of 203 between frames with |203| > 0.5 within 2 s, above 100 km/h, with the loaded tyres at each.
//   (4) the clutch: the game's clutch column, and what the law sent (B's driver: 0 where his press bin >= 0.5 and the brake is 0,
//       else 1), by row.
//   (5) crash starts: a spin (|slip| > 90 deg) or the tyres unloaded 0.2 s, on the line (209 = 1), and collision events; the first
//       frame of each, with the 5 s before it (203's range, the yaw rate, 206).
// usage: CAR=0 node why0c2.js <rec dir> <car dir>
'use strict';
const fs = require('fs'), path = require('path');
const [dir, carDir] = process.argv.slice(2), CAR = process.env.CAR || '0';
let ix = null, ixE = null; const F = [], C = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] === 'H' && c[1] === 'cols_E') { ixE = {}; c[2].split(',').forEach((k, j) => { ixE[k] = j + 1; }); continue; }
  if (c[0] === 'E' && ixE && c[ixE.car] === CAR && c[ixE.kind] === 'collision') { C.push({ t: +c[ixE.t], info: c[ixE.info] }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== CAR) continue;
  const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), m: g('p209'), r: g('p205'), o: g('p206'), kmh: g('kmh'), br: g('brake'), cl: g('clutch'), u: g('p203'), ask: g('p207'),
    w202: g('p202'), hdg: g('hdg'), vdir: g('vdir'), ld: [0, 1, 2, 3].filter((k) => g('st' + k) > 0.012).length });
}
const wrap = (a) => ((a + 540) % 360) - 180, D = Math.PI / 180;
const bs = (t) => { let lo = 0, hi = F.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (F[m].t <= t) lo = m; else hi = m - 1; } return F[lo]; };
const rate = (t, k) => { const a = bs(t - 0.05), b = bs(t + 0.05); return b.t > a.t ? wrap(b[k] - a[k]) * D / (b.t - a.t) : NaN; };
for (const q of F) { q.ry = rate(q.t, 'hdg'); q.rc = rate(q.t, 'vdir'); q.slip = Math.abs(wrap(q.hdg - q.vdir)); }
const f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : 'na');
console.log(`car ${CAR}: ${F.length} A frames, t ${F[0].t.toFixed(3)}-${F[F.length - 1].t.toFixed(3)}`);

// (1) the plant
console.log('\n(1) the plant: rate per unit column on grip frames (all four loaded, |slip| < 15, 209 1 or 6), best lag');
for (const [lo, hi] of [[20, 80], [80, 150], [150, 250], [250, 320]]) {
  const S = F.filter((q) => (q.m === 1 || q.m === 6) && q.ld === 4 && q.slip < 15 && q.kmh >= lo && q.kmh < hi && Math.abs(q.u) >= 0.02);
  if (S.length < 50) { console.log(`  ${lo}-${hi} km/h: ${S.length} frames, not read`); continue; }
  for (const key of ['ry', 'rc']) {
    let best = null;
    for (let tau = 0; tau <= 0.6001; tau += 0.02) {
      let sxy = 0, sxx = 0, syy = 0, n = 0;
      for (const q of S) { const y = bs(q.t + tau)[key]; if (!Number.isFinite(y)) continue; sxy += q.u * y; sxx += q.u * q.u; syy += y * y; n++; }
      const r = sxy / Math.sqrt(sxx * syy); if (!best || Math.abs(r) > Math.abs(best.r)) best = { tau, K: sxy / sxx, r, n };
    }
    console.log(`  ${lo}-${hi} km/h, ${key === 'ry' ? 'yaw rate   ' : 'course rate'}: ${best.n} frames; best lag ${best.tau.toFixed(2)} s, K ${f2(best.K)} rad/s per unit (corr ${f2(best.r)}); K_HAT -2.0`);
  }
}

// (2) the loop on the line, over 100 km/h
const runs = []; let cur = null;
for (const q of F) { const on = q.m === 1 && q.ld >= 3 && q.kmh > 100; if (on) { if (cur && q.t - cur[cur.length - 1].t < 0.05) cur.push(q); else { if (cur) runs.push(cur); cur = [q]; } } }
if (cur) runs.push(cur);
console.log('\n(2) the loop on the line (209 = 1, 3+ tyres loaded, over 100 km/h): stretches of 1 s or more');
const xcorr = (W, a, b, sg) => { let best = null; for (let tau = 0; tau <= 1.0001; tau += 0.02) { let sxy = 0, sxx = 0, syy = 0, mx = 0, my = 0, n = 0; const P = [];
  for (const q of W) { const y = bs(q.t + tau)[b]; if (Number.isFinite(y) && Number.isFinite(q[a])) P.push([q[a], y]); }
  for (const [x, y] of P) { mx += x; my += y; } mx /= P.length; my /= P.length;
  for (const [x, y] of P) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; n++; }
  const r = sxy / Math.sqrt(sxx * syy); if (!best || sg * r > sg * best.r) best = { tau, r, g: sxy / sxx }; } return best; };
for (const W of runs.filter((w) => w[w.length - 1].t - w[0].t >= 1)) {
  const a = W[0], b = W[W.length - 1], mu = W.reduce((s, q) => s + q.u, 0) / W.length;
  const ups = []; for (let j = 1; j < W.length; j++) if ((W[j - 1].u - mu) < 0 && (W[j].u - mu) >= 0) ups.push(W[j].t);
  const per = ups.length >= 2 ? (ups[ups.length - 1] - ups[0]) / (ups.length - 1) : NaN;
  const amp = (t0, t1) => { const X = W.filter((q) => q.t >= t0 && q.t < t1).map((q) => q.u); return X.length ? (Math.max(...X) - Math.min(...X)) / 2 : NaN; };
  const h = (a.t + b.t) / 2;
  const c1 = xcorr(W, 'ask', 'rc', 1), c2 = xcorr(W, 'u', 'ry', -1);
  console.log(`  t ${a.t.toFixed(2)}-${b.t.toFixed(2)}, rows ${a.r.toFixed(0)}-${b.r.toFixed(0)}, ${a.kmh.toFixed(0)}-${b.kmh.toFixed(0)} km/h: 203 ${f2(Math.min(...W.map((q) => q.u)))} ... ${f2(Math.max(...W.map((q) => q.u)))}; ` +
    `upward crossings ${ups.length}, period ${f2(per)} s (${f2(1 / per)} Hz); 203's half-swing first half ${f2(amp(a.t, h))}, second ${f2(amp(h, b.t + 1e-9))}`);
  console.log(`    the course rate behind the ask (207): lag ${c1.tau.toFixed(2)} s, corr ${f2(c1.r)}, gain ${f2(c1.g)}; the yaw rate behind 203: lag ${c2.tau.toFixed(2)} s, corr ${f2(c2.r)}, gain ${f2(c2.g)} rad/s per unit`);
}

// (3) R6
{ let last = null; const fl = [];
  for (const q of F) { if (q.kmh <= 100 || Math.abs(q.u) <= 0.5) continue; if (last && Math.sign(q.u) !== Math.sign(last.u) && q.t - last.t <= 2) fl.push(q); last = q; }
  console.log(`\n(3) R6: flips of 203 between |203| > 0.5 frames within 2 s, above 100 km/h: ${fl.length}` + (fl.length ? ` (${fl.map((q) => `t ${q.t.toFixed(2)}, row ${q.r.toFixed(0)}, 209 ${q.m}, ${q.kmh.toFixed(0)} km/h, ${q.ld} tyres loaded`).join('; ')})` : '')); }

// (4) the clutch
{ const press = fs.readFileSync(path.join(carDir, 'data', 't180_his_th.csv'), 'utf8').trim().split(/\r?\n/).slice(1).map((l) => +l.split(',')[3]);
  const L = F.filter((q) => q.m === 1 && q.r >= 1);
  const sent0 = L.filter((q) => (press[Math.floor((Math.round(q.r) - 1) / 10)] >= 0.5) && q.w202 === 0);
  const rows = [...new Set(sent0.map((q) => Math.round(q.r)))].sort((a, b) => a - b);
  const span = (xs) => { const o = []; let a = null, p = null; for (const i of xs) { if (a !== null && i <= p + 2) { p = i; continue; } if (a !== null) o.push(`${a}-${p}`); a = p = i; } if (a !== null) o.push(`${a}-${p}`); return o.join(', '); };
  const low = F.filter((q) => q.cl < 0.5);
  console.log(`\n(4) the clutch: the law sent 0 (his press bin >= 0.5, brake 0) on ${sent0.length} of ${L.length} frames on the line, rows ${span(rows) || 'none'}` +
    `${sent0.length ? `, t ${sent0[0].t.toFixed(2)}-${sent0[sent0.length - 1].t.toFixed(2)}` : ''}`);
  console.log(`  the game's clutch column under 0.5 on ${low.length} of ${F.length} frames; of them, brake > 0.5 on ${low.filter((q) => q.br > 0.5).length}, under 20 km/h on ${low.filter((q) => q.kmh < 20).length}, all four loaded on ${low.filter((q) => q.ld === 4).length}`); }

// (5) crash starts
{ const ev = []; let u0 = null;
  for (let j = 0; j < F.length; j++) { const q = F[j];
    if (q.m === 1 && q.slip > 90 && q.ld >= 2) ev.push({ q, why: 'spin (|slip| > 90, 2+ tyres loaded)' });
    if (q.ld === 0) { if (u0 === null) u0 = j; else if (u0 >= 0 && q.t - F[u0].t >= 0.2) { if (F[u0].m === 1) ev.push({ q: F[u0], why: 'all four unloaded 0.2 s' }); u0 = -1; } } else u0 = null; }
  for (const c of C) ev.push({ q: bs(c.t), why: `collision ${c.info}` });
  ev.sort((a, b) => a.q.t - b.q.t);
  const eps = []; for (const e of ev) { if (eps.length && e.q.t - eps[eps.length - 1].last <= 3) { eps[eps.length - 1].last = e.q.t; eps[eps.length - 1].n++; } else eps.push({ e, last: e.q.t, n: 1 }); }
  console.log(`\n(5) crash starts: ${eps.length} episode(s) (events within 3 s grouped)`);
  for (const p of eps) { const q = p.e.q, W = F.filter((x) => x.t >= q.t - 5 && x.t < q.t);
    const rng = W.length ? `203 ${f2(Math.min(...W.map((x) => x.u)))} ... ${f2(Math.max(...W.map((x) => x.u)))}, yaw rate ${f2(Math.min(...W.map((x) => x.ry)))} ... ${f2(Math.max(...W.map((x) => x.ry)))}, max |206| ${f2(Math.max(...W.map((x) => Math.abs(x.o))))}` : '';
    console.log(`  t ${q.t.toFixed(2)}: ${p.e.why}; 209 ${q.m}, row ${q.r.toFixed(0)}, ${q.kmh.toFixed(0)} km/h, 206 ${f2(q.o)}, 203 ${f2(q.u)}; ${p.n} events to t ${p.last.toFixed(2)}; the 5 s before: ${rng}`); }
}

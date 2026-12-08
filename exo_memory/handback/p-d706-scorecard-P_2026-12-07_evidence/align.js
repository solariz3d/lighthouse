// align.js (pane P, D706 step 0b): does his lap A's distance sA (Fable 7's series, metres along lap A's own path) sit on the TH profile's
// rows (205)? Per corner, his lap A course rate by metre is correlated with car21's median course rate by row (timed laps, mode 1,
// from hdg/vdir as plant.js does) at shifts of -200..+200 rows; prints the best shift, its correlation and its sign. Numbers only.
// usage: node align.js <per_corner_timeseries.csv> <car21 rec dir>
'use strict';
const fs = require('fs'), path = require('path');
const [csv, dir] = process.argv.slice(2);
const wrap = (d) => ((((d + 180) % 360) + 360) % 360) - 180;
const L = fs.readFileSync(csv, 'utf8').split(/\r?\n/), h = L[0].split(','), c = (k) => h.indexOf(k);
const his = {}; for (const l of L.slice(1)) { const f = l.split(','); if (!/^A_/.test(f[0] || '')) continue; const k = f[c('corner')]; (his[k] = his[k] || []).push({ s: +f[c('sA_m')], w: +f[c('course_dps')] }); }
let ix = null, ixE = null; const F = [], LP = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const q = l.split('\t');
  if (q[0] === 'H' && q[1] === 'cols_S') { ix = {}; q[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (q[0] === 'H' && q[1] === 'cols_E') { ixE = {}; q[2].split(',').forEach((k, j) => { ixE[k] = j + 1; }); continue; }
  if (q[0] === 'E' && ixE && q[ixE.car] === '1' && q[ixE.kind] === 'lap') { const m = /lap=(\d+);ms=(\d+)/.exec(q[ixE.info]); if (m) LP.push({ lap: +m[1], ms: +m[2], t1: +q[ixE.t] }); continue; }
  if (q[0] !== 'A' || !ix || q[ix.car] !== '1') continue; const g = (k) => +q[ix[k]];
  F.push({ t: g('t'), r: g('p205'), m: g('p209'), vdir: g('vdir') }); }
F.sort((a, b) => a.t - b.t);
const timed = LP.filter((p) => p.lap >= 2).map((p) => [p.t1 - p.ms / 1000, p.t1]);
const by = new Map();
for (let i = 0; i < F.length; i++) { const q = F[i]; if (q.m !== 1 || !timed.some(([a, b]) => q.t >= a && q.t < b)) continue;
  let a = i; while (a > 0 && q.t - F[a - 1].t <= 0.05) a--; let b = i; while (b < F.length - 1 && F[b + 1].t - q.t <= 0.05) b++; const dt = F[b].t - F[a].t; if (dt < 0.03) continue;
  const w = wrap(F[b].vdir - F[a].vdir) / dt; if (!by.has(q.r)) by.set(q.r, []); by.get(q.r).push(w); }
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; };
const ai = (r) => (by.has(r) ? med(by.get(r)) : NaN);
for (const [k, P] of Object.entries(his)) { P.sort((a, b) => a.s - b.s); const s0 = Math.ceil(P[0].s), s1 = Math.floor(P[P.length - 1].s);
  const hv = []; let j = 0; for (let s = s0; s <= s1; s++) { while (j < P.length - 2 && P[j + 1].s < s) j++; const a = P[j], b = P[j + 1]; hv.push({ s, w: a.w + (b.w - a.w) * (s - a.s) / ((b.s - a.s) || 1) }); }
  let best = null;
  for (let sh = -200; sh <= 200; sh++) { const xs = [], ys = []; for (const p of hv) { const y = ai(p.s + sh); if (Number.isFinite(y)) { xs.push(p.w); ys.push(y); } }
    if (xs.length < 0.8 * hv.length) continue; const n = xs.length, mx = xs.reduce((u, x) => u + x, 0) / n, my = ys.reduce((u, y) => u + y, 0) / n;
    let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; syy += (ys[i] - my) ** 2; }
    const r = sxy / Math.sqrt(sxx * syy); if (!best || Math.abs(r) > Math.abs(best.r)) best = { sh, r, n }; }
  let r0 = null; { const xs = [], ys = []; for (const p of hv) { const y = ai(p.s); if (Number.isFinite(y)) { xs.push(p.w); ys.push(y); } } const n = xs.length, mx = xs.reduce((u, x) => u + x, 0) / n, my = ys.reduce((u, y) => u + y, 0) / n; let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; syy += (ys[i] - my) ** 2; } r0 = sxy / Math.sqrt(sxx * syy); }
  console.log(`${k}: his lap A metres ${s0}-${s1}; best shift ${best.sh >= 0 ? '+' : ''}${best.sh} rows (row = sA ${best.sh >= 0 ? '+' : '-'} ${Math.abs(best.sh)}), correlation ${best.r.toFixed(2)} on ${best.n} m; at shift 0: ${r0.toFixed(2)}`); }

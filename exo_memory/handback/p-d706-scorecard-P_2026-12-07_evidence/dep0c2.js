// dep0c2.js (pane P, D706): the three fast departures of car0c2's car 0, every 0.05 s: row, km/h, 206, 203, 207 (the ask), the
// yaw and course rates (+-0.05 s), |slip|, tyres loaded, the law's clutch (0 where his press bin >= 0.5 and 202 is 0) and the
// game's clutch column, gas, brake. Numbers only. usage: node dep0c2.js <rec dir> <car dir>
'use strict';
const fs = require('fs'), path = require('path');
const [dir, carDir] = process.argv.slice(2);
const press = fs.readFileSync(path.join(carDir, 'data', 't180_his_th.csv'), 'utf8').trim().split(/\r?\n/).slice(1).map((l) => +l.split(',')[3]);
let ix = null; const F = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '0') continue; const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), m: g('p209'), r: g('p205'), o: g('p206'), kmh: g('kmh'), u: g('p203'), ask: g('p207'), w202: g('p202'), gas: g('gas'), br: g('brake'), cl: g('clutch'), hdg: g('hdg'), vdir: g('vdir'), ld: [0, 1, 2, 3].filter((k) => g('st' + k) > 0.012).length }); }
const wrap = (a) => ((a + 540) % 360) - 180, D = Math.PI / 180;
const bs = (t) => { let lo = 0, hi = F.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (F[m].t <= t) lo = m; else hi = m - 1; } return F[lo]; };
const rate = (t, k) => { const a = bs(t - 0.05), b = bs(t + 0.05); return b.t > a.t ? wrap(b[k] - a[k]) * D / (b.t - a.t) : NaN; };
for (const [t0, t1] of [[21.0, 22.4], [39.2, 40.6], [65.0, 66.4]]) {
  console.log(`-- t ${t0}-${t1}\n   t   row  km/h    206    203    ask    yaw course slip ld lawcl gamecl  gas  brk`);
  for (let t = t0; t <= t1 + 1e-9; t += 0.05) { const q = bs(t); const sent = q.m === 1 && press[Math.floor((Math.round(q.r) - 1) / 10)] >= 0.5 && q.w202 === 0 ? 0 : 1;
    console.log([q.t.toFixed(2), q.r.toFixed(0).padStart(4), q.kmh.toFixed(0).padStart(4), q.o.toFixed(2).padStart(6), q.u.toFixed(3).padStart(6), q.ask.toFixed(3).padStart(6),
      rate(t, 'hdg').toFixed(2).padStart(6), rate(t, 'vdir').toFixed(2).padStart(6), Math.abs(wrap(q.hdg - q.vdir)).toFixed(0).padStart(4), String(q.ld).padStart(2), String(sent).padStart(5), q.cl.toFixed(2).padStart(6), q.gas.toFixed(2), q.br.toFixed(2)].join(' ')); } }

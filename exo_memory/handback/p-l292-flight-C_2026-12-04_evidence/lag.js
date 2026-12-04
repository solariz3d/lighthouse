// lag.js: run 3, car 1: the jet throttle channel c8 after a fall in its target. Each fall: c8 at or above 0.30, then dropping; the time
// for c8 to fall to 1/e of the way from its start to its floor (the value it settles at within 0.5 s), and the thrust c9's time likewise.
'use strict';
const M = require('../c-l291/run3/score3.js'); const { A } = M.loadRec('C:/consonance-scratch/e-n23/runs/n23-run3/rec');
const tau = (key, i) => { const a = A[i][key]; let fl = Infinity; for (let k = i; k < A.length && A[k].t - A[i].t < 0.5; k++) fl = Math.min(fl, A[k][key]);
  if (a - fl < 0.1) return null; const lv = fl + (a - fl) / Math.E; for (let k = i; k < A.length && A[k].t - A[i].t < 0.5; k++) if (A[k][key] <= lv) return A[k].t - A[i].t; return null; };
const out = [];
for (let i = 1; i < A.length - 1; i++) { if (!(A[i - 1].c8 >= 0.30 && A[i].c8 < A[i - 1].c8 - 0.005 && A[i - 1].c8 >= A[i - 2]?.c8)) continue;
  const t8 = tau('c8', i - 1), t9 = tau('c9', i - 1); if (t8 !== null) out.push([A[i].t.toFixed(2), A[i - 1].p209 === 4 ? 'air' : 'gnd', A[i - 1].c8.toFixed(2), t8.toFixed(3), t9 === null ? '-' : t9.toFixed(3)]); }
for (const o of out) console.log(o.join('  ')); const v = out.map((o) => +o[3]).sort((a, b) => a - b); console.log(`n ${v.length}, c8 1/e time median ${v[Math.floor(v.length / 2)]}, p25 ${v[Math.floor(v.length / 4)]}, p75 ${v[Math.floor(3 * v.length / 4)]}`);
const w = out.filter((o) => o[4] !== '-').map((o) => +o[4]).sort((a, b) => a - b); if (w.length) console.log(`c9 (thrust) 1/e time median ${w[Math.floor(w.length / 2)]} over ${w.length}`);

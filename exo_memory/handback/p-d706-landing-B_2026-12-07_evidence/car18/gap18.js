'use strict';
// gap18.js (pane B, D706): per pass, the first frame with 214 = 1 after the flight against the record's touchdown (first wheel loaded)
const fs = require('fs'), path = require('path');
const R = require('C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d706-readers-B_2026-12-07_evidence/rec706.js');
const [prof, dir] = process.argv.slice(2); const P = R.readProfile(prof);
const COLS = ['t', 'car', 'x', 'y', 'z', 'lk0', 'lk1', 'lk2', 'lk3', 'p209', 'p214']; let ix = null; const F = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort())
  for (const line of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) { const c = line.split('\t');
    if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, i) => { ix[k] = i + 1; }); continue; }
    if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const q = {}; for (const k of COLS) q[k] = +c[ix[k]]; q.lk = [q.lk0, q.lk1, q.lk2, q.lk3]; F.push(q); }
F.sort((a, b) => a.t - b.t); R.placeAll(F, P);
R.passes(F, P, 5502).forEach((p, n) => { if (p.td < 0) return; let k = p.td; while (k > 0 && F[k - 1].p209 !== 4) k--; let a = k; while (a < F.length && F[a].p214 !== 1) a++;
  let e = a; while (e < F.length && F[e].p214 === 1) e++;
  console.log(`pass ${n + 1}: last flight frame to td ${(F[p.td].t - F[k - 1].t).toFixed(3)} s; 214 on at td ${(F[a].t - F[p.td].t >= 0 ? '+' : '')}${(F[a].t - F[p.td].t).toFixed(3)} s; 214 off at td +${(F[e].t - F[p.td].t).toFixed(3)} s; frame dt ${(F[p.td + 1].t - F[p.td].t).toFixed(4)}`); });

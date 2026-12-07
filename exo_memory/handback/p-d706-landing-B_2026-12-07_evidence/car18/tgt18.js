// tgt18.js (pane B, D706): per jump pass, every 0.25 s from touchdown to +3.0 s: row, km/h, the target 204, gas 201, brake 202. Read only.
'use strict';
const fs = require('fs'), path = require('path');
const R = require('C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d706-readers-B_2026-12-07_evidence/rec706.js');
const [prof, dir] = process.argv.slice(2);
const P = R.readProfile(prof), COLS = ['t', 'car', 'x', 'y', 'z', 'kmh', 'lk0', 'lk1', 'lk2', 'lk3', 'p201', 'p202', 'p204', 'p208'];
let ix = null; const F = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort())
  for (const line of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
    const c = line.split('\t');
    if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
    if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue;
    const q = {}; for (const k of COLS) { const v = c[ix[k]]; q[k] = v === undefined || v === '' ? NaN : +v; }
    q.lk = [q.lk0, q.lk1, q.lk2, q.lk3]; F.push(q);
  }
F.sort((a, b) => a.t - b.t); R.placeAll(F, P);
R.passes(F, P, 5502).forEach((p, n) => {
  if (p.td < 0) return; const t0 = F[p.td].t;
  console.log(`pass ${n + 1}`); console.log('   +s    row   km/h  204   gas  brk  skill');
  for (let s = -0.5; s <= 3.0 + 1e-9; s += 0.25) { const q = F[R.at(F, t0 + s)];
    console.log(`${s.toFixed(2).padStart(6)} ${q.row.toFixed(0).padStart(6)} ${q.kmh.toFixed(0).padStart(5)} ${q.p204.toFixed(0).padStart(5)} ${q.p201.toFixed(2).padStart(5)} ${q.p202.toFixed(2).padStart(4)} ${q.p208.toFixed(2).padStart(5)}`); }
});

// trace42.js (pane B, D706, A's section 4.2): per jump pass, every STEP s from touchdown to +T1: slip (hdg - vdir, wrapped), the
// written steer 203, AC's steer, the yaw rate over the step (deg/s), the written brake 202, km/h, and the four wheels' load (0 = off).
// Which comes first after contact, the slide or the steer. Read only; no position printed. Touchdown is B's rec706.js passes().
// usage: node trace42.js <profile csv> <rec dir> [t1 0.6] [step 0.025]
'use strict';
const fs = require('fs'), path = require('path');
const R = require('C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d706-readers-B_2026-12-07_evidence/rec706.js');
const [prof, dir, t1a = '0.6', sta = '0.025'] = process.argv.slice(2);
if (!prof || !dir) throw new Error('usage: node trace42.js <profile csv> <rec dir> [t1] [step]');
const T1 = +t1a, ST = +sta, P = R.readProfile(prof);
const COLS = ['t', 'car', 'x', 'y', 'z', 'kmh', 'steer', 'coll', 'lk0', 'lk1', 'lk2', 'lk3', 'hdg', 'vdir', 'pitch', 'roll', 'p202', 'p203', 'p206'];
let ix = null; const F = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort())
  for (const line of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
    const c = line.split('\t');
    if (c[0] === 'H' && c[1] === 'cols_S') {
      ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; });
      const miss = COLS.filter((k) => !(k in ix)); if (miss.length) throw new Error(`${f}: no column ${miss.join(', ')}`);
      continue;
    }
    if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue;
    const q = {}; for (const k of COLS) { const v = c[ix[k]]; q[k] = v === undefined || v === '' || v === 'na' ? NaN : +v; }
    q.lk = [q.lk0, q.lk1, q.lk2, q.lk3]; F.push(q);
  }
if (!F.length) throw new Error('no A lines for car 1 in ' + dir);
F.sort((a, b) => a.t - b.t); R.placeAll(F, P);
const wrap = (a) => ((a + 540) % 360) - 180;
const fx = (x, d, w) => (Number.isFinite(x) ? x.toFixed(d) : 'na').padStart(w);
R.passes(F, P, 5502).forEach((p, n) => {
  if (p.td < 0) { console.log(`pass ${n + 1}: no touchdown found`); return; }
  const t0 = F[p.td].t;
  console.log(`pass ${n + 1}: touchdown t ${t0.toFixed(3)}  206 ${F[p.td].p206.toFixed(2)} m  roll ${F[p.td].roll.toFixed(1)}`);
  console.log('    +s   slip    w203   ACst  yaw/s  brk  km/h  loads FL FR RL RR');
  let prev = null;
  for (let s = -0.05; s <= T1 + 1e-9; s += ST) {
    const q = F[R.at(F, t0 + s)];
    const yr = prev ? wrap(q.hdg - prev.hdg) / (q.t - prev.t) : NaN; prev = q;
    console.log(`${fx(s, 3, 6)} ${fx(wrap(q.hdg - q.vdir), 1, 6)} ${fx(q.p203, 3, 7)} ${fx(q.steer, 1, 6)} ${fx(yr, 0, 6)} ${fx(q.p202, 2, 4)} ${fx(q.kmh, 0, 5)}  ` +
      q.lk.map((v) => fx(v, 2, 5)).join(''));
  }
});

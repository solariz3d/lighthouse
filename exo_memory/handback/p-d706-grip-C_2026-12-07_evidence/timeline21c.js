// timeline21c.js (pane C, D706): the V3 passes of car21c, frame by frame at a stride: row, mode, speed, target, the pedals the wheel law
// gets (published 201 / 202, autoGas / autoBrake; the game's filtered gas and brake in brackets), steer, offset, slip, wheels on the ground,
// the drift loop (211, 212, 215), the mask (218: 1 edit a, 2 edit b, 8 gear, 16 V3), gear. Measured channels only; prints no value of his car.
//   node timeline21c.js <car21c rec dir> <pass 1-6> [stride s] [from s] [to s]
'use strict';
const fs = require('fs'), path = require('path');
const [REC, PASS, STRIDE = '0.25', FROM = '0', TO = '1e9'] = process.argv.slice(2);
if (!PASS) { console.error('usage: node timeline21c.js <rec dir> <pass 1-6> [stride s] [from s] [to s]'); process.exit(2); }
let ix = null; const F = [];
for (const f of fs.readdirSync(REC).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(REC, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const g = (k) => (ix[k] ? +c[ix[k]] : NaN);
  F.push({ t: g('t'), kmh: g('kmh'), gas: g('p201'), br: g('p202'), ggas: g('gas'), gbr: g('brake'), u: g('p203'), tgt: g('p204'), r: g('p205'), off: g('p206'),
    m: g('p209'), d: g('p211'), dm: g('p212'), sp: g('p215'), arm: g('p217'), mask: g('p218'), gear: g('gear'), hdg: g('hdg'), vdir: g('vdir'),
    st: [0, 1, 2, 3].map((k) => g('st' + k)) }); }
if (!ix) { console.error('no cols_S header'); process.exit(1); }
F.sort((a, b) => a.t - b.t);
const P = []; for (const q of F) { const last = P[P.length - 1]; if (!last || q.arm !== last.arm || q.t - last[last.length - 1].t > 5) P.push([]); P[P.length - 1].push(q); P[P.length - 1].arm = q.arm; }
const p = P[+PASS - 1]; if (!p) { console.error('no pass ' + PASS); process.exit(1); }
const t0 = p[0].t, wrapD = (a) => ((a + 540) % 360) - 180;
console.log(`pass ${PASS}: ${p.length} frames; t from 0 at its first frame`);
console.log('   t s  | row  | mode | km/h | target | gas 201 (game) | brake 202 (game) | steer  | off m  | slip deg (signed) | ground wheels | 211    | 212 | 215    | mask | gear');
let next = +FROM;
for (const q of p) { const ts = q.t - t0; if (ts < next || ts > +TO) continue; next = ts + +STRIDE;
  const slip = wrapD(q.vdir - q.hdg), gw = q.st.filter((s) => s > 0.012).length;
  console.log(` ${ts.toFixed(2).padStart(6)} | ${String(q.r).padStart(4)} | ${String(q.m).padStart(4)} | ${q.kmh.toFixed(0).padStart(4)} | ${q.tgt.toFixed(0).padStart(6)} | ${(q.gas.toFixed(2) + ' (' + q.ggas.toFixed(2) + ')').padStart(14)} | ${(q.br.toFixed(2) + ' (' + q.gbr.toFixed(2) + ')').padStart(16)} | ${q.u.toFixed(3).padStart(6)} | ${q.off.toFixed(2).padStart(6)} | ${slip.toFixed(1).padStart(17)} | ${String(gw).padStart(13)} | ${q.d.toFixed(3).padStart(6)} | ${String(q.dm).padStart(3)} | ${q.sp.toFixed(3).padStart(6)} | ${String(q.mask).padStart(4)} | ${String(q.gear).padStart(4)}`); }

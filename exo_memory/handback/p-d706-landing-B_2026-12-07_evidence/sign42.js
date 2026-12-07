// sign42.js (pane B, D706, A's section 4.2): per jump pass, over touchdown .. +2.0 s: the first frame with |slip| over 15 deg; the
// written steer 203 and the brake 202 then; the mean 203 over the 0.10 s before it; whether the slip's side is the one the steer
// turns toward (slip sign = - sign of 203, as car16's pass 1 in A's section 2.3); the share of frames in (td, td + 0.4] with any wheel
// loaded, and with all four. Read only; no position printed. Touchdown is B's rec706.js passes().
// usage: node sign42.js <profile csv> <label>=<rec dir> ...
'use strict';
const fs = require('fs'), path = require('path');
const R = require('C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d706-readers-B_2026-12-07_evidence/rec706.js');
const [prof, ...runs] = process.argv.slice(2);
if (!prof || !runs.length) throw new Error('usage: node sign42.js <profile csv> <label>=<rec dir> ...');
const P = R.readProfile(prof), COLS = ['t', 'car', 'x', 'y', 'z', 'lk0', 'lk1', 'lk2', 'lk3', 'hdg', 'vdir', 'p202', 'p203', 'p206', 'roll'];
const wrap = (a) => ((a + 540) % 360) - 180, fx = (x, d, w) => (Number.isFinite(x) ? x.toFixed(d) : 'na').padStart(w);
console.log('run      pass   206 m  roll | first>15 (to +2.0)  slip  w203 then  mean w203 -0.1s  brake | side=steer | 0-0.4 s: any loaded / all four');
for (const arg of runs) {
  const j = arg.indexOf('='), label = arg.slice(0, j), dir = arg.slice(j + 1);
  let ix = null; const F = [];
  for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort())
    for (const line of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
      const c = line.split('\t');
      if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, i) => { ix[k] = i + 1; });
        const miss = COLS.filter((k) => !(k in ix)); if (miss.length) throw new Error(`${f}: no column ${miss.join(', ')}`); continue; }
      if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue;
      const q = {}; for (const k of COLS) { const v = c[ix[k]]; q[k] = v === undefined || v === '' || v === 'na' ? NaN : +v; }
      q.lk = [q.lk0, q.lk1, q.lk2, q.lk3]; F.push(q);
    }
  if (!F.length) throw new Error('no A lines for car 1 in ' + dir);
  F.sort((a, b) => a.t - b.t); R.placeAll(F, P);
  R.passes(F, P, 5502).forEach((p, n) => {
    if (p.td < 0) return;
    const t0 = F[p.td].t; let k15 = -1, na = 0, n4 = 0, nn = 0;
    for (let k = p.td; k < F.length && F[k].t <= t0 + 2.0 + 1e-9; k++) {
      const q = F[k], dt = q.t - t0;
      if (k15 < 0 && Math.abs(wrap(q.hdg - q.vdir)) > 15) k15 = k;
      if (dt > 0 && dt <= 0.4 + 1e-9) { nn++; if (q.lk.some((v) => v > 0)) na++; if (q.lk.every((v) => v > 0)) n4++; }
    }
    const td = F[p.td];
    let line = `${label.padEnd(8)} ${String(n + 1).padStart(4)} ${fx(td.p206, 2, 7)} ${fx(td.roll, 1, 5)} |`;
    if (k15 < 0) line += '    never                                                          ';
    else {
      const q = F[k15], s = wrap(q.hdg - q.vdir), b = F.filter((x) => x.t >= q.t - 0.1 && x.t <= q.t), m = b.reduce((a, x) => a + x.p203, 0) / b.length;
      line += ` ${fx(q.t - t0, 3, 8)}          ${fx(s, 1, 6)} ${fx(q.p203, 3, 9)} ${fx(m, 3, 14)}  ${fx(q.p202, 2, 6)} | ${Math.sign(s) === -Math.sign(m) ? '   yes   ' : '   NO    '}`;
    }
    console.log(`${line} | ${fx(100 * na / nn, 0, 4)}% / ${fx(100 * n4 / nn, 0, 3)}%`);
  });
}

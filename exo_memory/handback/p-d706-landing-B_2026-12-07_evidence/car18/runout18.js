'use strict';
// runout18.js (pane B, D706; registered for car18 and car18b before their runs): per TH jump pass, from touchdown (B's rec706.js
// passes(), the first frame with a wheel loaded after the flight) to the bank entry (the first frame at row 5655 or past, A's "about
// row 5655", p-d706-tumble-A section 2.3):
//   R10    the max |slip| (hdg - vdir, wrapped, as A's summary.js) and the first frame over 15 deg, s after touchdown and row; red if any
// The M rows are timed from t1, the driver's own touchdown: the first frame with 214 = 1 after the flight (on car16's T/TH passes
// 0.002-0.005 s before td; gap18.js), so the 0.5 s windows are the car's, with 0.01 s kept off their ends:
//   M-st   max |203| (the written steer) over [t1, t1 + 0.49]                  car18 and car18b: <= 0.001
//   M-br   max 202 (the written brake) over [t1, t1 + 0.25]                    car18: >= 0.9 (brake as car16)
//   M-gas  min 201 and max 202 over [t1, t1 + 0.49]                            car18b: 1.000 and 0.000
//   M-rmp  max of 202 - 0.5 x (t - t1 - 0.5) over [t1 + 0.51, t1 + 1.95]       car18b: <= 0.01
//   M-214  share of frames with 214 = 1 over [t1, t1 + 1.95]                   every car carrying the recovery: 100%
//   km/h at touchdown and at +0.5 s (the nearest frame), for context.
// Read only; no position printed. usage: node runout18.js <profile csv> <label>=<rec dir> ...
const fs = require('fs'), path = require('path');
const R = require('C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d706-readers-B_2026-12-07_evidence/rec706.js');
const [prof, ...runs] = process.argv.slice(2);
if (!prof || !runs.length) throw new Error('usage: node runout18.js <profile csv> <label>=<rec dir> ...');
const TOP = 5502, BANK = 5655, P = R.readProfile(prof);
const COLS = ['t', 'car', 'x', 'y', 'z', 'kmh', 'lk0', 'lk1', 'lk2', 'lk3', 'hdg', 'vdir', 'p201', 'p202', 'p203', 'p209', 'p214'];
const wrap = (a) => ((a + 540) % 360) - 180, fx = (x, d, w) => (Number.isFinite(x) ? x.toFixed(d) : 'na').padStart(w);
console.log('run      pass  td km/h  +0.5 km/h | R10 max|slip| to bank  first>15 (s, row) | M-st max|203|  M-br max202  M-gas min201/max202  M-rmp over  M-214');
for (const arg of runs) {
  const j = arg.indexOf('='), label = arg.slice(0, j), dir = arg.slice(j + 1);
  let ix = null; const F = [];
  for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort())
    for (const line of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
      const c = line.split('\t');
      if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, i) => { ix[k] = i + 1; });
        const miss = COLS.filter((k) => !(k in ix) && k !== 'p214'); if (miss.length) throw new Error(`${f}: no column ${miss.join(', ')}`); continue; }
      if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue;
      const q = {}; for (const k of COLS) { const v = ix[k] ? c[ix[k]] : undefined; q[k] = v === undefined || v === '' || v === 'na' ? NaN : +v; }
      q.lk = [q.lk0, q.lk1, q.lk2, q.lk3]; F.push(q);
    }
  if (!F.length) throw new Error('no A lines for car 1 in ' + dir);
  F.sort((a, b) => a.t - b.t); R.placeAll(F, P);
  R.passes(F, P, TOP).forEach((p, n) => {
    const head = `${label.padEnd(8)} ${String(n + 1).padStart(4)}`;
    if (p.td < 0) { console.log(`${head}  no touchdown found`); return; }
    const t0 = F[p.td].t;
    let a = p.td; while (a > 0 && F[a - 1].p209 !== 4) a--; while (a < F.length && F[a].p214 !== 1) a++;
    const has214 = a < F.length && F[a].t - t0 < 0.1, t1 = has214 ? F[a].t : t0;
    let ms = 0, k15 = -1, bank = -1, st = 0, br = 0, gmin = Infinity, gbr = 0, over = -Infinity, n214 = 0, nn = 0;
    for (let k = 0; k < F.length && F[k].t <= t1 + 1.95 + 1e-9; k++) {
      const q = F[k], dt = q.t - t1; if (dt < -1e-9) continue;
      if (dt <= 0.49 + 1e-9) { st = Math.max(st, Math.abs(q.p203)); gmin = Math.min(gmin, q.p201); gbr = Math.max(gbr, q.p202); }
      if (dt <= 0.25 + 1e-9) br = Math.max(br, q.p202);
      if (dt >= 0.51 - 1e-9) over = Math.max(over, q.p202 - 0.5 * (dt - 0.5));
      nn++; if (q.p214 === 1) n214++;
    }
    // R10, from td until the bank entry (at most 6 s)
    for (let k = p.td; bank < 0 && k < F.length && F[k].t <= t0 + 6; k++) {
      const q = F[k]; if (q.row >= BANK) { bank = k; break; }
      const s = Math.abs(wrap(q.hdg - q.vdir)); if (s > ms) ms = s; if (k15 < 0 && s > 15) k15 = k;
    }
    const q5 = F[R.at(F, t0 + 0.5)];
    const r10 = bank < 0 ? 'bank not reached' : (k15 < 0 ? 'green' : 'RED');
    const first = k15 < 0 ? '      never      ' : `${fx(F[k15].t - t0, 3, 7)} s, ${fx(F[k15].row, 0, 5)}`;
    console.log(`${head} ${fx(F[p.td].kmh, 0, 8)} ${fx(q5.kmh, 0, 9)} | ${fx(ms, 1, 6)} ${r10.padEnd(16)} ${first} | ${fx(st, 3, 12)} ${fx(br, 2, 11)} ${fx(gmin, 3, 10)}/${fx(gbr, 3, 6)} ${fx(over, 3, 11)} ${has214 ? fx(100 * n214 / nn, 0, 5) + '%' : ' no 214'}  (t1 td${fx(t1 - t0, 3, 7)} s)`);
  });
}

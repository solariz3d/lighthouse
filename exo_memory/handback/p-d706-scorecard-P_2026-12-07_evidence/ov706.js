// ov706.js (pane P, D706): a car's run every step s: row, offset to the line (+ left), height over the line, wheels, 203, mode, slip, nose. Read only.
//   usage: node ov706.js <rec dir> <profile csv> <t0> <t1> [step 0.5]
'use strict';
const fs = require('fs'), path = require('path');
const R = require(process.env.B706);
const [dir, prof, a0, a1, aS = '0.5'] = process.argv.slice(2);
const P = R.readProfile(prof); let ix = null; const F = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue;
  const g = (k) => (ix[k] === undefined || c[ix[k]] === '' ? NaN : +c[ix[k]]);
  F.push({ t: g('t'), x: g('x'), y: g('y'), z: g('z'), kmh: g('kmh'), hdg: g('hdg'), vdir: g('vdir'), ground: g('ground'), w203: g('p203'), mode: g('p209'), r205: g('p205'), st: [g('st0'), g('st1'), g('st2'), g('st3')] });
}
F.sort((a, b) => a.t - b.t); R.placeAll(F, P);
const wrap = (a) => ((a + 540) % 360) - 180, fx = (x, d, w) => (Number.isFinite(x) ? x.toFixed(d) : 'na').padStart(w);
console.log('      t     row  r205   line m   dy m  km/h  on  ground   w203 mode   slip   nose');
for (let t = +a0; t <= +a1 + 1e-9; t += +aS) {
  const q = F[R.at(F, t)], L = R.lineAt(P, q.row), th = L.hdg * Math.PI / 180;
  const lat = (q.x - L.pt.x) * Math.cos(th) + (q.z - L.pt.z) * -Math.sin(th);
  console.log(`${fx(q.t, 2, 7)} ${fx(q.row, 1, 7)} ${fx(q.r205, 0, 5)} ${fx(lat, 2, 8)} ${fx(q.y - L.pt.y, 2, 6)} ${fx(q.kmh, 0, 5)} ${String(q.st.filter((v) => v > 0.012).length).padStart(3)} ${fx(q.ground, 2, 7)} ${fx(q.w203, 3, 6)} ${fx(q.mode, 0, 4)} ${fx(wrap(q.hdg - q.vdir), 1, 6)} ${fx(wrap(q.hdg - L.hdg), 1, 6)}`);
}

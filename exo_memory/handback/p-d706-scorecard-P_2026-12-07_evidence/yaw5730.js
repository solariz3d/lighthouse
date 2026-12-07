// yaw5730.js (pane P, D706): per pass, the heading's rate at rows 5700, 5730 and 5760 (deg/s, the record's hdg over +-0.05 s), and |slip|
// there; plus every gap over 0.25 s and every 214 = 1 stretch. Read only; rows only. usage: node yaw5730.js <rec dir> <profile csv> (B706)
'use strict';
const fs = require('fs'), path = require('path');
const R = require(process.env.B706);
const [dir, prof] = process.argv.slice(2);
const P = R.readProfile(prof); let ix = null; const F = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue;
  const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), x: g('x'), y: g('y'), z: g('z'), kmh: g('kmh'), hdg: g('hdg'), vdir: g('vdir'), w214: g('p214'), lk: [g('lk0'), g('lk1'), g('lk2'), g('lk3')], st: [g('st0'), g('st1'), g('st2'), g('st3')] });
}
F.sort((a, b) => a.t - b.t); R.placeAll(F, P);
const wrap = (a) => ((a + 540) % 360) - 180;
for (const [n, p] of R.passes(F, P, 5502).entries()) {
  if (p.td < 0) continue; const t0 = F[p.td].t; const out = [];
  for (const row of [5700, 5730, 5760]) {
    let j = p.td; while (j < F.length && F[j].row < row && F[j].t - t0 < 10) j++;
    if (j >= F.length || F[j].row < row || F[j].row > row + 5) { out.push(`${row}: not reached`); continue; }
    const a = F[R.at(F, F[j].t - 0.05)], b = F[R.at(F, F[j].t + 0.05)];
    out.push(`${row}: yaw ${(wrap(b.hdg - a.hdg) / (b.t - a.t)).toFixed(0)} deg/s, |slip| ${Math.abs(wrap(F[j].hdg - F[j].vdir)).toFixed(1)}, +${(F[j].t - t0).toFixed(2)} s`);
  }
  console.log(`pass ${n + 1}: ${out.join('; ')}`);
}
const gaps = [], runs = []; let on = null;
for (let j = 1; j < F.length; j++) { if (F[j].t - F[j - 1].t > 0.25) gaps.push(`${F[j - 1].t.toFixed(3)}->${F[j].t.toFixed(3)}`);
  if (F[j].w214 >= 0.5 && on === null) on = F[j].t; if (F[j].w214 < 0.5 && on !== null) { runs.push(`${on.toFixed(3)}-${F[j - 1].t.toFixed(3)}`); on = null; } }
if (on !== null) runs.push(`${on.toFixed(3)}-end`);
console.log(`gaps over 0.25 s: ${gaps.length ? gaps.join(', ') : 'none'}`); console.log(`214 = 1: ${runs.join('; ')}`);

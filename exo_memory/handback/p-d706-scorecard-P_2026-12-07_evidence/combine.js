'use strict';
// combine.js: the four arms' sec37b outputs side by side, by section and corner, with car21's p1 (section 37) for B3
const fs = require('fs'); const A = ['all', 'ped', 'drv', 'c21'];
const parse = (f) => { const o = {}; for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/)) { const m = /^\| ((\d+|BusStop|Chicane|CupCorner|CupExit|the opening run) \([\d-]+\)) \| ([\d.]+) \/ ([\d.]+) \| \*\*([+-][\d.]+)\*\* \|(.*)$/.exec(l); if (!m) continue;
  const c = m[6].split('|').map((x) => x.trim()); o[m[1]] = { his: +m[3], car: +m[4], d: +m[5], min: c[1], exit: c[2], slide: c[3], brake: c[5] }; } return o; };
const S = Object.fromEntries(A.map((a) => [a, parse(`out/sec_${a}.out`)])), P = parse('../sec37/sec37.out');
console.log('| section (rows) | his A | all | ped | drv | c21 | car21 p1 | all - c21 | all - car21 p1 |');
for (const k of Object.keys(S.all)) { const r = A.map((a) => S[a][k].car.toFixed(3)); const p = P[k] ? P[k].car : NaN;
  console.log(`| ${k} | ${S.all[k].his.toFixed(3)} | ${r.join(' | ')} | ${Number.isFinite(p) ? p.toFixed(3) : '-'} | ${(S.all[k].car - S.c21[k].car >= 0 ? '+' : '') + (S.all[k].car - S.c21[k].car).toFixed(3)} | ${Number.isFinite(p) ? (S.all[k].car - p >= 0 ? '+' : '') + (S.all[k].car - p).toFixed(3) : '-'} |`); }
console.log('\nbrake rows his / car; first his / car, and the exit km/h his / car, for the sections of B2(b)');
for (const k of Object.keys(S.all).filter((k) => /^(1|3|4|10|20|22|BusStop) /.test(k))) console.log(`| ${k} | ${A.map((a) => `${a}: ${S[a][k].brake}; exit ${S[a][k].exit}`).join(' | ')} |`);

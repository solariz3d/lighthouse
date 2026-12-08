'use strict';
// gearprobe (scratch): car21b's gear by arm on its timed laps, and the speed band and gas of its frames over the gear-free accel bound
const fs = require('fs'), path = require('path'); const E = require('../envelope/envelope.js'), S = require('./score21b.js');
const [dir, envOut] = process.argv.slice(2); const laps = { all: [5, 9], ped: [2, 6], drv: [3, 7], c21: [4, 8] };
let ix = null, ixE = null; const F = [], LE = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] === 'H' && c[1] === 'cols_E') { ixE = {}; c[2].split(',').forEach((k, j) => { ixE[k] = j + 1; }); continue; }
  if (c[0] === 'E' && ixE && c[ixE.car] === '1' && c[ixE.kind] === 'lap') { const m = /lap=(\d+);ms=(\d+)/.exec(c[ixE.info]); LE.push({ lap: +m[1], t1: +c[ixE.t], t0: +c[ixE.t] - +m[2] / 1000 }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const g = (k) => +c[ix[k]];
  F.push({ tt: g('t'), x: g('x'), y: g('y'), z: g('z'), v: g('kmh'), gear: g('gear'), gas: g('gas'), brake: g('brake'), row: g('p205'), rpm: g('rpm'),
    air: [0, 1, 2, 3].filter((k) => g('lk' + k) <= 0.001 && g('st' + k) <= 0.012).length, beta: ((g('vdir') - g('hdg') + 540) % 360) - 180 }); }
F.sort((a, b) => a.tt - b.tt); const R = S.resample(F, 0.015); E.kinematics(R, 0.015);
const opts = JSON.parse(fs.readFileSync(path.join(envOut, 'envelope_opts.json'), 'utf8')), cells = new Map(), slide = new Map(); const rows = (f) => fs.readFileSync(path.join(envOut, f), 'utf8').trim().split(/\r?\n/).slice(1).map((l) => l.split('\t'));
for (const c of rows('envelope_cells.tsv')) cells.set(`${c[0]}|${c[1]}|${c[2]}`, { n: +c[3], thin: c[4] === '1', accel: Number(c[5]), brake: Number(c[6]), course: +c[7], latg: +c[8] });
for (const c of rows('envelope_slide.tsv')) slide.set(`${c[0]}|${c[1]}|${c[2]}`, { n: +c[3], thin: c[4] === '1', keep: +c[5] }); const env = { opts, cells, slide };
for (const [a, ls] of Object.entries(laps)) { const fr = R.filter((q) => LE.some((l) => ls.includes(l.lap) && q.tt >= l.t0 && q.tt < l.t1));
  const gh = {}; for (const q of fr) gh[q.gear] = (gh[q.gear] || 0) + 1;
  const acc = fr.filter((q) => S.checkAnyGear({ ...q, gearing: 'G13' }, env, E).includes('accel')), brk = fr.filter((q) => S.checkAnyGear({ ...q, gearing: 'G13' }, env, E).includes('brake'));
  const hist = (xs, f) => { const h = {}; for (const q of xs) { const k = f(q); h[k] = (h[k] || 0) + 1; } return Object.entries(h).sort((x, y) => +x[0] - +y[0]).map(([k, v]) => `${k}:${v}`).join(' '); };
  const rowsOf = (xs) => { const r = xs.map((q) => q.row).sort((x, y) => x - y); return r.length ? `rows ${r[0]}-${r[r.length - 1]}` : ''; };
  console.log(`${a}: gears ${hist(fr, (q) => q.gear)}; accel out ${acc.length} by band ${hist(acc, (q) => E.band(q.v, 50))}, gas med ${acc.length ? acc.map((q) => q.gas).sort()[acc.length >> 1] : '-'}, air ${acc.filter((q) => q.air).length}, ${rowsOf(acc)}; brake out ${brk.length} by band ${hist(brk, (q) => E.band(q.v, 50))}, brake med ${brk.length ? brk.map((q) => q.brake).sort()[brk.length >> 1].toFixed(2) : '-'}, gas med ${brk.length ? brk.map((q) => q.gas).sort()[brk.length >> 1].toFixed(2) : '-'}`); }

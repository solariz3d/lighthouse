// dip21.js (pane P, D706): the approach to a slow point, row by row (every STEP rows from A before to B after the target's minimum row),
// medians over car21's timed laps (E's record, car 1, mode 1): km/h, the target t, the driver's 204, the gas asked (201) and got, the
// brake asked (202) and got, the body slip |hdg - vdir| (deg), 206, and the four tyres loaded. Numbers and rows only.
// usage: [A=200 B=60 STEP=10] node dip21.js <rec dir> <target dump> <row> [<row> ...]
'use strict';
const fs = require('fs'), path = require('path');
const [dir, dump, ...rs] = process.argv.slice(2), A = +(process.env.A || 200), B = +(process.env.B || 60), STEP = +(process.env.STEP || 10);
const TG = []; let N = 0;
for (const l of fs.readFileSync(dump, 'utf8').split(/\r?\n/)) { const c = l.split('\t'); if (c[0] === 'ROW') { TG[+c[1]] = +c[2]; N = Math.max(N, +c[1]); } }
const W = (i) => ((i - 1 + N * 4) % N) + 1;
let ix = null, ixE = null; const F = [], L = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] === 'H' && c[1] === 'cols_E') { ixE = {}; c[2].split(',').forEach((k, j) => { ixE[k] = j + 1; }); continue; }
  if (c[0] === 'E' && ixE && c[ixE.car] === '1' && c[ixE.kind] === 'lap') { const m = /lap=(\d+);ms=(\d+)/.exec(c[ixE.info]); if (m) L.push({ lap: +m[1], ms: +m[2], t1: +c[ixE.t] }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), r: g('p205'), m: g('p209'), kmh: g('kmh'), g204: g('p204'), ga: g('p201'), gas: g('gas'), ba: g('p202'), brk: g('brake'), o: g('p206'),
    slip: Math.abs((((g('hdg') - g('vdir')) + 540) % 360) - 180), ld: [0, 1, 2, 3].filter((k) => g('st' + k) > 0.012).length });
}
F.sort((a, b) => a.t - b.t);
const timed = L.filter((p) => p.lap >= 2).map((p) => [p.t1 - p.ms / 1000, p.t1]);
const byRow = new Map(); for (const q of F) { if (q.m !== 1 || !timed.some(([a, b]) => q.t >= a && q.t < b)) continue; if (!byRow.has(q.r)) byRow.set(q.r, []); byRow.get(q.r).push(q); }
const med = (a) => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); const n = s.length; return n ? (n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };
for (const r0 of rs.map(Number)) {
  console.log(`\nslow point at row ${r0} (target ${TG[r0].toFixed(1)} km/h)`);
  console.log('row | km/h | target | 204 | gas asked / got | brake asked / got | slip deg | 206 | tyres loaded');
  for (let k = -A; k <= B; k += STEP) { const r = W(r0 + k), a = byRow.get(r) || []; const m = (key) => med(a.map((q) => q[key]));
    console.log(`${r} | ${m('kmh').toFixed(1)} | ${TG[r].toFixed(1)} | ${m('g204').toFixed(1)} | ${m('ga').toFixed(2)} / ${m('gas').toFixed(2)} | ${m('ba').toFixed(2)} / ${m('brk').toFixed(2)} | ${m('slip').toFixed(1)} | ${m('o').toFixed(2)} | ${m('ld').toFixed(0)}`); }
}

'use strict';
// passes21d.js (pane P, D706): car21d's run pass by pass (a pass is one arm until its pass-end line: a lap end, a tow or a put-back).
// Per pass, car 1, from the record: its arm (published 217, named by the log's pass-end lines in order), start and end (s, row, mode),
// how it started (from the box: the first mode-1 km/h under 30) and how it ended (the log line just before its pass-end line), the
// rows it drove in mode 1, its km/h (median and largest in mode 1), the line crossings in it (the record's lap events, with their
// times), the engaged gear on its mode-1 ground frames, and the requested gear (220) as a gear. Prints counts, rows, seconds, km/h.
// usage: node passes21d.js <rec dir> <CSP log> <armsplit.js>
const fs = require('fs'), path = require('path');
const [dir, logF, asF] = process.argv.slice(2);
if (!asF) { console.error('usage: node passes21d.js <rec dir> <CSP log> <armsplit.js>'); process.exit(2); }
const AS = require(path.resolve(asF)), logText = fs.readFileSync(logF, 'utf8'), zero = AS.readLog(logText).zero;
const LL = logText.split(/\r?\n/).map((l) => { const m = /^\s*([0-9a-f]+)\s+\S+\s.*T-180 local AI(.*)$/.exec(l); return m ? { t: parseInt(m[1], 16) / 1000 - zero, s: m[2] } : null; }).filter(Boolean);
const PE = LL.filter((x) => /\(car21b\): pass end, arm/.test(x.s)).map((x) => ({ t: x.t, arm: /arm (\S+?):/.exec(x.s)[1] }));
const cause = (t) => { const c = LL.filter((x) => x.t <= t + 0.01 && x.t > t - 30 && !/pass end|pace sweep/.test(x.s)); const k = c.reverse().find((x) => /stuck|put back|tow/.test(x.s)); return k ? k.s.replace(/^:\s*/, '').replace(/\(its road is [0-9]+ m (above|below) the car\)/, '(road $1 the car)') : 'a line crossing'; };
let ix = null, ixE = null; const F = [], LE = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] === 'H' && c[1] === 'cols_E') { ixE = {}; c[2].split(',').forEach((k, j) => { ixE[k] = j + 1; }); continue; }
  if (c[0] === 'E' && ixE && c[ixE.car] === '1' && c[ixE.kind] === 'lap') { const m = /lap=(\d+);ms=(\d+)/.exec(c[ixE.info]); if (m) LE.push({ lap: +m[1], ms: +m[2], t1: +c[ixE.t] }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), r: g('p205'), m: g('p209'), arm: g('p217'), kmh: g('kmh'), gear: g('gear'), rq: g('p220'),
    gnd: g('ground') > -0.5 && [0, 1, 2, 3].filter((k) => g('st' + k) > 0.012).length >= 3 });
}
F.sort((a, b) => a.t - b.t);
const med = (a) => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; };
console.log(`record: ${F.length} car-1 frames, ${LE.length} lap events (${LE.map((l) => `lap ${l.lap} ${(l.ms / 1000).toFixed(3)} s at ${l.t1.toFixed(1)} s`).join('; ')}); log: ${PE.length} pass-end lines`);
console.log('| # | arm | from s | to s | start | rows driven in mode 1 (first -> last) | km/h median, max | crossings in it | how it ended | engaged gear on ground frames (gear: share) | requested as gear (share) |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|');
let t0 = -Infinity;
PE.forEach((p, k) => {
  const fr = F.filter((q) => q.t > t0 && q.t <= p.t + 0.05), m1 = fr.filter((q) => q.m === 1);
  const rows = new Set(m1.map((q) => Math.round(q.r))), g = m1.filter((q) => q.gnd);
  const gc = {}; for (const q of g) gc[q.gear] = (gc[q.gear] || 0) + 1; const rc = {}; const ga = g.filter((q) => q.rq > 0); for (const q of ga) rc[q.rq - 1] = (rc[q.rq - 1] || 0) + 1;
  const shr = (o, n) => Object.keys(o).sort((a, b) => a - b).map((x) => `${x}: ${(100 * o[x] / n).toFixed(0)}%`).join(', ') || '-';
  const fromBox = m1.length && m1[0].kmh < 30;
  const cr = LE.filter((l) => l.t1 > t0 && l.t1 <= p.t + 0.5);
  console.log(`| ${k + 1} | ${p.arm} | ${fr.length ? fr[0].t.toFixed(1) : '-'} | ${p.t.toFixed(1)} | ${fromBox ? 'from the box' : m1.length ? 'rolling, ' + m1[0].kmh.toFixed(0) + ' km/h at row ' + Math.round(m1[0].r) : '-'} | ${rows.size} (${m1.length ? Math.round(m1[0].r) + ' -> ' + Math.round(m1[m1.length - 1].r) : '-'}) | ${med(m1.map((q) => q.kmh)).toFixed(0)}, ${m1.length ? Math.max(...m1.map((q) => q.kmh)).toFixed(0) : '-'} | ${cr.map((l) => `lap ${l.lap} ${(l.ms / 1000).toFixed(3)} s`).join(', ') || 'none'} | ${cause(p.t)} | ${shr(gc, g.length)} | ${shr(rc, ga.length)} |`);
  t0 = p.t + 0.05;
});
const tail = F.filter((q) => q.t > t0), tm = tail.filter((q) => q.m === 1);
console.log(`after the last pass-end line: ${tail.length} frames to ${tail.length ? tail[tail.length - 1].t.toFixed(1) : '-'} s, ${new Set(tm.map((q) => Math.round(q.r))).size} rows in mode 1${tm.length ? ` (${Math.round(tm[0].r)} -> ${Math.round(tm[tm.length - 1].r)}), arm index ${tail[tail.length - 1].arm}` : ''}`);

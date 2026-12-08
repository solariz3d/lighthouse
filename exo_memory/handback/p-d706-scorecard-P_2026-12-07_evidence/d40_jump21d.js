'use strict';
// jump21d.js (pane P, D706, the chair's 12:13:32Z): car21d's jump approach, rows FROM-TO (4900-5650), per pass, car 1, from the record and
// the CSP log. Per pass (label:t0-t1, the record's seconds):
//  - the log's jump lines in the window: the lip (km/h), the jack, the flight's end, the landing recovery's end, stuck / tow / put-back;
//    the air-control and aim lines are left out (they carry the landing's slope and bank);
//  - the record's take-off and landing events (km/h, air seconds, on the road), never their positions;
//  - per BIN rows: frames, km/h, engaged gear, requested gear (220 - 1), gas, brake, steer, body slip |beta| median and largest, pitch and
//    roll (deg), offset (206) median and largest |.|, target (204), wheels with travel (fewest), the edit masks seen (218: a 1, b 2, c 4,
//    d 8, V3 16, gate 32, capped target 64), mode;
//  - the last LAST seconds before the pass's end, every STEP s, the same fields per frame.
// Prints rows, km/h, seconds, degrees, metres of offset, counts and masks; no position, no value of his car.
// usage: [FROM=4900 TO=5650 BIN=25 LAST=3 STEP=0.25] node jump21d.js <rec dir> <CSP log> <armsplit.js> <label:t0-t1> ...
const fs = require('fs'), path = require('path');
const [dir, logF, asF, ...W] = process.argv.slice(2);
if (!W.length) { console.error('usage: node jump21d.js <rec dir> <CSP log> <armsplit.js> <label:t0-t1> ...'); process.exit(2); }
const FROM = +(process.env.FROM || 4900), TO = +(process.env.TO || 5650), BIN = +(process.env.BIN || 25), LAST = +(process.env.LAST || 3), STEP = +(process.env.STEP || 0.25);
const wins = W.map((a) => { const m = /^([^:]+):([\d.]+)-([\d.]+)$/.exec(a); if (!m) { console.error('bad window ' + a); process.exit(2); } return { label: m[1], t0: +m[2], t1: +m[3] }; });
const AS = require(path.resolve(asF)), logText = fs.readFileSync(logF, 'utf8'), zero = AS.readLog(logText).zero;
const LL = logText.split(/\r?\n/).map((l) => { const m = /^\s*([0-9a-f]+)\s+\S+\s.*T-180 local AI(.*)$/.exec(l); return m ? { t: parseInt(m[1], 16) / 1000 - zero, s: m[2].replace(/^:\s*/, '') } : null; }).filter(Boolean);
const JUMP = /lip|jack|flight from|landing recovery from .* ended|stuck|towing|tow ended|put back|with gas/;
let ix = null, ixE = null; const F = [], EV = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] === 'H' && c[1] === 'cols_E') { ixE = {}; c[2].split(',').forEach((k, j) => { ixE[k] = j + 1; }); continue; }
  if (c[0] === 'E' && ixE && c[ixE.car] === '1' && /takeoff|landing/.test(c[ixE.kind])) { EV.push({ t: +c[ixE.t], kind: c[ixE.kind], info: c[ixE.info].replace(/takeoff_spline=[^;]*;?/, '') }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const g = (k) => +c[ix[k]];
  let b = g('vdir') - g('hdg'); b = ((b + 540) % 360) - 180; if (Math.abs(b) > 90) b = Math.sign(b) * (180 - Math.abs(b));
  F.push({ t: g('t'), r: g('p205'), m: g('p209'), kmh: g('kmh'), gear: g('gear'), rq: g('p220'), gas: g('gas'), brk: g('brake'), steer: g('steer'), beta: b,
    pitch: g('pitch'), roll: g('roll'), off: g('p206'), tgt: g('p204'), mask: g('p218'), wh: [0, 1, 2, 3].filter((k) => g('st' + k) > 0.012).length });
}
F.sort((a, b) => a.t - b.t);
const med = (a) => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; };
const f0 = (x) => (Number.isFinite(x) ? x.toFixed(0) : '-'), f1 = (x) => (Number.isFinite(x) ? x.toFixed(1) : '-'), f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : '-');
const mode = (a) => { const c = {}; for (const x of a) c[x] = (c[x] || 0) + 1; return Object.keys(c).sort((x, y) => c[y] - c[x])[0]; };
const masks = (a) => [...new Set(a)].sort((x, y) => x - y).join('/');
const inRows = (q) => q.r >= FROM && q.r < TO;
for (const w of wins) {
  const fr = F.filter((q) => q.t >= w.t0 && q.t <= w.t1);
  console.log(`\n=== ${w.label} (${w.t0}-${w.t1} s): ${fr.length} frames; in rows ${FROM}-${TO - 1}: ${fr.filter(inRows).length}`);
  for (const x of LL.filter((x) => x.t >= w.t0 - 0.05 && x.t <= w.t1 + 0.05 && JUMP.test(x.s))) console.log(`  log ${x.t.toFixed(2)} s: ${x.s}`);
  for (const e of EV.filter((e) => e.t >= w.t0 && e.t <= w.t1)) { const q = fr.reduce((b, q) => (Math.abs(q.t - e.t) < Math.abs(b.t - e.t) ? q : b), fr[0]);
    if (q && q.r >= FROM - 200 && q.r < TO + 200) console.log(`  record ${e.t.toFixed(2)} s: ${e.kind} at row ${f0(q.r)} (${e.info})`); }
  console.log(`| rows | frames | mode | km/h | gear (req) | gas / brake | steer | |beta| med (max) | pitch / roll | offset med (max |.|) | target | wheels (fewest) | masks |`);
  console.log('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (let r0 = FROM; r0 < TO; r0 += BIN) { const q = fr.filter((x) => x.r >= r0 && x.r < r0 + BIN); if (!q.length) continue;
    const rq = q.filter((x) => x.rq > 0);
    console.log(`| ${r0}-${r0 + BIN - 1} | ${q.length} | ${mode(q.map((x) => x.m))} | ${f0(med(q.map((x) => x.kmh)))} | ${mode(q.map((x) => x.gear))} (${rq.length ? mode(rq.map((x) => x.rq - 1)) : '-'}) | ${f2(med(q.map((x) => x.gas)))} / ${f2(med(q.map((x) => x.brk)))} | ${f2(med(q.map((x) => x.steer)))} | ${f1(med(q.map((x) => Math.abs(x.beta))))} (${f1(Math.max(...q.map((x) => Math.abs(x.beta))))}) | ${f1(med(q.map((x) => x.pitch)))} / ${f1(med(q.map((x) => x.roll)))} | ${f2(med(q.map((x) => x.off)))} (${f2(Math.max(...q.map((x) => Math.abs(x.off))))}) | ${f0(med(q.map((x) => x.tgt)))} | ${Math.min(...q.map((x) => x.wh))} | ${masks(q.map((x) => x.mask))} |`); }
  const end = fr.length ? fr[fr.length - 1].t : NaN, lastF = fr.filter((q) => q.t >= end - LAST);
  console.log(`  the last ${LAST} s (to ${f1(end)} s), every ${STEP} s:`);
  console.log('| t | row | mode | km/h | gear (req) | gas / brake | steer | beta | pitch / roll | offset | target | wheels | mask |');
  console.log('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  let next = -Infinity; for (const q of lastF) { if (q.t < next) continue; next = q.t + STEP;
    console.log(`| ${q.t.toFixed(2)} | ${f0(q.r)} | ${q.m} | ${f0(q.kmh)} | ${q.gear} (${q.rq > 0 ? q.rq - 1 : '-'}) | ${f2(q.gas)} / ${f2(q.brk)} | ${f2(q.steer)} | ${f1(q.beta)} | ${f1(q.pitch)} / ${f1(q.roll)} | ${f2(q.off)} | ${f0(q.tgt)} | ${q.wh} | ${q.mask} |`); }
}

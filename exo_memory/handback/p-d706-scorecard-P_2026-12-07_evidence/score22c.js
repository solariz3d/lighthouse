// score22c.js (pane P, D706): car22c against B's registered outcomes (handback p-d706-car22-B section 10.5) and S1 as section 10.2
// states, from E's record, the car's CSP log and its cap file. Per pass (as why22.js splits them: on the line, 209 1 or 4, a step over
// 5 m ends a pass): spin frames (|hdg - vdir| past 90) at rows 290-320, 222-405 and 2000-2200 where the pass covers them, the first
// spin row, the first 0.2 s with all four tyres unloaded, the first frame over 8 m off the line. Laps from the record's lap events,
// put-backs from the log. The cap held: frames with p204 > 0 over the cap of their row and the next by more than 0.1 km/h (B 10.4; a
// take-off floor may hold a row over it, which this cannot tell, so those rows are listed). Rows, speeds and counts only; no position.
// S1=zero (car22c-r2, B section 12.2, whose count is x > 1 + 1e-4): S1 holds only with x past F 0 and R 0 on every counts line; else B 10.2's band.
// usage: [S1=zero] node score22c.js <rec dir> <t180_speedcap22c.csv> <csp log>
'use strict';
const fs = require('fs'), path = require('path');
const [dir, capF, logF] = process.argv.slice(2);
let ix = null, ixE = null; const F = [], LAPS = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] === 'H' && c[1] === 'cols_E') { ixE = {}; c[2].split(',').forEach((k, j) => { ixE[k] = j + 1; }); continue; }
  if (c[0] === 'E' && ixE && c[ixE.car] === '1' && c[ixE.kind] === 'lap') { const m = /lap=(\d+);ms=(\d+)/.exec(c[ixE.info]); if (m) LAPS.push({ lap: +m[1], ms: +m[2], t: +c[ixE.t] }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue;
  const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), x: g('x'), y: g('y'), z: g('z'), m: g('p209'), r: g('p205'), o: g('p206'), kmh: g('kmh'), tg: g('p204'), hdg: g('hdg'), vdir: g('vdir'),
    ld: [0, 1, 2, 3].filter((k) => g('st' + k) > 0.012).length });
}
if (!F.length) throw new Error('no frames of car 1');
F.sort((a, b) => a.t - b.t);
const wrap = (a) => ((a + 540) % 360) - 180;
for (const q of F) q.spin = Math.abs(wrap(q.hdg - q.vdir)) > 90;
const P = []; { let s = -1; for (let i = 0; i < F.length; i++) { const q = F[i], p = F[i - 1];
  const on = q.m === 1 || q.m === 4, step = p && Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) > 5;
  if (on && s < 0) s = i; else if (s >= 0 && (!on || step)) { P.push([s, i - 1]); s = on ? i : -1; } } if (s >= 0) P.push([s, F.length - 1]); }
const WIN = [['290-320', 290, 320], ['222-405', 222, 405], ['2000-2200', 2000, 2200]];
const tot = { '290-320': 0, '222-405': 0, '2000-2200': 0 }; let o2 = 0;
console.log(`car 1: ${F.length} frames, t ${F[0].t.toFixed(1)}-${F[F.length - 1].t.toFixed(1)}; ${P.length} passes on the line`);
for (const [s, e] of P) {
  const W = F.slice(s, e + 1).filter((q) => q.m === 1); if (!W.length) continue;
  const parts = WIN.map(([k, a, b]) => { const in_ = W.filter((q) => q.r >= a && q.r <= b); const n = in_.filter((q) => q.spin).length; tot[k] += n; if (k === '290-320' && n) o2++;
    return `${k}: ${in_.length ? n + ' past 90' : 'not reached'}`; });
  const sp = W.find((q) => q.spin), off = W.find((q) => Math.abs(q.o) > 8);
  let un = null; for (let j = 0; j < W.length && !un; j++) if (W[j].ld === 0) { let k = j; while (k < W.length && W[k].ld === 0) k++; if (k >= W.length || W[k - 1].t - W[j].t >= 0.2) un = W[j]; else j = k; }
  console.log(`  pass t ${F[s].t.toFixed(1)}-${F[e].t.toFixed(1)}, rows ${W[0].r.toFixed(0)} -> ${W[W.length - 1].r.toFixed(0)}: ${parts.join('; ')}; first spin ${sp ? 'row ' + sp.r.toFixed(0) + ' ' + sp.kmh.toFixed(0) + ' km/h' : 'none'}; tyres unloaded 0.2 s ${un ? 'row ' + un.r.toFixed(0) + ' ' + un.kmh.toFixed(0) + ' km/h' : 'never'}; over 8 m ${off ? 'row ' + off.r.toFixed(0) : 'never'}`);
}
console.log(`laps (record): ${LAPS.length ? LAPS.map((l) => `lap ${l.lap} ${l.ms} ms`).join(', ') : 'none'}`);
const log = fs.readFileSync(logF, 'utf8').split(/\r?\n/).filter((l) => /T-180 local AI/.test(l));
const pb = log.filter((l) => /put back by the game/.test(l)).length;
console.log(`log: put back by the game ${pb}; drives as car21 ${log.filter((l) => /drives as car21/.test(l)).length}; (car22c) lines ${log.filter((l) => /\(car22c\)/.test(l)).length}`);
for (const l of log.filter((l) => /\(car22c\)/.test(l))) console.log('  ' + l.replace(/^.*T-180 local AI /, '').replace(/\([^)]*\.csv[^)]*\)/, '(<cap file>)').slice(0, 220));
// S1 as B 10.2 states, S2's shares
let s1 = 'holds';
let nCounts = 0; const PAST = [];
for (const l of log.filter((l) => /\((car22b|car23)\): .*wheel-steps/.test(l))) { nCounts++;
  const m = /\((?:car22b|car23)\): (.*?): .*F (\d+) R (\d+); the servo acting F ([\d.]+)% R ([\d.]+)%; x past his peak F (\d+) R (\d+)/.exec(l); if (!m) throw new Error('unread: ' + l.slice(-120));
  const [, w, nf, nr, sf, sr, pf, pr] = m; const out = [];
  for (const [ax, n, sh, p] of [['F', +nf, +sf, +pf], ['R', +nr, +sr, +pr]]) { const act = n * sh / 100; if (n) PAST.push(p / n);  // the share is printed to 0.1 %, so acting is +-0.05 % of n
    const over = p > act + n * 0.0005; const rat = act ? p / act : NaN; const bad = process.env.D === '23' ? false : process.env.S1 === 'zero' ? p > 0 : over || (act >= 200 && (rat < 0.30 || rat > 0.70));
    if (bad) s1 = 'FAILS'; out.push(`${ax} steps ${n} servo ${sh}% (${act.toFixed(0)}) past ${p} ratio ${act ? rat.toFixed(3) : '-'}${bad ? ' **S1 FAIL**' : ''}`); }
  console.log(`  counts ${w}: ${out.join(' | ')}`);
}
console.log(`S1 (${process.env.S1 === 'zero' ? 'B 12.2: 0 on every line' : 'B 10.2'}): ${!nCounts ? 'NOT READ (no counts line in the log)' : process.env.D === '23' ? 'a reading: x past his peak on ' + (100 * Math.min(...PAST)).toFixed(1) + '-' + (100 * Math.max(...PAST)).toFixed(1) + ' % of ground steps, per line and axle' : s1}; counts lines read ${nCounts}${process.env.D === '23' ? ' (car23: not a bar, B section 2.6; a reading only)' : ''}`);
// the cap held
const cap = new Map(); for (const l of fs.readFileSync(capF, 'utf8').split(/\r?\n/)) { const m = /^(\d+),([\d.]+)$/.exec(l.trim()); if (m) cap.set(+m[1], +m[2]); }
const over = new Map(); let nTg = 0, nOver = 0, worst = 0;
for (const q of F) { if (!(q.tg > 0)) continue; nTg++; const r = Math.round(q.r); const c = Math.max(cap.get(r) ?? Infinity, cap.get(r + 1) ?? -Infinity);
  if (q.tg > c + 0.1) { nOver++; worst = Math.max(worst, q.tg - c); over.set(r, (over.get(r) || 0) + 1); } }
const rows = [...over.keys()].sort((a, b) => a - b); const runs = []; for (const r of rows) { const L = runs[runs.length - 1]; if (L && r <= L[1] + 1) L[1] = r; else runs.push([r, r]); }
console.log(`cap: ${cap.size} rows read; frames with p204 > 0: ${nTg}; over the cap of their row and the next by > 0.1 km/h: ${nOver} frames on ${rows.length} rows (worst +${worst.toFixed(1)} km/h)${runs.length ? '; rows ' + runs.slice(0, 30).map(([a, b]) => (a === b ? a : a + '-' + b)).join(', ') + (runs.length > 30 ? ', ...' : '') : ''}`);
const o1 = LAPS.length >= 3 && pb === 0 && tot['222-405'] === 0 && tot['2000-2200'] === 0;
console.log(`O2 (a frame past 90 at rows 290-320 on any pass): ${o2 ? 'YES, on ' + o2 + ' pass(es)' : 'no'}; O1 (3 laps, no put-back, no frame past 90 at 222-405 or 2000-2200): ${o1 ? 'YES' : 'no'}; so ${o2 ? 'O2' : o1 ? 'O1' : 'O3'}`);
// D=23 (car23, B's car23 section 2.4, row B): the same reading, per traversal of rows 1990-2400 (a pass that laps has one per lap); B holds when every pass that reaches row 2000 has no frame past 90
// at rows 2000-2200 and is on the road at row 2200 (the which-car lines are printed; car23 carries the forced line by design).
// D=1 (car22d, B section 14.3): per pass that reaches row 2000, the spin frames at rows 2000-2200 and the first, and whether the car is
// still on the road at row 2200 (a frame at row 2200 or later before any 0.2 s with all four tyres unloaded or any frame over 8 m off
// the line from row 2000); then D1 (every such pass clears) or D2 (a spin at 2000-2200 on any pass), and the which-car lines.
if (process.env.D === '1' || process.env.D === '23') {
  let reach = 0, spinP = 0, clearP = 0;
  for (const [s, e] of P) {
    const W = F.slice(s, e + 1).filter((q) => q.m === 1); const inB = (q) => q.r >= 1990 && q.r < 2400;
    const runs = []; for (let i = 0; i < W.length; i++) if (inB(W[i]) && !(i > 0 && inB(W[i - 1]))) { let k = i; while (k < W.length && inB(W[k])) k++; runs.push([i, k]); }
    for (const [ra, rb] of runs) { const i0 = W.slice(ra, rb).findIndex((q) => q.r >= 2000 && q.r < 2300); if (i0 < 0) continue; reach++;
    const B = W.slice(ra + i0, rb); let leftAt = null;
    for (let j = 0; j < B.length && !leftAt; j++) { if (B[j].r >= 2200 || B[j].r < 1990) break; if (Math.abs(B[j].o) > 8) leftAt = B[j];
      else if (B[j].ld === 0) { let k = j; while (k < B.length && B[k].ld === 0) k++; if (k >= B.length || B[k - 1].t - B[j].t >= 0.2) leftAt = B[j]; else j = k; } }
    const inS = B.filter((q) => q.r >= 2000 && q.r <= 2200); const sp = inS.filter((q) => q.spin); const at2200 = !leftAt && B.some((q) => q.r >= 2200 && q.r < 2400);
    if (sp.length) spinP++; if (!sp.length && at2200) clearP++;
    console.log(`  D, pass t ${F[s].t.toFixed(1)}, at t ${B[0].t.toFixed(1)}: rows 2000-2200 ${sp.length} frames past 90${sp.length ? ', first row ' + sp[0].r.toFixed(0) + ' ' + sp[0].kmh.toFixed(0) + ' km/h' : ''}; ${leftAt ? 'left before row 2200, at row ' + leftAt.r.toFixed(0) : at2200 ? 'on the road at row 2200' : 'did not reach row 2200'}`);
  } }
  const law = log.filter((l) => /the law on every row/.test(l)).length, forced = log.filter((l) => /rows 2000-2200 driven at/.test(l)).length;
  console.log(`which car (B 14.2): "the law on every row" lines ${law}; "rows 2000-2200 driven at" lines ${forced}`);
  if (process.env.D === '23') console.log(`B (car23, B section 2.4): ${reach} traversals reach row 2000; ${spinP} spin at 2000-2200; ${reach - clearP - spinP} leave there without a spin; so ${!reach ? 'not reached' : clearP === reach ? 'HOLDS' : 'WRONG'}`); else
  console.log(`D: ${reach} passes reach row 2000; ${spinP} spin at 2000-2200; ${clearP} clear it; so ${!reach || !law || forced ? 'VOID (B 14.3)' : spinP ? 'D2' : clearP === reach ? 'D1' : 'neither (a pass left at 2000-2200 without a spin)'}`);
}

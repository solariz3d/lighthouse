// score0a.js (pane P, D706): car0a's registered rows (B's p-d706-car0-B section 7), from E's record. Read only; offsets, rows and
// rates, no positions.
//   usage: node score0a.js <rec dir> <profile csv> <tire_lat_curve.lut>      (B706 = B's rec706.js; CAR = the car, default 0)
// Frames: the A lines of the car (every frame). If the car has none, the S lines are used and the output says so on its first line.
// Channels (O's writer, controller source): 203 the column as written, 204 target km/h, 205 row, 206 offset m, 207 the law's rate
//   ask r (rad/s), 209 mode (1 ground, 2 held before the green, 4 flight, 7 parked).
// Rows:
//   R1 per landing (B's touchdown, rec706 passes over row 5502): at touchdown + 0.4 s, |206| no more than 0.55 m over its touchdown
//     value and |slip| <= 8.8 deg; at touchdown + 1.2 s, |206| <= 0.37 m and |slip| <= 2.8 deg. slip = hdg - vdir.
//   R2 per landing: on the road through row 5900 (off = all four st <= 0.012 for 0.1 s or more, or 209 = 7).
//   R5: the course rate (d vdir / dt over +-0.05 s, rad/s) against the column (203) on ground frames (all four st > 0.012, 209 = 1)
//     at 150-300 km/h with 203 within 0.02 of itself over the 0.3 s before: K = sum(r u) / sum(u^2) on |u| >= 0.01, and a fit with
//     an intercept. Registered: K in -1.0 ... -4.0.
//   R6: above 100 km/h, sign flips of 203 between successive frames with |203| > 0.5 (within 2 s of each other). Registered: 0.
//   R7: from the green (the first frame 209 leaves 2): the first frame within 6 m of the line (|206|), within 20 s; the collision
//     events (E lines) of the car in that time, with their depth.
//   R8: the lap events of the car (E lines: lap, ms). Lap 1 starts from the box; laps 2 on are flying.
//   The premise falsifier: on each landing, the share of frames from touchdown to + 1.2 s with the rate ask at its bound
//     (|207| >= 0.99 mu(Fz) g / v, the driver's bound recomputed from the lut) and with the column at the bound's column
//     (|203| >= 0.99 rb / 2, r alone at the bound with no integral, as B's 0.07 at 400 km/h reads it).
'use strict';
const fs = require('fs'), path = require('path');
const R = require(process.env.B706);
const [dir, prof, lutPath] = process.argv.slice(2);
if (!dir || !prof || !lutPath) throw new Error('usage: node score0a.js <rec dir> <profile csv> <tire_lat_curve.lut>');
const CAR = process.env.CAR || '0';
const P = R.readProfile(prof);
// the driver's bound: mu from the lut at Fz = (850 g + 200 v) / 4, |r| <= mu g / max(v, 1)
const lut = fs.readFileSync(lutPath, 'utf8').split(/\r?\n/).map((l) => l.match(/^\s*([\d.]+)\s*\|\s*([\d.]+)/)).filter(Boolean).map((m) => [+m[1], +m[2]]);
if (lut.length < 2) throw new Error('lut: fewer than 2 points');
const muAt = (fz) => { if (fz <= lut[0][0]) return lut[0][1]; for (let k = 1; k < lut.length; k++) if (fz <= lut[k][0]) { const a = lut[k - 1], b = lut[k]; return a[1] + (b[1] - a[1]) * (fz - a[0]) / (b[0] - a[0]); } return lut[lut.length - 1][1]; };
const rb = (v) => { v = Math.max(v, 0); return muAt((850 * 9.81 + 200 * v) / 4) * 9.81 / Math.max(v, 1); };
let ix = null, ixE = null; const FA = [], FS = [], EV = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] === 'H' && c[1] === 'cols_E') { ixE = {}; c[2].split(',').forEach((k, j) => { ixE[k] = j + 1; }); continue; }
  if (c[0] === 'E' && ixE && c[ixE.car] === CAR) { EV.push({ t: +c[ixE.t], kind: c[ixE.kind], info: c[ixE.info] || '' }); continue; }
  if ((c[0] !== 'A' && c[0] !== 'S') || !ix || c[ix.car] !== CAR) continue;
  const g = (k) => (ix[k] === undefined || c[ix[k]] === '' || c[ix[k]] === 'na' ? NaN : +c[ix[k]]);
  (c[0] === 'A' ? FA : FS).push({ t: g('t'), x: g('x'), y: g('y'), z: g('z'), kmh: g('kmh'), hdg: g('hdg'), vdir: g('vdir'), roll: g('roll'),
    w203: g('p203'), w204: g('p204'), r205: g('p205'), p206: g('p206'), w207: g('p207'), mode: g('p209'),
    lk: [g('lk0'), g('lk1'), g('lk2'), g('lk3')], st: [g('st0'), g('st1'), g('st2'), g('st3')] });
}
const F = FA.length ? FA : FS;
if (!F.length) { console.log(`car ${CAR}: no A lines and no S lines in the record`); process.exit(0); }
F.sort((a, b) => a.t - b.t); R.placeAll(F, P);
const dts = []; for (let j = 1; j < F.length; j++) dts.push(F[j].t - F[j - 1].t); dts.sort((a, b) => a - b);
console.log(`car ${CAR}: ${FA.length ? 'the A lines' : 'NO A LINES: the S lines'} (${FA.length} A, ${FS.length} S); ${F.length} frames, t ${F[0].t.toFixed(3)}-${F[F.length - 1].t.toFixed(3)}, median dt ${(dts[dts.length >> 1] * 1000).toFixed(2)} ms`);
const nan = (k) => F.filter((q) => !Number.isFinite(q[k])).length;
console.log(`channels not finite: 203 ${nan('w203')}, 204 ${nan('w204')}, 206 ${nan('p206')}, 207 ${nan('w207')}, 209 ${nan('mode')}, vdir ${nan('vdir')} of ${F.length}`);
const wrap = (a) => ((a + 540) % 360) - 180, slip = (q) => Math.abs(wrap(q.hdg - q.vdir)), f3 = (x) => (Number.isFinite(x) ? x.toFixed(3) : 'na');
const at = (t) => F[R.at(F, t)];
const crate = (t) => { const a = at(t - 0.05), b = at(t + 0.05); return (b.t > a.t) ? wrap(b.vdir - a.vdir) * Math.PI / 180 / (b.t - a.t) : NaN; };
const ground = (q) => q.st.every((v) => v > 0.012);
const modes = {}; for (const q of F) modes[q.mode] = (modes[q.mode] || 0) + 1;
console.log(`209 frames: ${Object.entries(modes).map(([k, v]) => `${k}: ${v}`).join(', ')}`);

// R1, R2 and the premise falsifier, per landing
const passes = R.passes(F, P, 5502);
console.log(`\nlandings (passes over row 5502): ${passes.length}`);
let r1ok = 0, r1n = 0, r2ok = 0, r2n = 0, fal = 0;
for (const [n, p] of passes.entries()) {
  if (p.td < 0) { console.log(`pass ${n + 1}: no touchdown read`); continue; }
  const td = F[p.td], t0 = td.t, q4 = at(t0 + 0.4), q12 = at(t0 + 1.2);
  const a4 = Math.abs(q4.p206) - Math.abs(td.p206), ok4 = a4 <= 0.55 && slip(q4) <= 8.8, ok12 = Math.abs(q12.p206) <= 0.37 && slip(q12) <= 2.8;
  r1n++; if (ok4 && ok12) r1ok++;
  console.log(`pass ${n + 1}: touchdown t ${f3(t0)}, row ${td.row.toFixed(1)}, ${td.kmh.toFixed(0)} km/h, 206 ${f3(td.p206)}, roll ${td.roll.toFixed(1)}, |slip| ${slip(td).toFixed(1)}`);
  console.log(`  R1 +0.4 s: row ${q4.row.toFixed(1)}, 206 ${f3(q4.p206)} (|206| ${a4 >= 0 ? '+' : ''}${a4.toFixed(2)} m on touchdown; <= 0.55), |slip| ${slip(q4).toFixed(2)} (<= 8.8) -> ${ok4 ? 'green' : 'RED'}`);
  console.log(`  R1 +1.2 s: row ${q12.row.toFixed(1)}, ${q12.kmh.toFixed(0)} km/h, 206 ${f3(q12.p206)} (<= 0.37), |slip| ${slip(q12).toFixed(2)} (<= 2.8) -> ${ok12 ? 'green' : 'RED'}`);
  const W = F.filter((q) => q.t >= t0 && q.t <= t0 + 1.2);
  const atR = W.filter((q) => Math.abs(q.w207) >= 0.99 * rb(q.kmh / 3.6)).length, atC = W.filter((q) => Math.abs(q.w203) >= 0.99 * rb(q.kmh / 3.6) / 2).length;
  const mx = W.reduce((a, q) => Math.max(a, slip(q)), 0), m206 = W.reduce((a, q) => Math.max(a, Math.abs(q.p206)), 0);
  const c203 = W.reduce((a, q) => [Math.min(a[0], q.w203), Math.max(a[1], q.w203)], [Infinity, -Infinity]);
  console.log(`  td to +1.2 s: ${W.length} frames; max |slip| ${mx.toFixed(1)}, max |206| ${m206.toFixed(2)}; 203 ${f3(c203[0])} ... ${f3(c203[1])}; rb at touchdown ${rb(td.kmh / 3.6).toFixed(3)} rad/s`);
  const half = W.length && atR / W.length > 0.5 && ok4 && ok12; if (half) fal++;
  console.log(`  premise falsifier: 207 at its bound on ${atR} of ${W.length} (${W.length ? (100 * atR / W.length).toFixed(0) : 'na'} %); 203 at rb/2 on ${atC} (${W.length ? (100 * atC / W.length).toFixed(0) : 'na'} %) -> ${half ? 'MET (R1 met with the ask at its bound on more than half)' : 'not met'}`);
  let off = null, reached = null, run0 = null;
  for (let j = p.td + 1; j < F.length; j++) { const q = F[j];
    if (q.row >= 5900 && q.row < 6500) { reached = q; break; }
    if (q.mode === 7) { off = { q, why: '209 = 7' }; break; }
    if (q.st.every((v) => v <= 0.012)) { if (run0 === null) run0 = j; if (q.t - F[run0].t >= 0.1) { off = { q: F[run0], why: 'all four tyres unloaded 0.1 s or more' }; break; } } else run0 = null;
    if (q.t - t0 > 30) break; }
  r2n++; if (reached && !off) r2ok++;
  console.log(`  R2: ` + (reached && !off ? `ON THE ROAD through row 5900 (+${(reached.t - t0).toFixed(2)} s, ${reached.kmh.toFixed(0)} km/h, 206 ${f3(reached.p206)})` : off ? `LEFT at +${(off.q.t - t0).toFixed(2)} s, row ${off.q.row.toFixed(1)}, ${off.q.kmh.toFixed(0)} km/h, 206 ${f3(off.q.p206)}, ${off.why}` : 'not read'));
}
console.log(`R1 met on ${r1ok} of ${r1n} landings; R2 on the road through 5900 on ${r2ok} of ${r2n}; premise falsifier (R1 at the bound) on ${fal}`);

// R5
const pts = [];
for (let j = 0; j < F.length; j++) { const q = F[j];
  if (q.mode !== 1 || !ground(q) || q.kmh < 150 || q.kmh > 300 || !Number.isFinite(q.w203)) continue;
  let steady = true; for (let k = j; k >= 0 && F[k].t >= q.t - 0.3; k--) if (Math.abs(F[k].w203 - q.w203) > 0.02 || !ground(F[k])) { steady = false; break; }
  if (!steady || q.t - F[0].t < 0.3) continue;
  const r = crate(q.t); if (Number.isFinite(r) && Math.abs(q.w203) >= 0.01) pts.push([q.w203, r]); }
if (pts.length) {
  const su2 = pts.reduce((a, [u]) => a + u * u, 0), sur = pts.reduce((a, [u, r]) => a + u * r, 0), n = pts.length;
  const mu = pts.reduce((a, [u]) => a + u, 0) / n, mr = pts.reduce((a, [, r]) => a + r, 0) / n;
  const sxx = pts.reduce((a, [u]) => a + (u - mu) ** 2, 0), sxy = pts.reduce((a, [u, r]) => a + (u - mu) * (r - mr), 0);
  const k1 = sxy / sxx, b1 = mr - k1 * mu, res = Math.sqrt(pts.reduce((a, [u, r]) => a + (r - k1 * u - b1) ** 2, 0) / n);
  const us = pts.map(([u]) => Math.abs(u)).sort((a, b) => a - b);
  console.log(`\nR5: ${n} frames (ground, 150-300 km/h, 203 steady 0.3 s, |203| >= 0.01; |203| p50 ${us[n >> 1].toFixed(3)}, max ${us[n - 1].toFixed(3)}): ` +
    `K through 0 = ${(sur / su2).toFixed(2)} rad/s per unit; with an intercept K = ${k1.toFixed(2)}, intercept ${b1.toFixed(3)} rad/s, residual ${res.toFixed(3)} -> ` +
    `${sur / su2 <= -1.0 && sur / su2 >= -4.0 ? 'inside -1.0 ... -4.0' : 'OUTSIDE -1.0 ... -4.0'}`);
} else console.log('\nR5: no frame qualifies (ground, 150-300 km/h, 203 steady 0.3 s, |203| >= 0.01)');

// R6
let flips = 0, last = null, big = 0, mx6 = 0, gflips = 0, glast = null, gbig = 0; const fl = [];
for (const q of F) { if (q.kmh <= 100 || q.mode !== 1 || !Number.isFinite(q.w203) || Math.abs(q.w203) <= 0.5) continue; gbig++; const s = Math.sign(q.w203); if (glast && glast.s !== s && q.t - glast.t <= 2) gflips++; glast = { s, t: q.t }; }
for (const q of F) { if (q.kmh <= 100 || !Number.isFinite(q.w203)) continue; mx6 = Math.max(mx6, Math.abs(q.w203));
  if (Math.abs(q.w203) > 0.5) { big++; const s = Math.sign(q.w203); if (last && last.s !== s && q.t - last.t <= 2) { flips++; if (fl.length < 5) fl.push(`t ${q.t.toFixed(2)} row ${q.row.toFixed(0)}`); } last = { s, t: q.t }; } }
console.log(`\nR6: above 100 km/h, max |203| ${mx6.toFixed(3)}; ${big} frames over 0.5; sign flips between them ${flips}` + (fl.length ? ` (${fl.join('; ')})` : '') + ` -> ${flips === 0 ? 'green' : 'RED'}; on 209 = 1 frames only: ${gbig} over 0.5, ${gflips} flips`);

// R7
const gi = F.findIndex((q, j) => j > 0 && F[j - 1].mode === 2 && q.mode !== 2);
if (gi < 0) console.log('\nR7: no green read (209 never leaves 2)');
else { const g0 = F[gi].t; const w6 = F.find((q) => q.t >= g0 && Math.abs(q.p206) <= 6);
  const lim = w6 ? Math.min(w6.t, g0 + 20) : g0 + 20, col = EV.filter((e) => e.kind === 'collision' && e.t >= g0 && e.t <= g0 + 20);
  console.log(`\nR7: the green at t ${f3(g0)}, row ${F[gi].row.toFixed(1)}, 206 ${f3(F[gi].p206)}; within 6 m: ` + (w6 ? `t ${f3(w6.t)} (+${(w6.t - g0).toFixed(2)} s), row ${w6.row.toFixed(1)}, ${w6.kmh.toFixed(0)} km/h` : 'NOT within 20 s') +
    `; collision events in green + 20 s: ${col.length}` + (col.length ? ` (${col.slice(0, 6).map((e) => `+${(e.t - g0).toFixed(2)} s ${e.info}`).join('; ')})` : '') +
    ` -> ${w6 && w6.t - g0 <= 20 && !col.filter((e) => e.t <= lim).length ? 'green' : 'RED or read'}`); }

// R8
const laps = EV.filter((e) => e.kind === 'lap');
console.log(`\nR8: lap events of car ${CAR}: ${laps.length ? laps.map((e) => `${e.info} at t ${e.t.toFixed(3)}`).join('; ') : 'none'}`);
const flying = laps.map((e) => { const m = /lap=(\d+);ms=(\d+)/.exec(e.info); return m ? { lap: +m[1], s: +m[2] / 1000 } : null; }).filter((x) => x && x.lap >= 2);
console.log(`  flying laps (lap 2 on): ${flying.length ? flying.map((x) => `lap ${x.lap} ${x.s.toFixed(3)} s (against car16's 100.814: ${x.s <= 100.814 ? 'faster' : 'slower'} by ${Math.abs(100.814 - x.s).toFixed(3)} s; against his 88.5: ${x.s <= 88.5 ? 'faster' : 'slower'} by ${Math.abs(88.5 - x.s).toFixed(3)} s)`).join('; ') : 'none'}`);
const ev = {}; for (const e of EV) ev[e.kind] = (ev[e.kind] || 0) + 1;
console.log(`events of car ${CAR}: ${Object.entries(ev).map(([k, v]) => `${k} ${v}`).join(', ')}`);

// score0c.js (pane P, D706; score0b.js plus car0c's block at its end, B section 10; with PLAN and CARDIR set, see the block).
// score0b.js (pane P, D706; score0a.js plus the pit exit): car0b's registered rows (B's p-d706-car0-B sections 7 and 9), from E's
// record. PE1-PE3 and the port's falsifier first: in the exit 209 = 6, 205 is the pit row and 206 the offset from the pit line.
//   PE1 (the log's lines, read by hand from the CSP log) is not in this reader; here: every exit stretch (209 = 6), its first and
//     last pit row and its start (the green or a put-back).
//   PE2: in each exit, max |206| <= 14.9 m; once |206| <= 2 m, it stays <= 2 m until the exit ends.
//   PE3: the first exit ends (209 leaves 6) within 20 s of the green, with no collision event of the car from the green to its end.
//   The port's falsifier: collision events while 209 = 6.
//   R7 here reads |206| only on 209 = 1 frames (206 is the racing line's offset there).
// From score0a.js: Read only; offsets, rows and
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
else { const g0 = F[gi].t; const w6 = F.find((q) => q.t >= g0 && q.mode === 1 && Math.abs(q.p206) <= 6);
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
// the pit exit
{ const ex = []; let cur = null;
  for (let j = 0; j < F.length; j++) { const q = F[j]; if (q.mode === 6) { if (!cur) cur = { a: j, b: j }; else cur.b = j; } else if (cur) { ex.push(cur); cur = null; } }
  if (cur) ex.push(cur);
  const col = EV.filter((e) => e.kind === 'collision');
  const g0i = F.findIndex((q, j) => j > 0 && F[j - 1].mode === 2 && q.mode !== 2), g0 = g0i >= 0 ? F[g0i].t : NaN;
  console.log(`\nthe pit exit: ${ex.length} stretch(es) with 209 = 6; the green at t ${f3(g0)}`);
  let fal = 0;
  for (const [n, e] of ex.entries()) { const W = F.slice(e.a, e.b + 1), a = W[0], b = W[W.length - 1], nx = F[e.b + 1];
    const mx = W.reduce((m, q) => Math.max(m, Math.abs(q.p206)), 0); const j2 = W.findIndex((q) => Math.abs(q.p206) <= 2);
    const after = j2 >= 0 ? W.slice(j2).reduce((m, q) => Math.max(m, Math.abs(q.p206)), 0) : NaN;
    const c = col.filter((x) => x.t >= a.t && x.t <= b.t); fal += c.length;
    console.log(`exit ${n + 1}: t ${f3(a.t)}-${f3(b.t)} (${(b.t - a.t).toFixed(2)} s), pit rows ${a.r205} -> ${b.r205}, 206 ${f3(a.p206)} -> ${f3(b.p206)}, ${b.kmh.toFixed(0)} km/h at its end; next 209 ${nx ? nx.mode : 'none'}` +
      `${nx ? `, row ${nx.row.toFixed(1)}, 206 ${f3(nx.p206)}` : ''}`);
    console.log(`  PE2: max |206| ${mx.toFixed(2)} (<= 14.9) ; joined (|206| <= 2) ` + (j2 >= 0 ? `at +${(W[j2].t - a.t).toFixed(2)} s, pit row ${W[j2].r205}, then max |206| ${after.toFixed(2)}` : 'never') +
      ` -> ${mx <= 14.9 && j2 >= 0 && after <= 2 ? 'green' : 'RED'}; km/h max ${W.reduce((m, q) => Math.max(m, q.kmh), 0).toFixed(0)}`);
    console.log(`  collision events in this exit: ${c.length}` + (c.length ? ` (${c.slice(0, 6).map((x) => `+${(x.t - a.t).toFixed(2)} s ${x.info}`).join('; ')})` : '')); }
  if (ex.length && Number.isFinite(g0)) { const e = ex[0], end = F[e.b].t, c = col.filter((x) => x.t >= g0 && x.t <= end);
    console.log(`PE3: the first exit ends at t ${f3(end)}, +${(end - g0).toFixed(2)} s from the green, pit row ${F[e.b].r205}; collision events from the green to it: ${c.length} -> ${end - g0 <= 20 && !c.length ? 'green' : 'RED'}`); }
  else console.log('PE3: no exit read');
  console.log(`the port's falsifier (collision events while 209 = 6): ${fal} -> ${fal ? 'MET' : 'not met'}`); }
// --- car0c (B section 10): the bound from his frames, the chair's 300 row, C1, the bound's falsifier, and the envelope ---
// PLAN = dump0c.js's JSON, CARDIR = the car folder (env0c.js reads its his_rate.csv, his_th.csv and lut). On the ground (209 = 1)
// the driver's row i is 205 (1-based); its bin is floor((i - 1) / 10).
if (process.env.PLAN) {
  const E = require(path.join(__dirname, 'env0c.js')).load(process.env.PLAN, process.env.CARDIR);
  const D2R = Math.PI / 180;
  const ok1 = (q) => q.mode === 1 && Number.isFinite(q.r205) && q.r205 >= 1 && q.r205 <= E.n;
  const gnd = (q) => ok1(q) && ground(q);
  // the course rate as his table's (B's hisrate706.js: atan2(vx, vz) over +-6 frames at 4 ms, so +-0.024 s); here vdir over +-0.024 s
  const crateH = (t) => { const a = at(t - 0.024), b = at(t + 0.024); return (b.t > a.t) ? wrap(b.vdir - a.vdir) * D2R / (b.t - a.t) : NaN; };
  const pct = (xs, p) => { if (!xs.length) return NaN; const s = xs.slice().sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
  const exitEnd = (() => { for (let j = 1; j < F.length; j++) if (F[j - 1].mode === 6 && F[j].mode !== 6) return j; return -1; })();
  console.log(`\n== car0c (B section 10): bound from ${process.env.PLAN.split(/[\\/]/).pop()}, ${E.n} rows`);

  // (1) the envelope: on covered cells, the car's |course rate| (his table's way, on his table's frames: the ground, off the profile's
  // air rows, within 15 m of the line) against his envelope there; and on thin cells against the formula
  const cov = [], thin = [], over = [];
  for (const q of F) {
    if (!gnd(q) || !(Math.abs(q.p206) < 15)) continue;
    const i = Math.round(q.r205); if (E.row(i).target === Infinity) continue;
    const r = Math.abs(crateH(q.t)); if (!Number.isFinite(r)) continue;
    const env = E.envAt(i, q.kmh);
    if (env != null) { const x = r / env; cov.push(x); if (x > 1) over.push({ q, i, r, env, x }); }
    else thin.push(r / E.formula(i, q.kmh, Math.sign(crateH(q.t)) || 1));
  }
  const st = (xs) => `${xs.length} frames; |rate| / bound p50 ${pct(xs, 0.5).toFixed(2)}, p90 ${pct(xs, 0.9).toFixed(2)}, p95 ${pct(xs, 0.95).toFixed(2)}, ` +
    `p99 ${pct(xs, 0.99).toFixed(2)}, max ${xs.length ? Math.max(...xs).toFixed(2) : 'na'}; over 1: ${xs.filter((x) => x > 1).length} (${xs.length ? (100 * xs.filter((x) => x > 1).length / xs.length).toFixed(1) : 'na'} %)`;
  console.log(`the envelope, covered cells (his p95 there; his own frames are over it about 5 % by construction): ${st(cov)}`);
  console.log(`the formula, thin cells: ${st(thin)}`);
  // the rows where it turned harder than his envelope: runs of consecutive over-frames, by row
  const runs = []; let cur = null;
  for (const o of over) { if (cur && o.q.t - cur.t1 <= 0.01 && Math.abs(o.i - cur.i1) <= 3) { cur.t1 = o.q.t; cur.i1 = o.i; cur.n++; if (o.x > cur.x) Object.assign(cur, { x: o.x, r: o.r, env: o.env, kmh: o.q.kmh, o206: o.q.p206 }); }
    else { if (cur) runs.push(cur); cur = { t0: o.q.t, t1: o.q.t, i0: o.i, i1: o.i, n: 1, x: o.x, r: o.r, env: o.env, kmh: o.q.kmh, o206: o.q.p206 }; } }
  if (cur) runs.push(cur);
  console.log(`turned harder than his envelope: ${runs.length} run(s) of frames over it` + (runs.length ? '; the 40 longest:' : ''));
  for (const u of runs.slice().sort((a, b) => b.t1 - b.t0 - (a.t1 - a.t0)).slice(0, 40).sort((a, b) => a.t0 - b.t0))
    console.log(`  t ${f3(u.t0)}-${f3(u.t1)} (${((u.t1 - u.t0) * 1000).toFixed(0)} ms), rows ${u.i0}-${u.i1}: max |rate| ${u.r.toFixed(3)} rad/s against his ${u.env.toFixed(3)} (x ${u.x.toFixed(2)}), ${u.kmh.toFixed(0)} km/h, 206 ${f3(u.o206)}`);
  const byBin = new Map(); for (const o of over) { const b = E.bin(o.i); const m = byBin.get(b) || { n: 0, x: 0 }; m.n++; m.x = Math.max(m.x, o.x); byBin.set(b, m); }
  console.log(`  over-frames by bin (rows): ${[...byBin.entries()].sort((a, b) => a[0] - b[0]).map(([b, m]) => `${b * 10 + 1}-${b * 10 + 10}: ${m.n} (x ${m.x.toFixed(2)})`).join('; ') || 'none'}`);

  // (2) the chair's row: on the flying laps, rows where his table and holdable are both 300 or more: 204 >= 300, and the speed reaches 300
  const lapsE = EV.filter((e) => e.kind === 'lap').map((e) => { const m = /lap=(\d+);ms=(\d+)/.exec(e.info); return m ? { lap: +m[1], t1: e.t, t0: e.t - +m[2] / 1000 } : null; }).filter((x) => x && x.lap >= 2);
  if (!lapsE.length) console.log('the chair\'s 300 row: no flying lap, not read');
  for (const L of lapsE) {
    const seen = new Map();
    for (const q of F) { if (q.t < L.t0 || q.t > L.t1 || !ok1(q)) continue; const i = Math.round(q.r205), b = E.bin(i), h = E.his[b], hd = E.row(i).hold;
      if (!(h >= 300 && hd >= 300)) continue; const s = seen.get(i) || { tmin: Infinity, vmax: 0 }; s.tmin = Math.min(s.tmin, q.w204); s.vmax = Math.max(s.vmax, q.kmh); seen.set(i, s); }
    const rows = [...seen.entries()], lowT = rows.filter(([, s]) => s.tmin < 300), lowV = rows.filter(([, s]) => s.vmax < 300);
    const span = (xs) => { const o = []; let a = null, p = null; for (const [i] of xs.sort((x, y) => x[0] - y[0])) { if (a !== null && i === p + 1) { p = i; continue; } if (a !== null) o.push(a === p ? `${a}` : `${a}-${p}`); a = p = i; } if (a !== null) o.push(a === p ? `${a}` : `${a}-${p}`); return o.join(', '); };
    console.log(`the chair's 300 row, lap ${L.lap}: ${rows.length} rows where his table and holdable are 300+; 204 under 300 on ${lowT.length}${lowT.length ? ` (rows ${span(lowT).slice(0, 300)})` : ''}; ` +
      `speed never 300 on ${lowV.length}${lowV.length ? ` (rows ${span(lowV).slice(0, 300)})` : ''} -> ${rows.length && !lowT.length && !lowV.length ? 'green' : 'RED'}`);
  }

  // (3) C1: from the merge + 0.5 s to row 631, on the ground, |206| <= 6 m
  if (exitEnd < 0) console.log('C1: no merge read');
  else { const tm = F[exitEnd].t; let mx = 0, at6 = null, end = null, n = 0;
    for (let j = exitEnd; j < F.length; j++) { const q = F[j]; if (q.t < tm + 0.5) continue; if (ok1(q) && q.r205 > 631 && q.r205 < 2000) { end = q; break; }
      if (q.mode !== 1 && q.mode !== 4) { end = q; break; } if (!gnd(q)) continue; n++; const a = Math.abs(q.p206); if (a > mx) { mx = a; at6 = q; } }
    console.log(`C1: the merge at t ${f3(tm)}; to row 631: ${n} ground frames, max |206| ${mx.toFixed(2)}` + (at6 ? ` at t ${f3(at6.t)}, row ${at6.r205}, ${at6.kmh.toFixed(0)} km/h` : '') +
      (end ? `; ended at t ${f3(end.t)}, 209 ${end.mode}, row ${end.r205}` : '; never past row 631') + ` -> ${end && end.mode === 1 && mx <= 6 ? 'green' : 'RED or not reached'}`); }

  // (4) the bound's falsifier: on the ground outside the exit, |206| > 6 with |207| within 1 % of the bound (its own sign) for 0.5 s,
  // where 204 <= holdable at the row
  { const hits = []; let run = null;
    for (const q of F) {
      const i = ok1(q) ? Math.round(q.r205) : null;
      const pin = i && ground(q) && Math.abs(q.p206) > 6 && Number.isFinite(q.w207) && q.w207 !== 0 &&
        Math.abs(q.w207) >= 0.99 * E.boundAt(i, q.kmh, Math.sign(q.w207)) && q.w204 <= E.row(i).hold + 0.01;
      if (pin) { if (!run) run = { a: q, b: q }; else run.b = q; } else { if (run && run.b.t - run.a.t >= 0.5) hits.push(run); run = null; } }
    if (run && run.b.t - run.a.t >= 0.5) hits.push(run);
    console.log(`the bound's falsifier (ground, |206| > 6, 207 within 1 % of the bound 0.5 s, 204 <= holdable): ${hits.length} -> ${hits.length ? 'MET' : 'not met'}` +
      (hits.length ? ` (${hits.slice(0, 8).map((h) => `t ${f3(h.a.t)}-${f3(h.b.t)}, rows ${h.a.r205}-${h.b.r205}, ${h.a.kmh.toFixed(0)} km/h, 206 ${f3(h.a.p206)}`).join('; ')})` : '')); }

  // (5) the premise falsifier against car0c's own bound, per landing: 207 within 1 % of boundAt from touchdown to + 1.2 s
  for (const [n, p] of passes.entries()) { if (p.td < 0) continue; const t0 = F[p.td].t;
    const W = F.filter((q) => q.t >= t0 && q.t <= t0 + 1.2 && ok1(q));
    const atB = W.filter((q) => q.w207 !== 0 && Math.abs(q.w207) >= 0.99 * E.boundAt(Math.round(q.r205), q.kmh, Math.sign(q.w207))).length;
    console.log(`  pass ${n + 1}: 207 at car0c's bound on ${atB} of ${W.length} ground frames (209 = 1) from touchdown to +1.2 s (${W.length ? (100 * atB / W.length).toFixed(0) : 'na'} %)`); }

  // (6) the target against holdable, as run: frames on the ground with 204 over holdable at their row
  { let n = 0, ov = 0, mx = 0; for (const q of F) { if (!ok1(q)) continue; const h = E.row(Math.round(q.r205)).hold; n++; if (q.w204 > h + 0.01) { ov++; mx = Math.max(mx, q.w204 - h); } }
    console.log(`204 against holdable on 209 = 1 frames: ${ov} of ${n} over (max by ${mx.toFixed(2)} km/h)`); }
}
console.log(`events of car ${CAR}: ${Object.entries(ev).map(([k, v]) => `${k} ${v}`).join(', ')}`);

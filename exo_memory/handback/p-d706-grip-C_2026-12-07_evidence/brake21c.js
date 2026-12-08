// brake21c.js (pane C, D706, the chair's 11:20:10Z, adding to the V3 read): v3g's 169 km/h lost in 0.31 s at the lap line (B §11.9), the
// brake's share against V3's, and what each did at the CSP log's stuck rows (v3g 500-521, v3 1080-1105). Offline, no AC.
// car21's wheel (script_opponent.lua Wheel:update): drive = 5000 x gas - v_look x 400 x brake along the wheel's look, per wheel, all four, on
// the ground only (the force is multiplied by the raycast's hit); V3's servo turns a wheel past his peak back to it (the side force).
// Per frame: the measured along-travel acceleration (+ g x the travel's climb), car21's brake law's share of it (-4 x 400 x v x brake / m,
// the wheels' look taken as the travel: an upper bound), and the residue; c21's coasting frames at the same speed give the rest of the drag.
// His lap A at the same rows: his brake input and his measured along-travel acceleration.
// PUBLIC=1: no value of his car (the mass is used, never printed: the brake's share is a ratio of car21's own law to the measured).
//   [PUBLIC=1] node brake21c.js <car21c data dir> <car21c rec dir> <his lap A replay>
'use strict';
const fs = require('fs'), path = require('path');
const { series } = require('C:/consonance-scratch/realtyre/analyze.js');
const PUB = process.env.PUBLIC === '1', G = 9.81, GATE = 6;
const [DATA, REC, LAPA] = process.argv.slice(2);
if (!LAPA) { console.error('usage: [PUBLIC=1] node brake21c.js <car21c data dir> <car21c rec dir> <his lap A replay>'); process.exit(2); }
const die = (m) => { console.error('REFUSED: ' + m); process.exit(1); };
const S = (s) => { if (!PUB) console.log('[scratch] ' + s); };
const f0 = (x) => (Number.isFinite(x) ? x.toFixed(0) : '-'), f1 = (x) => (Number.isFinite(x) ? x.toFixed(1) : '-'), f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : '-');
const med = (xs) => { const s = xs.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[s.length >> 1] : NaN; };
const ci = fs.readFileSync(path.join(DATA, 'car.ini'), 'utf8'), mm = /^\s*TOTALMASS\s*=\s*([\d.]+)/m.exec(ci), MASS = mm ? +mm[1] : NaN;
if (!(MASS > 0)) die('car.ini TOTALMASS not read');

let ix = null; const F = [];
for (const f of fs.readdirSync(REC).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(REC, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const g = (k) => (ix[k] ? +c[ix[k]] : NaN);
  // the pedals the wheel law gets: autoGas / autoBrake, published 201 / 202 (script_opponent.lua :2192-2217); the record's gas and brake
  // columns are the game's filtered inputs, which car21's wheel forces never read (kept as ggas / gbr)
  F.push({ t: g('t'), x: g('x'), y: g('y'), z: g('z'), kmh: g('kmh'), gas: g('p201'), br: g('p202'), ggas: g('gas'), gbr: g('brake'), r: g('p205'), tgt: g('p204'), m: g('p209'), arm: g('p217'), mask: g('p218'),
    hdg: g('hdg'), vdir: g('vdir'), ld: [0, 1, 2, 3].filter((k) => g('st' + k) > 0.012).length }); }
if (!ix) die('no cols_S header'); F.sort((a, b) => a.t - b.t);
const NAMES = ['v3g', 'v3', 'gear', 'ped', 'c21', 'v3g'];
const P = []; for (const q of F) { const last = P[P.length - 1]; if (!last || q.arm !== last.arm || q.t - last.F[last.F.length - 1].t > 5) P.push({ arm: q.arm, F: [] }); P[P.length - 1].F.push(q); }
if (P.length !== NAMES.length) die(`expected ${NAMES.length} passes, found ${P.length}`);
P.forEach((p, k) => { p.name = NAMES[k]; });
const win = (A, i, h) => { let a = i, b = i; while (a > 0 && A[i].t - A[a - 1].t <= h) a--; while (b < A.length - 1 && A[b + 1].t - A[i].t <= h) b++; return [a, b]; };
function kin(A) { const n = A.length;
  for (let i = 0; i < n; i++) { const [a, b] = win(A, i, 0.03), dt = A[b].t - A[a].t; A[i].vel = dt > 0 ? [(A[b].x - A[a].x) / dt, (A[b].y - A[a].y) / dt, (A[b].z - A[a].z) / dt] : [0, 0, 0]; }
  for (let i = 0; i < n; i++) { const [a, b] = win(A, i, 0.03), dt = A[b].t - A[a].t, v = A[i].vel, sp = Math.hypot(...v);
    if (!(dt > 0) || sp < 3) { A[i].along = NaN; continue; }
    const acc = [0, 1, 2].map((k) => (A[b].vel[k] - A[a].vel[k]) / dt); A[i].along = (acc[0] * v[0] + acc[1] * v[1] + acc[2] * v[2]) / sp + G * v[1] / sp; } }
for (const p of P) kin(p.F);
const brakeAcc = (q) => (q.ld ? -(q.ld) * 400 * (q.kmh / 3.6) * q.br / MASS : 0);   // the wheels on the ground only

// c21's and ped's drag with no pedal, by 25 km/h of speed (aero and the slide, measured): what is left when neither pedal acts
const coast = {}; for (const p of P.filter((p) => p.name === 'c21' || p.name === 'ped')) for (const q of p.F) if (q.m === 1 && q.ld === 4 && q.gas < 0.02 && q.br < 0.005 && Number.isFinite(q.along))
  (coast[Math.floor(q.kmh / 25)] = coast[Math.floor(q.kmh / 25)] || []).push(q.along);
const coastAt = (kmh) => { const b = coast[Math.floor(kmh / 25)]; return b && b.length >= 30 ? med(b) : NaN; };

// his lap A, per row: speed, brake, along-travel acceleration (rows from c21's driven positions, as read21c.js)
const RP = new Map(); for (const p of P.filter((p) => p.name === 'ped' || p.name === 'c21')) for (const q of p.F) { if (q.m !== 1) continue;
  const k = Math.round(q.r), e = RP.get(k) || [0, 0, 0, 0]; e[0] += q.x; e[1] += q.y; e[2] += q.z; e[3]++; RP.set(k, e); }
const rows = [...RP.keys()].sort((a, b) => a - b), NR = rows[rows.length - 1] + 1, pos = new Map(rows.map((k) => { const e = RP.get(k); return [k, [e[0] / e[3], e[1] / e[3], e[2] / e[3]]]; }));
const HS = series(LAPA), HL = HS.laps[0]; if (!HL) die('no lap 0 in his replay');
const H = []; { let j = -1;
  for (let i = HL.from; i < HL.to; i++) { const o = HS.rows[i]; if (!o) continue; let best = Infinity, bk = -1;
    const cand = j < 0 ? rows : rows.filter((k) => { const d = ((k - j) % NR + NR) % NR; return d <= 400 || d >= NR - 60; });
    for (const k of cand) { const p = pos.get(k), d = (p[0] - o.x) ** 2 + (p[1] - o.y) ** 2 + (p[2] - o.z) ** 2; if (d < best) { best = d; bk = k; } }
    if (Math.sqrt(best) > GATE) { j = -1; continue; } j = bk; H.push({ t: o.t, r: bk, x: o.x, y: o.y, z: o.z, kmh: o.v, br: o.brake, gas: o.gas }); } }
kin(H);
const hisRows = (a, b) => H.filter((q) => (a <= b ? q.r >= a && q.r <= b : q.r >= a || q.r <= b));

// ---- 1. the lap line: pass 6 from its first frame, every 0.02 s to 0.6 s
{ const p = P[5], t0 = p.F[0].t;
  console.log(`1. v3g pass 6 at the lap line (mask ${[...new Set(p.F.filter((q) => q.t - t0 <= 0.6).map((q) => q.mask))].join('/')}; 16 V3, 8 gear, 2 edit b), every 0.02 s:`);
  console.log('   t s | row  | km/h | gas 201 | brake 202 (game brake) | wheels | along m/s2 | car21 brake law | coasting drag at this speed | residue');
  let next = 0; const lost = { all: 0, br: 0, co: 0 }; let prev = null;
  for (const q of p.F) { const ts = q.t - t0; if (ts > 0.6) break;
    if (prev) { const dt = q.t - prev.t; lost.all += q.along * dt; lost.br += brakeAcc(q) * dt; lost.co += (coastAt(q.kmh) || 0) * dt; } prev = q;
    if (ts < next) continue; next = ts + 0.02;
    const b = brakeAcc(q), c = coastAt(q.kmh);
    // public: measured only (the law's figure with the measured speed, brake and deceleration beside it would give the mass)
    console.log(`  ${ts.toFixed(2)} | ${String(q.r).padStart(4)} | ${f0(q.kmh).padStart(4)} | ${f2(q.gas).padStart(7)} | ${(f2(q.br) + " (" + f2(q.gbr) + ")").padStart(22)} | ${String(q.ld).padStart(6)} | ${f1(q.along).padStart(10)} | ${(PUB ? '-' : f1(b)).padStart(15)} | ${(PUB ? '-' : f1(c)).padStart(27)} | ${PUB ? '-' : f1(q.along - b - (c || 0))}`); }
  const v0 = p.F[0].kmh, v1 = p.F.find((q) => q.t - t0 >= 0.31).kmh;
  // measured: the speed lost while 202 was 1 and while it was 0, in the first 0.6 s
  const on = { dv: 0, dt: 0 }, off = { dv: 0, dt: 0 }; let pq = null;
  for (const q of p.F) { if (q.t - t0 > 0.6) break; if (pq) { const e = pq.br > 0.5 ? on : off; e.dv += q.kmh - pq.kmh; e.dt += q.t - pq.t; } pq = q; }
  console.log(`  0 to 0.6 s, measured: ${f0(v0)} -> ${f0(p.F.find((q) => q.t - t0 >= 0.6).kmh)} km/h (at 0.31 s ${f0(v1)}); while 202 was 1: ${f0(-on.dv)} km/h lost in ${f2(on.dt)} s; while 202 was 0: ${f0(-off.dv)} km/h lost in ${f2(off.dt)} s`);
  S(`car21's brake law, integrated: ${(100 * lost.br / lost.all).toFixed(0)}% of the measured loss (${f0(-lost.br * 3.6)} km/h against ${f0(-lost.all * 3.6)}); coasting ${f0(-lost.co * 3.6)}`); }

// ---- the same rows on the other passes and on his lap A: speed, brake, along
function rowsRead(label, Fs, a, b) { const qs = Fs.filter((q) => q.m === 1 && (a <= b ? q.r >= a && q.r <= b : q.r >= a || q.r <= b));
  if (!qs.length) return console.log(`   ${label}: no frames`);
  const brk = qs.filter((q) => q.br > 0.05);
  console.log(`   ${label}: ${qs.length} frames, km/h ${f0(Math.max(...qs.map((q) => q.kmh)))} -> ${f0(qs[qs.length - 1].kmh)}, brake over 0.05 on ${brk.length} (max ${f2(Math.max(0, ...qs.map((q) => q.br)))}), along median when braking ${f1(med(brk.map((q) => q.along)))} m/s2, least ${f1(Math.min(...qs.map((q) => q.along).filter(Number.isFinite)))}`); }
console.log('\n   rows 9600 to 40, each pass that crossed them and his lap A:');
for (const p of P) rowsRead(`pass ${P.indexOf(p) + 1} ${p.name}`, p.F, 9600, 40);
rowsRead('his lap A', H.map((q) => ({ ...q, m: 1 })), 9600, 40);
{ const hb = hisRows(9600, 40).filter((q) => q.br > 0.05); console.log(`   his lap A braking frames: ${hb.length}; his km/h there ${f0(med(hb.map((q) => q.kmh)))}; his brake median ${f2(med(hb.map((q) => q.br)))}`);
  // car21's brake law given his input at his speed, over his measured deceleration on the same frame (all four wheels down)
  const rr = hb.filter((q) => q.along < -5).map((q) => (4 * 400 * (q.kmh / 3.6) * q.br / MASS) / -q.along);
  S(`car21's brake law at his input and his speed, over his measured deceleration: median ${f1(med(rr))}x (${rr.length} frames)`);
  const perUnit = med(hb.filter((q) => q.along < -5).map((q) => -q.along / q.br));
  const vq = P[5].F.filter((q) => q.t - P[5].F[0].t <= 0.31 && q.br > 0.05);
  S(`v3g's first 0.31 s: car21's law's deceleration over his at the same input, median ${f1(med(vq.map((q) => (4 * 400 * (q.kmh / 3.6) * q.br / MASS) / (perUnit * q.br))))}x`);
  // measured on both sides (no mass): v3g's deceleration while 202 was 1, over his while his brake was 0.95+, on these rows
  const c1 = vq.filter((q) => q.br > 0.95 && q.ld === 4).map((q) => -q.along), h1 = hb.filter((q) => q.br >= 0.95).map((q) => -q.along);
  console.log(`   measured, both cars at full brake on these rows: v3g's deceleration over his, median ${f1(med(c1) / med(h1))}x (${c1.length} and ${h1.length} frames; v3g at ${f0(med(vq.filter((q) => q.br > 0.95).map((q) => q.kmh)))} km/h, he at ${f0(med(hb.filter((q) => q.br >= 0.95).map((q) => q.kmh)))})`); }

// ---- 2. the stuck rows: what the brake and V3 could do there (wheel forces act only with the wheel on the ground)
function stuck(pk, a, b) { const p = P[pk], qs = p.F.filter((q) => q.r >= a && q.r <= b), t0 = p.F[0].t;
  if (!qs.length) return console.log(`   pass ${pk + 1} ${p.name} rows ${a}-${b}: no frames`);
  const gr = qs.filter((q) => q.ld > 0);
  console.log(`   pass ${pk + 1} ${p.name} rows ${a}-${b}: ${qs.length} frames over ${f1(qs[qs.length - 1].t - qs[0].t)} s (t ${f1(qs[0].t - t0)}-${f1(qs[qs.length - 1].t - t0)} into the pass); a wheel on the ground on ${gr.length}; brake over 0.05 on ${qs.filter((q) => q.br > 0.05).length}, on the ground and braking ${gr.filter((q) => q.br > 0.05).length}; km/h ${f0(qs[0].kmh)} -> ${f0(qs[qs.length - 1].kmh)}`); }
// ---- the lap line on every pass that drove through it: speed against the target, the pedals, the mask (2: edit b), every 0.05 s
console.log('\n   rows 9610 to 60 by pass, every 0.05 s: row km/h/target gas/brake mask');
for (const p of P) { let next = -1; const out = []; for (const q of p.F) { if (q.m !== 1 || !(q.r >= 9610 || q.r <= 60)) continue; if (q.t < next) continue; next = q.t + 0.05;
    out.push(`${q.r}:${f0(q.kmh)}/${f0(q.tgt)} ${f2(q.gas)}/${f2(q.br)} m${q.mask}`); }
  if (out.length) console.log(`   pass ${P.indexOf(p) + 1} ${p.name}: ` + out.join('  ')); }
console.log('\n2. the CSP log\'s stuck rows:');
stuck(5, 500, 521); stuck(1, 1080, 1105);
// and where each pass first had no wheel on the ground for 0.5 s with the car on mode 1
for (const pk of [1, 5]) { const p = P[pk], t0 = p.F[0].t; let s = null;
  for (const q of p.F) { if (q.t - t0 < 1.5) continue; if (q.ld === 0 && q.m === 1) { if (s === null) s = q; else if (q.t - s.t >= 0.5) { console.log(`   pass ${pk + 1} ${p.name}: first 0.5 s with no wheel on the ground starts at t ${f1(s.t - t0)}, row ${s.r}, ${f0(s.kmh)} km/h, brake ${f2(s.br)}`); break; } } else s = null; } }

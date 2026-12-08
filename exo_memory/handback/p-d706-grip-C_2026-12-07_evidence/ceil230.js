// ceil230.js (pane C, D706, the chair's 11:48:32Z and 11:54:54Z): read21c.js (sha256 5c2eadb39b03c596) unchanged, plus three blocks at the end
//   that check O's rows 230-269 hold (5b0344320 §72) against this read's ceiling, on the path's load and on the load the c21 car measured.
//   Run line as read21c.js's, on car21c's data dir and record. With PUBLIC=1 it prints shares and measured speeds only.
// read21c.js (pane C, D706, the chair's 11:08:58Z): car21c's V3 departures, read offline on E's record and the CSP log. No AC.
//   v3 (pass 2) stuck (no ground) at row 1105; v3g (pass 6) stuck (no ground) at row 521 (car21c-csp.log).
// Per row in the windows before each departure:
//   - the lateral ASKED: v^2 x the reference path's in-plane curvature (the path: car21c's own c21 and ped passes, which lapped,
//     averaged per row; U from the car's t180_up rows over +-5), against the lateral GIVEN: the V3 pass's measured in-plane lateral;
//   - V3's ceiling: per wheel the most car21's law can make with the slip held at his peak by the servo, min(300 v sin(alpha) gy, cap),
//     summed over the four wheels (the drive's share and the tilt left out: an upper bound); the speed V3 can hold the path at
//     (the largest v with ceiling(v) >= v^2 kappa), as a share of the car's speed;
//   - the driver's speed target (published 204) on the V3 pass against the same rows on the c21 pass: did it move.
// PUBLIC=1 prints no value of his car and nothing computed from the cap or his peak angle in a unit: speeds and accelerations that
// were measured, the target, rows, seconds, counts, and ratios and shares (x, asked over ceiling, the holdable speed's share).
//   [PUBLIC=1] node read21c.js <car21c data dir> <car21c rec dir> <his lap A replay>
'use strict';
const fs = require('fs'), path = require('path');
const { series } = require('C:/consonance-scratch/realtyre/analyze.js');
const PUB = process.env.PUBLIC === '1', GATE = 6;
const [DATA, REC, LAPA] = process.argv.slice(2);
if (!LAPA) { console.error('usage: [PUBLIC=1] node read21c.js <car21c data dir> <car21c rec dir> <his lap A replay>'); process.exit(2); }
const die = (m) => { console.error('REFUSED: ' + m); process.exit(1); };
const S = (s) => { if (!PUB) console.log('[scratch] ' + s); };
const f0 = (x) => (Number.isFinite(x) ? x.toFixed(0) : '-'), f1 = (x) => (Number.isFinite(x) ? x.toFixed(1) : '-'), f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : '-');
const med = (xs) => { const s = xs.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[s.length >> 1] : NaN; };

// ---- his tyre and car, read in place (as slide21.js)
function ini(f) { const o = {}; let cur = null; for (const l of fs.readFileSync(path.join(DATA, f), 'utf8').split(/\r?\n/)) {
  const s = /^\s*\[([^\]]+)\]/.exec(l); if (s) { cur = o[s[1]] = o[s[1]] || {}; continue; }
  const m = /^\s*([\w]+)\s*=\s*([^;\s]+)/.exec(l); if (m && cur && cur[m[1]] === undefined) cur[m[1]] = m[2]; } return o; }
const T = ini('tyres.ini'), CI = ini('car.ini');
const lut = (n) => fs.readFileSync(path.join(DATA, n), 'utf8').split(/\r?\n/).map((l) => /^\s*([\d.]+)\s*\|\s*([\d.]+)/.exec(l)).filter(Boolean).map((m) => [+m[1], +m[2]]);
const muAt = (L, fz) => { if (fz <= L[0][0]) return L[0][1]; if (fz >= L[L.length - 1][0]) return L[L.length - 1][1];
  for (let k = 1; k < L.length; k++) if (fz <= L[k][0]) return L[k - 1][1] + (L[k][1] - L[k - 1][1]) * (fz - L[k - 1][0]) / (L[k][0] - L[k - 1][0]); };
// the suction is car21's own C21_SUCTION, read in place from the built script (never written here)
const sucM = /C21_MASS,\s*C21_SUCTION\s*=\s*[\d.]+\s*,\s*([\d.]+)/.exec(fs.readFileSync(path.join(DATA, 'script_opponent.lua'), 'utf8'));
if (!sucM) die('no C21_SUCTION in script_opponent.lua');
const MASS = +CI.BASIC.TOTALMASS, G = 9.81, SUCTION = +sucM[1];
const LAT = lut(T.FRONT.DY_CURVE), LONG = lut(T.FRONT.DX_CURVE), NMAX = 4 * Math.min(LAT[LAT.length - 1][0], LONG[LONG.length - 1][0]) / MASS;
const AL = ['FRONT', 'REAR'].map((k) => +T[k].FRICTION_LIMIT_ANGLE * Math.PI / 180);
if (!(MASS > 0 && NMAX > 0 && AL.every((a) => a > 0))) die('his tyre or car keys not read');
const tyre = (N) => { if (N <= 0) return 0; const Nc = Math.min(N, NMAX); return muAt(LAT, MASS * Nc / 4) * Nc; };
const wheelCap = (N) => MASS / 4 * tyre(N);

// ---- the record (car 1), every pass
let ix = null; const F = [];
for (const f of fs.readdirSync(REC).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(REC, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const g = (k) => (ix[k] ? +c[ix[k]] : NaN);
  F.push({ t: g('t'), x: g('x'), y: g('y'), z: g('z'), kmh: g('kmh'), gas: g('p201'), br: g('p202'), u: g('p203'), tgt: g('p204'), r: g('p205'),
    off: g('p206'), tow: g('p207'), m: g('p209'), d: g('p211'), dm: g('p212'), sp: g('p215'), arm: g('p217'), mask: g('p218'), gear: g('gear'),
    hdg: g('hdg'), vdir: g('vdir'), ld: [0, 1, 2, 3].filter((k) => g('st' + k) > 0.012).length }); }
if (!ix) die('no cols_S header in the record');
for (const k of ['p204', 'p205', 'p206', 'p209', 'p211', 'p217']) if (!ix[k]) die('the record has no ' + k);
F.sort((a, b) => a.t - b.t);
if (F.length < 10000) die(`the record holds ${F.length} car-1 frames`);
const wrapD = (a) => ((a + 540) % 360) - 180;
const win = (A, i, h) => { let a = i, b = i; while (a > 0 && A[i].t - A[a - 1].t <= h) a--; while (b < A.length - 1 && A[b + 1].t - A[i].t <= h) b++; return [a, b]; };

// passes: a run of one arm index; the CSP log names them in order: v3g, v3, gear, ped, c21, v3g
const NAMES = ['v3g', 'v3', 'gear', 'ped', 'c21', 'v3g'];
const P = []; for (const q of F) { const last = P[P.length - 1]; if (!last || q.arm !== last.arm || q.t - last.F[last.F.length - 1].t > 5) P.push({ arm: q.arm, F: [] }); P[P.length - 1].F.push(q); }
console.log(`car21c record: ${F.length} car-1 frames, ${P.length} passes by the arm index (published 217)`);
if (P.length !== NAMES.length) die(`expected ${NAMES.length} passes (the CSP log's), found ${P.length}`);
P.forEach((p, k) => { p.name = NAMES[k]; const a = p.F[0], b = p.F[p.F.length - 1];
  console.log(`  pass ${k + 1} ${p.name.padEnd(4)} arm ${p.arm}: ${p.F.length} frames, ${f1(b.t - a.t)} s, rows ${f0(a.r)} -> ${f0(b.r)}, mask ${[...new Set(p.F.map((q) => q.mask))].join('/')}`); });

// per pass: velocity over +-0.05 s, acceleration over +-0.05 s; slip (body), as slide21.js
for (const p of P) { const A = p.F, n = A.length;
  for (let i = 0; i < n; i++) { const [a, b] = win(A, i, 0.05), dt = A[b].t - A[a].t; A[i].vel = dt > 0 ? [(A[b].x - A[a].x) / dt, (A[b].y - A[a].y) / dt, (A[b].z - A[a].z) / dt] : [0, 0, 0]; }
  for (let i = 0; i < n; i++) { const [a, b] = win(A, i, 0.05), dt = A[b].t - A[a].t, sp = Math.hypot(...A[i].vel);
    A[i].acc = dt > 0 && sp >= 5 ? [0, 1, 2].map((k) => (A[b].vel[k] - A[a].vel[k]) / dt) : null;
    let s = Math.abs(wrapD(A[i].hdg - A[i].vdir)); if (s > 90) s = 180 - s; A[i].slip = s; } }

// ---- the reference path: the lapped passes (ped, c21), mode 1, averaged per row; U from the up file over +-5 rows
const upName = fs.readdirSync(DATA).find((n) => /^t180_up_.*\.csv$/.test(n)); if (!upName) die('no t180_up file in the car data');
const UP = new Map(); for (const l of fs.readFileSync(path.join(DATA, upName), 'utf8').split(/\r?\n/)) { const c = l.split(','); if (c.length === 4 && /^\d+$/.test(c[0])) UP.set(+c[0], [+c[1], +c[2], +c[3]]); }
const RP = new Map(); for (const p of P.filter((p) => p.name === 'ped' || p.name === 'c21')) for (const q of p.F) { if (q.m !== 1) continue;
  const k = Math.round(q.r), e = RP.get(k) || [0, 0, 0, 0]; e[0] += q.x; e[1] += q.y; e[2] += q.z; e[3]++; RP.set(k, e); }
const rows = [...RP.keys()].sort((a, b) => a - b), NR = rows[rows.length - 1] + 1;
const pos = new Map(rows.map((k) => { const e = RP.get(k); return [k, [e[0] / e[3], e[1] / e[3], e[2] / e[3]]]; }));
const wr = (i) => ((i - 1 + NR) % NR) + 1;
const nrm = (v) => { const l = Math.hypot(...v); return l > 1e-12 ? [v[0] / l, v[1] / l, v[2] / l, l] : [0, 0, 0, 0]; };
const GEO = new Map();
for (const i of rows) {
  let u = [0, 0, 0], nu = 0; for (let r = i - 5; r <= i + 5; r++) { const w = UP.get(wr(r)); if (w) { u[0] += w[0]; u[1] += w[1]; u[2] += w[2]; nu++; } }
  if (!nu) continue; u = nrm(u);
  const A = pos.get(wr(i - 10)), B = pos.get(i), C = pos.get(wr(i + 10)); if (!A || !C) continue;
  const q = nrm([B[0] - A[0], B[1] - A[1], B[2] - A[2]]), w = nrm([C[0] - B[0], C[1] - B[1], C[2] - B[2]]), ds = 0.5 * (q[3] + w[3]);
  if (!(q[3] > 1e-9 && w[3] > 1e-9)) continue;
  const k = [(w[0] - q[0]) / ds, (w[1] - q[1]) / ds, (w[2] - q[2]) / ds], ku = k[0] * u[0] + k[1] * u[1] + k[2] * u[2];
  const kp = Math.hypot(k[0] - ku * u[0], k[1] - ku * u[1], k[2] - ku * u[2]);   // the in-plane curvature
  GEO.set(i, { u, ku, kp }); }
console.log(`reference path: ${rows.length} rows from the ped and c21 passes (an approximation of the profile's line: the path they drove)`);
const inPlane = (q) => { const g = GEO.get(Math.round(q.r)); if (!g || !q.acc) return NaN;
  const v = q.vel, sp = Math.hypot(...v), Tt = [v[0] / sp, v[1] / sp, v[2] / sp], u = g.u, f = [q.acc[0], q.acc[1] + G, q.acc[2]];
  const L = nrm([u[1] * Tt[2] - u[2] * Tt[1], u[2] * Tt[0] - u[0] * Tt[2], u[0] * Tt[1] - u[1] * Tt[0]]);
  return L[3] > 0.5 ? Math.abs(f[0] * L[0] + f[1] * L[1] + f[2] * L[2]) : NaN; };

// ---- V3's ceiling at a row and speed (m/s2), and the speed it can hold the path at (m/s)
const gyOf = (g, v) => Math.min(4, Math.max(1, (v * v * g.ku + G * g.u[1]) / G));
const loadOf = (g, v) => v * v * g.ku + G * g.u[1] + SUCTION * v / MASS;
function ceilV3(g, v) { const cap = wheelCap(loadOf(g, v)), gy = gyOf(g, v);
  return (2 * Math.min(300 * v * Math.sin(AL[0]) * gy, cap) + 2 * Math.min(300 * v * Math.sin(AL[1]) * gy, cap)) / MASS; }
const ceil21 = (g, v) => 4 * wheelCap(loadOf(g, v)) / MASS;   // as built: car21's law reaches its cap at any speed with slip enough
// the speed the path can be held at from vNow (m/s): Infinity when vNow holds; else the first speed under vNow, scanning down by 0.25 m/s,
// with ceil(v) >= v^2 kp (the ceiling is not monotonic in v: the load and g_y move with it, so no bisection)
function holdV(g, ceil, vNow) { if (g.kp < 1e-6 || ceil(g, vNow) >= vNow * vNow * g.kp) return Infinity;
  for (let v = vNow - 0.25; v > 1; v -= 0.25) if (ceil(g, v) >= v * v * g.kp) return v; return 0; }

// ---- his lap A on the reference rows (his speed and in-plane lateral per row)
const HS = series(LAPA), HL = HS.laps[0]; if (!HL) die('no lap 0 in his replay');
const HIS = new Map(); { let j = -1;
  for (let i = HL.from; i < HL.to; i++) { const o = HS.rows[i]; if (!o) continue; let best = Infinity, bk = -1;
    const cand = j < 0 ? rows : rows.filter((k) => { const d = ((k - j) % NR + NR) % NR; return d <= 400 || d >= NR - 60; });
    for (const k of cand) { const p = pos.get(k), d = (p[0] - o.x) ** 2 + (p[1] - o.y) ** 2 + (p[2] - o.z) ** 2; if (d < best) { best = d; bk = k; } }
    if (Math.sqrt(best) > GATE) { j = -1; continue; } j = bk; (HIS.get(bk) || HIS.set(bk, []).get(bk)).push(o.v); } }
console.log(`his lap A: ${(HL.time / 1000).toFixed(3)} s; ${HIS.size} reference rows matched within ${GATE} m`);
const hisAt = (r) => med(HIS.get(r) || []);

// ---- per row on a pass: the medians of its mode-1 frames
function perRow(p) { const M = new Map(); for (const q of p.F) { if (q.m !== 1 && q.m !== 4) continue; const k = Math.round(q.r); (M.get(k) || M.set(k, []).get(k)).push(q); } return M; }
const ROWS = Object.fromEntries(P.map((p, k) => [k, perRow(p)]));
const CTRL = [3, 4];   // ped, c21

function windowRead(pk, from, to, step) {
  const p = P[pk], M = ROWS[pk];
  console.log(`\n== pass ${pk + 1} ${p.name}: rows ${from}-${to} (the CSP log's stuck row: ${p.name === 'v3' ? '1105' : p.name === 'v3g' ? '521' : 'none, it lapped'})`);
  console.log(' rows    | t s    | km/h  | target | c21 km/h | his km/h | gas brk 201/202 | steer  | 206 off m | slip deg | wheels | lat given | asked | given/asked | asked vs V3 ceiling | c21 lat given | holdable share of km/h');
  const out = [];
  for (let r0 = from; r0 <= to; r0 += step) {
    const qs = []; for (let r = r0; r < r0 + step; r++) qs.push(...(M.get(r) || []));
    if (!qs.length) { console.log(` ${r0}-${r0 + step - 1}: no frames`); continue; }
    const g = GEO.get(r0 + (step >> 1)) || GEO.get(r0);
    const v = med(qs.map((q) => q.kmh)) / 3.6, asked = g ? v * v * g.kp : NaN, given = med(qs.map(inPlane));
    const cV3 = g ? ceilV3(g, v) : NaN, vh = g ? holdV(g, ceilV3, v) : NaN;
    const c21 = []; for (const ck of CTRL.slice(1)) for (let r = r0; r < r0 + step; r++) c21.push(...(ROWS[ck].get(r) || []));
    const his = []; for (let r = r0; r < r0 + step; r++) his.push(hisAt(r));
    const row = { r0, t: med(qs.map((q) => q.t)) - p.F[0].t, kmh: v * 3.6, tgt: med(qs.map((q) => q.tgt)), c21kmh: med(c21.map((q) => q.kmh)), his: med(his),
      gas: med(qs.map((q) => q.gas)), br: med(qs.map((q) => q.br)), u: med(qs.map((q) => q.u)), off: med(qs.map((q) => q.off)), slip: med(qs.map((q) => q.slip)),
      ld: med(qs.map((q) => q.ld)), given, asked, ga: given / asked, ac: asked / cV3, c21lat: med(c21.map(inPlane)), hold: vh / v, vh, cV3,
      c21tgt: med(c21.map((q) => q.tgt)), mode: med(qs.map((q) => q.m)), d: med(qs.map((q) => q.d)) };
    out.push(row);
    console.log(` ${String(r0).padStart(4)}-${String(r0 + step - 1).padEnd(4)}| ${f1(row.t).padStart(6)} | ${f0(row.kmh).padStart(5)} | ${f0(row.tgt).padStart(6)} | ${f0(row.c21kmh).padStart(8)} | ${f0(row.his).padStart(8)} | ${f2(row.gas)} ${f2(row.br)} | ${f2(row.u).padStart(6)} | ${f1(row.off).padStart(9)} | ${f1(row.slip).padStart(8)} | ${f0(row.ld).padStart(6)} | ${f1(given).padStart(9)} | ${f1(asked).padStart(5)} | ${f2(row.ga).padStart(11)} | ${(PUB ? (row.ac > 1 ? 'over' : 'under') : f2(row.ac)).padStart(16)} | ${f1(row.c21lat).padStart(13)} | ${Number.isFinite(row.hold) ? (row.hold >= 1 ? 'holds' : PUB ? (row.hold >= 0.9 ? '90%+' : row.hold >= 0.6 ? '60-90%' : 'under 60%') : (100 * row.hold).toFixed(0) + '%') : '-'}`);
    S(`   row ${r0}: V3 ceiling ${f1(cV3)} m/s2, as built ${f1(g ? ceil21(g, v) : NaN)}; holdable ${f0(vh * 3.6)} km/h; target c21 ${f0(row.c21tgt)}; mode ${row.mode}; 211 ${f2(row.d)}`);
  }
  return out;
}
const WF = +(process.env.WFROM || 150), WT = +(process.env.WTO || 310);
const W1 = windowRead(1, WF, WT, 10), W2 = windowRead(5, WF, WT, 10), W0 = windowRead(4, WF, WT, 10);

// ---- the target: on the V3 passes against c21, the same rows (did it move)
function tgtDiff(pk, from, to) { const d = []; for (let r = from; r <= to; r++) { const a = ROWS[pk].get(r), b = ROWS[4].get(r); if (a && b) d.push(med(a.map((q) => q.tgt)) - med(b.map((q) => q.tgt))); }
  return { n: d.length, maxAbs: Math.max(...d.map(Math.abs)), med: med(d) }; }
const T1 = tgtDiff(1, WF, WT), T2 = tgtDiff(5, WF, WT);
console.log(`\nthe speed target (published 204), V3 pass minus c21 pass, same rows: v3 rows ${WF}-${WT} median ${f1(T1.med)}, largest |d| ${f1(T1.maxAbs)} km/h over ${T1.n} rows; v3g rows ${WF}-${WT} median ${f1(T2.med)}, largest |d| ${f1(T2.maxAbs)} over ${T2.n}`);

// ---- the whole lap: where V3 cannot hold the reference path at the c21 pass's own speed (the target's world), per 10 rows
{ const M = ROWS[4]; let n = 0, under = 0; const shares = []; const bins = [];
  for (let r0 = 1; r0 < NR; r0 += 10) { const qs = []; for (let r = r0; r < r0 + 10; r++) qs.push(...(M.get(r) || [])); const g = GEO.get(r0 + 5); if (qs.length < 3 || !g) continue;
    const v = med(qs.map((q) => q.kmh)) / 3.6; if (v < 20) continue; n++; const h = holdV(g, ceilV3, v); if (h < v) { under++; shares.push(h / v); bins.push(r0); } }
  console.log(`\nthe lap, on the c21 pass's own speeds: ${under} of ${n} bins of 10 rows ask more lateral than V3 can make (holdable share median ${(100 * med(shares)).toFixed(0)}%, lowest ${(100 * Math.min(...shares)).toFixed(0)}%)`);
  const runs = []; for (const b of bins) { const l = runs[runs.length - 1]; if (l && b - l[1] <= 10) l[1] = b; else runs.push([b, b]); }
  console.log('  stretches: ' + runs.map(([a, b]) => `${a}-${b + 9}`).join(', '));
  // and as built: car21's law, slip unbounded, reaches its cap at any speed
  let u21 = 0; for (let r0 = 1; r0 < NR; r0 += 10) { const qs = []; for (let r = r0; r < r0 + 10; r++) qs.push(...(M.get(r) || [])); const g = GEO.get(r0 + 5); if (qs.length < 3 || !g) continue;
    const v = med(qs.map((q) => q.kmh)) / 3.6; if (v < 20) continue; if (holdV(g, ceil21, v) < v) u21++; }
  console.log(`  as built (no servo), the same: ${u21} of ${n} bins`); }

// ---- where the linear law at his peak slip is under the cap (the servo's own loss): the crossover, as a share of the speed
{ const sh = []; for (const w of [...W1, ...W2, ...W0]) { const g = GEO.get(w.r0 + 5); if (!g) continue; const v = w.kmh / 3.6, cap = wheelCap(loadOf(g, v)), gy = gyOf(g, v);
    sh.push([w.r0, (300 * v * Math.sin(AL[0]) * gy) / cap, (300 * v * Math.sin(AL[1]) * gy) / cap]); }
  if (PUB) console.log(`\ncar21's law at his peak slip, in the three windows (v3, v3g, c21; 10 rows each): under the cap on both axles in ${sh.filter(([, a, b]) => a < 1 && b < 1).length} of ${sh.length} bins (there the servo leaves every wheel below his peak force)`);
  else { console.log('\ncar21\'s law at his peak slip over the cap, front / rear:'); console.log('  ' + sh.map(([r, a, b]) => `${r}: ${f2(a)}/${f2(b)}`).join('  ')); } }

// ---- the fix's two halves, over the lap on the c21 pass (per 10 rows, mode 1, 20+ km/h):
//  (1) the law reaching the cap at his peak slip (cap x min(x, 1)): with the servo holding x = 1 its ceiling is the cap's, the as-built
//      ceiling, at any speed; (2) the target: where it is above the speed the cap's ceiling holds the path at, c21 was kept under it only by
//      its slide drag, which V3 takes away
{ const M = ROWS[4]; let n = 0, over = 0, under10 = 0, overV3 = 0; const give = [], giveV3 = [], runs = [];
  for (let r0 = 1; r0 < NR; r0 += 10) { const qs = []; for (let r = r0; r < r0 + 10; r++) qs.push(...(M.get(r) || []).filter((q) => q.m === 1)); const g = GEO.get(r0 + 5); if (qs.length < 3 || !g) continue;
    const v = med(qs.map((q) => q.kmh)), tg = med(qs.map((q) => q.tgt)); if (!(v > 20) || !(tg > 20)) continue; n++;
    if (v < tg - 10) under10++;
    const h = holdV(g, ceil21, tg / 3.6) * 3.6, h3 = holdV(g, ceilV3, tg / 3.6) * 3.6;
    if (tg > h) { over++; give.push(1 - h / tg); const l = runs[runs.length - 1]; if (l && r0 - l[1] <= 10) l[1] = r0; else runs.push([r0, r0]); }
    if (tg > h3) { overV3++; giveV3.push(1 - h3 / tg); } }
  console.log(`\nthe target over the lap (c21 pass, ${n} bins of 10 rows): c21 ran 10+ km/h under its target in ${under10}`);
  console.log(`  the target above the speed V3 as built (car21's linear law at his peak slip) holds the path at: ${overV3} bins; the share of the target to give up there, median ${(100 * med(giveV3)).toFixed(0)}%, largest ${(100 * Math.max(...giveV3)).toFixed(0)}%`);
  console.log(`  the target above the speed the cap's ceiling holds the path at (the law reaching the cap at his peak): ${over} bins; share to give up, median ${(100 * med(give)).toFixed(0)}%, largest ${(100 * Math.max(...give)).toFixed(0)}%`);
  console.log('  those stretches: ' + runs.map(([a, b]) => `${a}-${b + 9}`).join(', ')); }

// ---- D706 (the chair's 11:48:32Z): the cap's ceiling (car21d's law half 1) on rows 230-269, c21 pass, per 10 rows, both bin alignments.
//      Scratch only: the holdable speeds are computed from his cap. hc = the speed the cap's ceiling holds from the c21 speed (Inf = holds),
//      ht = the same scanned down from the target.
if (!PUB) { const M = ROWS[4];
  for (const start of [230, 231]) { console.log(`\n[o230] bins from ${start}:`);
    for (let r0 = start - 10; r0 <= start + 40; r0 += 10) { const qs = []; for (let r = r0; r < r0 + 10; r++) qs.push(...(M.get(r) || []).filter((q) => q.m === 1)); const g = GEO.get(r0 + 5);
      if (qs.length < 3 || !g) { console.log(`  ${r0}-${r0 + 9}: no data`); continue; }
      const v = med(qs.map((q) => q.kmh)), tg = med(qs.map((q) => q.tgt));
      const hc = holdV(g, ceil21, v / 3.6) * 3.6, ht = holdV(g, ceil21, tg / 3.6) * 3.6, top = (() => { for (let x = tg / 3.6; x < 150; x += 0.25) if (ceil21(g, x) < x * x * g.kp) return x * 3.6; return Infinity; })();
      console.log(`  ${r0}-${r0 + 9}: c21 ${f0(v)} km/h, target ${f0(tg)}; cap ceiling holds from c21 ${f0(hc)}, from target ${f0(ht)}; first speed above target it fails ${f0(top)}`); } } }

// ---- per row 225-274: the speed the cap's ceiling holds the reference path at, scanned down from 130 m/s (each row's own curvature); scratch only
if (!PUB) { const out = []; for (let r = 225; r <= 274; r++) { const g = GEO.get(r); if (!g) { out.push(`${r}:nogeo`); continue; }
    let h = NaN; for (let x = 130; x > 1; x -= 0.25) if (ceil21(g, x) >= x * x * g.kp) { h = x * 3.6; break; } out.push(`${r}:${f0(h)}`); }
  console.log('\n[o230] per row, the cap ceiling holdable km/h:\n  ' + out.join(' ')); }

// ---- D706 (the chair's 11:54:54Z): O's 5b0344320 §72 against this read, rows 230-269, aligned 230/240/250/260 and the lap's 241-250.
//      Per bin on the c21 pass: the load per unit mass three ways: the path's (v^2 ku + G u_y, this read's), the MEASURED one (f . u, the
//      record's own acceleration plus G on the row's up), each + suction v / m; the ceiling on each; asked (v^2 kp, kp the bin median
//      of the per-row in-plane curvature) over the ceiling at c21's speed and at O's V3 speeds. Shares print bare; m/s2 lines are [scratch].
{ const M = ROWS[4], V3 = { 230: 313.0, 240: 312.5, 250: 311.5, 260: 310.5, 241: 312.5 };
  const capAt = (n) => 4 * wheelCap(n) / MASS;
  console.log('\n[o230b] rows | c21 km/h | path load / measured load | asked/ceil (path load) c21, V3 | asked/ceil (measured load) c21 | c21 given / ceil (measured)');
  for (const r0 of [230, 240, 250, 260, 241]) { const qs = []; for (let r = r0; r < r0 + 10; r++) qs.push(...(M.get(r) || []).filter((q) => q.m === 1 && q.acc));
    const kps = [], kus = [], uys = []; for (let r = r0; r < r0 + 10; r++) { const g = GEO.get(r); if (g) { kps.push(g.kp); kus.push(g.ku); uys.push(g.u[1]); } }
    const kp = med(kps), v = med(qs.map((q) => q.kmh)) / 3.6, vV = V3[r0] / 3.6;
    const fn = med(qs.map((q) => { const g = GEO.get(Math.round(q.r)); return g ? q.acc[0] * g.u[0] + (q.acc[1] + G) * g.u[1] + q.acc[2] * g.u[2] : NaN; }));
    const pathN = (x) => x * x * med(kus) + G * med(uys) + SUCTION * x / MASS, measN = (x) => fn + SUCTION * x / MASS;
    const given = med(qs.map(inPlane));
    console.log(`  ${r0}-${r0 + 9} | ${f0(v * 3.6)} | ${f2(pathN(v) / measN(v))} | ${f2(v * v * kp / capAt(pathN(v)))}, ${f2(vV * vV * kp / capAt(pathN(vV)))} | ${f2(v * v * kp / capAt(measN(v)))} | ${f2(given / capAt(measN(v)))}`);
    S(`   ${r0}: path load ${f1(pathN(v))} m/s2, measured ${f1(fn)} + suction = ${f1(measN(v))}; ceil path ${f1(capAt(pathN(v)))}, measured ${f1(capAt(measN(v)))}; asked ${f1(v * v * kp)}; given ${f1(given)}; n ${qs.length}`); } }

// ---- the measured load carried to O's V3 speeds: per frame the measured normal curvature kn = (f . u - G u_y) / v^2 (the crest as the
//      c21 car felt it), bin median, then load(vV) = vV^2 kn + G u_y + suction vV / m; asked/ceiling at vV and the speed the ceiling holds.
{ const M = ROWS[4], V3 = { 230: 313.0, 240: 312.5, 250: 311.5, 260: 310.5, 241: 312.5 }, capAt = (n) => 4 * wheelCap(n) / MASS;
  console.log('\n[o230c] rows | asked/ceil at V3 km/h, measured crest | holds at (share of V3 km/h) | the same on the path load');
  for (const r0 of [230, 240, 250, 260, 241]) { const qs = []; for (let r = r0; r < r0 + 10; r++) qs.push(...(M.get(r) || []).filter((q) => q.m === 1 && q.acc));
    const kps = [], kus = [], uys = []; for (let r = r0; r < r0 + 10; r++) { const g = GEO.get(r); if (g) { kps.push(g.kp); kus.push(g.ku); uys.push(g.u[1]); } }
    const kp = med(kps), uy = med(uys), ku = med(kus), vV = V3[r0] / 3.6;
    const kn = med(qs.map((q) => { const g = GEO.get(Math.round(q.r)); if (!g) return NaN; const v = Math.hypot(...q.vel); return (q.acc[0] * g.u[0] + (q.acc[1] + G) * g.u[1] + q.acc[2] * g.u[2] - G * g.u[1]) / (v * v); }));
    const ratio = (k, x) => x * x * kp / capAt(x * x * k + G * uy + SUCTION * x / MASS);
    const hold = (k) => { for (let x = vV; x > 1; x -= 0.25) if (ratio(k, x) <= 1) return x / vV; return 0; };
    console.log(`  ${r0}-${r0 + 9} | ${f2(ratio(kn, vV))} | ${f2(hold(kn))} | ${f2(ratio(ku, vV))}, ${f2(hold(ku))}`);
    S(`   ${r0}: kn ${kn.toExponential(3)}, ku ${ku.toExponential(3)}, kp ${kp.toExponential(3)}; hold measured ${f0(hold(kn) * V3[r0])} km/h, path ${f0(hold(ku) * V3[r0])}`); } }

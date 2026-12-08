// slide21.js (pane C, D706, the chair's 01:15:48Z, refining 01:11:02Z): WHY car21's full-gas slides shed more speed than his (P §37
// rank 1, 3.46 s), read offline: the rear drift loop's drag, the grip held past his tyre's peak, or both; and where car21's grip is
// beyond his, with what the past-peak change does to each. No AC.
//
// car21's wheel (script_opponent.lua Wheel:update, updateSteer): each wheel's frame is the car's travel (driftDeg) turned by a command,
// front u x 0.6 x 180 deg (the column), rear 211 x 180 deg (the drift loop's offset); its force is the grip G along the wheel's side,
// G = clamp(-300 x v_side x clamp(gy, 1, 4), +-cap) (cap: W-a, his tyre's peak per wheel at the row's load), plus D = 5000 x gas
// (- 400 x v_look x brake) along the wheel's look. With theta a wheel's angle to the travel:
//   along the travel   D cos(theta) - G sin(theta)        across it   G cos(theta) + D sin(theta)
// so every newton of side force a turned wheel makes is tilted back by theta: per unit of lateral, a drag of about tan(theta).
//
// Four reads:
//  A (measured, both cars the same way): the along-travel acceleration (+ g x the travel's climb) on full gas, on the ground, by speed
//    and by the in-plane lateral (the specific force along the road's own lateral L = norm(U x T), U car21's t180_up rows over +-5,
//    so a bank's share is not counted as grip). This needs no model and no value of his car.
//  B (car21's model, checked): the command signs per axle fitted on the force balance (the modelled lateral against the measured
//    in-plane lateral), the aero term fitted at car.ini's mass; then on P's rank-1 frames, which term pulls against the travel.
//  C (the change, open loop): his fall-off past the peak, G = sign x min(|linear|, cap x shape(x)) for x > 1: what it does to the
//    lateral each frame can make, and to the drag per unit of lateral.
//  D (the edge): per 10 rows, car21's in-plane lateral against his lap A's, and the bins still beyond him with the change.
//
// PUBLIC=1 prints no value of his car and nothing computed from the cap in a unit: rows, seconds, counts and shares, measured speeds and
// accelerations, car21's own command angles, x (a ratio, as P printed it, never beside his angle), and model-fit errors.
//   PUBLIC=1 node slide21.js <car data dir> <car21 rec dir> <his lap A replay>
'use strict';
const fs = require('fs'), path = require('path');
const { series } = require('C:/consonance-scratch/realtyre/analyze.js');
const PUB = process.env.PUBLIC === '1', GATE = 6, SLIDE = 15, FULL = 0.9;
const [DATA, R21, LAPA] = process.argv.slice(2);
if (!LAPA) { console.error('usage: PUBLIC=1 node slide21.js <car data dir> <car21 rec dir> <his lap A replay>'); process.exit(2); }
const die = (m) => { console.error('REFUSED: ' + m); process.exit(1); };
const S = (s) => { if (!PUB) console.log('[scratch] ' + s); };
const f1 = (x) => (Number.isFinite(x) ? x.toFixed(1) : '-'), f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : '-');
const pc = (a, b) => (b ? (100 * a / b).toFixed(0) + '%' : '-');

// ---- his tyre and car, read in place
function ini(f) { const o = {}; let cur = null; for (const l of fs.readFileSync(path.join(DATA, f), 'utf8').split(/\r?\n/)) {
  const s = /^\s*\[([^\]]+)\]/.exec(l); if (s) { cur = o[s[1]] = o[s[1]] || {}; continue; }
  const m = /^\s*([\w]+)\s*=\s*([^;\s]+)/.exec(l); if (m && cur && cur[m[1]] === undefined) cur[m[1]] = m[2]; } return o; }
const T = ini('tyres.ini'), SU = ini('suspensions.ini'), CI = ini('car.ini');
const lut = (n) => fs.readFileSync(path.join(DATA, n), 'utf8').split(/\r?\n/).map((l) => /^\s*([\d.]+)\s*\|\s*([\d.]+)/.exec(l)).filter(Boolean).map((m) => [+m[1], +m[2]]);
const muAt = (L, fz) => { if (fz <= L[0][0]) return L[0][1]; if (fz >= L[L.length - 1][0]) return L[L.length - 1][1];
  for (let k = 1; k < L.length; k++) if (fz <= L[k][0]) return L[k - 1][1] + (L[k][1] - L[k - 1][1]) * (fz - L[k - 1][0]) / (L[k][0] - L[k - 1][0]); };
// the suction is car21's own C21_SUCTION, read in place from the built script_opponent.lua (as read21c.js does), never written here
const sucM = /C21_MASS,\s*C21_SUCTION\s*=\s*[\d.]+\s*,\s*([\d.]+)/.exec(fs.readFileSync(path.join(DATA, 'script_opponent.lua'), 'utf8'));
if (!sucM) die('no C21_SUCTION in script_opponent.lua');
const MASS = +CI.BASIC.TOTALMASS, G = 9.81, SUCTION = +sucM[1];
if (!(SUCTION > 0)) die('C21_SUCTION in script_opponent.lua is not a positive number');
const LAT = lut(T.FRONT.DY_CURVE), LONG = lut(T.FRONT.DX_CURVE), NMAX = 4 * Math.min(LAT[LAT.length - 1][0], LONG[LONG.length - 1][0]) / MASS;
const AX = ['FRONT', 'REAR'].map((k) => ({ a: +T[k].FRICTION_LIMIT_ANGLE * Math.PI / 180, L: +T[k].FALLOFF_LEVEL, S: +T[k].FALLOFF_SPEED }));
const WB = +SU.BASIC.WHEELBASE, CG = +SU.BASIC.CG_LOCATION, DF = WB * (1 - CG), DR = WB * CG;
if (!(MASS > 0 && NMAX > 0 && AX.every((q) => q.a > 0 && q.L > 0 && q.L < 1 && q.S > 0) && WB > 0 && CG > 0 && CG < 1)) die('his tyre or car keys not read');
const shape = (x, A) => (x <= 1 ? 1 : A.L + (1 - A.L) * Math.exp(-A.S * (x - 1)));
const tyre = (N) => { if (N <= 0) return 0; const Nc = Math.min(N, NMAX); return muAt(LAT, MASS * Nc / 4) * Nc; };
const wheelCap = (N) => MASS / 4 * tyre(N);

// ---- car21's record (car 1)
function load(dir) { let ix = null; const F = [];
  for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
    const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
    if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const g = (k) => +c[ix[k]];
    F.push({ t: g('t'), x: g('x'), y: g('y'), z: g('z'), m: g('p209'), r: g('p205'), kmh: g('kmh'), u: g('p203'), d: g('p211'), gas: g('gas'), br: g('brake'),
      hdg: g('hdg'), vdir: g('vdir'), ld: [0, 1, 2, 3].filter((k) => g('st' + k) > 0.012).length }); }
  F.sort((a, b) => a.t - b.t); return F; }
const wrapD = (a) => ((a + 540) % 360) - 180;
const win = (F, i, h) => { let a = i, b = i; while (a > 0 && F[i].t - F[a - 1].t <= h) a--; while (b < F.length - 1 && F[b + 1].t - F[i].t <= h) b++; return [a, b]; };
// velocity (3D) over +-0.05 s, its change over +-0.05 s: along = a . v-hat; vy the travel's climb (so along + g vy removes the slope)
function kin(F) {
  const n = F.length;
  for (let i = 0; i < n; i++) { const [a, b] = win(F, i, 0.05), dt = F[b].t - F[a].t; F[i].vel = dt > 0 ? [(F[b].x - F[a].x) / dt, (F[b].y - F[a].y) / dt, (F[b].z - F[a].z) / dt] : [0, 0, 0]; }
  for (let i = 0; i < n; i++) { const [a, b] = win(F, i, 0.05), dt = F[b].t - F[a].t, v = F[i].vel, sp = Math.hypot(...v);
    if (!(dt > 0) || sp < 5) { F[i].along = NaN; F[i].vy = 0; F[i].acc = null; continue; }
    const acc = [0, 1, 2].map((k) => (F[b].vel[k] - F[a].vel[k]) / dt);
    F[i].along = (acc[0] * v[0] + acc[1] * v[1] + acc[2] * v[2]) / sp; F[i].vy = v[1] / sp; F[i].acc = acc; }
}
const C = load(R21); if (C.length < 10000) die(`car21's record holds ${C.length} car-1 frames`);
for (let i = 0; i < C.length; i++) { const q = C[i], [a, b] = win(C, i, 0.05);
  q.yaw = C[b].t > C[a].t ? wrapD(C[b].hdg - C[a].hdg) * Math.PI / 180 / (C[b].t - C[a].t) : 0; q.beta = wrapD(q.vdir - q.hdg) * Math.PI / 180;
  q.slip = Math.abs(wrapD(q.hdg - q.vdir)); if (q.slip > 90) q.slip = 180 - q.slip; }
kin(C);
const ctl = C.filter((q) => q.m === 1);
const wraps = []; for (let i = 1; i < ctl.length; i++) if (ctl[i - 1].r > 9000 && ctl[i].r < 500) wraps.push(ctl[i].t);
if (wraps.length < 2) die(`car21 shows ${wraps.length} lap starts`);
const L23 = ctl.filter((q) => q.t >= wraps[0] && (wraps[2] === undefined || q.t < wraps[2]));   // lap 3 runs to the record's end (P's reading)

// ---- the rows: U from car21's up file (+-5 rows), k the chord curvature over +-10 of car21's own driven rows (the car uses its
// profile's line; the driven line stands in for it, an approximation)
const upName = fs.readdirSync(DATA).find((n) => /^t180_up_.*\.csv$/.test(n)); if (!upName) die('no t180_up file in the car data');
const UP = new Map(); for (const l of fs.readFileSync(path.join(DATA, upName), 'utf8').split(/\r?\n/)) { const c = l.split(','); if (c.length === 4 && /^\d+$/.test(c[0])) UP.set(+c[0], [+c[1], +c[2], +c[3]]); }
const RP = new Map(); for (const q of L23) { const k = Math.round(q.r); const e = RP.get(k) || [0, 0, 0, 0]; e[0] += q.x; e[1] += q.y; e[2] += q.z; e[3]++; RP.set(k, e); }
const rows = [...RP.keys()].sort((a, b) => a - b), NR = rows[rows.length - 1] + 1, pos = new Map(rows.map((k) => { const e = RP.get(k); return [k, [e[0] / e[3], e[1] / e[3], e[2] / e[3]]]; }));
const wr = (i) => ((i - 1 + NR) % NR) + 1;
const nrm = (v) => { const l = Math.hypot(...v); return l > 1e-12 ? [v[0] / l, v[1] / l, v[2] / l, l] : [0, 0, 0, 0]; };
const GEO = new Map();
for (const i of rows) {
  let u = [0, 0, 0], nu = 0; for (let r = i - 5; r <= i + 5; r++) { const w = UP.get(wr(r)); if (w) { u[0] += w[0]; u[1] += w[1]; u[2] += w[2]; nu++; } }
  if (!nu) continue; u = nrm(u);
  const A = pos.get(wr(i - 10)), B = pos.get(i), Cc = pos.get(wr(i + 10)); let k = [0, 0, 0];
  if (A && Cc) { const q = nrm([B[0] - A[0], B[1] - A[1], B[2] - A[2]]), w = nrm([Cc[0] - B[0], Cc[1] - B[1], Cc[2] - B[2]]); const ds = 0.5 * (q[3] + w[3]);
    if (q[3] > 1e-9 && w[3] > 1e-9) k = [(w[0] - q[0]) / ds, (w[1] - q[1]) / ds, (w[2] - q[2]) / ds]; }
  GEO.set(i, { u, ku: k[0] * u[0] + k[1] * u[1] + k[2] * u[2] }); }
// the in-plane lateral, |(a + g y-hat) . L|, L = norm(U x T), T the travel; what the tyres carry, a bank's share left out
function inPlane(F) { for (const q of F) { const g = GEO.get(Math.round(q.r)); if (!g || !q.acc) { q.ilat = NaN; continue; }
  const v = q.vel, sp = Math.hypot(...v), Tt = [v[0] / sp, v[1] / sp, v[2] / sp], u = g.u, f = [q.acc[0], q.acc[1] + G, q.acc[2]];
  const L = nrm([u[1] * Tt[2] - u[2] * Tt[1], u[2] * Tt[0] - u[0] * Tt[2], u[0] * Tt[1] - u[1] * Tt[0]]);
  q.ilat = L[3] > 0.5 ? Math.abs(f[0] * L[0] + f[1] * L[1] + f[2] * L[2]) : NaN; } }
inPlane(L23);
const loadAt = (r, v) => { const g = GEO.get(Math.round(r)), d = SUCTION * v / MASS; return g ? v * v * g.ku + G * g.u[1] + d : G + d; };

// ---- the wheel forces per frame
function axleGeo(q, sg) { const v = Math.max(q.kmh / 3.6, 0.1);
  return [[DF, q.u * 0.6 * Math.PI, sg[0]], [-DR, q.d * Math.PI, sg[1]]].map(([dd, c, s]) => {
    const vx = v * Math.sin(q.beta) + dd * q.yaw, vz = v * Math.cos(q.beta), phi = Math.atan2(vx, vz) - q.beta, th = s * c;
    return { phi, th, va: Math.hypot(vx, vz) }; }); }
const med = (xs) => { const s = xs.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[s.length >> 1] : NaN; };
const mean = (xs) => { const s = xs.filter(Number.isFinite); return s.length ? s.reduce((a, b) => a + b, 0) / s.length : NaN; };
const xOf = (ph, A) => Math.atan2(Math.abs(Math.sin(ph)), Math.abs(Math.cos(ph))) / A.a;
function forces(q, opt, sgn) {
  const v = Math.max(q.kmh / 3.6, 0.1), N = loadAt(q.r, v), cap = wheelCap(N), gy = Math.min(4, Math.max(1, (N - SUCTION * v / MASS) / G));
  let along = 0, lat = 0, cut = false; const parts = { gripF: 0, gripR: 0, driveLoss: 0 }, xs = [], th = [];
  axleGeo(q, sgn).forEach((g, k) => {
    let sl = g.phi - g.th, x = xOf(sl, AX[k]);
    if (opt.clamp && (opt.clamp === 'both' || k === 1) && x > 1) { const sm = Math.atan2(Math.sin(sl), Math.cos(sl)); const s1 = Math.abs(sm) <= Math.PI / 2 ? Math.sign(sm) * AX[k].a : sm - Math.sign(sm) * (Math.abs(sm) - (Math.PI - AX[k].a)); sl = s1; g.th = g.phi - sl; x = xOf(sl, AX[k]); }
    xs.push(x); th.push(g.th);
    const lin = -300 * g.va * Math.sin(sl) * gy; let Gs = Math.max(-cap, Math.min(cap, lin));
    // opt.law: his tyre's shape in x scaled by the cap (P's form: 1 - (1 - x)^3 to the peak, his fall-off past it), the linear law gone
    if (opt.law) { const sh = x <= 1 ? 1 - (1 - x) ** 3 : shape(x, AX[k]); Gs = (Math.sign(lin) || 1) * cap * sh; if (x > 1 && Math.abs(lin) > cap * sh) cut = true; }
    if (opt.fall && x > 1) { const lim = cap * shape(x, AX[k]); if (Math.abs(lin) > lim) { Gs = Math.sign(lin) * lim; cut = true; } }
    const D = 5000 * q.gas - g.va * Math.cos(sl) * 400 * q.br;
    along += 2 * (Gs * -Math.sin(g.th) + D * Math.cos(g.th)); lat += 2 * (Gs * Math.cos(g.th) + D * Math.sin(g.th));
    parts[k === 0 ? 'gripF' : 'gripR'] += 2 * Gs * -Math.sin(g.th); parts.driveLoss += 2 * D * (Math.cos(g.th) - 1); });
  return { along, lat, parts, xs, th, cap, cut };
}

// ---- B1: the command signs, fitted on the force balance: binned (20 m/s2 of in-plane lateral, 300+ frames) mean |modelled lateral| / m
// against the measured in-plane lateral, on 4-wheel ground frames over 100 km/h, no brake; P's x-minimum fit printed beside it
const Q = L23.filter((q) => q.ld === 4 && q.kmh > 100 && Number.isFinite(q.ilat) && Number.isFinite(q.along) && q.br === 0);
const SGS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const latErr = (sg) => { const B = {}; for (const q of Q) { const k = (q.slip >= SLIDE ? 's' : 'g') + Math.floor(q.ilat / 20); (B[k] = B[k] || []).push(q); }
  const e = []; for (const b of Object.values(B)) if (b.length >= 300) e.push(mean(b.map((q) => Math.abs(forces(q, {}, sg).lat) / MASS)) - mean(b.map((q) => q.ilat)));
  return Math.sqrt(mean(e.map((x) => x * x))); };
const grip = L23.filter((q) => q.ld === 4 && q.kmh > 100 && q.slip < 10);
const fits = SGS.map((sg) => ({ sg, lat: latErr(sg), xmin: med(grip.map((q) => { const [f, r] = axleGeo(q, sg); return xOf(f.phi - f.th, AX[0]) + xOf(r.phi - r.th, AX[1]); })) }));
const SGN = process.env.SGN ? SGS.find((s) => s.join("/") === process.env.SGN) : fits.slice().sort((a, b) => a.lat - b.lat)[0].sg;   // SGN=1/-1 runs the other pairing
console.log(`car21: ${L23.length} mode-1 frames on laps 2-3 (lap 2 ${(wraps[1] - wraps[0]).toFixed(3)} s); ${Q.length} frames for the sign fit`);
console.log('B1 the command signs (front/rear): binned rms |modelled lateral|/m - measured in-plane lateral, m/s2 | P\'s fit, median x on grip frames');
for (const f of fits) console.log(`  ${f.sg.join('/').padEnd(6)} ${f2(f.lat).padStart(6)} | ${f2(f.xmin)}${f.sg === SGN ? '   <- kept (the force balance)' : ''}`);

// ---- B2: the aero term at car.ini's mass, on car21's full-gas grip frames (one parameter, through the origin)
const fitSet = Q.filter((q) => q.slip < 5 && q.gas >= FULL);
const F0 = new Map(); const fz = (q) => { let f = F0.get(q); if (!f) { f = forces(q, {}, SGN); F0.set(q, f); } return f; };
const cd = (() => { let a = 0, b = 0; for (const q of fitSet) { const v2 = (q.kmh / 3.6) ** 2; a += (fz(q).along / MASS - (q.along + G * q.vy)) * v2; b += v2 * v2; } return a / b; })();
const model = (q, f) => f.along / MASS - cd * (q.kmh / 3.6) ** 2 - G * q.vy;
const agree = (set, key) => { const B = {}; for (const q of set) { const k = Math.floor((key === 'lat' ? q.ilat : q.kmh) / (key === 'lat' ? 20 : 50)); (B[k] = B[k] || []).push(q); }
  const d = Object.values(B).filter((b) => b.length >= 200).map((b) => Math.abs(mean(b.map((q) => q.along)) - mean(b.map((q) => model(q, fz(q))))));
  return `mean ${f2(mean(d))}, largest ${f2(Math.max(...d))} m/s2 over ${d.length} bins`; };
S(`aero c ${cd.toFixed(6)} /m at car.ini's mass`);
console.log(`B2 the along-travel model, binned |measured - modelled|: on ${fitSet.length} full-gas grip frames by speed: ${agree(fitSet, 'v')}; on full-gas slides (${SLIDE}+ deg) by in-plane lateral: ${agree(Q.filter((q) => q.slip >= SLIDE && q.gas >= FULL), 'lat')}`);

// ---- his lap A on car21's rows
const HS = series(LAPA), HL = HS.laps[0]; if (!HL) die('no lap 0 in his replay');
const H = []; { let j = -1;
  for (let i = HL.from; i < HL.to; i++) { const o = HS.rows[i]; if (!o) continue; let best = Infinity, bk = -1;
    const cand = j < 0 ? rows : rows.filter((k) => { const d = ((k - j) % NR + NR) % NR; return d <= 400 || d >= NR - 60; });
    for (const k of cand) { const p = pos.get(k), d = (p[0] - o.x) ** 2 + (p[1] - o.y) ** 2 + (p[2] - o.z) ** 2; if (d < best) { best = d; bk = k; } }
    if (Math.sqrt(best) > GATE) { j = -1; continue; } j = bk;
    H.push({ t: o.t, r: bk, x: o.x, y: o.y, z: o.z, kmh: o.v, gas: o.gas, br: o.brake, slip: Math.abs(o.beta), grd: o.air === 0 }); } }
kin(H); inPlane(H);
console.log(`\nhis lap A: ${(HL.time / 1000).toFixed(3)} s; ${H.length} frames on car21's rows within ${GATE} m`);

// ---- A: measured, both cars: along-travel + g vy on full gas, ground, no brake, by speed (100 km/h) and in-plane lateral (20 m/s2)
const okC = (q) => q.ld >= 3 && q.gas >= FULL && q.br === 0 && Number.isFinite(q.ilat) && Number.isFinite(q.along);
const okH = (q) => q.grd && q.gas >= FULL && q.br < 0.05 && Number.isFinite(q.ilat) && Number.isFinite(q.along);
const cellOf = (q) => `${Math.floor(q.kmh / 100) * 100}|${Math.floor(q.ilat / 20) * 20}`;
const cells = (F, ok) => { const M = {}; for (const q of F) if (ok(q)) (M[cellOf(q)] = M[cellOf(q)] || []).push(q); return M; };
const AC = cells(L23, okC), AH = cells(H, okH);
console.log('A (measured) along-travel acceleration + g x climb, full gas, ground, no brake; mean m/s2 (frames) and mean slide angle, deg');
console.log('  km/h | in-plane lateral m/s2 | car21 | his | car21 minus his');
let worse = 0, cellsN = 0;
for (const k of Object.keys(AC).sort((a, b) => { const [v1, l1] = a.split('|').map(Number), [v2, l2] = b.split('|').map(Number); return v1 - v2 || l1 - l2; })) {
  const a = AC[k], b = AH[k]; if (a.length < 150 || !b || b.length < 15) continue; const [v, l] = k.split('|');
  const ma = mean(a.map((q) => q.along + G * q.vy)), mb = mean(b.map((q) => q.along + G * q.vy)); cellsN++; if (ma < mb - 1) worse++;
  console.log(`  ${v}-${+v + 100} | ${l}-${+l + 20} | ${f1(ma)} (${a.length}), ${f1(mean(a.map((q) => q.slip)))} deg | ${f1(mb)} (${b.length}), ${f1(mean(b.map((q) => q.slip)))} deg | ${f1(ma - mb)}`); }
// the slope: along-travel per unit of in-plane lateral, least squares per speed band, each car (measured)
console.log('  the drag per unit of lateral (the slope of along-travel on in-plane lateral, full gas, ground), per speed band: car21 | his');
for (const v of [200, 300, 400]) { const sl = (F, ok) => { const P = F.filter((q) => ok(q) && q.kmh >= v && q.kmh < v + 100).map((q) => [q.ilat, q.along + G * q.vy]);
    if (P.length < 30) return NaN; const mx = mean(P.map((p) => p[0])), my = mean(P.map((p) => p[1])); let a = 0, b = 0; for (const [x, y] of P) { a += (x - mx) * (y - my); b += (x - mx) ** 2; } return a / b; };
  console.log(`  ${v}-${v + 100} km/h: ${f2(sl(L23, okC))} | ${f2(sl(H, okH))}`); }
console.log(`  car21 under his by more than 1 m/s2 in ${worse} of ${cellsN} cells`);

// ---- B3: P's rank-1 frames (both sliding 15 deg or more on full gas, ground), car21's model
const HR = new Map(); for (const o of H) if (o.grd) { const e = HR.get(o.r) || []; e.push(o); HR.set(o.r, e); }
const hisRow = new Map(); for (const [r, os] of HR) hisRow.set(r, { kmh: med(os.map((o) => o.kmh)), slip: med(os.map((o) => o.slip)), gas: med(os.map((o) => o.gas)), along: med(os.map((o) => o.along + G * o.vy)), ilat: med(os.map((o) => o.ilat)) });
const cat = L23.filter((q) => { const h = hisRow.get(Math.round(q.r)); return h && q.ld >= 3 && q.slip >= SLIDE && q.gas >= FULL && h.slip >= SLIDE && h.gas >= FULL && Number.isFinite(q.along) && Number.isFinite(h.along) && Number.isFinite(q.ilat); });
const idx = new Map(L23.map((q, i) => [q, i])); const dtOf = (i) => (i + 1 < L23.length ? Math.min(0.1, L23[i + 1].t - L23[i].t) : 0);
const catS = cat.reduce((s, q) => s + dtOf(idx.get(q)), 0) / 2;
const fc = cat.map(fz);
console.log(`\nB3 P §37 rank 1 (both sliding ${SLIDE}+ deg on full gas, ground): ${cat.length} car21 frames, ${f2(catS)} s a lap`);
console.log(`  measured along-travel + g x climb, median: car21 ${f2(med(cat.map((q) => q.along + G * q.vy)))}, his at the rows ${f2(med(cat.map((q) => hisRow.get(Math.round(q.r)).along)))} m/s2; in-plane lateral car21 ${f1(med(cat.map((q) => q.ilat)))}, his ${f1(med(cat.map((q) => hisRow.get(Math.round(q.r)).ilat)))} m/s2; speed car21 ${f1(med(cat.map((q) => q.kmh)))}, his ${f1(med(cat.map((q) => hisRow.get(Math.round(q.r)).kmh)))} km/h`);
const deg = (x) => Math.abs(x) * 180 / Math.PI;
S(`car21's wheels' angle to the travel (its own commands), median: rear ${f1(med(fc.map((f) => deg(f.th[1]))))} deg (the drift loop, 211 x 180), front ${f1(med(fc.map((f) => deg(f.th[0]))))} deg (the column x 0.6 x 180); scratch only: beside x it gives his peak angle`);
let big = { gripR: 0, gripF: 0, driveLoss: 0 }; for (const f of fc) { const p = f.parts; big[Object.keys(p).reduce((a, b) => (p[a] < p[b] ? a : b))]++; }
console.log(`  the largest pull against the travel, frames: the rear's side force tilted by the drift loop ${big.gripR} (${pc(big.gripR, cat.length)}), the front's by the column ${big.gripF} (${pc(big.gripF, cat.length)}), drive lost to the turn ${big.driveLoss}`);
S(`rank-1 terms, median N: rear ${med(fc.map((f) => f.parts.gripR)).toFixed(0)}, front ${med(fc.map((f) => f.parts.gripF)).toFixed(0)}, drive loss ${med(fc.map((f) => f.parts.driveLoss)).toFixed(0)}; median cap ${med(fc.map((f) => f.cap)).toFixed(0)} N`);
const pastR = fc.filter((f) => f.xs[1] > 1).length, pastF = fc.filter((f) => f.xs[0] > 1).length;
console.log(`  wheels past his peak (x > 1): rear on ${pc(pastR, cat.length)}, front on ${pc(pastF, cat.length)}; x median rear ${f2(med(fc.map((f) => f.xs[1])))}, front ${f2(med(fc.map((f) => f.xs[0])))}; p90 rear ${f2(fc.map((f) => f.xs[1]).sort((a, b) => a - b)[Math.floor(0.9 * fc.length)])}`);
console.log(`  the model on these frames, binned by in-plane lateral: ${agree(cat, 'lat')}`);

// ---- C: the change, open loop at the same slips: where it cuts a force, what the lateral and the drag do
const fn = cat.map((q) => forces(q, { fall: true }, SGN));
const cutN = fn.filter((f) => f.cut).length;
const latDrop = cat.filter((q, i) => fn[i].cut && Math.abs(fn[i].lat) < 0.95 * Math.abs(fc[i].lat)).length;
const tilt = (f) => { const dr = -(f.parts.gripR + f.parts.gripF); return Math.abs(f.lat) > 1 ? dr / Math.abs(f.lat) : NaN; };
const tiltSame = cat.filter((q, i) => fn[i].cut && Math.abs(tilt(fn[i]) - tilt(fc[i])) <= 0.1 * Math.abs(tilt(fc[i]))).length;
console.log(`\nC the change (his fall-off past the peak), open loop on the rank-1 frames: it cuts a wheel's force on ${cutN} (${pc(cutN, cat.length)})`);
console.log(`  of those, the lateral the wheels make falls by 5% or more on ${latDrop}; the grip's drag per unit of lateral stays within 10% on ${tiltSame} (${pc(tiltSame, cutN)})`);
const tLow = cat.filter((q, i) => fn[i].cut && tilt(fn[i]) < 0.9 * tilt(fc[i])).length, tHigh = cat.filter((q, i) => fn[i].cut && tilt(fn[i]) > 1.1 * tilt(fc[i])).length;
console.log(`  the drag per unit of lateral, where it moves: lower by 10%+ on ${tLow}, higher by 10%+ on ${tHigh}`);
S(`rank-1 with the change: median along (modelled, anchored to measured) ${f2(med(cat.map((q, i) => (fn[i].along - fc[i].along) / MASS + q.along + G * q.vy)))} m/s2`);

// ---- D: the edge, per 10 rows: car21's in-plane lateral p90 against his lap A's (ground frames), and with the change on held frames
const q90 = (xs) => { const s = xs.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(0.9 * s.length))] : NaN; };
const BIN = 10, NB = Math.ceil(NR / BIN), bins = Array.from({ length: NB }, () => ({ c: [], h: [] }));
for (const q of L23) if (q.ld >= 3 && Number.isFinite(q.ilat)) bins[Math.floor(Math.round(q.r) / BIN)].c.push(q);
for (const q of H) if (q.grd && Number.isFinite(q.ilat)) bins[Math.floor(q.r / BIN)].h.push(q);
let nb = 0, over = 0, overHeld = 0, overAfter = 0, fasterIn = 0; const list = [];
for (let b = 0; b < NB; b++) { const B = bins[b]; if (B.c.length < 20 || B.h.length < 3) continue; const hl = q90(B.h.map((q) => q.ilat)); if (!(hl >= 20)) continue; nb++;
  const ff = B.c.map(fz), held = B.c.filter((q, i) => ff[i].xs.some((x) => x > 1)).length / B.c.length;
  const cl = q90(B.c.map((q) => q.ilat)), cv = med(B.c.map((q) => q.kmh)), hv = med(B.h.map((q) => q.kmh)); if (cv > hv + 5) fasterIn++;
  if (cl > 1.1 * hl) { over++; if (held >= 0.5) overHeld++;
    const after = q90(B.c.map((q, i) => { const fnew = forces(q, { fall: true }, SGN); return Math.abs(ff[i].lat) > 1 ? q.ilat * Math.abs(fnew.lat) / Math.abs(ff[i].lat) : q.ilat; }));
    if (after > 1.1 * hl) overAfter++; list.push({ b, cv, hv, cl, hl, held, still: after > 1.1 * hl }); } }
console.log(`\nD the edge: ${nb} bins of 10 rows where his lap A's in-plane lateral p90 is 20 m/s2 or more`);
console.log(`  car21's median speed over his by more than 5 km/h: ${fasterIn} bins`);
console.log(`  car21's in-plane lateral p90 over 1.1 x his: ${over} bins (${overHeld} with half or more of car21's frames past the peak); with the change, still over: ${overAfter}`);
console.log('  rows | car21 / his km/h | in-plane lateral p90 car21 / his, m/s2 | car21 frames past the peak | with the change');
for (const o of list) console.log(`  ${o.b * BIN}-${o.b * BIN + BIN - 1} | ${f1(o.cv)} / ${f1(o.hv)} | ${f1(o.cl)} / ${f1(o.hl)} | ${(o.held * 100).toFixed(0)}% | ${o.still ? 'still over' : 'within 1.1x'}`);

// ---- E: the variants, open loop, against his lap A: anchored to the measured (along: measured + the modelled change / m; lateral:
// measured x the modelled ratio), on the rank-1 frames and on A's cells; the lateral must not fall (the line needs it)
const VAR = [['as built (held at the cap past the peak)', {}], ['V1 his fall-off past the peak', { fall: true }],
  ['V2 the rear kept at his peak slip from its own travel (the drift loop clamped at the wheel), fall-off past it', { clamp: 'rear', fall: true }],
  ['V3 every wheel kept at his peak slip from its own travel, fall-off past it', { clamp: 'both', fall: true }],
  ['V4 his tyre\'s shape in x x the cap (to the peak and past it), the linear law gone', { law: true }],
  ['V5 V4 with every wheel kept at his peak slip from its own travel', { law: true, clamp: 'both' }]];
console.log('\nE the variants, open loop, anchored to the measured: rank-1 frames at or above his along-travel | of them, lateral kept (within 5%) | rank-1 frames whose lateral falls 5%+ | A cells (car21 within 1 m/s2 of his or over) | D bins still over 1.1x his');
const Aall = L23.filter(okC);
for (const [name, opt] of VAR) {
  const fv = cat.map((q) => forces(q, opt, SGN));
  const al = cat.map((q, i) => q.along + G * q.vy + (fv[i].along - fc[i].along) / MASS), keep = cat.map((q, i) => Math.abs(fv[i].lat) >= 0.95 * Math.abs(fc[i].lat));
  const at = cat.filter((q, i) => al[i] >= hisRow.get(Math.round(q.r)).along).length, atKeep = cat.filter((q, i) => keep[i] && al[i] >= hisRow.get(Math.round(q.r)).along).length;
  const M = {}; for (const q of Aall) { const f = fz(q), g = forces(q, opt, SGN); const k = cellOf(q); const e = M[k] || (M[k] = [0, 0]); e[0] += q.along + G * q.vy + (g.along - f.along) / MASS; e[1]++; }
  let okCells = 0, nCells = 0; for (const k of Object.keys(M)) { const b = AH[k]; if (M[k][1] < 150 || !b || b.length < 15) continue; nCells++; if (M[k][0] / M[k][1] >= mean(b.map((q) => q.along + G * q.vy)) - 1) okCells++; }
  let still = 0, nOver = 0; for (const o of list) { const B = bins[o.b]; nOver++; const after = q90(B.c.map((q) => { const f = fz(q), g = forces(q, opt, SGN); return Math.abs(f.lat) > 1 ? q.ilat * Math.abs(g.lat) / Math.abs(f.lat) : q.ilat; })); if (after > 1.1 * o.hl) still++; }
  console.log(`  ${name} | ${pc(at, cat.length)} | ${pc(atKeep, cat.length)} | ${pc(keep.filter((k) => !k).length, cat.length)} | ${okCells} of ${nCells} | ${still} of ${nOver}`);
  S(`${name}: rank-1 median along ${f2(med(al))} m/s2 (his ${f2(med(cat.map((q) => hisRow.get(Math.round(q.r)).along)))}); median lateral ratio ${f2(med(cat.map((q, i) => Math.abs(fv[i].lat) / Math.max(1, Math.abs(fc[i].lat)))))}`);
}

// ---- F: the line held (quasi-static): per frame and axle, the smallest slip (in the direction of the slip now) that gives the lateral the
// axle carries now, under each law; the drag then follows from that slip's angle to the travel. A frame whose axle cannot reach its
// lateral under the law is "unreachable" (its best is used). This is the closed loop's steady answer, without its dynamics.
function axleAt(q, k, s, law, sgn) {
  const v = Math.max(q.kmh / 3.6, 0.1), N = loadAt(q.r, v), cap = wheelCap(N), gy = Math.min(4, Math.max(1, (N - SUCTION * v / MASS) / G));
  const g = axleGeo(q, sgn)[k], th = g.phi - s, x = xOf(s, AX[k]);
  const lin = -300 * g.va * Math.sin(s) * gy; let Gs = Math.max(-cap, Math.min(cap, lin));
  if (law === 'fall' && x > 1) { const lim = cap * shape(x, AX[k]); if (Math.abs(lin) > lim) Gs = Math.sign(lin) * lim; }
  if (law === 'shape' || law === 'shapeCircle') Gs = (Math.sign(lin) || 1) * cap * (x <= 1 ? 1 - (1 - x) ** 3 : shape(x, AX[k]));
  if (law === 'peakLin' || law === 'peakLinCircle') Gs = (Math.sign(lin) || 1) * cap * (x <= 1 ? x : shape(x, AX[k]));
  if (law === 'fallCircle' && x > 1) { const lim = cap * shape(x, AX[k]); if (Math.abs(lin) > lim) Gs = Math.sign(lin) * lim; }
  let D = 5000 * q.gas - g.va * Math.cos(s) * 400 * q.br;
  // the friction circle: the drive gets what the side force leaves of the cap (his tyre carries both on one limit; car21 adds them)
  if (law === 'shapeCircle' || law === 'fallCircle' || law === 'builtCircle' || law === 'peakLinCircle') { const room = Math.sqrt(Math.max(0, cap * cap - Gs * Gs)); D = Math.sign(D) * Math.min(Math.abs(D), room); }
  return { lat: 2 * (Gs * Math.cos(th) + D * Math.sin(th)), along: 2 * (Gs * -Math.sin(th) + D * Math.cos(th)) };
}
const STEP = 0.25 * Math.PI / 180, SMAX = 80 * Math.PI / 180;
function held(q, law) {
  let along = 0, unreach = false;
  for (let k = 0; k < 2; k++) {
    const g = axleGeo(q, SGN)[k], s0 = g.phi - g.th, sg = Math.sign(Math.sin(s0)) || 1, now = axleAt(q, k, s0, 'built', SGN), want = now.lat, dir = Math.sign(want) || 1;
    let best = null, bestLat = -Infinity, hit = null;
    for (let m = 0; m <= SMAX; m += STEP) { const r = axleAt(q, k, sg * m, law, SGN); const l = r.lat * dir; if (l >= Math.abs(want)) { hit = r; break; } if (l > bestLat) { bestLat = l; best = r; } }
    if (!hit) { unreach = true; hit = best; } along += hit.along; }
  return { along, unreach };
}
const LAWS = [['as built, the line held at the least slip (no slip past what the lateral needs)', 'built'], ['the linear law with his fall-off past the peak, the line held', 'fall'], ['his tyre\'s shape x the cap, the line held', 'shape'], ['as built with the friction circle (drive within what the side force leaves), the line held', 'builtCircle'], ['the linear law, his fall-off past the peak and the friction circle, the line held', 'fallCircle'], ['his tyre\'s shape x the cap with the friction circle, the line held', 'shapeCircle'], ['linear in x to the cap at his peak, his fall-off past it, the line held', 'peakLin'], ['linear in x to the cap at his peak, his fall-off past it, the friction circle, the line held', 'peakLinCircle']];
console.log('\nF the line held (quasi-static), anchored to the measured: rank-1 frames at or above his along-travel | rank-1 frames the law cannot hold | A cells below his by 1.5+ / within 1.5 / above by 1.5+ m/s2 (frames the law cannot hold, of the cells\' frames)');
{ let lo = 0, mid = 0, hi = 0; for (const k of Object.keys(AC)) { const a = AC[k], b = AH[k]; if (a.length < 150 || !b || b.length < 15) continue; const d = mean(a.map((q) => q.along + G * q.vy)) - mean(b.map((q) => q.along + G * q.vy)); if (d < -1.5) lo++; else if (d > 1.5) hi++; else mid++; }
  console.log(`  as built, measured (its own slips) | ${pc(cat.filter((q) => q.along + G * q.vy >= hisRow.get(Math.round(q.r)).along).length, cat.length)} | 0% | ${lo} / ${mid} / ${hi}`); }
const fcBuilt = new Map(); const builtAlong = (q) => { let a = fcBuilt.get(q); if (a === undefined) { a = 0; for (let k = 0; k < 2; k++) { const g = axleGeo(q, SGN)[k]; a += axleAt(q, k, g.phi - g.th, 'built', SGN).along; } fcBuilt.set(q, a); } return a; };
for (const [name, law] of LAWS) {
  const hs = cat.map((q) => held(q, law)), al = cat.map((q, i) => q.along + G * q.vy + (hs[i].along - builtAlong(q)) / MASS);
  const at = cat.filter((q, i) => al[i] >= hisRow.get(Math.round(q.r)).along).length, un = hs.filter((h) => h.unreach).length;
  const M = {}; let unA = 0, nA = 0;
  for (const q of Aall) { const k = cellOf(q); const b = AH[k]; if (!b || b.length < 15) continue; const h = held(q, law); nA++; if (h.unreach) unA++; const e = M[k] || (M[k] = [0, 0]); e[0] += q.along + G * q.vy + (h.along - builtAlong(q)) / MASS; e[1]++; }
  let lo = 0, mid = 0, hi = 0; for (const k of Object.keys(M)) { if (M[k][1] < 150) continue; const d = M[k][0] / M[k][1] - mean(AH[k].map((q) => q.along + G * q.vy)); if (d < -1.5) lo++; else if (d > 1.5) hi++; else mid++; }
  console.log(`  ${name} | ${pc(at, cat.length)} | ${pc(un, cat.length)} | ${lo} / ${mid} / ${hi} (${pc(unA, nA)})`);
  S(`${name}: rank-1 median along ${f2(med(al))} m/s2 (his ${f2(med(cat.map((q) => hisRow.get(Math.round(q.r)).along)))})`);
}

// ---- G: the edge with the line held: in each bin where car21's in-plane lateral is over 1.1 x his, the share of car21's frames whose
// lateral the change (his fall-off past the peak) cannot reach at that speed: there the car must be slower to make the corner, so it is no
// longer beyond him; where it can, car21 makes that lateral at or under his peak slip, inside his tyre's law
let gone = 0; const keepRows = [];
for (const o of list) { const B = bins[o.b]; const un = B.c.filter((q) => held(q, 'fall').unreach).length / B.c.length; if (un >= 0.5) gone++; else keepRows.push(`${o.b * BIN}-${o.b * BIN + BIN - 1} (${(100 * un).toFixed(0)}%)`); }
console.log(`\nG the edge, the line held under the change: of the ${list.length} bins over 1.1 x his, ${gone} have half or more of car21's frames the change cannot hold at that speed`);
console.log(`  the other ${keepRows.length}, made at or under his peak slip (share the change cannot hold): ${keepRows.join(', ')}`);
const fastRows = []; for (let b = 0; b < NB; b++) { const B = bins[b]; if (B.c.length < 20 || B.h.length < 3) continue; const hl = q90(B.h.map((q) => q.ilat)); if (!(hl >= 20)) continue;
  const cv = med(B.c.map((q) => q.kmh)), hv = med(B.h.map((q) => q.kmh)); if (cv > hv + 5) fastRows.push(`${b * BIN}-${b * BIN + BIN - 1} (${f1(cv)} / ${f1(hv)})`); }
console.log(`  the bins where car21's median speed is over his lap A's by 5+ km/h (car21 / his): ${fastRows.join(', ')}`);

// ---- H: the measurement's baseline (the same read run on car21b's record gives the after): on P's rank-1 rows, per 10-row bin with 20
// or more car21 frames, car21's median speed against his lap A's, and the frames past the peak in the edge bins
{ const rb = new Map(); for (const q of cat) { const b = Math.floor(Math.round(q.r) / BIN); (rb.get(b) || rb.set(b, []).get(b)).push(q); }
  let n = 0, below = 0, within = 0, above = 0; const ds = [];
  for (const [b, qs] of rb) { if (qs.length < 20) continue; const hs = bins[b].h; if (hs.length < 3) continue; n++;
    const d = med(qs.map((q) => q.kmh)) - med(hs.map((q) => q.kmh)); ds.push(d); if (d < -5) below++; else if (d > 5) above++; else within++; }
  console.log(`\nH the measurement's baseline, as built: P's rank-1 rows, ${n} bins of 10 rows (20+ car21 frames): car21's median speed below his lap A's by 5+ km/h in ${below}, within 5 in ${within}, over by 5+ in ${above}; median difference ${f1(med(ds))} km/h`); }

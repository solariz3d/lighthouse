// why22.js (pane P, D706): car22's departures, why first, with car21 as the control at the same rows. Per axle, x: the slip angle
// in the law's own wheel frame over his peak angle (FRICTION_LIMIT_ANGLE, as t180_tyre.lua's Tyre:lateral reads it). The law turns each
// wheel's frame by the car's drift angle plus a command (script_opponent.lua: front 203 x 0.6 x 180 x rhoF deg, rear 211 x 180 x rhoR
// deg), so x is the yaw term at the axle (from the record's body slip vdir - hdg, its yaw rate over +-0.05 s, its speed, and the axle
// distances from WHEELBASE and CG_LOCATION) less the command times rho (t180_tyre.lua's Tyre:rho, at the script's static load C22_FZ0
// and vertical g 1; the per-wheel load is not in the record). The commands' signs against the record's angles are fitted once on car21's
// grip frames (SG=a/b overrides). It reads his tyres.ini, its lut, suspensions.ini and car.ini in the car folder. With PUBLIC=1 it prints
// NO VALUE OF HIS: no rho, no angle per axle, no force, no length, no mass, no share of his peak, no circle flag; only x and the record's
// own columns. Without PUBLIC it adds rho, the share of his peak (Tyre.shape) and the friction circle at the static load, for scratch only.
// Env: N (departures printed), WIN=a-b (car22's first pass through rows a-b, car21's three laps at the same rows).
// usage: PUBLIC=1 node why22.js <car folder data dir> <car22 rec> <car21 rec>
'use strict';
const PUB = process.env.PUBLIC === '1'; // PUBLIC=1: no rho, no share of his peak, no circle flag (they carry his values)
const fs = require('fs'), path = require('path');
const [DATA, R22, R21] = process.argv.slice(2);
function ini(f) { const o = {}; let cur = null; for (const l of fs.readFileSync(path.join(DATA, f), 'utf8').split(/\r?\n/)) {
  const s = /^\s*\[([^\]]+)\]/.exec(l); if (s) { cur = o[s[1]] = o[s[1]] || {}; continue; }
  const m = /^\s*([\w]+)\s*=\s*([^;\s]+)/.exec(l); if (m && cur && cur[m[1]] === undefined) cur[m[1]] = m[2]; } return o; }
const T = ini('tyres.ini'), SU = ini('suspensions.ini');
const lut = (n) => fs.readFileSync(path.join(DATA, n), 'utf8').split(/\r?\n/).map((l) => /^\s*([\d.]+)\s*\|\s*([\d.]+)/.exec(l)).filter(Boolean).map((m) => [+m[1], +m[2]]);
const muAt = (L, fz) => { if (fz <= L[0][0]) return L[0][1]; if (fz >= L[L.length - 1][0]) return L[L.length - 1][1];
  for (let k = 1; k < L.length; k++) if (fz <= L[k][0]) return L[k - 1][1] + (L[k][1] - L[k - 1][1]) * (fz - L[k - 1][0]) / (L[k][0] - L[k - 1][0]); };
const CI = ini('car.ini'); const FZ0 = +CI.BASIC.TOTALMASS * 9.81 / 4; // the script's C22_FZ0: a quarter of his car.ini TOTALMASS (not printed)
if (!(FZ0 > 0)) throw new Error('TOTALMASS not read');
const AX = ['FRONT', 'REAR'].map((k) => { const a = +T[k].FRICTION_LIMIT_ANGLE * Math.PI / 180; const P = muAt(lut(T[k].DY_CURVE), FZ0) * FZ0; return { a, L: +T[k].FALLOFF_LEVEL, S: +T[k].FALLOFF_SPEED, P }; });
const rho = (A, v) => Math.min(4, Math.max(0.005, 300 * v * 1 * A.a / (3 * A.P)));
const WB = +SU.BASIC.WHEELBASE, CG = +SU.BASIC.CG_LOCATION; const DF = WB * (1 - CG), DR = WB * CG;
if (!(AX.every((q) => q.a > 0 && q.L > 0) && WB > 0 && CG > 0 && CG < 1)) throw new Error('keys not read');
const shape = (x, L, S) => (x <= 0 ? 0 : x <= 1 ? 1 - (1 - x) ** 3 : L + (1 - L) * Math.exp(-S * (x - 1)));
function load(dir, CAR) { let ix = null; const F = [];
  for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
    const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
    if (c[0] !== 'A' || !ix || c[ix.car] !== CAR) continue; const g = (k) => +c[ix[k]];
    F.push({ t: g('t'), x: g('x'), y: g('y'), z: g('z'), m: g('p209'), r: g('p205'), o: g('p206'), kmh: g('kmh'), tg: g('p204'), u: g('p203'), gas: g('gas'), br: g('brake'),
      hdg: g('hdg'), d: g('p211'), vdir: g('vdir'), wf: (g('wa0') + g('wa1')) / 2, wr: (g('wa2') + g('wa3')) / 2, ld: [0, 1, 2, 3].filter((k) => g('st' + k) > 0.012).length }); }
  F.sort((a, b) => a.t - b.t); return F; }
const wrap = (a) => ((a + 540) % 360) - 180;
function enrich(F) { let k = 0; for (let i = 0; i < F.length; i++) { const q = F[i];
    let a = i; while (a > 0 && q.t - F[a - 1].t <= 0.05) a--; let b = i; while (b < F.length - 1 && F[b + 1].t - q.t <= 0.05) b++;
    q.yaw = F[b].t > F[a].t ? wrap(F[b].hdg - F[a].hdg) * Math.PI / 180 / (F[b].t - F[a].t) : 0;
    q.beta = wrap(q.vdir - q.hdg) * Math.PI / 180; q.slip = Math.abs(wrap(q.hdg - q.vdir)); if (q.slip > 90) q.slip = 180 - q.slip; q.spin = Math.abs(wrap(q.hdg - q.vdir)) > 90; } }
let LAW = true;
function axles(q, sg) { const v = Math.max(q.kmh / 3.6, 0.1); const out = [];
  const cF = q.u * 0.6 * Math.PI * (LAW ? rho(AX[0], v) : 1), cR = q.d * Math.PI * (LAW ? rho(AX[1], v) : 1);
  for (const [d, c, A, s] of [[DF, cF, AX[0], sg[0]], [-DR, cR, AX[1], sg[1]]]) { const ph = Math.atan2(v * Math.sin(q.beta) + d * q.yaw, v * Math.cos(q.beta)) - q.beta - s * c;
    const al = Math.atan2(Math.abs(Math.sin(ph)), Math.abs(Math.cos(ph))); const x = al / A.a; const sh = shape(x, A.L, A.S);
    out.push({ x, s: sh, circ: (5000 * q.gas) ** 2 + (A.P * sh) ** 2 > A.P ** 2 }); } return out; }
const C22 = load(R22, '1'), C21 = load(R21, '1'); enrich(C22); enrich(C21);
// the wheel-angle sign: the one that gives the smaller median front x on grip frames (|slip| < 3, over 100 km/h, four loaded, 209 1)
const med = (xs) => { const s = xs.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[s.length >> 1] : NaN; };
const grip = C21.filter((q) => q.m === 1 && q.ld === 4 && q.kmh > 100 && q.slip < 10);
LAW = false; const SG = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map((sg) => ({ sg, m: med(grip.map((q) => { const [f, r] = axles(q, sg); return f.x + r.x; })) })).sort((a, b) => a.m - b.m);
console.log(`command signs fitted on ${grip.length} car21 grip frames (209 1, four loaded, over 100 km/h, slip under 10): median x F+R ${SG.map((o) => o.sg.join('/') + ' ' + o.m.toFixed(2)).join(', ')}; kept ${SG[0].sg.join('/')}`);
const sg = process.env.SG ? process.env.SG.split('/').map(Number) : SG[0].sg; LAW = true;
if (!PUB) console.log(`rho at the static load (gy 1), front / rear: ${[100, 200, 300].map((k) => k + ' km/h ' + rho(AX[0], k / 3.6).toFixed(2) + ' / ' + rho(AX[1], k / 3.6).toFixed(2)).join('; ')}`);
// passes: a stretch of 209 = 1 or 4 broken by another mode or a position step over 5 m
function passes(F) { const P = []; let s = -1; for (let i = 0; i < F.length; i++) { const q = F[i], p = F[i - 1];
    const on = q.m === 1 || q.m === 4, step = p && Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) > 5;
    if (on && s < 0) s = i; else if (s >= 0 && (!on || step)) { P.push([s, i - 1]); s = on ? i : -1; } } if (s >= 0) P.push([s, F.length - 1]); return P; }
const fmt = (q, tag) => { LAW = tag.includes('22'); const [f, r] = axles(q, sg); LAW = true; return `${tag} t ${q.t.toFixed(2).padStart(7)} row ${String(q.r.toFixed(0)).padStart(5)} 209 ${q.m} ${q.kmh.toFixed(0).padStart(3)} km/h (204 ${q.tg.toFixed(0).padStart(3)}) gas ${q.gas.toFixed(2)} brk ${q.br.toFixed(2)} 203 ${q.u.toFixed(3).padStart(6)} slip ${q.slip.toFixed(0).padStart(3)}${q.spin ? '*' : ' '} yaw ${q.yaw.toFixed(2).padStart(6)} | x F ${f.x.toFixed(2).padStart(5)} R ${r.x.toFixed(2).padStart(5)} ${PUB ? '' : `| share F ${f.s.toFixed(2)} R ${r.s.toFixed(2)}${tag.includes('22') ? ' circle ' + (f.circ ? 'F' : '-') + (r.circ ? 'R' : '-') : ''} `}| 211 ${q.d.toFixed(3).padStart(6)} | tyres ${q.ld}`; };
const P22 = passes(C22); console.log(`car22: ${P22.length} passes on the line`);
const firsts = [];
for (const [s, e] of P22) { const W = C22.slice(s, e + 1); const sp = W.findIndex((q) => q.spin && q.ld >= 2); const last = W[W.length - 1];
  let head = `pass t ${W[0].t.toFixed(2)}-${last.t.toFixed(2)}, rows ${W[0].r.toFixed(0)} -> ${last.r.toFixed(0)}, ends 209 ${(C22[e + 1] || last).m}`;
  if (sp < 0) { console.log(head + '; no spin on the ground'); continue; }
  let c = sp; while (c > 0 && W[c - 1].slip > 15) c--; const q = W[c], z = W[sp];
  console.log(head + `; slip past 15 at row ${q.r.toFixed(0)}, ${q.kmh.toFixed(0)} km/h, t ${q.t.toFixed(2)}; spin (> 90) at row ${z.r.toFixed(0)}, +${(z.t - q.t).toFixed(2)} s`);
  firsts.push({ W, c, sp }); }
// the first departure in full, every 0.1 s from 2 s before slip passes 15 to the spin + 0.3 s, and car21's timed laps at the same rows
const ctl = C21.filter((q) => q.m === 1);
function at21(row, lapT0) { let best = null; for (const q of ctl) if (q.t >= lapT0 && Math.abs(q.r - row) < 1.5) { best = q; break; } return best; }
// car21's timed laps: lap starts where 205 wraps from > 9000 to < 500 on 209 = 1; laps 2 and 3 (as §23)
const wraps = []; for (let i = 1; i < ctl.length; i++) if (ctl[i - 1].r > 9000 && ctl[i].r < 500) wraps.push(ctl[i].t);
console.log(`car21 lap starts (205 wrap) at t ${wraps.map((t) => t.toFixed(1)).join(', ')}`);
for (const [n, d] of firsts.slice(0, +(process.env.N || 2)).entries()) {
  const { W, c, sp } = d; const t0 = W[c].t - 2, t1 = W[sp].t + 0.3; console.log(`\ncar22 departure ${n + 1}, every 0.1 s:`);
  let nt = t0; for (const q of W) { if (q.t < nt || q.t > t1) continue; nt = q.t + 0.1; console.log(fmt(q, '  c22'));
    { const z = at21(q.r, 0); if (z && z.t < wraps[0]) console.log(fmt(z, '  c21L1')); }
    for (const [j, lt] of wraps.slice(0, 2).entries()) { const z = at21(q.r, lt); if (z) console.log(fmt(z, `  c21L${j + 2}`)); } } }
// per pass: the S2 slide (rows 200-1650): max |slip|, frames past 90 deg; and where the car leaves the road: the first frame with |206| > 8 m,
// and the first with all four tyres unloaded for 0.2 s (209 = 1)
console.log('\nper pass (car22):');
for (const [s, e] of P22) { const W = C22.slice(s, e + 1); if (W.length < 100) continue; const S2 = W.filter((q) => q.r >= 200 && q.r < 1650 && q.m === 1);
  const off = W.find((q) => q.m === 1 && Math.abs(q.o) > 8); let un = null;
  for (let j = 0; j < W.length && !un; j++) if (W[j].m === 1 && W[j].ld === 0) { let k = j; while (k < W.length && W[k].ld === 0) k++; if (k >= W.length || W[k - 1].t - W[j].t >= 0.2) un = W[j]; else j = k; }
  const mx = S2.length ? Math.max(...S2.map((q) => q.slip)) : NaN, sp = S2.filter((q) => q.spin).length;
  console.log(`  t ${W[0].t.toFixed(1)}: S2 max |slip| ${mx.toFixed(0)}, ${sp} frames past 90; |206| > 8 m first at row ${off ? off.r.toFixed(0) + ' (' + off.kmh.toFixed(0) + ' km/h, |slip| ' + off.slip.toFixed(0) + ')' : '-'}; tyres unloaded 0.2 s first at row ${un ? un.r.toFixed(0) + ' (' + un.kmh.toFixed(0) + ' km/h)' : '-'}`); }
{ const W = C21.filter((q) => q.m === 1); for (const [lab, t0, t1] of [['car21 lap 1 (out)', 0, wraps[0]], ['car21 lap 2', wraps[0], wraps[1]], ['car21 lap 3', wraps[1], 1e9]]) {
  const S2 = W.filter((q) => q.t >= t0 && q.t < t1 && q.r >= 200 && q.r < 1650); console.log(`  ${lab}: S2 max |slip| ${Math.max(...S2.map((q) => q.slip)).toFixed(0)}, ${S2.filter((q) => q.spin).length} frames past 90; max |206| on the lap ${Math.max(...W.filter((q) => q.t >= t0 && q.t < t1).map((q) => Math.abs(q.o))).toFixed(2)} m`); } }
// WIN=a-b: car22's first pass (PASS=n: its n-th) through rows a-b every 0.05 s, with car21's three laps at the same rows
if (process.env.WIN) { const [a, b] = process.env.WIN.split('-').map(Number); const PN = +(process.env.PASS || 1); const [s, e] = P22[PN - 1]; const W = C22.slice(s, e + 1).filter((q) => q.m === 1 && q.r >= a && q.r <= b);
  console.log(`\nrows ${a}-${b}, car22 pass ${PN} every 0.05 s, car21 laps 1-3 at the same rows:`); let nt = -1;
  for (const q of W) { if (q.t < nt) continue; nt = q.t + 0.05; console.log(fmt(q, '  c22'));
    for (const [j, lt] of [0, ...wraps].entries()) { const z = at21(q.r, lt); if (z && (j === 0 ? z.t < wraps[0] : true)) console.log(fmt(z, `  c21L${j + 1}`)); } } }

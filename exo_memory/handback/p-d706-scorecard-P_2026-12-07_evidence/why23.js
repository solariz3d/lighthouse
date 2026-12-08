// why23.js (pane P, D706): car23e-070's departure past row 360, why first, against car21 at the same rows (the chair's 21:44:58Z).
// Per row (medians over the traversals of rows A-B on 209 = 1, every pass of car23e and every lap of car21):
//  - speed against the window: km/h, and km/h over the cap row (t180_speedcap22c.csv: car21's own recorded speed per row, the lower of
//    its laps 2 and 3), 204 (the target), gas and brake;
//  - yaw ask against yaw: the column's ask -G(v) x 203 and the line law's own ask -G(v) x (203 - 211 x m) (script_opponent.lua
//    yawSteer: col = -ask / G; steer23: 203 = (u_line + 211) x m), split into the feed-forward V kappa_L = -G x 213 and the line part
//    (the rest), with the line part's bound 9.81 / V and the passes within 5% of it; the yaw rate and the course rate (rad/s, +-0.05 s);
//  - slip per axle: the record has no steered wheel angle (wa0-3 read under 0.02 deg on every wheel while the column moves; wj flips
//    0/180), so the tyre's own slip angle is NOT read. What is read per axle: the angle of the axle's velocity to the body, deg,
//    atan2(v sin(beta) + d r, v cos(beta)), beta the body slip (vdir - hdg), r the yaw rate, d the axle's distance from the CG (from his
//    suspensions.ini; NOT printed); AC's slip ratio, the mean of the axle's two wheels (sr0-3); and the tyres loaded;
//  - the law (yawSteer, steer23): the drift part's ask -G x 211 x m and its target beta* = beta + 12 tau x 211 (tau 0.5 s, before u's clamp);
//    the law's own predicted miss m = 206 + V x 1.5 x sin(psi) and the line part split into P = -2 (|m| - 0.3)+ / (V T)^2 x V (T 1.5 s) and
//    the integral's share I (the rest; its limit is half the bound unless the bound binds);
//  - psi: the course's angle to the line, deg, asin(d206/dt / v) over +-0.05 s (+ toward the + side);
//  - the line: 206 (the offset, m, + the inside of the turn at rows 160-350) and the line's own turn rate at the car's speed, V kappa,
//    rad/s, from 213 (kappa = -213 G / (SCALE V), lead 0), for car21 at car21's speed on car23e's kappa at that row.
// m (the column's scale, maxSteer / 180) is his item 20, read from the CSP log in memory and NEVER printed. No position, no length,
// no value of his is printed: only the record's own columns and quantities in rad/s, deg, km/h and m of offset.
// usage: node why23.js <car data dir> <car23e rec> <car23e csp log> <car21 rec> <cap csv> [A-B]
'use strict';
const fs = require('fs'), path = require('path');
const [DATA, R23, LOG23, R21, CAPF, WIN] = process.argv.slice(2);
const [A, B] = (WIN || '340-415').split('-').map(Number), SCALE = +(process.env.SCALE || 0.70);
function ini(f) { const o = {}; let cur = null; for (const l of fs.readFileSync(path.join(DATA, f), 'utf8').split(/\r?\n/)) {
  const s = /^\s*\[([^\]]+)\]/.exec(l); if (s) { cur = o[s[1]] = o[s[1]] || {}; continue; }
  const m = /^\s*([\w]+)\s*=\s*([^;\s]+)/.exec(l); if (m && cur && cur[m[1]] === undefined) cur[m[1]] = m[2]; } return o; }
const SU = ini('suspensions.ini'); const WB = +SU.BASIC.WHEELBASE, CG = +SU.BASIC.CG_LOCATION; const DF = WB * (1 - CG), DR = WB * CG;
if (!(WB > 0 && CG > 0 && CG < 1)) throw new Error('suspensions.ini keys not read');
// m = maxSteer / 180 = 90 x item 20 / 180 (script_wheelsteerctrlr.lua), item 20 from the log's line of his values; never printed
const vl = fs.readFileSync(LOG23, 'utf8').split(/\r?\n/).find((l) => /\(car23\): his steer items \(his values/.test(l));
if (!vl) throw new Error('the log has no line of his steer item values');
const i20 = /(?:^|[^0-9])20=([-0-9.eE+]+)/.exec(vl); if (!i20) throw new Error('item 20 not in the log line');
const M = 90 * +i20[1] / 180; if (!(M > 0)) throw new Error('m not read');
const GK = [50, 115, 200, 285], GV = [2.42, 3.93, 5.03, 7.31];
const G = (k) => { if (k <= GK[0]) return GV[0]; for (let n = 1; n < GK.length; n++) if (k <= GK[n]) return GV[n - 1] + (GV[n] - GV[n - 1]) * (k - GK[n - 1]) / (GK[n] - GK[n - 1]); return GV[GV.length - 1]; };
const cap = new Map(); for (const l of fs.readFileSync(CAPF, 'utf8').split(/\r?\n/)) { const m = /^(\d+),([\d.]+)$/.exec(l.trim()); if (m) cap.set(+m[1], +m[2]); }
function load(dir) { let ix = null; const F = [];
  for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
    const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
    if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const g = (k) => +c[ix[k]];
    F.push({ t: g('t'), m: g('p209'), r: g('p205'), o: g('p206'), kmh: g('kmh'), tg: g('p204'), u: g('p203'), d: g('p211'), ff: g('p213'), gas: g('gas'), br: g('brake'),
      hdg: g('hdg'), vdir: g('vdir'), srf: (g('sr0') + g('sr1')) / 2, srr: (g('sr2') + g('sr3')) / 2, ld: [0, 1, 2, 3].filter((k) => g('st' + k) > 0.012).length }); }
  F.sort((a, b) => a.t - b.t); return F; }
const wrap = (a) => ((a + 540) % 360) - 180, D = Math.PI / 180;
function enrich(F) { for (let i = 0; i < F.length; i++) { const q = F[i];
  let a = i; while (a > 0 && q.t - F[a - 1].t <= 0.05) a--; let b = i; while (b < F.length - 1 && F[b + 1].t - q.t <= 0.05) b++;
  const dt = F[b].t - F[a].t; q.yaw = dt > 0 ? wrap(F[b].hdg - F[a].hdg) * D / dt : NaN; q.crs = dt > 0 ? wrap(F[b].vdir - F[a].vdir) * D / dt : NaN;
  q.psi = dt > 0 && q.kmh > 20 ? Math.asin(Math.max(-1, Math.min(1, (F[b].o - F[a].o) / dt / (q.kmh / 3.6)))) / D : NaN; q.beta = wrap(q.vdir - q.hdg) * D; q.slip = Math.abs(wrap(q.hdg - q.vdir)); } }
const C23 = load(R23), C21 = load(R21); enrich(C23); enrich(C21);
// the axle's velocity angle to the body, deg (+ the same way as beta): front then rear
function axle(q) { const v = Math.max(q.kmh / 3.6, 0.1); return [DF, -DR].map((d) => Math.atan2(v * Math.sin(q.beta) + d * q.yaw, v * Math.cos(q.beta)) / D); }
const med = (xs) => { const s = xs.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? (s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : NaN; };

// traversals of rows A-B on 209 = 1: frames in order, gaps under 0.1 s, the row not stepping back by more than 3
function trav(F) { const T = []; let cur = null;
  for (const q of F) { const inn = q.m === 1 && q.r >= A - 5 && q.r <= B + 5;
    if (inn && cur && q.t - cur[cur.length - 1].t < 0.1 && q.r >= cur[cur.length - 1].r - 3) cur.push(q);
    else { if (cur && cur.length > 5) T.push(cur); cur = inn ? [q] : null; } }
  if (cur && cur.length > 5) T.push(cur); return T.filter((W) => W[0].r <= A + 2); }
const T23 = trav(C23), T21 = trav(C21);
console.log(`traversals entering row ${A}: car23e ${T23.length}, car21 ${T21.length}`);
// the sign of yaw against the ask, on car23e at rows 200-340 (the law's ask should lead the yaw with the same sign)
{ const xs = C23.filter((q) => q.m === 1 && q.r >= 200 && q.r <= 340 && q.ld === 4 && q.kmh > 150);
  const a = xs.map((q) => -G(q.kmh) * q.u), y = xs.map((q) => q.yaw); const ma = a.reduce((s, x) => s + x, 0) / a.length, my = y.reduce((s, x) => s + x, 0) / y.length;
  let sxy = 0, sxx = 0, syy = 0; for (let k = 0; k < a.length; k++) { sxy += (a[k] - ma) * (y[k] - my); sxx += (a[k] - ma) ** 2; syy += (y[k] - my) ** 2; }
  console.log(`car23e rows 200-340, ${xs.length} frames: yaw against the column's ask -G x 203: corr ${(sxy / Math.sqrt(sxx * syy)).toFixed(2)} (+ means the same sign)`); }
// per row: the nearest frame within 1 row of each traversal, while it is still within 8 m and has 2+ tyres loaded (else 'off')
function at(W, row) { let best = null; for (const q of W) { const dr = Math.abs(q.r - row); if (dr <= 1 && (!best || dr < Math.abs(best.r - row))) best = q; } return best; }
const kapRow = new Map();
function q23(q) { const g = G(q.kmh), v = Math.max(q.kmh / 3.6, 1); const askCol = -g * q.u, askLaw = -g * (q.u - q.d * M), ff = -g * q.ff;
  return { kmh: q.kmh, over: q.kmh - (cap.get(Math.round(q.r)) ?? NaN), tg: q.tg, gas: q.gas, br: q.br, o: q.o, vk: ff / SCALE, kap: ff / SCALE / v,
    askCol, askLaw, ff, lp: askLaw - ff, bound: 9.81 / v, bind: Math.abs(askLaw - ff) >= 0.95 * 9.81 / v ? 1 : 0, dr: askCol - askLaw, sp: (q.beta + 6 * q.d) / D, mm: q.o + v * 1.5 * Math.sin(q.psi * D),
    P: -2 * Math.sign(q.o + v * 1.5 * Math.sin(q.psi * D)) * Math.max(0, Math.abs(q.o + v * 1.5 * Math.sin(q.psi * D)) - 0.3) / (v * 1.5) ** 2 * v, half: 0.5 * 9.81 / v, yaw: q.yaw, crs: q.crs, beta: q.beta / D, a: axle(q), ld: q.ld, u: q.u, psi: q.psi, srf: q.srf, srr: q.srr }; }
function q21(q) { const v = Math.max(q.kmh / 3.6, 1); return { kmh: q.kmh, over: q.kmh - (cap.get(Math.round(q.r)) ?? NaN), tg: q.tg, gas: q.gas, br: q.br, o: q.o,
    yaw: q.yaw, crs: q.crs, beta: q.beta / D, a: axle(q), ld: q.ld, u: q.u, v, psi: q.psi, srf: q.srf, srr: q.srr }; }
const f = (x, n = 2) => (Number.isFinite(x) ? (x >= 0 ? '+' : '') + x.toFixed(n) : '  na');
const STEP = +(process.env.STEP || 3);
console.log(`\nper row, medians (car23e over its passes on the road; car21 over its laps). Columns:`);
console.log(`  c23e: n, km/h, over the window, gas/brk | 206 m | line V kappa | ask(col) ask(law) = ff + line part (bound) | yaw course | psi (course to the line) | beta, axle F, axle R deg | slip ratio F/R | tyres`);
console.log(`  c21 : n, km/h, over the window, gas/brk | 206 m | line V kappa (car21's speed) | 203 | yaw course | psi (course to the line) | beta, axle F, axle R deg | slip ratio F/R | tyres`);
for (let row = A; row <= B; row += STEP) {
  const s23 = T23.map((W) => at(W, row)).filter((q) => q && Math.abs(q.o) <= 8 && q.ld >= 2).map(q23);
  const off23 = T23.length - s23.length; const s21 = T21.map((W) => at(W, row)).filter(Boolean).map(q21);
  const M23 = (k) => med(s23.map((x) => x[k])), M21 = (k) => med(s21.map((x) => x[k]));
  const kap = M23('kap'); if (Number.isFinite(kap)) kapRow.set(row, kap);
  console.log(`row ${row}`);
  if (s23.length) console.log(`  c23e law: drift part's ask ${f(M23('dr'), 3)} (beta* ${f(M23('sp'), 1)} deg, beta ${f(M23('beta'), 1)}) | the law's miss 1.5 s ahead m ${f(M23('mm'), 2)} m | line part ${f(M23('lp'), 3)} = P ${f(M23('P'), 3)} + I ${f(M23('lp') - M23('P'), 3)} (I's limit ${M23('half').toFixed(3)}) | V kappa - course ${f(M23('vk') - M23('crs'), 3)}`);
  console.log(`  c23e: ${String(s23.length).padStart(2)}${off23 ? ' (' + off23 + ' off)' : ''} ${M23('kmh').toFixed(0)} km/h ${f(M23('over'), 1)} ${M23('gas').toFixed(2)}/${M23('br').toFixed(2)} | ${f(M23('o'))} | ${f(M23('vk'), 3)} | ${f(M23('askCol'), 3)} ${f(M23('askLaw'), 3)} = ${f(M23('ff'), 3)} ${f(M23('lp'), 3)} (${M23('bound').toFixed(3)}; at it ${s23.filter((x) => x.bind).length}) | ${f(M23('yaw'), 3)} ${f(M23('crs'), 3)} | ${f(M23('psi'), 1)} | ${f(M23('beta'), 1)} ${f(med(s23.map((x) => x.a[0])), 1)} ${f(med(s23.map((x) => x.a[1])), 1)} | ${f(M23('srf'), 3)}/${f(M23('srr'), 3)} | ${M23('ld')}`);
  if (s21.length) console.log(`  c21 : ${String(s21.length).padStart(2)} ${M21('kmh').toFixed(0)} km/h ${f(M21('over'), 1)} ${M21('gas').toFixed(2)}/${M21('br').toFixed(2)} | ${f(M21('o'))} | ${f(Number.isFinite(kap) ? kap * M21('v') : NaN, 3)} | ${f(M21('u'), 3)} | ${f(M21('yaw'), 3)} ${f(M21('crs'), 3)} | ${f(M21('psi'), 1)} | ${f(M21('beta'), 1)} ${f(med(s21.map((x) => x.a[0])), 1)} ${f(med(s21.map((x) => x.a[1])), 1)} | ${f(M21('srf'), 3)}/${f(M21('srr'), 3)} | ${M21('ld')}`);
}

// sweep23f.js (pane P, D706): B section 15.2's bars for car23f (handback/p-d706-car23-B_2026-12-07.md sections 15.2 and 16.3), on one
// car of E's record. Passes, ON THE ROAD and the departure are sweep23.js's (11.2's words): a pass starts on the line (209 = 1) at rows
// 150-159 with four tyres loaded; on the road is |206| <= 8 m and not inside a run of all four tyres unloaded for 0.2 s or more.
//  - SPIN: a frame past 90 deg of body slip on the road at rows 160-410 (15.2), on any pass.
//  - WITHIN 3 M TO ROW 410: at every row 160-410, the median over ALL passes of 206 at the frame nearest the row (within 2 rows); a pass
//    that left the road before that row counts as beyond 3 m on its departure side (+-Infinity); a pass whose record ends on the road
//    before the row (the cap) is left out there. An arm HOLDS if every row is within 3 m and it has no spin.
//  - m250, m350, m410: the median of 206 at the on-road frame nearest the row (within 2 rows), m350 / m410 over the passes that reach row
//    345 / 405 on the road, defined if at least half the passes do (11.2's form).
//  - psi: the course's angle to the line, deg, asin((d206/dt) / V) over +-0.05 s (P section 33.4), median per row over on-road passes.
//    The falsifier (P 33.3, on arm a): the median psi passes +8 deg at a row up to 350 with at least half the passes on the road there.
//  - beta (body slip, vdir - hdg, deg) against beta* = channel 215 (rad, the script's pubSp; 0 in the lip window), read ONLY from the
//    record's p215 column. The chair's 22:09:35Z (O sections 52-53, b05f57a51): no stand-in from 211. Without p215 the angle is UNREAD;
//    on arm a (ARM=a) the angle bar is N/A (it has no beta*), not a pass. The sign: the script's beta is atan2(localVelocity.x, .z), and a
//    negative yaw rate raises it (O section 42); the record's yaw, d hdg/dt, has the law's ask's sign (P section 33: corr +0.82 on car23e,
//    rows 200-340), so the script's beta has the sign of vdir - hdg, and p215 compares with it directly.
//  - arm b's 211 x m x |G|: the asked rate d beta*_rl / dt (B 16.3), a reading in rad/s, never an angle.
//  - the line part at its bound: the law's ask -|G| (203 - 211 m) less the feed-forward -|G| 213, against 9.81 / V (within 5%).
// Numbers and rows only: no position, no length, no value of his.
// usage: ARM=a|b|control node sweep23f.js <rec dir> <csp log> [label]
'use strict';
const fs = require('fs'), path = require('path');
const [dir, LOG, lab] = process.argv.slice(2), label = lab || dir, ARM = process.env.ARM || 'control'; if (!['a', 'b', 'control'].includes(ARM)) throw new Error('ARM must be a, b or control');
const vl = fs.readFileSync(LOG, 'utf8').split(/\r?\n/).find((l) => /\(car23\): his steer items \(his values/.test(l));
if (!vl) throw new Error('the log has no line of his steer item values');
const i20 = /(?:^|[^0-9])20=([-0-9.eE+]+)/.exec(vl); if (!i20) throw new Error('item 20 not in the log line');
const M = 90 * +i20[1] / 180; if (!(M > 0)) throw new Error('m not read');
const GK = [50, 115, 200, 285], GV = [2.42, 3.93, 5.03, 7.31];
const G = (k) => { if (k <= GK[0]) return GV[0]; for (let n = 1; n < GK.length; n++) if (k <= GK[n]) return GV[n - 1] + (GV[n] - GV[n - 1]) * (k - GK[n - 1]) / (GK[n] - GK[n - 1]); return GV[GV.length - 1]; };
let ix = null; const F = []; let has215 = false, hdr = null;
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); has215 = !!ix.p215; if (!hdr) hdr = { f, n: c[2].split(',').length, last: c[2].split(',').slice(-1)[0] }; continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), m: g('p209'), r: g('p205'), o: g('p206'), kmh: g('kmh'), u: g('p203'), d: g('p211'), ff: g('p213'), s215: has215 ? g('p215') : NaN, z: g('p212'),
    hdg: g('hdg'), vdir: g('vdir'), ld: [0, 1, 2, 3].filter((k) => g('st' + k) > 0.012).length });
}
F.sort((a, b) => a.t - b.t);
const wrap = (a) => ((a + 540) % 360) - 180, D = Math.PI / 180;
for (let i = 0; i < F.length; i++) { const q = F[i];
  let a = i; while (a > 0 && q.t - F[a - 1].t <= 0.05) a--; let b = i; while (b < F.length - 1 && F[b + 1].t - q.t <= 0.05) b++;
  const dt = F[b].t - F[a].t; q.psi = dt > 0 && q.kmh > 20 ? Math.asin(Math.max(-1, Math.min(1, (F[b].o - F[a].o) / dt / (q.kmh / 3.6)))) / D : NaN;
  q.beta = wrap(q.vdir - q.hdg); q.slip = Math.abs(q.beta);
  const v = Math.max(q.kmh / 3.6, 1), g = G(q.kmh); q.lp = -g * (q.u - q.d * M) + g * q.ff; q.bind = Math.abs(q.lp) >= 0.95 * 9.81 / v;
  q.rate = g * q.d * M; // arm b: d beta*_rl / dt, rad/s (a reading)
  q.bs = ARM !== 'a' && has215 && q.z !== 2 && Number.isFinite(q.s215) ? q.s215 / D : NaN; // O 54: rad to deg; mode-2 (212 = 2) frames dropped // beta*, deg, from p215 only
}
const unl = new Array(F.length).fill(false);
for (let i = 0; i < F.length;) { if (F[i].ld !== 0) { i++; continue; } let k = i; while (k + 1 < F.length && F[k + 1].ld === 0 && F[k + 1].t - F[k].t < 0.1) k++; if (F[k].t - F[i].t >= 0.2) for (let j = i; j <= k; j++) unl[j] = true; i = k + 1; }
const onRoad = (j) => Math.abs(F[j].o) <= 8 && !unl[j];
const f2 = (x, n = 2) => (Number.isFinite(x) ? (x >= 0 ? '+' : '') + x.toFixed(n) : (x === Infinity ? '+off' : x === -Infinity ? '-off' : '-'));
const ROWS = []; for (let r = 160; r <= 410; r++) ROWS.push(r);
const P = [];
for (let i = 0; i < F.length; i++) {
  const q = F[i]; if (!(q.m === 1 && q.r >= 150 && q.r < 160 && q.ld === 4 && onRoad(i))) continue;
  let j = i, lastR = q.r, furthest = q.r, dep = null, spin = null; const at = new Map(), r345 = {}; let ended = false;
  for (; j < F.length; j++) { const p = F[j];
    if (p.m !== 1 || (j > i && p.t - F[j - 1].t > 0.1) || p.r < lastR - 50) { ended = true; break; }
    lastR = p.r; if (!onRoad(j)) { dep = p; break; }
    furthest = Math.max(furthest, p.r);
    for (const R of [345, 405]) if (p.r >= R) r345[R] = true;
    if (p.r >= 160 && p.r <= 410 && p.slip > 90 && !spin) spin = p;
    for (let R = Math.ceil(p.r - 2); R <= Math.floor(p.r + 2); R++) if (R >= 160 && R <= 410) { const b = at.get(R); if (!b || Math.abs(p.r - R) < Math.abs(b.r - R)) at.set(R, p); }
    if (p.r > 420) break;
  }
  if (j >= F.length) ended = true;
  P.push({ t0: q.t, at, dep, spin, furthest, r345, ended: !dep && furthest < 410 });
  i = j; while (i + 1 < F.length && F[i + 1].m === 1 && F[i + 1].r >= 150 && F[i + 1].r < 160) i++;
}
const med = (a) => { const s = a.filter((x) => !Number.isNaN(x)).sort((x, y) => x - y); const n = s.length; return n ? (n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };
console.log(`header first (O 54): ${hdr ? hdr.f + ' cols_S ' + hdr.n + ' names, last ' + hdr.last : 'NO cols_S header'}`);
console.log(`${label}: ${F.length} A frames of car 1; ${P.length} passes from row 150 on the line; arm ${ARM}; channel 215 ${has215 ? 'IN the record' : 'NOT in the record (beta* unread)'}`);
for (const [k, p] of P.entries()) {
  let mx = 0, mr = null; for (const [R, q] of p.at) if (Math.abs(q.o) > Math.abs(mx)) { mx = q.o; mr = R; }
  console.log(`  pass ${k + 1} (t ${p.t0.toFixed(1)}): largest |206| to row 410 on the road ${f2(mx)} at row ${mr}; 250 ${p.at.get(250) ? f2(p.at.get(250).o) : '-'}, 350 ${p.at.get(350) ? f2(p.at.get(350).o) : '-'}, 410 ${p.at.get(410) ? f2(p.at.get(410).o) : '-'}; spin ${p.spin ? 'YES at row ' + p.spin.r.toFixed(0) : 'no'}; ${p.dep ? `leaves at row ${p.dep.r.toFixed(0)} ${p.dep.o >= 0 ? '+' : '-'} ${f2(p.dep.o)} m (${Math.abs(p.dep.o) > 8 ? 'over 8 m' : 'four unloaded 0.2 s'}), ${p.dep.kmh.toFixed(0)} km/h, slip ${p.dep.slip.toFixed(1)} deg` : p.ended ? 'record or stretch ends on the road' : 'on the road past row 410'}; furthest row on the road ${p.furthest.toFixed(0)}`);
}
// the median over all passes per row (departed = +-Infinity on its side; ended-before = left out)
const col = (R) => P.flatMap((p) => { const q = p.at.get(R); if (q) return [q.o]; if (p.dep && p.dep.r <= R + 2) return [p.dep.o >= 0 ? Infinity : -Infinity]; return []; });
let worst = 0, worstR = null, firstOut = null; const medRow = new Map();
for (const R of ROWS) { const m = med(col(R)); medRow.set(R, m); if (Math.abs(m) > Math.abs(worst) || (!Number.isFinite(m) && Number.isFinite(worst))) { worst = m; worstR = R; } if (firstOut === null && !(Math.abs(m) <= 3)) firstOut = R; }
const v = (R, need) => { const ps = P.filter((p) => need === undefined || p.r345[need]); const vals = ps.map((p) => p.at.get(R)).filter(Boolean).map((q) => q.o); return { m: med(vals), n: vals.length, def: need === undefined || ps.length * 2 >= P.length, reach: ps.length }; };
const m250 = v(250), m350 = v(350, 345), m410 = v(410, 405);
const spins = P.filter((p) => p.spin), deps = P.filter((p) => p.dep), depRow = med(deps.map((p) => p.dep.r)), depIn = deps.filter((p) => p.dep.o >= 0).length;
console.log(`\nm250 ${f2(m250.m)} (${m250.n}); m350 ${m350.def ? f2(m350.m) + ' (' + m350.n + ')' : 'not defined (' + m350.reach + ' of ' + P.length + ' reach 345)'}; m410 ${m410.def ? f2(m410.m) + ' (' + m410.n + ')' : 'not defined (' + m410.reach + ' of ' + P.length + ' reach 405 on the road)'}`);
console.log(`median 206 over all passes, every 10 rows: ${ROWS.filter((R) => R % 10 === 0).map((R) => R + ' ' + f2(medRow.get(R))).join('; ')}`);
let fw = 0, fr = null; for (const R of ROWS) { const m = medRow.get(R); if (Number.isFinite(m) && Math.abs(m) > Math.abs(fw)) { fw = m; fr = R; } }
console.log(`largest |median 206| at rows 160-410: ${f2(worst)} at row ${worstR}; largest while the median is on the road ${f2(fw)} at row ${fr}; first row past 3 m: ${firstOut === null ? 'none' : firstOut + ' (' + f2(medRow.get(firstOut)) + ')'}`);
console.log(`spin on the road (rows 160-410): ${spins.length ? 'YES on ' + spins.length + ' passes, first at row ' + spins[0].spin.r.toFixed(0) : 'no'}`);
console.log(`leaves the road on ${deps.length} of ${P.length}: median row ${Number.isFinite(depRow) ? depRow.toFixed(0) : '-'}, rows ${deps.length ? Math.min(...deps.map((p) => p.dep.r)).toFixed(0) + '-' + Math.max(...deps.map((p) => p.dep.r)).toFixed(0) : '-'}; + side ${depIn}, - side ${deps.length - depIn}; furthest row on the road, median ${med(P.map((p) => p.furthest)).toFixed(0)}`);
const holds = firstOut === null && !spins.length;
console.log(`HOLDS (within 3 m at every row 160-410, no spin): ${holds ? 'YES' : 'no'}`);
// psi, beta, beta*, the bound: medians over on-road passes, per row
const per = (R, k) => med(P.map((p) => p.at.get(R)).filter(Boolean).map((q) => q[k]));
const nOn = (R) => P.filter((p) => p.at.get(R)).length;
let pm = -Infinity, pr = null, fals = null; for (const R of ROWS) { const x = per(R, 'psi'); if (x > pm) { pm = x; pr = R; } if (fals === null && R <= 350 && x > 8 && nOn(R) * 2 >= P.length) fals = R; }
console.log(`psi largest (median, on the road) ${f2(pm, 1)} deg at row ${pr}; P 33.3's falsifier (median psi past +8 deg by row 350, half the passes on the road): ${fals === null ? (nOn(350) * 2 >= P.length ? 'does not fire' : 'UNREAD (fewer than half the passes on the road at row 350)') : 'FIRES at row ' + fals}`);
console.log(`psi, every 10 rows: ${ROWS.filter((R) => R % 10 === 0).map((R) => R + ' ' + f2(per(R, 'psi'), 1)).join('; ')}`);
console.log(`beta, beta*, beta - beta* (deg), the line part at its bound (passes), rows 250-410 (the angle bar counts rows 300-410):`);
let angOk = true; const angRows = []; let angRead = 0;
for (let R = 250; R <= 410; R += 10) { const n = nOn(R); const b = per(R, 'beta'), bs = per(R, 'bs'), dd = med(P.map((p) => p.at.get(R)).filter((q) => q && Number.isFinite(q.bs)).map((q) => q.beta - q.bs)), n2 = P.map((p) => p.at.get(R)).filter((q) => q && q.z === 2).length, bind = P.map((p) => p.at.get(R)).filter((q) => q && q.bind).length;
  if (R >= 300 && n) { angRead++; if (!(Math.abs(dd) <= 5)) angOk = false; } angRows.push(R);
  console.log(`  row ${R}: ${n} on the road; beta ${f2(b, 1)}, beta* ${f2(bs, 1)}, beta - beta* ${f2(dd, 1)}${n2 ? ' (' + n2 + ' mode-2 frames dropped)' : ''}; the line part at its bound ${bind} of ${n}${ARM === 'b' ? '; asked rate d beta*_rl/dt ' + f2(per(R, 'rate'), 3) + ' rad/s' : ''}`); }
console.log(`the angle bar (15.2, arm b: |median beta - beta*| <= 5 deg at rows 300-410 on the road): ${ARM === 'a' ? 'N/A (arm a has no beta*; not a pass)' : !has215 ? 'UNREAD (no p215 in the record)' : !angRead ? 'UNREAD (no pass on the road at any of rows 300-410)' : (angOk ? 'within' : 'NOT within') + (ARM === 'b' ? ' (scored only if the arm holds; else a reading)' : ' (a reading on the control)')}`);
if (ARM === 'a') { const nz = F.filter((q) => q.m === 1 && Math.abs(q.d) > 0.0005).length; console.log(`arm a: frames on 209 = 1 with |211| > 0.0005: ${nz}`); }
console.log(`JSON ${JSON.stringify({ label, arm: ARM, has215, angle: ARM === 'a' ? 'N/A' : !has215 || !angRead ? 'unread' : angOk ? 'within' : 'not within', passes: P.length, m250: m250.m, m350: m350.def ? m350.m : null, m410: m410.def ? m410.m : null, worst, worstR, firstOut, spin: spins.length, depRow: Number.isFinite(depRow) ? depRow : null, depIn, deps: deps.length, holds, psiMax: pm, psiRow: pr, falsifier: fals })}`);

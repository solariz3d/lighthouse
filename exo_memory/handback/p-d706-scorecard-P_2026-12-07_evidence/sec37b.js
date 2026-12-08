'use strict';
// sec37.js (pane P, D706): car21's p1 record against his lap A, per section (C's 22) and per corner (his four): time, speed, slide angle,
// and the loss booked by cause. His lap A is read from ref_rows.tsv (his replay by TH's rows, ref.js; stays in scratch); car21 from E's
// record, its timed laps (lap events, lap >= 2). Per row r: his time T*(r) = t(next row he has) - t(r) (the lap closes with his lap time),
// car21's T(r) = the frame time it spends with 205 = r in mode 1, mean of its timed laps. The loss T - T* of a row is shared over car21's
// frames on that row in proportion to their time, and each frame's share is booked to the first state that holds (car21's frame against
// his row): air/held; slides he does not take; part gas in his slides; sliding where he slides; no brake where he brakes; early braking
// or lift; part gas on grip; same inputs. The parts sum to the lap's difference exactly. Prints rows, seconds, km/h, degrees, shares.
// sec37b.js: sec37.js with LAPS (the laps of one arm). usage: [SLIDE=15] [LAPS=3,7] node sec37b.js <ref_rows.tsv> <car21 rec dir>
const fs = require('fs'), path = require('path');
const [refF, dir] = process.argv.slice(2); const SL = +(process.env.SLIDE || 15), N = 9629;
const wrap = (d) => ((d + 540) % 360) - 180;
const med = (a) => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); const n = s.length; return n ? (n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };
// his lap A
const H = new Map(); let lapA = NaN;
for (const l of fs.readFileSync(refF, 'utf8').split(/\r?\n/)) { const c = l.split('\t');
  if (c[0] === '#laptime' && c[1] === 'A') lapA = +c[2];
  if (c[0] !== 'A') continue; H.set(+c[1], { t: +c[3], v: +c[4], b: +c[5], gas: +c[9], brake: +c[10], gear: +c[11], air: +c[12], flag: +c[2] }); }
const hr = [...H.keys()].sort((a, b) => a - b);
hr.forEach((r, i) => { const n = hr[i + 1]; H.get(r).T = n !== undefined ? H.get(n).t - H.get(r).t : lapA + H.get(hr[0]).t - H.get(r).t; });
// car21
let ix = null, ixE = null; const F = [], LE = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] === 'H' && c[1] === 'cols_E') { ixE = {}; c[2].split(',').forEach((k, j) => { ixE[k] = j + 1; }); continue; }
  if (c[0] === 'E' && ixE && c[ixE.car] === '1' && c[ixE.kind] === 'lap') { const m = /lap=(\d+);ms=(\d+)/.exec(c[ixE.info]); if (m) LE.push({ lap: +m[1], ms: +m[2], t1: +c[ixE.t] }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), r: g('p205'), m: g('p209'), kmh: g('kmh'), gas: g('gas'), brake: g('brake'), gear: g('gear'), b: wrap(g('vdir') - g('hdg')),
    gnd: g('ground') > -0.5 && [0, 1, 2, 3].filter((k) => g('st' + k) > 0.012).length >= 3 });
}
F.sort((a, b) => a.t - b.t); for (let i = 0; i < F.length; i++) F[i].dt = i + 1 < F.length ? Math.min(F[i + 1].t - F[i].t, 0.05) : 0;
// LAPS=n,n,... picks the laps (the lap events' numbers) to average, for one arm; unset, every lap from 2 as in section 37
const pick = process.env.LAPS ? process.env.LAPS.split(',').map(Number) : null;
const laps = LE.filter((l) => (pick ? pick.includes(l.lap) : l.lap >= 2));
if (!laps.length) { console.error('no laps picked'); process.exit(2); }
const fr = laps.flatMap((l) => F.filter((q) => q.t >= l.t1 - l.ms / 1000 && q.t < l.t1));
const nL = laps.length;
const ST = ['air or held', 'slides he does not take', 'part gas in his slides', 'sliding where he slides, both on full gas', 'sliding where he slides, he is off gas', 'no brake where he brakes', 'early braking or lift', 'part gas on grip', 'same inputs'];
function state(q, h) {
  if (q.m !== 1 || !q.gnd || !h || h.air) return 0;
  const cs = Math.abs(q.b) >= SL, hs = Math.abs(h.b) >= SL;
  if (cs && !hs) return 1;
  if (cs && hs && q.gas < 0.9 && h.gas >= 0.9) return 2;
  if (cs && hs) return h.gas >= 0.9 ? 3 : 4;
  if (h.brake >= 0.05 && q.brake < 0.05) return 5;
  if ((q.brake >= 0.05 || q.gas < 0.05) && h.gas >= 0.9 && h.brake < 0.05) return 6;
  if (q.gas < 0.9 && h.gas >= 0.9) return 7;
  return 8;
}
const byRow = new Map(); for (const q of fr) { if (!(q.r >= 1 && q.r <= N)) continue; if (!byRow.has(q.r)) byRow.set(q.r, []); byRow.get(q.r).push(q); }
const RS = {}; // per row: T car (mean per lap), T his, booked parts, car v, |beta| medians, flags
for (let r = 1; r <= N; r++) {
  const a = byRow.get(r) || [], h = H.get(r); const Tc = a.reduce((s, q) => s + q.dt, 0) / nL, Th = h ? h.T : 0;
  const loss = Tc - Th, parts = new Array(ST.length).fill(0);
  if (Tc > 0) for (const q of a) parts[state(q, h)] += loss * (q.dt / nL) / Tc; else parts[0] += loss;
  RS[r] = { Tc, Th, parts, v: med(a.map((q) => q.kmh)), cb: med(a.filter((q) => q.gnd).map((q) => Math.abs(q.b))), cbrk: Math.max(0, ...a.map((q) => q.brake)), cgas: med(a.map((q) => q.gas)), cgear: med(a.filter((q) => q.gnd).map((q) => q.gear)), h,
    cslide: a.filter((q) => q.gnd && Math.abs(q.b) >= SL).reduce((s, q) => s + q.dt, 0) / nL };
}
const rowsIn = (a, b) => { const o = []; if (a <= b) for (let r = a; r < b; r++) o.push(r); else { for (let r = a; r <= N; r++) o.push(r); for (let r = 1; r < b; r++) o.push(r); } return o; };
const f1 = (x) => (Number.isFinite(x) ? x.toFixed(1) : '-'), f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : '-'), f3 = (x) => (Number.isFinite(x) ? x.toFixed(3) : '-');
function win(a, b) {
  const R = rowsIn(a, b).map((r) => ({ r, ...RS[r] }));
  const Tc = R.reduce((s, x) => s + x.Tc, 0), Th = R.reduce((s, x) => s + x.Th, 0), parts = ST.map((_, k) => R.reduce((s, x) => s + x.parts[k], 0));
  const hv = R.filter((x) => x.h).map((x) => ({ r: x.r, v: x.h.v })), cv = R.filter((x) => Number.isFinite(x.v));
  const hmin = hv.reduce((m, x) => (x.v < m.v ? x : m), { v: Infinity }), cmin = cv.reduce((m, x) => (x.v < m.v ? x : m), { v: Infinity });
  const hsl = R.filter((x) => x.h && Math.abs(x.h.b) >= SL && !x.h.air);
  const hSlideT = hsl.reduce((s, x) => s + x.Th, 0), cSlideT = R.reduce((s, x) => s + x.cslide, 0);
  const hb = R.filter((x) => x.h && x.h.brake >= 0.05), cb = R.filter((x) => x.cbrk >= 0.05);
  const firstLift = (arr, key) => { const x = arr.find(key); return x ? x.r : '-'; };
  return { Tc, Th, d: Tc - Th, parts, hmean: R.reduce((s, x) => s + (x.h ? x.h.v * x.Th : 0), 0) / Th, cmean: R.reduce((s, x) => s + (Number.isFinite(x.v) ? x.v * x.Tc : 0), 0) / Tc,
    hmin, cmin, hEnt: hv[0], cEnt: cv[0], hEx: hv[hv.length - 1], cEx: cv[cv.length - 1], hSlideT, cSlideT,
    hBeta: med(hsl.map((x) => Math.abs(x.h.b))), cBeta: med(hsl.map((x) => x.cb)), n: hsl.length,
    hBrakeRows: hb.length, cBrakeRows: cb.length, hBrakeFirst: firstLift(R, (x) => x.h && x.h.brake >= 0.05), cBrakeFirst: firstLift(R, (x) => x.cbrk >= 0.05),
    hLift: firstLift(R, (x) => x.h && x.h.gas < 0.05), cLift: firstLift(R, (x) => x.cgas < 0.05),
    hGear: med(R.filter((x) => x.h && !x.h.air).map((x) => x.h.gear)), gearDiff: R.filter((x) => x.h && !x.h.air && x.h.gear !== 6).length / Math.max(1, R.filter((x) => x.h && !x.h.air).length) };
}
const SEC = [[9150, 200], [200, 1650], [1650, 2000], [2000, 2200], [2200, 2700], [2700, 3100], [3100, 3450], [3450, 3700], [3700, 4050], [4050, 4450], [4450, 4750], [4750, 4980], [4980, 5200], [5200, 5502], [5502, 5700], [5700, 6250], [6250, 6800], [6800, 7230], [7230, 7700], [7700, 8100], [8100, 8400], [8400, 9150]];
const COR = [['BusStop', 1921, 2409], ['Chicane', 3446, 3924], ['CupCorner', 7182, 7619], ['CupExit', 7628, 7816], ['the opening run', 1, 2350]];
const lapW = win(1, N + 1); const lc = laps.map((l) => (l.ms / 1000).toFixed(3));
console.log(`car21's timed laps ${lc.join(', ')} s (mean ${f3(laps.reduce((s, l) => s + l.ms, 0) / 1000 / nL)}); his lap A ${lapA} s; by rows: car21 ${f3(lapW.Tc)}, his ${f3(lapW.Th)}, over ${f3(lapW.d)} s; slide line ${SL} deg`);
{ const gr = []; for (let r = 1; r <= N; r++) { const x = RS[r]; if (x.h && !x.h.air && Number.isFinite(x.cgear)) gr.push(x.cgear === x.h.gear); }
  console.log(`the gear: the car's median gear on a row is his on ${(100 * gr.filter(Boolean).length / gr.length).toFixed(1)}% of the ${gr.length} ground rows both have`); }
console.log(`the whole lap's loss booked: ${ST.map((s, k) => `${s} ${f2(lapW.parts[k])}`).join('; ')}`);
console.log(`sliding time per lap: car21 ${f1(lapW.cSlideT)} s, his ${f1(lapW.hSlideT)} s; brake rows: car21 ${lapW.cBrakeRows}, his ${lapW.hBrakeRows}; his rows off 6th gear ${(100 * lapW.gearDiff).toFixed(0)}%`);
const head = '| sec (rows) | his A / car21 s | over | mean km/h his / car21 | min km/h his (row) / car21 (row) | exit km/h his / car21 | sliding s his / car21 | median |beta| on his slide rows, his / car21 (rows) | brake rows his / car21; first his / car21 | first lift his / car21 | ' + ST.slice(1).join(' | ') + ' | air or held |';
function rowOut(lab, w) { return `| ${lab} | ${f3(w.Th)} / ${f3(w.Tc)} | **${w.d >= 0 ? '+' : ''}${f3(w.d)}** | ${f1(w.hmean)} / ${f1(w.cmean)} | ${f1(w.hmin.v)} (${w.hmin.r}) / ${f1(w.cmin.v)} (${w.cmin.r}) | ${f1(w.hEx && w.hEx.v)} / ${f1(w.cEx && w.cEx.v)} | ${f2(w.hSlideT)} / ${f2(w.cSlideT)} | ${f1(w.hBeta)} / ${f1(w.cBeta)} (${w.n}) | ${w.hBrakeRows} / ${w.cBrakeRows}; ${w.hBrakeFirst} / ${w.cBrakeFirst} | ${w.hLift} / ${w.cLift} | ${w.parts.slice(1).map(f2).join(' | ')} | ${f2(w.parts[0])} |`; }
console.log('\nby section, in order\n' + head);
const S = SEC.map(([a, b], i) => ({ i: i + 1, a, b, w: win(a, b) }));
for (const s of S) console.log(rowOut(`${s.i} (${s.a}-${s.b})`, s.w));
console.log('\nranked by loss\n| rank | sec | over s | its largest booked cause (s) | next (s) |');
S.slice().sort((x, y) => y.w.d - x.w.d).forEach((s, k) => { const p = ST.map((n, j) => ({ n, v: s.w.parts[j] })).sort((x, y) => y.v - x.v); console.log(`| ${k + 1} | ${s.i} | ${f3(s.w.d)} | ${p[0].n} ${f2(p[0].v)} | ${p[1].n} ${f2(p[1].v)} |`); });
console.log('\nhis corners\n' + head);
for (const [n, a, b] of COR) console.log(rowOut(`${n} (${a}-${b})`, win(a, b)));
console.log(`\ncheck: the sections' losses sum to ${f3(S.reduce((s, x) => s + x.w.d, 0))} s; the booked parts to ${f3(S.reduce((s, x) => s + x.w.parts.reduce((u, v) => u + v, 0), 0))} s`);

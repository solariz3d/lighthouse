// pace21.js (pane P, D706): where car21's timed laps lose to car21's own target (B p-d706-car21-B section 7.1: 90.65 s at skill 0.70),
// by C's 22 sections and by cause, on E's record (car 1; the laps by the record's lap events; lap 1, the out-lap, is left out).
// The target t (km/h per 1 m row, car21's own buildTarget at 0.70, with its floors, lifts and ceilings) is read from a dump made by
// car21's own Lua (dump21.js); the dump stays in scratch (its ceilings are built from his tyre data) and only seconds and rows print.
// Per row r of a lap, with T the time the car spends on the row (frames whose 205 = r), D the distance it covers there (km/h x dt) and
// tau = 1 m / t[r], the loss T - tau is split exactly into:
//   path   = T - T / D                     the car's path over the row is longer (or shorter) than the line's 1 m;
//   target = 1 m / g - tau                 g = the driver's own target, 204 (the lower of the row's target and a look-ahead's, never
//                                          under a floor), distance-weighted harmonic mean over the row's frames;
//   follow = T / D - 1 m / g               the car under (or over) its own 204.
// target is "early braking: the look-ahead" where g < t - 0.5 km/h, "a floor over the target" where g > t + 0.5, else "none".
// follow is given frame by frame, dt (1 - v / g) / D, to the frame's state (first that applies; the body slip is |hdg - vdir|):
//   "take-off floor" when the row's target is held by a floor (t within 0.5 km/h of the take-off floor, or lifted to reach one);
//   "braking" when the car's brake input is over 0.05; "sliding" when the body slip is 15 deg or more; "gas held back" when the gas
//   asked (201) is 0.95 or more and the gas the car got (the record's gas, AC's car.gas) is under 0.9; "full gas, exit" when the gas asked (201) is 0.95 or more and the target was
//   30 km/h or more lower somewhere in the 150 rows before; "full gas, straight" when 0.95 or more otherwise; "part gas" otherwise.
// Frames with no target (204 <= 0: the flight, hold and landing modes) and air rows go whole to "flights and held modes".
// Rows the lap has no frame on give -tau to "rows with no frame". Numbers and rows only.
// usage: node pace21.js <rec dir> <target dump> [json out]
'use strict';
const fs = require('fs'), path = require('path');
const [dir, dump, jout] = process.argv.slice(2);
const S = [[9150, 200], [200, 1650], [1650, 2000], [2000, 2200], [2200, 2700], [2700, 3100], [3100, 3450], [3450, 3700], [3700, 4050], [4050, 4450], [4450, 4750],
  [4750, 4980], [4980, 5200], [5200, 5502], [5502, 5700], [5700, 6250], [6250, 6800], [6800, 7230], [7230, 7700], [7700, 8100], [8100, 8400], [8400, 9150]];
const sec = (r) => S.findIndex(([a, b]) => (a < b ? r >= a && r < b : r >= a || r < b));
// the target dump (1-based rows, as 205)
const TG = []; let N = 0, own = NaN;
for (const l of fs.readFileSync(dump, 'utf8').split(/\r?\n/)) { const c = l.split('\t');
  if (c[0] === 'ROW') { const i = +c[1]; TG[i] = { t: +c[2], fl: +c[5], ceil: +c[6], air: +c[7], lift: +c[8] }; N = Math.max(N, i); }
  const m = /^PACE21 skill ([0-9.]+) rows (\d+) own ([0-9.]+)/.exec(l); if (m) own = +m[3]; }
if (!N) throw new Error('no ROW lines in the dump');
for (let i = 1; i <= N; i++) { const q = TG[i]; q.floor = q.lift === 1 || (q.fl > 0 && Math.abs(q.t - q.fl) <= 0.5);
  let lo = Infinity; for (let k = 1; k <= 150; k++) { const j = ((i - k - 1 + N) % N) + 1; if (TG[j] && TG[j].air !== 1) lo = Math.min(lo, TG[j].t); } q.exit = lo <= q.t - 30; }
// fill exit after the loop above needs every row defined: recompute
for (let i = 1; i <= N; i++) { const q = TG[i]; let lo = Infinity; for (let k = 1; k <= 150; k++) { const j = ((i - k - 1 + N) % N) + 1; if (TG[j].air !== 1) lo = Math.min(lo, TG[j].t); } q.exit = lo <= q.t - 30; }
let tau0 = 0; for (let i = 1; i <= N; i++) tau0 += 3.6 / Math.max(TG[i].t, 3.6);
// the record
let ix = null, ixE = null; const F = [], L = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] === 'H' && c[1] === 'cols_E') { ixE = {}; c[2].split(',').forEach((k, j) => { ixE[k] = j + 1; }); continue; }
  if (c[0] === 'E' && ixE && c[ixE.car] === '1' && c[ixE.kind] === 'lap') { const m = /lap=(\d+);ms=(\d+)/.exec(c[ixE.info]); if (m) L.push({ lap: +m[1], ms: +m[2], t1: +c[ixE.t] }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), r: g('p205'), m: g('p209'), kmh: g('kmh'), g204: g('p204'), ga: g('p201'), gas: g('gas'), brk: g('brake'), o: g('p206'), dm: g('p212'),
    slip: Math.abs((((g('hdg') - g('vdir')) + 540) % 360) - 180) });
}
F.sort((a, b) => a.t - b.t);
const CATS = ['early braking: the look-ahead', 'a floor over the target', 'take-off floor', 'braking', 'sliding (body slip 15 deg or more)', 'gas held back (asked 0.95+, got under 0.9)', 'full gas, exit', 'full gas, straight', 'part gas', 'path off the line', 'flights and held modes', 'rows with no frame'];
const out = [];
console.log(`car21's own target at 0.70: ${N} rows, its own time ${own.toFixed(3)} s (dump) / ${tau0.toFixed(3)} s (recomputed); C's 22 sections`);
for (const p of L) {
  if (p.lap < 2) continue;
  const t0 = p.t1 - p.ms / 1000, W = F.filter((q) => q.t >= t0 && q.t < p.t1);
  const R = new Map(); // row -> { T, D, Dg, fr: [] }
  for (let j = 0; j < W.length - 1; j++) { const a = W[j], dt = W[j + 1].t - a.t; if (!(dt > 0) || dt > 0.1) continue;
    const r = a.r; if (!(r >= 1 && r <= N)) { const k = 'none'; if (!R.has(k)) R.set(k, { T: 0 }); R.get(k).T += dt; continue; }
    if (!R.has(r)) R.set(r, { T: 0, D: 0, Dg: 0, held: 0, fr: [] }); const x = R.get(r); const v = a.kmh / 3.6, d = v * dt;
    x.T += dt; x.D += d;
    if (a.g204 > 0 && a.m === 1) { x.Dg += d / (a.g204 / 3.6); x.fr.push({ dt, v, g: a.g204 / 3.6, a }); } else x.held += dt; }
  const C = S.map(() => Object.fromEntries(CATS.map((k) => [k, 0]))), CR = Object.fromEntries(CATS.map((k) => [k, 0]));
  const SEC = S.map(() => ({ T: 0, tau: 0, D: 0, rows: 0 }));
  let other = 0; const SL = { w: 0, dt: 0, held: 0, dm0: 0, dm1: 0, dm2: 0 };
  for (let r = 1; r <= N; r++) { const q = TG[r], tau = 3.6 / Math.max(q.t, 3.6), s = sec(r), x = R.get(r); SEC[s].tau += tau; SEC[s].rows++;
    if (!x) { C[s]['rows with no frame'] -= tau; continue; }
    SEC[s].T += x.T; SEC[s].D += x.D;
    const loss = x.T - tau;
    if (q.air === 1 || x.held > 0.5 * x.T || !x.fr.length || x.D <= 0.05) { C[s]['flights and held modes'] += loss; CR['flights and held modes']++; continue; }
    // the held frames inside an otherwise driven row: their time goes to flights and held modes, the rest splits over the driven part
    const Dd = x.fr.reduce((u, f) => u + f.v * f.dt, 0), Td = x.fr.reduce((u, f) => u + f.dt, 0);
    if (x.held > 0) C[s]['flights and held modes'] += x.held * (1 - 0) - (x.held / x.T) * tau, void 0;
    const share = Td / x.T, tauD = tau * share;
    const gRow = Dd / x.Dg;  // m/s, distance-weighted harmonic mean of 204 (Dg counted the driven frames only)
    const path = Td - Td / Dd * share;                   // the driven part's extra path, at its own speed
    const target = (1 / gRow - 1 / (q.t / 3.6)) * share;
    const follow = Td / Dd * share - share / gRow;
    C[s]['path off the line'] += path;
    const tk = gRow * 3.6 < q.t - 0.5 ? 'early braking: the look-ahead' : gRow * 3.6 > q.t + 0.5 ? 'a floor over the target' : null;
    if (tk) { C[s][tk] += target; CR[tk]++; } else C[s]['part gas'] += 0, other += target;
    // follow, frame by frame (normalised so the frames add to the row's follow term)
    const raw = x.fr.map((f) => f.dt * (1 - f.v / f.g)), sr = raw.reduce((u, y) => u + y, 0);
    const cnt = {};
    x.fr.forEach((f, k) => { const w = sr !== 0 ? raw[k] / sr * follow : follow / x.fr.length;
      const st = q.floor ? 'take-off floor' : f.a.brk > 0.05 ? 'braking' : f.a.slip >= 15 ? 'sliding (body slip 15 deg or more)' : f.a.ga >= 0.95 && f.a.gas < 0.9 ? 'gas held back (asked 0.95+, got under 0.9)' : f.a.ga >= 0.95 ? (q.exit ? 'full gas, exit' : 'full gas, straight') : 'part gas';
      if (f.a.slip >= 15) { SL.w += w; SL.dt += f.dt; if (f.a.gas < 0.9) SL.held += w; if (f.a.dm === 2) SL.dm2 += f.dt; else if (f.a.dm === 1) SL.dm1 += f.dt; else SL.dm0 += f.dt; }
      C[s][st] += w; cnt[st] = (cnt[st] || 0) + f.dt; });
    const dom = Object.entries(cnt).sort((a2, b2) => b2[1] - a2[1])[0]; if (dom) CR[dom[0]]++;
    if (x.held > 0) { /* already booked above */ }
  }
  const tot = Object.fromEntries(CATS.map((k) => [k, C.reduce((u, c) => u + c[k], 0)]));
  const lapLoss = p.ms / 1000 - tau0, booked = Object.values(tot).reduce((u, y) => u + y, 0) + other;
  const noRow = R.has('none') ? R.get('none').T : 0;
  console.log(`\nlap ${p.lap}: ${(p.ms / 1000).toFixed(3)} s; the target ${tau0.toFixed(3)} s; over it ${lapLoss >= 0 ? '+' : ''}${lapLoss.toFixed(3)} s; booked ${booked.toFixed(3)} s (+ ${noRow.toFixed(3)} s on frames with no row; the target term inside 0.5 km/h ${other.toFixed(3)} s)`);
  console.log('  by cause (s; rows where it is the row\'s main state): ' + CATS.map((k) => `${k} ${tot[k] >= 0 ? '+' : ''}${tot[k].toFixed(3)} (${CR[k]})`).join('; '));
  console.log('  section (rows) | car s | target s | over | mean km/h car / target | ' + CATS.join(' | '));
  S.forEach(([a, b], j) => { const z = SEC[j]; console.log(`  ${j + 1} (${a}-${b}) | ${z.T.toFixed(3)} | ${z.tau.toFixed(3)} | ${(z.T - z.tau >= 0 ? '+' : '') + (z.T - z.tau).toFixed(3)} | ${(z.T > 0 ? z.D / z.T * 3.6 : 0).toFixed(1)} / ${(z.rows / z.tau * 3.6).toFixed(1)} | ${CATS.map((k) => (C[j][k] >= 0 ? '+' : '') + C[j][k].toFixed(3)).join(' | ')}`); });
  console.log(`  the sliding frames: ${SL.dt.toFixed(2)} s of the lap, ${SL.w.toFixed(3)} s of loss, of it ${SL.held.toFixed(3)} s on frames whose gas got is under 0.9; time by 212 (drift mode) 0 / 1 / 2: ${SL.dm0.toFixed(2)} / ${SL.dm1.toFixed(2)} / ${SL.dm2.toFixed(2)} s`);
  out.push({ lap: p.lap, s: p.ms / 1000, tau0, tot, other, noRow, sec: SEC.map((z, j) => ({ T: z.T, tau: z.tau, D: z.D, rows: z.rows, C: C[j] })), CR });
}
if (jout) fs.writeFileSync(jout, JSON.stringify(out));

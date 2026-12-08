// plant.js (pane P, D706 step 0b): the plant check. The same three readings on his replays (Fable 7's per-corner series: six laps,
// four corners) and on an AI car's record (E's rec_*.tsv, car 1), so the emulated car can be set beside his car state for state:
//   R1 body angle against turn rate: median |beta| per band of |course rate| (deg/s), ground frames at 150 km/h or more;
//   R2 yaw per column: median yaw rate / column (deg/s per unit column, the column as a fraction of full lock), |column| >= 0.1,
//      per speed band, on grip frames (|beta| < 15 deg) and on slide frames (|beta| 20-65 deg), the sign taken against the column;
//   R3 angle growth by pedal state: d|beta|/dt (deg/s, over +-0.05 s) on ground frames with |beta| 20-65 deg at 150 km/h or more, by
//      pedal (brake/downshift, lift, part gas, full gas) x column (full lock in, part in, near zero, counter); seconds and median.
// Pedal: brake/downshift = brake over 0.1, or a lower gear within the last 0.3 s while the gas is under 0.95; full gas = gas 0.95+;
// lift = gas under 0.1; else part gas. Column: |col| >= 0.9 full lock, 0.1-0.9 part, under 0.1 near zero; "in" when the column's yaw
// sign (taken from the data: the sign of yaw x column on grip frames) agrees with the course rate's direction, "counter" when not.
// His: column = steer_deg / the series' own largest |steer_deg| (his full lock, read in memory), pedal = his gas and brake, ground = wheels_unloaded 0. The AI: column = 203, pedal = 201 and
// 202 (the scripted hub forces take the asked gas and brake, not AC's car.gas), beta = vdir - hdg, yaw and course rates from hdg and
// vdir over +-0.05 s, ground = three or more tyres loaded and ground over -0.5 (-1 is none), mode 209 = 1, gear from the record. Per section: his corners
// by name; the AI by C's 22 sections of 205. Numbers only: no position, no length, no value of his car's files.
//   R4 front and rear wheel angle against the body, toward the travel direction, per |beta| band (his wheelF_deg and wheelR_deg; the AI's
//      (wa0 + wa1) / 2 and (wa2 + wa3) / 2, which read 0 on the hub-force cars: CSP does not turn an AI slot's steer joints). Yaw per
//      wheel angle was tried and dropped: his wheel angle carries the part that follows the travel, so its sign flips in grip.
// V0 / V1 set the speed window (default 150 km/h up; the header still says 150+).
// usage: [V0=250 V1=350] node plant.js his <per_corner_timeseries.csv> | node plant.js ai <rec dir> <label> [SECTIONS=1]
'use strict';
const fs = require('fs'), path = require('path');
const [kind, src, label] = process.argv.slice(2), WA = +(process.env.WA || 1);
const S = [[9150, 200], [200, 1650], [1650, 2000], [2000, 2200], [2200, 2700], [2700, 3100], [3100, 3450], [3450, 3700], [3700, 4050], [4050, 4450], [4450, 4750],
  [4750, 4980], [4980, 5200], [5200, 5502], [5502, 5700], [5700, 6250], [6250, 6800], [6800, 7230], [7230, 7700], [7700, 8100], [8100, 8400], [8400, 9150]];
const secOf = (r) => S.findIndex(([a, b]) => (a < b ? r >= a && r < b : r >= a || r < b)) + 1;
// ROWS="name:a-b;name:a-b" reads the AI by those row windows instead of C's sections (his corners, aligned by align.js)
const ROWS = (process.env.ROWS || '').split(';').filter(Boolean).map((w) => { const m = /^([^:]+):([0-9]+)-([0-9]+)$/.exec(w); if (!m) throw new Error('ROWS window not name:a-b: ' + w); return { n: m[1], a: +m[2], b: +m[3] }; });
const rowsOf = (r) => { const w = ROWS.find((x) => r >= x.a && r <= x.b); return w ? w.n : 0; };
const wrap = (d) => ((((d + 180) % 360) + 360) % 360) - 180;
const med = (a) => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); const n = s.length; return n ? (n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };
// runs: arrays of frames { t, v, beta, yaw, course, col, gas, brake, gear, ground, sec }
const runs = [];
if (kind === 'his') {
  const L = fs.readFileSync(src, 'utf8').split(/\r?\n/), h = L[0].split(','), c = (k) => h.indexOf(k);
  // his full lock: the largest |column| in the series itself (kept in memory, never printed)
  let LOCK = 0; for (const l of L.slice(1)) { const v = Math.abs(+(l.split(',')[c('steer_deg')])); if (Number.isFinite(v) && v > LOCK) LOCK = v; }
  if (!(LOCK > 0)) throw new Error('no column values in the series');
  let cur = null, key = '';
  for (const l of L.slice(1)) { if (!l) continue; const f = l.split(','), k = f[c('lap')] + '|' + f[c('corner')], t = +f[c('t_lap_s')];
    if (k !== key || (cur.length && t - cur[cur.length - 1].t > 0.1)) { cur = []; runs.push(cur); key = k; }
    cur.push({ t, v: +f[c('speed_kmh')], beta: +f[c('beta_deg')], yaw: +f[c('yaw_dps')], course: +f[c('course_dps')], col: +f[c('steer_deg')] / LOCK,
      wf: +f[c('wheelF_deg')], wr: +f[c('wheelR_deg')], gas: +f[c('gas')], brake: +f[c('brake')], gear: +f[c('gear')], ground: +f[c('wheels_unloaded')] === 0, sec: f[c('corner')], lap: f[c('lap')] }); }
} else {
  let ix = null; const F = [];
  for (const f of fs.readdirSync(src).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(src, f), 'utf8').split(/\r?\n/)) {
    const c = l.split('\t');
    if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
    if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const g = (k) => +c[ix[k]];
    F.push({ t: g('t'), x: g('x'), y: g('y'), z: g('z'), v: g('kmh'), hdg: g('hdg'), vdir: g('vdir'), col: g('p203'), gas: g('p201'), brake: g('p202'), gear: g('gear'),
      wf: (g('wa0') + g('wa1')) / 2 * WA, wr: (g('wa2') + g('wa3')) / 2 * WA, m: g('p209'), r: g('p205'), ld: [0, 1, 2, 3].filter((k) => g('st' + k) > 0.012).length, gr: g('ground') }); }
  F.sort((a, b) => a.t - b.t);
  let cur = [];
  for (let i = 0; i < F.length; i++) { const q = F[i], p = F[i - 1];
    if (p && (q.t - p.t > 0.1 || Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) > 5 + 1.5 * Math.max(q.v, p.v) / 3.6 * (q.t - p.t) || q.m !== p.m)) { if (cur.length) runs.push(cur); cur = []; }
    if (q.m !== 1) continue;
    cur.push({ t: q.t, v: q.v, hdg: q.hdg, vdir: q.vdir, beta: wrap(q.vdir - q.hdg), col: q.col, wf: q.wf, wr: q.wr, gas: q.gas, brake: q.brake, gear: q.gear, ground: q.ld >= 3 && q.gr > -0.5, sec: q.r > 0 ? (ROWS.length ? rowsOf(q.r) : secOf(q.r)) : 0 }); }
  if (cur.length) runs.push(cur);
  // rates over +-0.05 s, unwrapped
  for (const R of runs) for (let i = 0; i < R.length; i++) { let a = i; while (a > 0 && R[i].t - R[a - 1].t <= 0.05) a--; let b = i; while (b < R.length - 1 && R[b + 1].t - R[i].t <= 0.05) b++;
    const dt = R[b].t - R[a].t; R[i].yaw = dt > 0.03 ? wrap(R[b].hdg - R[a].hdg) / dt : NaN; R[i].course = dt > 0.03 ? wrap(R[b].vdir - R[a].vdir) / dt : NaN; }
}
// growth and frame weights
for (const R of runs) for (let i = 0; i < R.length; i++) { const q = R[i];
  let a = i; while (a > 0 && q.t - R[a - 1].t <= 0.05) a--; let b = i; while (b < R.length - 1 && R[b + 1].t - q.t <= 0.05) b++;
  const dt = R[b].t - R[a].t; q.grow = dt > 0.03 ? (Math.abs(R[b].beta) - Math.abs(R[a].beta)) / dt : NaN;
  q.dt = i < R.length - 1 ? Math.min(R[i + 1].t - q.t, 0.1) : 0;
  let k = i; q.down = false; while (k > 0 && q.t - R[k - 1].t <= 0.3) { k--; if (R[k].gear > q.gear && q.gear > 0) q.down = true; } }
const all = runs.flat();
// the column's yaw sign, from grip frames
let sp = 0; for (const q of all) if (q.ground && Math.abs(q.beta) < 15 && Math.abs(q.col) >= 0.05 && Number.isFinite(q.yaw)) sp += Math.sign(q.yaw * q.col);
const ks = sp >= 0 ? 1 : -1;
const pedal = (q) => (q.brake > 0.1 || (q.down && q.gas < 0.95) ? 'brake/downshift' : q.gas >= 0.95 ? 'full gas' : q.gas < 0.1 ? 'lift' : 'part gas');
const column = (q) => { const a = Math.abs(q.col); if (a < 0.1) return 'near zero'; const inn = Math.sign(q.col * ks) === Math.sign(q.course); return inn ? (a >= 0.9 ? 'full lock in' : 'part in') : 'counter'; };
const fmt = (x, d = 1) => (Number.isFinite(x) ? x.toFixed(d) : '-');
const report = (name, fr) => {
  const V0 = +(process.env.V0 || 150), V1 = +(process.env.V1 || 9999);
  const g = fr.filter((q) => q.ground && q.v >= V0 && q.v < V1 && Number.isFinite(q.course) && Math.abs(q.beta) < 90);
  const T = g.reduce((u, q) => u + q.dt, 0), Ts = g.filter((q) => Math.abs(q.beta) >= 20).reduce((u, q) => u + q.dt, 0);
  console.log(`\n== ${name}: ground frames at 150+ km/h ${T.toFixed(1)} s, at |beta| 20+ ${Ts.toFixed(1)} s; median speed ${fmt(med(g.map((q) => q.v)), 0)} km/h; the column's yaw sign ${ks > 0 ? '+' : '-'}`);
  const CB = [[0, 10], [10, 20], [20, 40], [40, 60], [60, 90], [90, 999]];
  console.log('  R1 |beta| by |course rate|: ' + CB.map(([a, b]) => { const s = g.filter((q) => Math.abs(q.course) >= a && Math.abs(q.course) < b); const t = s.reduce((u, q) => u + q.dt, 0); return `${a}-${b === 999 ? '' : b} deg/s ${fmt(med(s.map((q) => Math.abs(q.beta))))} deg (${t.toFixed(1)} s)`; }).join('; '));
  const VB = [[150, 250], [250, 350], [350, 999]];
  for (const [nm, lo, hi] of [['grip |beta|<15', 0, 15], ['slide |beta| 20-65', 20, 65]]) console.log(`  R2 yaw per column, ${nm}: ` + VB.map(([a, b]) => { const s = g.filter((q) => q.v >= a && q.v < b && Math.abs(q.col) >= 0.1 && Math.abs(q.beta) >= lo && Math.abs(q.beta) < hi && Number.isFinite(q.yaw));
    const t = s.reduce((u, q) => u + q.dt, 0); return `${a}-${b === 999 ? '' : b} km/h ${fmt(med(s.map((q) => (q.yaw / q.col) * ks)))} deg/s per unit (${t.toFixed(1)} s)`; }).join('; '));
  // R4 the wheels against the body angle: median front and rear wheel angle toward the travel direction (+ = the wheel turned toward
  // the way the car moves, the sign from slide frames: sign of wheel angle x beta), per |beta| band
  let sb = 0; for (const q of g) if (Math.abs(q.beta) >= 20) sb += Math.sign(q.wf * q.beta); const kb = sb >= 0 ? 1 : -1;
  const BB = [[0, 10], [10, 20], [20, 30], [30, 45], [45, 65]];
  console.log(`  R4 wheel angle toward the travel, front / rear (deg), by |beta|: ` + BB.map(([a, b]) => { const s = g.filter((q) => Math.abs(q.beta) >= a && Math.abs(q.beta) < b && Number.isFinite(q.wf)); const t = s.reduce((u, q) => u + q.dt, 0);
    return `${a}-${b} deg ${fmt(med(s.map((q) => q.wf * Math.sign(q.beta || 1) * kb)))} / ${fmt(med(s.map((q) => q.wr * Math.sign(q.beta || 1) * kb)))} (${t.toFixed(1)} s)`; }).join('; ') + `; median |front wheel| on all ground frames ${fmt(med(g.map((q) => Math.abs(q.wf))), 2)}`);
  const sl = g.filter((q) => Math.abs(q.beta) >= 20 && Math.abs(q.beta) <= 65 && Number.isFinite(q.grow));
  const P = ['brake/downshift', 'lift', 'part gas', 'full gas'], C = ['full lock in', 'part in', 'near zero', 'counter'];
  console.log('  R3 d|beta|/dt at |beta| 20-65 (deg/s, seconds): pedal | ' + C.join(' | ') + ' | all');
  for (const p of P) { const sp2 = sl.filter((q) => pedal(q) === p); const cell = (s) => { const t = s.reduce((u, q) => u + q.dt, 0); return t >= 0.15 ? `${fmt(med(s.map((q) => q.grow)), 0)} (${t.toFixed(1)} s)` : t > 0 ? `(${t.toFixed(2)} s)` : '-'; };
    console.log(`    ${p} | ` + C.map((c) => cell(sp2.filter((q) => column(q) === c))).join(' | ') + ' | ' + cell(sp2)); }
  console.log(`  pedal time at |beta| 20-65: ` + P.map((p) => `${p} ${sl.filter((q) => pedal(q) === p).reduce((u, q) => u + q.dt, 0).toFixed(1)} s`).join('; ') + `; median gear ${fmt(med(sl.map((q) => q.gear)), 0)}`);
};
report(kind === 'his' ? 'his six laps, four corners' : `${label}, whole record (mode 1)`, all);
if (process.env.SECTIONS === '1') { const keys = [...new Set(all.map((q) => q.sec))].filter((k) => k !== 0);
  for (const k of keys) { const fr = all.filter((q) => q.sec === k); const T = fr.filter((q) => q.ground && q.v >= 150).reduce((u, q) => u + q.dt, 0); if (T >= 1) report(kind === 'his' ? `his ${k}` : `${label}, ${ROWS.length ? 'his corner rows' : "C's section"} ${k}`, fr); } }

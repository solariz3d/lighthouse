// accel21.js (pane P, D706): is car21's target reachable? Its buildTarget has a braking limit (DROP_MS2 30) and a climb into floors
// (CLIMB_MS2 8) but no limit on how fast the target rises after a slow point. This reads the car's own acceleration at full gas from
// E's record (car 1, timed laps; frames with the gas asked, 201, >= 0.95, brake input 0, mode 1, four tyres loaded; dv/dt over +-0.05 s),
// median per 20 km/h band, and rebuilds the target with a forward pass at that acceleration: v[r+1] = min(t[r+1], sqrt(v[r]^2 + 2 a(v[r]) 1 m)),
// air rows kept at their target (no drive in the air, as buildTarget), two rounds of the closed lap. Its time is what a car that
// accelerates as car21 does at full gas could make on that target. Also: on the full-gas frames, the gas the car actually got (the
// 'gas' column) against the gas asked. Numbers only; the per-row target stays in the scratch dump.
// CLEAN=1 keeps only frames where the car also got the gas (gas 0.95 or more) and its body slip |hdg - vdir| is under 5 deg.
// usage: [CLEAN=1] node accel21.js <rec dir> <target dump>
'use strict';
const fs = require('fs'), path = require('path');
const [dir, dump] = process.argv.slice(2), CLEAN = process.env.CLEAN === '1';
console.log(CLEAN ? 'CLEAN=1: only frames where the car also got gas 0.95 or more and its body slip is under 5 deg' : 'all full-gas frames');
const TG = []; let N = 0;
for (const l of fs.readFileSync(dump, 'utf8').split(/\r?\n/)) { const c = l.split('\t'); if (c[0] === 'ROW') { TG[+c[1]] = { t: +c[2], air: +c[7] }; N = Math.max(N, +c[1]); } }
let ix = null, ixE = null; const F = [], L = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] === 'H' && c[1] === 'cols_E') { ixE = {}; c[2].split(',').forEach((k, j) => { ixE[k] = j + 1; }); continue; }
  if (c[0] === 'E' && ixE && c[ixE.car] === '1' && c[ixE.kind] === 'lap') { const m = /lap=(\d+);ms=(\d+)/.exec(c[ixE.info]); if (m) L.push({ lap: +m[1], ms: +m[2], t1: +c[ixE.t] }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), r: g('p205'), m: g('p209'), kmh: g('kmh'), ga: g('p201'), gas: g('gas'), brk: g('brake'), slip: Math.abs((((g('hdg') - g('vdir')) + 540) % 360) - 180), ld: [0, 1, 2, 3].filter((k) => g('st' + k) > 0.012).length });
}
F.sort((a, b) => a.t - b.t);
const timed = L.filter((p) => p.lap >= 2).map((p) => [p.t1 - p.ms / 1000, p.t1]);
const inLap = (t) => timed.some(([a, b]) => t >= a && t < b);
const bins = new Map(), gasPairs = [];
for (let i = 0; i < F.length; i++) { const q = F[i]; if (!inLap(q.t) || q.m !== 1 || q.ga < 0.95 || q.brk > 0 || q.ld !== 4 || (CLEAN && (q.gas < 0.95 || q.slip >= 5))) continue;
  let a = i; while (a > 0 && q.t - F[a - 1].t <= 0.05) a--; let b = i; while (b < F.length - 1 && F[b + 1].t - q.t <= 0.05) b++;
  const dt = F[b].t - F[a].t; if (!(dt > 0.05)) continue; const acc = (F[b].kmh - F[a].kmh) / 3.6 / dt;
  const k = Math.floor(q.kmh / 20) * 20; if (!bins.has(k)) bins.set(k, []); bins.get(k).push(acc); gasPairs.push(q.gas); }
const med = (a) => { const s = [...a].sort((x, y) => x - y); const n = s.length; return n ? (n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };
const K = [...bins.keys()].sort((a, b) => a - b), A = K.map((k) => ({ k, a: med(bins.get(k)), n: bins.get(k).length }));
console.log(`full-gas frames on the timed laps: ${gasPairs.length}; the gas the car got there: median ${med(gasPairs).toFixed(3)}, under 0.95 on ${gasPairs.filter((g) => g < 0.95).length}`);
console.log('the car\'s acceleration at full gas, median per 20 km/h band (m/s2; frames): ' + A.filter((x) => x.n >= 50).map((x) => `${x.k} ${x.a.toFixed(2)} (${x.n})`).join('; '));
const good = A.filter((x) => x.n >= 50);
const accAt = (kmh) => { if (kmh <= good[0].k + 10) return good[0].a; for (let j = 1; j < good.length; j++) if (kmh <= good[j].k + 10) { const p = good[j - 1], q = good[j]; return p.a + (q.a - p.a) * (kmh - p.k - 10) / (q.k - p.k); } return good[good.length - 1].a; };
// forward pass, two rounds of the closed lap, starting from the target at row 1
const own = (v) => { let s = 0; for (let i = 1; i <= N; i++) s += 1 / Math.max(v[i] / 3.6, 1); return s; };
const t = TG.map((q) => (q ? q.t : 0)); const v = [...t];
for (let round = 0; round < 2; round++) for (let i = 1; i <= N; i++) { const j = i === N ? 1 : i + 1; if (TG[j].air === 1 || TG[i].air === 1) continue;
  const ms = v[i] / 3.6, a = Math.max(accAt(v[i]), 0), cap = Math.sqrt(ms * ms + 2 * a * 1) * 3.6; if (v[j] > cap) v[j] = cap; }
const tt = own(t), tv = own(v);
let rowsLow = 0; for (let i = 1; i <= N; i++) if (v[i] < t[i] - 0.5) rowsLow++;
console.log(`the target as built: ${tt.toFixed(3)} s; with the car's own full-gas acceleration added: ${tv.toFixed(3)} s (+${(tv - tt).toFixed(3)} s; rows it lowers by more than 0.5 km/h: ${rowsLow})`);
const laps = L.filter((p) => p.lap >= 2).map((p) => p.ms / 1000);
console.log(`the timed laps: ${laps.map((s) => s.toFixed(3)).join(', ')}; over the acceleration-limited target: ${laps.map((s) => (s - tv >= 0 ? '+' : '') + (s - tv).toFixed(3)).join(', ')} s`);
// by section
const S = [[9150, 200], [200, 1650], [1650, 2000], [2000, 2200], [2200, 2700], [2700, 3100], [3100, 3450], [3450, 3700], [3700, 4050], [4050, 4450], [4450, 4750],
  [4750, 4980], [4980, 5200], [5200, 5502], [5502, 5700], [5700, 6250], [6250, 6800], [6800, 7230], [7230, 7700], [7700, 8100], [8100, 8400], [8400, 9150]];
const sec = (r) => S.findIndex(([a, b]) => (a < b ? r >= a && r < b : r >= a || r < b));
const st = S.map(() => 0), sv = S.map(() => 0); for (let i = 1; i <= N; i++) { const s = sec(i); st[s] += 3.6 / Math.max(t[i], 3.6); sv[s] += 3.6 / Math.max(v[i], 3.6); }
console.log('by section, the acceleration limit\'s cost on the target (s): ' + S.map((w, j) => `${j + 1} +${(sv[j] - st[j]).toFixed(3)}`).join('; '));
fs.writeFileSync(path.join(path.dirname(dump), CLEAN ? 'target21_acc_clean_rows.tsv' : 'target21_acc_rows.tsv'), v.map((x, i) => (i ? `${i}\t${x.toFixed(3)}` : '')).filter(Boolean).join('\n'));

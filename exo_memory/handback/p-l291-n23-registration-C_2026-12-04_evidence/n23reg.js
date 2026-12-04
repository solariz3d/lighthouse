// n23reg.js (L291, pane C): car 1 with no jack on N2-3 #3, #5, #6, by the flight model (builder d693-flight-model-c f0a7276), for the
// registration. Scratch only; prints relative numbers (times, angles, ratios of his own carry), no lengths or heights.
//   node n23reg.js <D's flights.json> <carout-air rec dir>
// The landing road: a straight line through HIS touch-down at the road slope B read there (p-d692-p5-B §2), from 0.8 to 1.8 of his
// carry. A car below it at 0.8 of his carry is SHORT (the road before that is not held); past 1.8 is PAST.
// Car 1's attitude: its own alpha(t) from each carout-air flight on L-S4, time-scaled by v_LS4 / v_N23 (pitch moments go as v², so
// time goes as 1/v; the trim angles do not move), held at its last value after the record ends. Also the shipped band held.
'use strict';
const fs = require('fs'), path = require('path');
const FL = require('./wt/src/validate/flight.js');
const D = Math.PI / 180;
const flights = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const SLOPE = { 'N2-3 #3': -10.8, 'N2-3 #5': -1.6, 'N2-3 #6': -16.7 };   // B §2, road slope at his touch-down
// ---- car 1's attitude histories from the carout-air record
const dir = process.argv[3], F = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
  if (l[0] !== 'A') continue; const c = l.split('\t'); if (c[2] !== '1') continue;
  F.push({ t: +c[1], x: +c[5], y: +c[6], z: +c[7], kmh: +c[8], mode: +c[39], pitch: +c[40] });
}
F.sort((a, b) => a.t - b.t);
const hist = [];
for (let i = 1; i < F.length; i++) {
  if (!(F[i].mode === 4 && F[i - 1].mode !== 4)) continue;
  let k = i; while (k < F.length && F[k].mode === 4) k++;
  const L = F[i - 1]; if (F[k - 1].t - L.t < 0.5) continue;      // the 0.20 s hop is not a flight
  const fl = F.slice(i - 1, k + 1), a = [];
  for (let q = 2; q < fl.length; q++) { const p = fl[q - 2], n = fl[q], dt = n.t - p.t; if (dt > 0) a.push({ t: fl[q - 1].t - L.t, a: Math.atan2((n.y - p.y) / dt, Math.hypot(n.x - p.x, n.z - p.z) / dt) / D - fl[q - 1].pitch }); }
  hist.push({ name: `car 1 L-S4 lip ${L.t.toFixed(1)} s`, vms: L.kmh / 3.6, a });
}
const alphaFn = (h, scale) => (t) => { const T = t * scale; let b = h.a[0].a; for (const p of h.a) { if (p.t <= T) b = p.a; else break; } return b; };
// ---- his flights
const out = [];
const p = (s) => { out.push(s); };
p(`car 1's attitude histories: ${hist.length} (${hist.map((h) => h.name + ', ' + (h.vms * 3.6).toFixed(0) + ' km/h').join('; ')})`);
for (const label of ['N2-3 #3', 'N2-3 #5', 'N2-3 #6']) {
  const f = flights.find((x) => x.label === label), r0 = f.rows.find((r) => r.t === 0);
  const rows = f.rows.filter((r) => r.t >= 0 && r.t <= f.air + 1e-9);
  let X = 0; for (let i = 1; i < rows.length; i++) X += (rows[i].vh + rows[i - 1].vh) / 2 * (rows[i].t - rows[i - 1].t);
  const land = rows[rows.length - 1], dyL = land.dy, s = Math.tan(SLOPE[label] * D);
  const road = []; for (let u = 0.8; u <= 1.8001; u += 0.01) road.push({ x: u * X, y: dyL + s * (u * X - X) });
  const vLip = Math.hypot(r0.vh, r0.vy), th = Math.atan2(r0.vy, r0.vh);
  // his own attitude and gas, as the pipeline check
  const hisA = rows.map((r, i) => { const a = rows[Math.max(0, i - 1)], b = rows[Math.min(rows.length - 1, i + 1)]; return { t: r.t, a: Math.atan2(b.dy - a.dy, (b.vh + a.vh) / 2 * (b.t - a.t)) / D - r.pitch, gas: r.gas }; });
  const at = (arr, key) => (t) => { let b = arr[0][key]; for (const q of arr) { if (q.t <= t) b = q[key]; else break; } return b; };
  const run = (v, alpha, gas) => { const ls = { vh: v * Math.cos(th), vy: v * Math.sin(th) }; const r = FL.fly({ vh: ls.vh, vy: ls.vy, alpha, gas, landingRoad: road }); return r; };
  const fmt = (r) => r.touchdown ? `${r.touchdown.t.toFixed(2)} s, carry ${(r.touchdown.x / X).toFixed(2)}` : (r.clear === false ? 'SHORT (under the road at 0.8 of his carry)' : 'PAST (beyond 1.8 of his carry)');
  p(`\n${label}: his lip ${(vLip * 3.6).toFixed(0)} km/h along a ${(th / D).toFixed(1)} deg path, air ${f.air.toFixed(2)} s, landing road slope ${SLOPE[label]} deg`);
  p(`  check, his own attitude and gas: ${fmt(run(vLip, at(hisA, 'a'), at(hisA, 'gas')))}   (his ${f.air.toFixed(2)} s, carry 1.00)`);
  p(`  his attitude through the air, alpha at 0.1/0.2/0.4/0.6/0.8/1.0/1.2/1.4 s: ${[0.1,0.2,0.4,0.6,0.8,1.0,1.2,1.4].map((t) => t <= f.air ? at(hisA, 'a')(t).toFixed(1) : '-').join(' ')}`);
  for (const k of [0.95, 1, 1.05]) {
    const v = vLip * k;
    const band = [1.8, 3.8, 5.8].map((a) => `${a}: ${fmt(run(v, a, null))}`).join(' | ');
    p(`  lip x${k.toFixed(2)}  band held, gas 0  ${band}`);
    for (const h of hist) {
      const sc = (v) / h.vms;   // N2-3 time t is L-S4 time t * v_N23 / v_LS4
      const g0 = run(v, alphaFn(h, sc), null), g1 = run(v, alphaFn(h, sc), (t) => (t >= f.air - 0.4 ? 1 : 0));
      p(`      ${h.name} scaled x${sc.toFixed(2)}: gas 0 ${fmt(g0)} | gas 1 in his last 0.4 s ${fmt(g1)}`);
    }
  }
}
console.log(out.join('\n'));

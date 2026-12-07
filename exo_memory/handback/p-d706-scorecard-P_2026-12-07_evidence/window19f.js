// window19f.js (pane P, D706): what the landing window did, per pass, for the port (the chair's 12:19:09Z order). Read only; rows and
// offsets, no positions. Reads the A lines (every frame) of car 1. usage: node window19f.js <rec dir> <profile csv>   (B706 = B's rec706.js)
// Per pass, at touchdown + 0, 0.2 ... 1.2 s, the hand-over (214's first 0), and + 0.3 / 0.8 s after it: row, km/h, 206 (m, + left),
// |slip| (hdg - vdir), roll, the yaw rate (hdg over +-0.05 s), 203 (the written steer), the game's steer, gas, brake, 214. Then over the
// window: 203's range and fastest change per 0.1 s, the frame rate (A lines, median dt).
'use strict';
const fs = require('fs'), path = require('path');
const R = require(process.env.B706);
const [dir, prof] = process.argv.slice(2);
const P = R.readProfile(prof); let ix = null; const F = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue;
  const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), x: g('x'), y: g('y'), z: g('z'), kmh: g('kmh'), hdg: g('hdg'), vdir: g('vdir'), roll: g('roll'), w203: g('p203'), w214: g('p214'),
    p206: g('p206'), steer: g('steer'), gas: g('gas'), brake: g('brake'), lk: [g('lk0'), g('lk1'), g('lk2'), g('lk3')], st: [g('st0'), g('st1'), g('st2'), g('st3')] });
}
F.sort((a, b) => a.t - b.t); R.placeAll(F, P);
const dts = []; for (let j = 1; j < F.length; j++) dts.push(F[j].t - F[j - 1].t); dts.sort((a, b) => a - b);
const med = dts[dts.length >> 1];
console.log(`A lines of car 1: ${F.length} frames, t ${F[0].t.toFixed(3)}-${F[F.length - 1].t.toFixed(3)}; median dt ${(med * 1000).toFixed(2)} ms (${(1 / med).toFixed(0)} Hz), mean ${(F.length / (F[F.length - 1].t - F[0].t)).toFixed(0)} per s`);
const wrap = (a) => ((a + 540) % 360) - 180, slip = (q) => Math.abs(wrap(q.hdg - q.vdir));
const yaw = (t) => { const a = F[R.at(F, t - 0.05)], b = F[R.at(F, t + 0.05)]; return wrap(b.hdg - a.hdg) / (b.t - a.t); };
const row = (lab, q) => `  ${lab.padEnd(9)} row ${q.row.toFixed(0).padStart(4)}  ${q.kmh.toFixed(0).padStart(3)} km/h  206 ${q.p206.toFixed(2).padStart(6)}  |slip| ${slip(q).toFixed(1).padStart(5)}  roll ${q.roll.toFixed(1).padStart(5)}  yaw ${yaw(q.t).toFixed(0).padStart(4)}/s  203 ${q.w203.toFixed(3).padStart(6)}  steer ${q.steer.toFixed(3).padStart(6)}  gas ${q.gas.toFixed(2)}  brake ${q.brake.toFixed(2)}  214 ${q.w214.toFixed(0)}`;
for (const [n, p] of R.passes(F, P, 5502).entries()) {
  if (p.td < 0) continue; const td = F[p.td], t0 = td.t;
  const qa = F[R.at(F, t0 - 1.45)], qb = F[R.at(F, t0 - 1.30)], lip = wrap(qb.hdg - qa.hdg) / (qb.t - qa.t);
  const hand = F.slice(p.td).find((q) => q.w214 < 0.5);
  console.log(`\npass ${n + 1}: lip yaw ${lip.toFixed(1)} deg/s (touchdown - 1.45 ... - 1.30 s); touchdown t ${t0.toFixed(3)}`);
  for (const dt of [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2]) console.log(row(`+${dt.toFixed(1)} s`, F[R.at(F, t0 + dt)]));
  if (hand) { console.log(row(`hand +${(hand.t - t0).toFixed(2)}`, hand)); for (const d of [0.3, 0.8]) console.log(row(`hand+${d}`, F[R.at(F, hand.t + d)])); }
  const W = F.filter((q) => q.t >= t0 && hand && q.t < hand.t);
  let mn = Infinity, mx = -Infinity, fast = 0;
  for (const q of W) { mn = Math.min(mn, q.w203); mx = Math.max(mx, q.w203); const r = F[R.at(F, q.t + 0.1)]; if (r.t <= hand.t) fast = Math.max(fast, Math.abs(r.w203 - q.w203)); }
  console.log(`  window: ${W.length} frames; 203 from ${mn.toFixed(3)} to ${mx.toFixed(3)}; fastest change ${fast.toFixed(3)} per 0.1 s; 206 ${td.p206.toFixed(2)} -> ${hand ? hand.p206.toFixed(2) : 'na'} m`);
}

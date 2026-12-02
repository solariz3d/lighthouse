// wheelpos.js: pane C, L279 replay read. For each crossing (edge.js's events, edge.json): two frames, the one where a wheel over the apron rides LOWEST over it
// (reader.js frames.json) and the one where a wheel is FURTHEST past the road edge (edge.json); at each, the frame's time, speed and bank, and the four wheel centres'
// world positions (x, y, z) as the replay holds them (blackbox extractCar wheels: AC's world frame, which is the kn5's own frame: the probes meet the kn5's
// triangles there). Also the road point under the car and its road normal. Writes wheelpos.json; prints a markdown table.
'use strict';
const fs = require('fs'), R = require('C:/Users/zackn/blackbox/ui/acreplay.js'), F = require('./frames.json'), EV = require('./edge.json');
const b = fs.readFileSync('run.acreplay'), rp = R.parseReplay(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), ex = R.extractCar(rp, 0);
const W = (i, k) => [0, 1, 2].map((a) => +ex.wheels[i * 12 + k * 3 + a].toFixed(3)), NAME = ['FL', 'FR', 'RL', 'RR'], LBL = ['H1', 'H2', 'H3', 'L1', 'L2', 'L3', 'end'];
// edge.js event 1 (the straight) and 2 (the bank) are one crossing, H1
const ev = [{ ...EV[0], rows: [...EV[0].rows, ...EV[1].rows], i1: EV[1].i1, side: 'high' }, ...EV.slice(2)];
const out = [];
ev.forEach((e, n) => {
  let low = null, far = null;
  for (const { r, out: o } of e.rows) for (const x of o) { if (x.apron !== null && (!low || x.apron < low.h)) low = { i: r.i, k: x.k, h: x.apron, roll: r.roll }; if (!far || x.past > far.past) far = { i: r.i, k: x.k, past: x.past, roll: r.roll }; }
  const at = (p, why) => p && { why, frame: p.i, t: F[p.i].t, kmh: F[p.i].kmh, bank: p.roll, wheel: NAME[p.k], value: +(p.h ?? p.past).toFixed(3), overApron: F[p.i].w.map((x, k) => (x.over === 'apron' ? NAME[k] : null)).filter(Boolean), wheels: Object.fromEntries(NAME.map((nm, k) => [nm, W(p.i, k)])), road: F[p.i].q ? F[p.i].q.map((v) => +v.toFixed(3)) : null, roadNormal: F[p.i].n ? F[p.i].n.map((v) => +v.toFixed(4)) : null };
  out.push({ crossing: LBL[n], side: e.side, frames: `${e.i0}-${e.i1}`, lowest: at(low, 'lowest wheel over the apron (m)'), furthest: at(far, 'furthest past the road edge (m)') });
});
fs.writeFileSync('wheelpos.json', JSON.stringify(out, null, 1));
const f3 = (v) => v.map((x) => x.toFixed(3)).join(', ');
console.log('| crossing | side | which frame | frame | t (s) | km/h | bank (deg) | value (m) | over the apron | FL (x, y, z) | FR (x, y, z) | RL (x, y, z) | RR (x, y, z) |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const c of out) for (const p of [c.lowest, c.furthest]) if (p) console.log(`| ${c.crossing} | ${c.side} | ${p.why.split(' (')[0]} (${p.wheel}) | ${p.frame} | ${p.t} | ${p.kmh} | ${p.bank} | ${p.value} | ${p.overApron.join(', ')} | ${f3(p.wheels.FL)} | ${f3(p.wheels.FR)} | ${f3(p.wheels.RL)} | ${f3(p.wheels.RR)} |`);

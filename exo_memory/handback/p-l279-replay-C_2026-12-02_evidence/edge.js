// edge.js: pane C, L279 replay read. A SECOND crossing detector, independent of the apron's ray: at every frame 96-1410, the road's section (census.js section(),
// through censuslib.js, from the body's road point or a road wheel's, as reader.js), and each wheel centre's lateral distance PAST its nearer road edge along that
// edge's outward chord (> 0: past the edge). A crossing is a run of frames (gaps of up to 3 bridged) where any wheel is past an edge, per side (low / high by rho,
// unbanked when |rho| < 0.5). For each: its time, side, bank, the wheels, how far past the edge, and the least height over the apron (reader.js frames.json).
'use strict';
const fs = require('fs'), R = require('C:/Users/zackn/blackbox/ui/acreplay.js'), L = require('./censuslib.js');
const { section, sub, dot, cross, mul, norm } = L, deg = (r) => (r * 180) / Math.PI;
const ROAD = L.loadSurface('track', '', /^1ROAD_p/), F = require('./frames.json');
const b = fs.readFileSync('run.acreplay'), rp = R.parseReplay(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), ex = R.extractCar(rp, 0);
const P = ex.pos, p3 = (i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], W = (i, k) => [ex.wheels[i * 12 + k * 3], ex.wheels[i * 12 + k * 3 + 1], ex.wheels[i * 12 + k * 3 + 2]];
const rows = [];
for (let i = 96; i <= 1410; i++) {
  const f = F[i]; if (!f.w || f.brk || F[i + 1].brk) continue;
  const rw = f.w.find((x) => x.rq), q = f.q || (rw && rw.rq), n = f.n || (rw && rw.rn); if (!q) continue;
  let T = sub(p3(i + 1), p3(i - 1)); T = norm(sub(T, mul(n, dot(T, n))));
  const sc = section(ROAD, q, n, T, 45), ch = norm(sub(sc.ePlus, sc.eMinus)); let nc = norm(cross(T, ch)); if (dot(nc, n) < 0) nc = mul(nc, -1);
  let roll = deg(Math.atan2(ch[1], Math.hypot(ch[0], ch[2]))); if (nc[1] < 0) roll = (roll >= 0 ? 180 : -180) - roll;
  const wheels = [0, 1, 2, 3].map((k) => { const w = W(i, k), pastP = dot(sub(w, sc.ePlus), ch), pastM = dot(sub(w, sc.eMinus), mul(ch, -1));
    const plus = pastP > pastM, past = Math.max(pastP, pastM), X = plus ? ch : mul(ch, -1), rho = deg(Math.atan2(X[1], nc[1]));
    return { k, past: +past.toFixed(3), rho: +rho.toFixed(2), side: Math.abs(rho) < 0.5 ? 'unbanked' : rho > 0 ? 'high' : 'low', apron: f.w[k].over === 'apron' ? f.w[k].apron : null, over: f.w[k].over }; });
  rows.push({ i, t: f.t, dist: f.dist, kmh: f.kmh, roll: +roll.toFixed(2), width: +(sc.dPlus + sc.dMinus).toFixed(2), wheels });
}
const ev = []; let cur = null;
for (const r of rows) {
  const out = r.wheels.filter((x) => x.past > 0); if (!out.length) continue;
  const side = out[0].side;
  if (cur && r.i - cur.i1 <= 4 && cur.side === side) { cur.i1 = r.i; cur.rows.push({ r, out }); } else { cur = { side, i0: r.i, i1: r.i, rows: [{ r, out }] }; ev.push(cur); }
}
fs.writeFileSync('edge.json', JSON.stringify(ev));
console.log(`frames read ${rows.length} (96-1410, jumps left out); road width median ${rows.map((r) => r.width).sort((a, c) => a - c)[rows.length >> 1]} m`);
console.log('| # | side | t (s) | frames | driven (m) | km/h | bank (deg) | wheels past the edge | most past the edge (m) | of those wheel-frames, over the apron by reader.js | least height over the apron (m) |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|');
ev.forEach((e, n) => { const o = e.rows.flatMap((x) => x.out), rolls = e.rows.map((x) => x.r.roll).sort((a, c) => a - c), kmh = e.rows.map((x) => x.r.kmh);
  const onA = o.filter((x) => x.over === 'apron').length, minA = Math.min(...o.map((x) => (x.apron === null ? Infinity : x.apron)));
  console.log(`| ${n + 1} | ${e.side} | ${F[e.i0].t}-${F[e.i1].t} | ${e.i0}-${e.i1} | ${F[e.i0].dist}-${F[e.i1].dist} | ${Math.min(...kmh)}-${Math.max(...kmh)} | ${rolls[0]} to ${rolls[rolls.length - 1]} (median ${rolls[rolls.length >> 1]}) | ${[...new Set(o.map((x) => x.k))].sort().join(',')} | ${Math.max(...o.map((x) => x.past)).toFixed(2)} | ${onA} of ${o.length} | ${Number.isFinite(minA) ? minA.toFixed(3) : '-'} |`); });
// and the converse: wheel-frames reader.js put over the apron that this detector does not put past an edge
let conv = 0; for (const r of rows) for (const x of r.wheels) if (x.over === 'apron' && !(x.past > 0)) conv++;
console.log('wheel-frames over the apron by reader.js but not past an edge here:', conv);

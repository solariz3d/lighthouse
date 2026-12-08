// tl0c2.js (pane P, D706): a timeline of one car from E's record, every STEP s: t, 209, 205, 206, km/h, gear, the pedals (gas,
// brake, the game's clutch), 203 (the column as written), the game's steer, 207 (the law's ask, rad/s), the course rate and the
// yaw rate (rad/s, over +-0.05 s; + = vdir / hdg increasing), |slip|, tyres loaded, collision events in the step, position steps
// over 5 m (a put-back). Numbers only; no position printed. Read only.
// usage: CAR=0 STEP=0.25 T0=0 T1=999 node tl0c2.js <rec dir>
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2], CAR = process.env.CAR || '0', STEP = +(process.env.STEP || 0.25), T0 = +(process.env.T0 || 0), T1 = +(process.env.T1 || 1e9);
let ix = null, ixE = null; const F = [], C = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] === 'H' && c[1] === 'cols_E') { ixE = {}; c[2].split(',').forEach((k, j) => { ixE[k] = j + 1; }); continue; }
  if (c[0] === 'E' && ixE && c[ixE.car] === CAR && c[ixE.kind] === 'collision') { C.push(+c[ixE.t]); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== CAR) continue;
  const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), x: g('x'), y: g('y'), z: g('z'), m: g('p209'), r: g('p205'), o: g('p206'), kmh: g('kmh'), gear: g('gear'), gas: g('gas'), br: g('brake'), cl: g('clutch'),
    u: g('p203'), st: g('steer'), ask: g('p207'), hdg: g('hdg'), vdir: g('vdir'), ld: [0, 1, 2, 3].filter((k) => g('st' + k) > 0.012).length });
}
const wrap = (a) => ((a + 540) % 360) - 180, D = Math.PI / 180;
let k = 0; const at = (t) => { while (k < F.length - 1 && F[k + 1].t <= t) k++; while (k > 0 && F[k].t > t) k--; return F[k]; };
const rate = (t, key) => { const a = at(t - 0.05), b = at(t + 0.05); return b.t > a.t ? wrap(b[key] - a[key]) * D / (b.t - a.t) : NaN; };
const steps = []; for (let j = 1; j < F.length; j++) { const a = F[j - 1], b = F[j]; if (Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) > 5) steps.push(b.t); }
console.log(`car ${CAR}: ${F.length} A frames, t ${F[0].t.toFixed(3)}-${F[F.length - 1].t.toFixed(3)}; position steps over 5 m at t ${steps.map((t) => t.toFixed(2)).join(', ') || 'none'}`);
console.log('t      209 row     206     km/h g  gas  brk  clu   203    steer   207ask course  yaw    |slip| ld coll');
for (let t = Math.max(T0, F[0].t); t <= Math.min(T1, F[F.length - 1].t); t += STEP) {
  const q = at(t), n = C.filter((x) => x >= t && x < t + STEP).length;
  const ss = Math.abs(wrap(q.hdg - q.vdir));
  const rc = rate(t, 'vdir'), ry = rate(t, 'hdg'); at(t);
  console.log([q.t.toFixed(2).padStart(6), String(q.m).padStart(3), q.r.toFixed(0).padStart(5), q.o.toFixed(2).padStart(7), q.kmh.toFixed(0).padStart(5), String(q.gear).padStart(2),
    q.gas.toFixed(2), q.br.toFixed(2), q.cl.toFixed(2), q.u.toFixed(3).padStart(6), q.st.toFixed(1).padStart(7), q.ask.toFixed(3).padStart(7), rc.toFixed(3).padStart(7), ry.toFixed(3).padStart(7),
    ss.toFixed(0).padStart(4), String(q.ld).padStart(2), String(n).padStart(3)].join(' '));
}

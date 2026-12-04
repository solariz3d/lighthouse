// exp11.js: the expected J1b sim peak by an independent path (hold/flights.js frames): the mean, over lip frames with t in
// 0.02..0.04 (1e-6 slack), of the sim's peak at N from that frame to tEnd - t, tEnd = min(0.6, first collision - 0.03).
const fs = require('fs'), path = require('path');
const load = require('C:/consonance-scratch/c-l291/hold/flights.js'), { flight } = require('./dep/sim.js'), R = require('./dep/road.js')(3646);
const D = Math.PI / 180, hold = (st) => 0.75 * (3.5 - st.alpha) - 0.2 * st.ad;
const [dir, N] = [process.argv[2], +process.argv[3]];
const C = []; for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n))) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) { const c = l.split('\t'); if (c[0] === 'E' && c[2] === '1' && c[3] === 'collision') C.push(+c[1]); }
C.sort((a, b) => a - b);
const res = [];
for (const f of load(dir)) { if (Math.abs(f.row - 3634) > 20) continue;
  const c = C.find((t) => t > f.lipT), tEnd = Math.min(0.6, c === undefined ? 9 : c - f.lipT - 0.03);
  const L = f.frames.filter((q) => q.t >= 0.02 - 1e-6 && q.t <= 0.04 + 1e-6);
  const pks = L.map((p) => flight({ lip: { vh: p.v * Math.cos(p.gam * D), vy: p.v * Math.sin(p.gam * D), alpha: p.alpha, thd: p.thd }, road: R, hold, N, slopeDeg: R.slopeDeg, merge: 2 }).tr.filter((q) => q.t <= tEnd - p.t + 1e-9).reduce((m, q) => Math.max(m, q.alpha), -Infinity));
  const rec = f.frames.filter((q) => q.t >= 0.02 - 1e-6 && q.t <= tEnd + 1e-9).reduce((m, q) => Math.max(m, q.alpha), -Infinity);
  res.push(`${f.lipT.toFixed(3)} frames ${L.length} sim ${(pks.reduce((a, b) => a + b, 0) / pks.length).toFixed(3)} rec ${rec.toFixed(3)}`); }
console.log(res.join('\n'));

// lips.js: the lip states the design is tried on. 'run': the N2-3 run's own four lips (record, first air frame at >= 0.02 s).
// 'his': his three lips (registration section 1: 562 km/h +11.5 deg, 601 +5.6, 547 -5.1), with car 1's own lip alpha and pitch
// rate at that jump (the run's record).
'use strict';
const load = require('./flights.js'), road = require('./road.js');
const D = Math.PI / 180;
module.exports = function lips() {
  const F = load('C:/consonance-scratch/e-n23/runs/n23-run1/rec');
  const J = [[12860, '#3', 562, 11.5, 1.64], [17001, '#5', 601, 5.6, 0.65], [23405, '#6', 547, -5.1, 1.57]];
  const out = [], own = {};
  for (const f of F) { const j = J.find((q) => Math.abs(f.row - q[0]) <= 20); if (!j) continue;
    const p0 = f.frames.find((q) => q.t >= 0.02); const R = road(j[0]);
    const lip = { vh: p0.v * Math.cos(p0.gam * D), vy: p0.v * Math.sin(p0.gam * D), alpha: p0.alpha, thd: p0.thd };
    own[j[1]] = lip; out.push({ set: 'run', lab: `${j[1]} run t${f.lipT.toFixed(0)} ${f.kmh.toFixed(0)}`, jump: j[1], lip, R, his: j[4] }); }
  for (const j of J) { const R = road(j[0]), v = j[2] / 3.6, o = own[j[1]];
    out.push({ set: 'his', lab: `${j[1]} his ${j[2]}`, jump: j[1], lip: { vh: v * Math.cos(j[3] * D), vy: v * Math.sin(j[3] * D), alpha: o.alpha, thd: o.thd }, R, his: j[4] }); }
  return out;
};

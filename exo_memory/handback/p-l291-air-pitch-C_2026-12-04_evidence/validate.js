// validate.js: the sim with no hold at stabilizer 6 (the car as run) against the N2-3 run's own flights at #3, #5, #6 (lip state
// from the record's first air frames). Prints alpha at set times, record vs sim, and the contact time.
'use strict';
const load = require('./flights.js'), road = require('./road.js'), { flight } = require('./sim.js');
const F = load('C:/consonance-scratch/e-n23/runs/n23-run1/rec');
const JUMPS = { 12860: '#3', 17001: '#5', 23405: '#6' };
const at = (tr, t, k) => { let b = tr[0]; for (const q of tr) { if (q.t <= t) b = q; else break; } return b[k]; };
for (const f of F) {
  const lab = Object.entries(JUMPS).find(([r]) => Math.abs(f.row - +r) <= 20); if (!lab) continue;
  const fr = f.frames, p0 = fr.find((q) => q.t >= 0.02);
  const lip = { vh: p0.v * Math.cos(p0.gam * Math.PI / 180), vy: p0.v * Math.sin(p0.gam * Math.PI / 180), alpha: p0.alpha, thd: p0.thd };
  const R = road(+lab[0]);
  const r = flight({ lip, road: R, hold: null, N: 6, slopeDeg: R.slopeDeg });
  const ts = [0.1, 0.2, 0.3, 0.4, 0.6, 0.8, 1.0, 1.2, 1.5, 2.0, 2.5];
  console.log(`${lab[1]} lip t ${f.lipT.toFixed(2)} ${f.kmh.toFixed(1)} km/h: record air ${f.air.toFixed(2)} s (end mode ${f.endMode}), sim contact ${r.contact === null ? 'none by 3.0 s' : r.contact.toFixed(2) + ' s'}`);
  console.log('   record alpha ' + ts.map((t) => t < f.air ? at(fr, t, 'alpha').toFixed(1) : '-').join(' '));
  console.log('   sim    alpha ' + ts.map((t) => t < (r.contact ?? 3) ? at(r.tr, t, 'alpha').toFixed(1) : '-').join(' '));
}

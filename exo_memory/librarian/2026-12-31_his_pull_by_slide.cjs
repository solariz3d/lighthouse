// His lap, on the road, foot flat: how hard the car is pushed across its way, for each unit of load, by how far the nose is out; at like loads.
//   node 2026-12-31_his_pull_by_slide.cjs <folder of laptop-lap-1230>
// One lap; speeds differenced over 0.3 s; what he USED, not what the car could hold: at small slides he may have needed no more.
const fs = require('fs'), path = require('path'), G = 9.81, h = JSON.parse(fs.readFileSync(path.join(process.argv[2], 'his.json'), 'utf8'));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => a.map((x) => x / Math.hypot(...a));
const at = (z, p) => [...z].sort((a, b) => a - b)[Math.min(z.length - 1, Math.floor(z.length * p))];
const SL = [[0, 5], [5, 12], [12, 20], [20, 30], [30, 41], [41, 90]], LD = [[0.5, 99], [2, 4], [4, 7], [7, 11]], got = [];
for (let i = 20; i < h.length - 20; i++) {
  const m = h[i]; if (m.lost || m.air || !m.U || m.gas < 0.95 || m.brake > 0.02) continue;
  let a = i, b = i; while (a > 0 && m.t - h[a].t < 0.15) a--; while (b < h.length - 1 && h[b].t - m.t < 0.15) b++;
  const dt = h[b].t - h[a].t; if (h.slice(a, b + 1).some((q) => q.lost || q.air) || !(dt > 0.1 && dt < 0.6)) continue;
  const T = unit([m.vx, m.vy, m.vz]), U = unit(m.U), S = unit(cr(U, T)), acc = [(h[b].vx - h[a].vx) / dt, (h[b].vy - h[a].vy) / dt + G, (h[b].vz - h[a].vz) / dt], nose = [m.lx, m.ly, m.lz];
  const load = dot(acc, U) / G; if (load < 0.5) continue;
  got.push({ slide: Math.abs(Math.atan2(dot(nose, S), dot(nose, T))) * 57.3, load, side: Math.abs(dot(acc, S)) / G / load, along: dot(acc, T) / G, kmh: m.kmh });
}
for (const [lo, hi] of LD) { console.log(hi > 50 ? 'any load' : `load ${lo} to ${hi} g`); for (const [s0, s1] of SL) { const z = got.filter((q) => q.slide >= s0 && q.slide < s1 && q.load >= lo && q.load < hi); if (z.length < 60) { console.log(`  nose ${s0}-${s1}: ${z.length} m, too few`); continue; }
  const c = (k, p) => at(z.map((q) => q[k]), p); console.log(`  nose ${s0}-${s1}: ${z.length} m | across, a unit of load: middle ${c('side', 0.5).toFixed(2)}, nine tenths under ${c('side', 0.9).toFixed(2)} | along ${c('along', 0.5).toFixed(2)} g | ${c('kmh', 0.5).toFixed(0)} km/h, load ${c('load', 0.5).toFixed(1)}`); } }

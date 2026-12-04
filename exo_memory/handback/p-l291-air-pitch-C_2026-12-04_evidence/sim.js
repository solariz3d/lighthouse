// sim.js (L291 air pitch, pane C): car 1 in a flight, path and pitch coupled. Offline only.
//   path: the force law of builder f0a7276 (flight.js accel), plus the jet's thrust along the body;
//   pitch: thdd = s2*m1*(alpha - alpha0) + kd*thd - J,  s = v/150, J the jet's nose-down moment (deg/s2), from fit.js on the
//   N2-3 run (fit.out: m1 31.55, alpha0 -7.17 at stabilizer 6, kd -0.71, J at full 450 x 0.47 = 211.5);
//   the jet: main part (fraction fM, continuous in u, lag tauM) and the afterburner (the rest, on when u >= 0.95, lag tauA);
//   control: hold(state) -> u in [0,1] while T-hat > 0.4 s; rule (b) as built (script_opponent.lua airControl) after.
'use strict';
const FL = require('../fm/src/validate/flight.js');
const D = Math.PI / 180, G = 9.81;
const PLANT = { edge: 1.5, m1: 31.55, alpha0At6: -7.17, perStep: 0.76, kd: -0.71, Jmax: 211.5, fM: 0.45, tauM: 0.06, tauA: 0.015, jetG: 0.78 };
function alpha0(N, P = PLANT) { return P.alpha0At6 + P.perStep * (6 - N); }
// fly one flight. lip: {vh, vy, alpha, thd}; road: {xLand, yAt(x)} (x horizontal from the lip, y relative to it; yAt null before
// the landing row); hold: (st) -> u or null (none); N: stabilizer; P: plant (perturbed for robustness)
function flight({ lip, road, hold, N, P = PLANT, slopeDeg = 0, dt = 0.002, tMax = 3.0, ruleB = true, merge = false }) {
  const a0 = alpha0(N, P) + (P.a0Shift || 0);
  let x = 0, y = 0, vx = lip.vh, vy = lip.vy, gam = Math.atan2(vy, vx) / D, th = gam - lip.alpha, thd = lip.thd;
  let jM = 0, jA = 0, t = 0, gamd = 0, ad = 0; const tr = [];
  while (t < tMax) {
    const v = Math.hypot(vx, vy), s2 = (v / 150) ** 2; gam = Math.atan2(vy, vx) / D; const alpha = gam - th;
    const tHat = Math.max(road.xLand - x, 0) / Math.max(vx, 1);
    ad += ((gamd - thd) - ad) * Math.min(1, dt / (P.tauAd || 0.02));
    let u = 0, mode = 'none';
    if (ruleB && tHat <= 0.4) { const d = th + thd * tHat - slopeDeg; mode = 'b';
      // merge: rule (b) presses (d > 2) or holds off (d < -2, its gas); in its neutral band the hold goes on
      const uh = hold ? Math.min(1, Math.max(0, hold({ t, alpha, ad, th, thd, gam, v, s2, tHat }))) : 0;
      u = d > 2 ? 1 : d < -2 ? 0 : (merge ? uh : 0);
      // merge 2: the band bounds rule (b): no press with alpha over the top less the edge, the hold's command under the floor plus it
      if (merge === 2) { if (alpha > 5.6 - P.edge) u = Math.min(u, uh); if (alpha < -1.6 + P.edge) u = Math.max(u, uh); } }
    else if (hold) { u = Math.min(1, Math.max(0, hold({ t, alpha, ad, th, thd, gam, v, s2, tHat }))); mode = 'hold'; }
    const tgtM = u > 0.398 ? (0.5 * Math.max(0.05, u) - 0.025) / 0.475 : 0, tgtA = u >= 0.95 ? 1 : 0;   // script.lua:223-224, :240, :242 (x 0.5 in the air, :215)
    jM += (tgtM - jM) * Math.min(1, dt / P.tauM); jA += (tgtA - jA) * Math.min(1, dt / P.tauA);
    const J = P.Jmax * (P.fM * jM + (1 - P.fM) * jA);
    const thdd = s2 * P.m1 * (alpha - a0) + P.kd * thd - J;
    const jetFrac = J / PLANT.Jmax;
    const ac = FL.accel({ vx, vy, alpha, gas: jetFrac * P.jetG / FL.FLIGHT.thrustG });
    tr.push({ t, alpha, th, thd, u, J, mode, x, y, v });
    gamd = (vx * ac.ay - vy * ac.ax) / (vx * vx + vy * vy) / D;
    vx += ac.ax * dt; vy += ac.ay * dt; x += vx * dt; y += vy * dt; thd += thdd * dt; th += thd * dt; t += dt;
    if (x >= road.xLand - 1e-9) { const ry = road.yAt(x); if (ry !== null && y <= ry) return { contact: t, tr, x }; }
  }
  return { contact: null, tr, x };
}
function score(r, band = [-1.6, 5.6], cut = 0.4) {
  const T = r.contact === null ? r.tr[r.tr.length - 1].t : r.contact;
  const win = r.tr.filter((q) => q.t <= T - cut), all = r.tr;
  const mm = (a) => a.length ? [Math.min(...a.map((q) => q.alpha)), Math.max(...a.map((q) => q.alpha))] : [NaN, NaN];
  const w = mm(win), f = mm(all);
  return { T, capped: r.contact === null, win: w, full: f, inWin: w[0] >= band[0] && w[1] <= band[1], inFull: f[0] >= band[0] && f[1] <= band[1],
    jetS: r.tr.filter((q) => q.J > 1).length * (r.tr.length > 1 ? r.tr[1].t - r.tr[0].t : 0) };
}
module.exports = { PLANT, alpha0, flight, score };

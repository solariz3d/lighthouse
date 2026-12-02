// script_opponent.lua (car e20c248) speed target, evaluated in the CAR's frame (forward x, side y, up z), car on the line.
// The script projects every look-ahead point into the car's up-plane (:135-175, :226-259): only x and y count; z is dropped.
// curve(s) -> [x,y,z] of the line at arc s ahead of the car. Returns speedWant (:285) at speed v (km/h).
const D = [30, 45, 60, 100, 150];
function wantAt(curve, v) {
  const k = Math.min(1.5, Math.max(0.5, v / 400));
  const P = D.map(d => curve(d * k));
  let sum = 0, prev = [0, 0], dir = 0;
  for (let i = 1; i < P.length; i++) {
    const dx = P[i][0] - prev[0], dy = P[i][1] - prev[1];
    if (Math.hypot(dx, dy) <= 0.01) continue;                     // :165
    const y = Math.atan2(dy, dx); let d = y - dir; d = Math.atan2(Math.sin(d), Math.cos(d));
    sum += Math.abs(d); dir = y; prev = [P[i][0], P[i][1]];
  }
  const t = [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2];
  const steer = Math.min(1, Math.abs(Math.atan2(t[1], t[0])));
  const w = 600 - 400 * Math.pow(sum / 2, 1.2) - 200 * Math.pow(steer, 1.2);
  return { w: Math.min(1000, Math.max(100, w)), sum, steer };
}
// A horizontal circle of radius R driven on a bank of beta degrees: the inward pull splits into in-plane (cos) and into-road (sin).
const banked = (R, beta) => s => { const p = s / R, c = Math.cos(beta * Math.PI / 180), sn = Math.sin(beta * Math.PI / 180);
  return [R * Math.sin(p), R * (1 - Math.cos(p)) * c, R * (1 - Math.cos(p)) * sn]; };
// A vertical loop of radius R entered from level (pure pitch, no side component); a small side offset 1e-6 keeps atan2 honest.
const loop = R => s => { const p = s / R; return [R * Math.sin(p), 1e-6 * s, R * (1 - Math.cos(p))]; };
console.log('A) banked horizontal circle, settled target km/h (fixed point of speedWant(v) = v)');
const settle = c => { let v = 600; for (let i = 0; i < 400; i++) v += 0.2 * (wantAt(c, v).w - v); return v; };
const betas = [0, 30, 60, 80, 85];
console.log('radius_m ' + betas.map(b => ('bank' + b).padStart(8)).join(''));
for (const R of [400, 200, 150, 100, 60, 40]) console.log(String(R).padStart(8) + ' ' + betas.map(b => settle(banked(R, b)).toFixed(0).padStart(8)).join(''));
console.log('\nB) vertical loop, target at the loop entry for the car arriving at v');
console.log('radius_m ' + [300, 450, 600].map(v => ('at' + v).padStart(14)).join(''));
for (const R of [100, 70, 50, 35, 25, 15]) console.log(String(R).padStart(8) + ' ' + [300, 450, 600].map(v => { const o = wantAt(loop(R), v); return (o.w.toFixed(0) + ' (' + o.sum.toFixed(2) + ')').padStart(14); }).join(''));

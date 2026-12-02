// Model of script_opponent.lua (car e20c248) :119-132, :157-175, :187-197, :259-285 on a flat circular arc.
// Steady state: car on the line (displacement 0), heading = line tangent, |finalSteer| = |angleToTarget| (kP 1, :273-275).
// Returns the speed the formula settles at (speedWant(v) == v), km/h. Not physics: the script's own target only.
const D = [30, 45, 60, 100, 150];
function want(R, v) {
  const k = Math.min(1.5, Math.max(0.5, v / 400));               // :130
  const pt = d => { const s = d * k; if (!isFinite(R)) return [s, 0]; const p = s / R; return [R * Math.sin(p), R * (1 - Math.cos(p))]; };
  const P = D.map(pt);
  let sum = 0, prev = [0, 0], dir = 0;                            // car at origin heading +x
  for (let i = 1; i < P.length; i++) {                            // :160 loop from i=2 (Lua 1-based) => points 45..150
    const dx = P[i][0] - prev[0], dy = P[i][1] - prev[1];
    const y = Math.atan2(dy, dx); let d = y - dir; d = Math.atan2(Math.sin(d), Math.cos(d));
    sum += Math.abs(d); dir = y; prev = P[i];
  }
  const t = [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2];  // :187-197 average of points 1,2
  const ang = Math.abs(Math.atan2(t[1], t[0]));                   // :259
  const steer = Math.min(1, ang);                                 // PID output clamp +-1 (pid_v2 :31-32)
  const w = 600 - 400 * Math.pow(sum / 2, 1.2) - 200 * Math.pow(steer, 1.2);   // :279-285
  return { w: Math.min(1000, Math.max(100, w)), sum, steer };
}
function settle(R) { let v = 600; for (let i = 0; i < 400; i++) v = v + 0.2 * (want(R, v).w - v); return v; }
const rows = [Infinity, 1000, 600, 400, 300, 200, 150, 100, 75, 50, 30];
console.log('radius_m  target_kmh  yawSum_rad  steer  lateral_g_at_target');
for (const R of rows) { const v = settle(R); const o = want(R, v); const ms = v / 3.6;
  console.log(String(R).padStart(8), v.toFixed(0).padStart(10), o.sum.toFixed(3).padStart(11), o.steer.toFixed(3).padStart(6), (isFinite(R) ? (ms * ms / R / 9.81).toFixed(1) : '0').padStart(8)); }

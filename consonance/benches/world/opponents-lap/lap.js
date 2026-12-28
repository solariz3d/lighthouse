'use strict';
/* ONE LAP AS A SUM: a car over a road, step by step, driven by whatever rule it is given. Nothing of any driver is in here: only the road, the line, the air and what the car does with what the rule asks for.
 *
 *   lapOf(rule, road, line, { skill, hold, luck, watch })  -> { round, time, top, off: [{ at, over }], flights: [{ at, long, high }], stood }
 *       rule   a module with make(line, { skill, luck }) -> (now) => [side, go]: the m/s2 it asks for to the right and along the road, each step. steady.js is the small example. make's `line` is the line read:
 *              { all: its length, at(m) -> [x, y, z], side(m) -> [left, right] m to the road's edges, bend(m) -> 1/radius, + to the right }
 *              now: { m along the line, t s, e m to the right of the line, v, vl along and vs to the right m/s, pull: [side, go] m/s2 the earth pulls it by along the road's face, which a rule may make good }
 *       road   { p: [[x, z]], y, lean, w, tar(i, v) }: closed, evenly spaced, one entry a point, the last not the first once more. tar(i, v): how high the road is v m to the right of its middle
 *       line   { x, y, z, left, right, up }: the driving line's points and how far the road's edges are, as ai/fast_lane.ai holds them. up, if given: the road's own up at each point; a bend then counts along the banked road
 *       skill  -1 weakest to 1 strongest       luck: the seed of whatever the rule leaves to chance       hold: m/s2 the car is pressed to the road at 100 m/s, growing with its speed
 *       watch  (metre, m to the right of the road's middle, m/s, height) at every step
 *       off    where its middle left the road, and by how much; the lap is `round` when it came back to the start with none, and flew nowhere higher than BACK. In the air nothing steers it. */
const G = 9.81, BACK = 2, STEP = 1 / 200;   // BACK, m: from that height on it is off the road and nothing steers it
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const unit = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };

/** The line as a rule reads it: a place at a metre, and how it bends there, sideways to the road, measured over a step that fits the bend. */
function reader(line) {
  const n = line.x.length, s = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; s[i + 1] = s[i] + Math.hypot(line.x[j] - line.x[i], line.y[j] - line.y[i], line.z[j] - line.z[i]); }
  const all = s[n], each = all / n;
  const find = (m) => { m = ((m % all) + all) % all; let i = Math.min(n - 1, Math.floor(m / each)); while (s[i] > m) i--; while (s[i + 1] <= m && i < n - 1) i++; return [i, (m - s[i]) / (s[i + 1] - s[i])]; };
  const at = (m) => { const [i, u] = find(m), j = (i + 1) % n; return [line.x[i] + (line.x[j] - line.x[i]) * u, line.y[i] + (line.y[j] - line.y[i]) * u, line.z[i] + (line.z[j] - line.z[i]) * u]; };
  const turn = (m, step) => { const a = at(m - step), b = at(m), c = at(m + step), f = unit(c[0] - b[0], c[1] - b[1], c[2] - b[2]), g = unit(b[0] - a[0], b[1] - a[1], b[2] - a[2]); return [(f[0] - g[0]) / step, (f[1] - g[1]) / step, (f[2] - g[2]) / step, f, g]; };
  const bendAt = (m) => { const far = turn(m, 75), step = clamp(0.15 / Math.max(Math.hypot(far[0], far[1], far[2]), 1e-6), 5, 50), t = turn(m, step), [dx, , dz] = unit(t[3][0] + t[4][0], 0, t[3][2] + t[4][2]); if (!line.up) return t[0] * -dz + t[2] * dx; const [i, u] = find(((m % all) + all) % all), a = line.up[i], b = line.up[(i + 1) % n], q = [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * u), e = unit(t[3][0] + t[4][0], t[3][1] + t[4][1], t[3][2] + t[4][2]), S = unit(e[1] * q[2] - e[2] * q[1], e[2] * q[0] - e[0] * q[2], e[0] * q[1] - e[1] * q[0]); return t[0] * S[0] + t[1] * S[1] + t[2] * S[2]; };   // + to the right
  const bends = Float64Array.from({ length: Math.ceil(all) }, (_, m) => bendAt(m)), side = (m) => { const [i, u] = find(m), j = (i + 1) % n; return [line.left[i] + (line.left[j] - line.left[i]) * u, line.right[i] + (line.right[j] - line.right[i]) * u]; };
  return { all, at, side, bend: (m) => bends[Math.floor(((m % all) + all) % all) % bends.length] };
}

function lapOf(rule, road, line, { skill = 0, hold = 0, luck = 1, watch = null } = {}) {
  const L = reader(line), drive = rule.make(L, { skill, luck }), n = road.p.length, off = [], flights = [];
  const start = L.at(0), ahead = L.at(4), [tx, , tz] = unit(ahead[0] - start[0], 0, ahead[2] - start[2]);
  let i = 0, m = 0, x = start[0], z = start[2], y = start[1], vx = tx, vy = 0, vz = tz, t = 0, top = 0, still = 0, air = null, out = null;
  for (let d = Infinity, k = 0; k < n; k++) { const e = Math.hypot(road.p[k][0] - x, road.p[k][1] - z); if (e < d) { d = e; i = k; } }
  for (; t < 900; t += STEP) {
    // where on the road it is: the piece it is over, how far along and how far to the right of the middle
    let u = 0, ux = 1, uz = 0, long = 1;
    for (let k = 0; k < 40; k++) { const a = road.p[i], b = road.p[(i + 1) % n]; long = Math.hypot(b[0] - a[0], b[1] - a[1]); ux = (b[0] - a[0]) / long; uz = (b[1] - a[1]) / long; u = ((x - a[0]) * ux + (z - a[1]) * uz) / long; if (u > 1) i = (i + 1) % n; else if (u < 0) { const c = road.p[(i - 1 + n) % n]; if (((x - c[0]) * (a[0] - c[0]) + (z - c[1]) * (a[1] - c[1])) / ((a[0] - c[0]) ** 2 + (a[1] - c[1]) ** 2) > 1) break; i = (i - 1 + n) % n; } else break; }
    const j = (i + 1) % n, a = road.p[i], right = (x - a[0]) * -uz + (z - a[1]) * ux, f = clamp(u, 0, 1), half = (road.w[i] + (road.w[j] - road.w[i]) * f) / 2, reachOf = clamp(right, -half, half), high = (k, v) => road.tar(k, v);
    const floor = high(i, reachOf) * (1 - f) + high(j, reachOf) * f, rise = (high(j, reachOf) - high(i, reachOf)) / long, lean = (high(i, clamp(reachOf + 0.5, -half, half)) - high(i, clamp(reachOf - 0.5, -half, half))) / 1;
    const N = unit(-rise * ux + lean * uz, 1, -rise * uz - lean * ux), F = unit(ux, rise, uz), S = unit(-uz, lean, ux);
    let h = (y - floor) * N[1]; const vn = vx * N[0] + vy * N[1] + vz * N[2];
    if (h <= 0) { y = floor; h = 0; if (vn < 0) { vx -= vn * N[0]; vy -= vn * N[1]; vz -= vn * N[2]; } }
    // its progress along the line
    { const q = L.at(m), r = L.at(m + 6), [qx, qy, qz] = unit(r[0] - q[0], r[1] - q[1], r[2] - q[2]); m += (x - q[0]) * qx + (y - q[1]) * qy + (z - q[2]) * qz; }
    const contact = clamp(1 - (h - 0.15) / 0.35, 0, 1), vl = vx * F[0] + vy * F[1] + vz * F[2], vs = vx * S[0] + vy * S[1] + vz * S[2], v = Math.hypot(vl, vs); top = Math.max(top, v);
    if (watch) watch(m, right, v, h);
    if (Math.abs(right) > half && !out) { out = { at: Math.round(m), over: 0 }; off.push(out); } if (out) { out.over = Math.max(out.over, Math.abs(right) - half); if (Math.abs(right) <= half) out = null; if (out && out.over > 40) break; }
    if (h > 0.5) { air = air || { at: Math.round(m), long: 0, high: 0 }; air.long = Math.round(m - air.at); air.high = Math.max(air.high, h); } else if (air) { flights.push(air); air = null; }
    if (m >= L.all) return { round: !off.length && flights.every((q) => q.high < BACK), time: t, top, off, flights, stood: false };
    if (v < 0.5) { still += STEP; if (still > 20) return { round: false, time: t, top, off, flights, stood: true }; } else still = 0;
    let ax = 0, ay = -G, az = 0;
    if (h < BACK) {
      const q = L.at(m), e = (x - q[0]) * S[0] + (y - q[1]) * S[1] + (z - q[2]) * S[2], pull = [-G * S[1], -G * F[1]], want = drive({ m, t, e, v, vl, vs, pull }), press = hold * v / 100 * contact;
      if (!(Array.isArray(want) && want.length === 2 && want.every(Number.isFinite))) throw new Error(`the rule asked for ${JSON.stringify(want)} at ${Math.round(m)} m: it gives [side, go] in m/s2`);
      const side = want[0] * contact, go = want[1] * contact;
      ax += S[0] * side + F[0] * go - N[0] * press; ay += S[1] * side + F[1] * go - N[1] * press; az += S[2] * side + F[2] * go - N[2] * press;
    }
    vx += ax * STEP; vy += ay * STEP; vz += az * STEP; x += vx * STEP; y += vy * STEP; z += vz * STEP;
  }
  if (air) flights.push(air);   // given up while it flew
  return { round: false, time: t, top, off, flights, stood: false };
}

module.exports = { lapOf };

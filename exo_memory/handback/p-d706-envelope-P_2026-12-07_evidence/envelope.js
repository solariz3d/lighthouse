'use strict';
// envelope.js (pane P, D706): his driving envelope and his ideal lap, the pure rules. The chair's 01:17:08Z and 01:20:15Z orders
// (librarian "19:1x"): the envelope is the fairness judge for car21b, keyed by GEARING, speed band and gear; a frame is in or out
// against the envelope of the gearing it ran. Rules here, data elsewhere: the runner (envelope-run.js) feeds his replays' frames.
//
// A frame, as the rules read it: { tt (s, continuous), x, y, z (m), v (km/h), air (wheels off the ground), gear, rpm, srMax (largest
// |slip ratio|), beta (deg), gas (0-1) }; kinematics() adds acc (m/s2, along the speed), course (deg/s, the velocity's heading rate,
// horizontal) and latg (g, v x course rate).

// the p-th percentile (0-100) by linear interpolation; NaN values ignored; the empty set is NaN
function pct(a, p) {
  const s = a.filter(Number.isFinite).sort((x, y) => x - y); const n = s.length;
  if (!n) return NaN; if (n === 1) return s[0];
  const r = (p / 100) * (n - 1), lo = Math.floor(r), hi = Math.ceil(r);
  return s[lo] + (s[hi] - s[lo]) * (r - lo);
}
function band(v, w) { return Number.isFinite(v) && v >= 0 ? Math.floor(v / w) * w : null; }

// a jump in position between two frames: more than jumpMin m, and more than 3x the distance the speed would cover
function isJump(p, q, jumpMin = 5) {
  const d = Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z); const dt = Math.abs(q.tt - p.tt);
  return d > Math.max(jumpMin, 3 * (Math.max(p.v, q.v) / 3.6) * dt);
}
function slope(xs, ys) {
  const n = xs.length; let mx = 0, my = 0; for (let i = 0; i < n; i++) { mx += xs[i]; my += ys[i]; } mx /= n; my /= n;
  let sxy = 0, sxx = 0; for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; }
  return sxx > 0 ? sxy / sxx : NaN;
}
// acc, course and latg per frame, each the least-squares slope over +-hw s. No reading (NaN) where the window, or +-airHold s around
// the frame, holds an airborne frame, runs off the record's ends, or spans a jump in position.
function kinematics(fr, dt, opts = {}) {
  const hw = opts.hw ?? 0.1, airHold = opts.airHold ?? 0.3, k = Math.max(1, Math.round(hw / dt)), ka = Math.max(1, Math.round(airHold / dt));
  const n = fr.length;
  // breaks: index i is a break when frame i-1 -> i is a jump; prefix counts for O(1) window tests
  const brk = new Array(n + 1).fill(0), air = new Array(n + 1).fill(0);
  for (let i = 0; i < n; i++) { brk[i + 1] = brk[i] + (i > 0 && isJump(fr[i - 1], fr[i]) ? 1 : 0); air[i + 1] = air[i] + (fr[i].air > 0 ? 1 : 0); }
  const hd = new Array(n).fill(NaN);
  for (let i = 1; i < n - 1; i++) hd[i] = Math.atan2(fr[i + 1].x - fr[i - 1].x, fr[i + 1].z - fr[i - 1].z);
  for (let i = 0; i < n; i++) {
    const q = fr[i]; q.acc = NaN; q.course = NaN; q.latg = NaN;
    const a = i - k - 1, b = i + k + 1; if (a < 0 || b >= n) continue;
    if (brk[b + 1] - brk[a + 1] > 0) continue;                                   // a jump between a and b
    const aa = Math.max(0, i - ka), ab = Math.min(n - 1, i + ka); if (air[ab + 1] - air[aa] > 0) continue;
    const ts = [], vs = [], hs = []; let prev = hd[i - k], off = 0;
    for (let j = i - k; j <= i + k; j++) { ts.push(fr[j].tt); vs.push(fr[j].v / 3.6);
      let h = hd[j] + off; while (h - prev > Math.PI) { h -= 2 * Math.PI; off -= 2 * Math.PI; } while (h - prev < -Math.PI) { h += 2 * Math.PI; off += 2 * Math.PI; } hs.push(h); prev = h; }
    q.acc = slope(ts, vs);
    // the course rate: the frames' own body-frame rate (cr, deg/s: yaw rate less slip rate, about the car's up) when they carry one, its
    // window mean; else the heading of the positions (a flat road only: on a banked or vertical section the plan heading is not the course)
    let w;
    if (q.cr !== undefined) { let sum = 0; for (let j = i - k; j <= i + k; j++) sum += fr[j].cr; w = (sum / (2 * k + 1)) * Math.PI / 180; }
    else w = slope(ts, hs);
    q.course = w * 180 / Math.PI; q.latg = (q.v / 3.6) * w / 9.81;
  }
  return fr;
}

// the gearing's signature: per gear, the median rpm per km/h on grip frames (on the ground, |slip ratio| at most srTol, vMin km/h and up)
function gearSignature(fr, opts = {}) {
  const minN = opts.minN ?? 50, vMin = opts.vMin ?? 30, srTol = opts.srTol ?? 0.03, rpmMin = opts.rpmMin ?? 500;
  const by = {};
  for (const q of fr) { if (!(q.gear >= 1) || !(q.v >= vMin) || q.air > 0 || !(Math.abs(q.srMax) <= srTol) || !(q.rpm > rpmMin)) continue; (by[q.gear] = by[q.gear] || []).push(q.rpm / q.v); }
  const s = {}; for (const g of Object.keys(by)) if (by[g].length >= minN) s[g] = pct(by[g], 50);
  return s;
}
// the same gearing: at least two shared gears, each within tol (relative)
function sameGearing(a, b, tol = 0.02) {
  const g = Object.keys(a).filter((k) => k in b); if (g.length < 2) return false;
  return g.every((k) => Math.abs(a[k] / b[k] - 1) <= tol);
}
// classes G1, G2, ... in order of first appearance; a signature with fewer than two gears gets none (null)
function classify(sigs, tol = 0.02) {
  const reps = []; return sigs.map((s) => {
    if (Object.keys(s).length < 2) return null;
    const i = reps.findIndex((r) => sameGearing(r, s, tol)); if (i >= 0) return 'G' + (i + 1);
    reps.push(s); return 'G' + reps.length;
  });
}

// the envelope: per gearing|speed band|gear, his hi-percentile acceleration, lo-percentile (braking), hi-percentile |course rate| and
// |lateral g|; per gearing|speed band|slip band (|beta| from slideMin, in betaW bands), the hi-percentile acceleration at full gas: the
// speed he keeps through a slide at that angle. A cell with fewer than minN frames is thin.
function buildEnvelope(frames, opts = {}) {
  const o = { width: 50, minN: 50, betaW: 10, hi: 99, lo: 1, slideMin: 10, fullGas: 0.9, brakeOn: 0.1, ...opts };
  const C = new Map(), S = new Map();
  for (const q of frames) {
    if (!q.gearing || !Number.isFinite(q.acc)) continue; const b = band(q.v, o.width); if (b === null) continue;
    const kc = `${q.gearing}|${b}|${q.gear}`; if (!C.has(kc)) C.set(kc, []); C.get(kc).push(q);
    if (Math.abs(q.beta) >= o.slideMin && q.gas >= o.fullGas) { const ks = `${q.gearing}|${b}|${band(Math.abs(q.beta), o.betaW)}`; if (!S.has(ks)) S.set(ks, []); S.get(ks).push(q); }
  }
  const cells = new Map(), slide = new Map();
  // the acceleration limit is read on his full-gas frames without brake, the braking limit on his braking frames (an impact at full gas
  // is not his braking); each needs minN frames of its own, else it is NaN (unknown)
  for (const [k, a] of C) {
    const ga = a.filter((q) => q.gas >= o.fullGas && !(q.brake >= o.brakeOn)).map((q) => q.acc), br = a.filter((q) => q.brake >= o.brakeOn).map((q) => q.acc);
    cells.set(k, { n: a.length, thin: a.length < o.minN, nAcc: ga.length, nBrake: br.length, accel: ga.length >= o.minN ? pct(ga, o.hi) : NaN, brake: br.length >= o.minN ? pct(br, o.lo) : NaN,
      course: pct(a.map((q) => Math.abs(q.course)), o.hi), latg: pct(a.map((q) => Math.abs(q.latg)), o.hi), accMax: ga.length ? Math.max(...ga) : NaN, brakeMax: br.length ? Math.min(...br) : NaN }); }
  for (const [k, a] of S) slide.set(k, { n: a.length, thin: a.length < o.minN, keep: pct(a.map((q) => q.acc), o.hi) });
  return { opts: o, cells, slide };
}
// the limits a frame breaks, by name; 'unseen' when its gearing is unknown or its cell (or its slide cell) is missing or thin
function check(f, env) {
  const o = env.opts; if (!f.gearing) return ['unseen'];
  const b = band(f.v, o.width); const c = b === null ? null : env.cells.get(`${f.gearing}|${b}|${f.gear}`);
  if (!c || c.thin) return ['unseen'];
  if (!Number.isFinite(f.acc)) return ['unread'];
  const out = [];
  if (f.acc > 0 && !Number.isFinite(c.accel)) out.push('unseen'); else if (f.acc > c.accel) out.push('accel');
  if (f.acc < 0 && !Number.isFinite(c.brake)) out.push('unseen'); else if (f.acc < c.brake) out.push('brake');
  if (Math.abs(f.course) > c.course) out.push('course');
  if (Math.abs(f.latg) > c.latg) out.push('latg');
  if (Math.abs(f.beta) >= o.slideMin) { const s = env.slide.get(`${f.gearing}|${b}|${band(Math.abs(f.beta), o.betaW)}`);
    if (!s || s.thin) out.push('unseen'); else if (f.acc > s.keep) out.push('slide'); }
  return [...new Set(out)];
}

// gates: { x, y, z, dx, dz } (a point on the layout and its horizontal direction). Times a forward pass crosses the gate's plane, by
// linear interpolation, within W m of the point sideways and H m vertically, never across a jump in position.
function crossings(fr, g, opts = {}) {
  const W = opts.W ?? 25, H = opts.H ?? 8; const L = Math.hypot(g.dx, g.dz), dx = g.dx / L, dz = g.dz / L; const out = [];
  for (let i = 1; i < fr.length; i++) {
    const p = fr[i - 1], q = fr[i]; const up = (p.x - g.x) * dx + (p.z - g.z) * dz, uq = (q.x - g.x) * dx + (q.z - g.z) * dz;
    if (!(up < 0 && uq >= 0) || isJump(p, q)) continue;
    const f = -up / (uq - up); const x = p.x + (q.x - p.x) * f, y = p.y + (q.y - p.y) * f, z = p.z + (q.z - p.z) * f;
    if (Math.abs((x - g.x) * dz - (z - g.z) * dx) > W || Math.abs(y - g.y) > H) continue;
    out.push(p.tt + (q.tt - p.tt) * f);
  }
  return out;
}
// sector traverses: each crossing of gate k followed next by a crossing of gate k+1 (the last gate leads to the first) within maxS s.
// valid when every frame between keeps within maxD m of the layout (off(q), the distance to it), its 95th percentile within p95 m, and
// no jump in position.
function traverses(fr, gates, off, opts = {}) {
  const maxD = opts.maxD ?? 12, p95 = opts.p95 ?? 8, maxS = opts.maxS ?? 60, G = gates.length;
  const ev = []; gates.forEach((g, k) => { for (const t of crossings(fr, g, opts)) ev.push({ k, t }); });
  ev.sort((a, b) => a.t - b.t);
  const out = [];
  for (let i = 0; i + 1 < ev.length; i++) {
    const a = ev[i], b = ev[i + 1]; if (b.k !== (a.k + 1) % G || b.t - a.t > maxS) continue;
    const inside = fr.filter((q) => q.tt >= a.t && q.tt <= b.t); const d = inside.map(off);
    let jump = false; for (let j = 1; j < inside.length; j++) if (isJump(inside[j - 1], inside[j])) { jump = true; break; }
    const valid = !jump && d.length > 0 && d.every((x) => x <= maxD) && pct(d, 95) <= p95;
    out.push({ k: a.k, t0: a.t, t1: b.t, time: b.t - a.t, valid, maxOff: Math.max(...d), p95Off: pct(d, 95) });
  }
  // carried: the same run goes on from this sector's end through the next sector, validly (a sector fast only by an exit speed the next
  // sector could not use is not his sector time)
  for (const x of out) x.carried = out.some((y) => y.k === (x.k + 1) % G && y.t0 === x.t1 && y.valid);
  return out;
}
// the ideal lap: per sector, the best valid and carried time (and its lap), summed; a sector with none fails loudly
function idealLap(T, G) {
  const sectors = []; for (let k = 0; k < G; k++) {
    const v = T.filter((x) => x.k === k && x.valid && x.carried); if (!v.length) throw new Error(`sector ${k + 1}: no valid time`);
    const best = v.reduce((m, x) => (x.time < m.time ? x : m)); sectors.push({ k, time: best.time, lap: best.lap });
  }
  return { time: sectors.reduce((s, x) => s + x.time, 0), sectors };
}
module.exports = { pct, band, isJump, kinematics, gearSignature, sameGearing, classify, buildEnvelope, check, crossings, traverses, idealLap };

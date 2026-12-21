// O's measures of the L393 test piece, read from the exported .glb only (own reader, glbread.js).
// Usage: node measure_o.js <file.glb>
// Vantage, different from A's measure.js / clearance.js:
//  - the helix axis is FITTED to the inside-edge vertices (least squares), not taken as the origin;
//  - grade is sampled every 1 cm by a vertical ray into the road triangles, seams found from the samples;
//  - lane width is cast as a line across the road (road edges), and again as the clear width between wall faces 0.3 m above the road;
//  - clearance is EXACT over the footprint: the most the piecewise-flat road rises above the wheel plane is at a road vertex inside
//    the footprint, a road edge crossing the footprint's edge, or a footprint corner, so all three are evaluated (no grid);
//  - the wheel plane is the least-squares plane through the four contact points (wheelbase 3.43, track 1.8).
'use strict';
const { readGlb } = require('./glbread.js');
const file = process.argv[2];
const g = readGlb(file);
const out = [];
const log = (...a) => { const s = a.join(' '); out.push(s); console.log(s); };

const WB = 3.43, TRACK = 1.8;
const BOX = { len: 3.0, wid: 2.0 }, BODY = { len: 5.60, wid: 2.36 };

// ---------- triangles ----------
function triList(meshes) {
  const T = [];
  for (const m of meshes) {
    const p = m.positions;
    for (let i = 0; i < m.tris.length; i += 3) {
      const a = m.tris[i] * 3, b = m.tris[i + 1] * 3, c = m.tris[i + 2] * 3;
      T.push({ mesh: m.name, a: [p[a], p[a + 1], p[a + 2]], b: [p[b], p[b + 1], p[b + 2]], c: [p[c], p[c + 1], p[c + 2]] });
    }
  }
  return T;
}
const roadMeshes = g.meshes.filter(m => m.name.startsWith('1ROAD_'));
const wallMeshes = g.meshes.filter(m => m.name.startsWith('1WALL_'));
const road = triList(roadMeshes), walls = triList(wallMeshes);

// grid over XZ for the vertical ray
const CELL = 1.0, grid = new Map();
const key = (i, j) => i * 100003 + j;
for (const t of road) {
  const x0 = Math.floor(Math.min(t.a[0], t.b[0], t.c[0]) / CELL), x1 = Math.floor(Math.max(t.a[0], t.b[0], t.c[0]) / CELL);
  const z0 = Math.floor(Math.min(t.a[2], t.b[2], t.c[2]) / CELL), z1 = Math.floor(Math.max(t.a[2], t.b[2], t.c[2]) / CELL);
  for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const k = key(i, j); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(t); }
}
function hits(x, z) {
  const L = grid.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) || [];
  const H = [];
  for (const t of L) {
    const [ax, , az] = t.a, [bx, , bz] = t.b, [cx, , cz] = t.c;
    const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
    if (Math.abs(d) < 1e-12) continue;
    const l1 = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d;
    const l2 = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d;
    const l3 = 1 - l1 - l2, e = -1e-9;
    if (l1 >= e && l2 >= e && l3 >= e) H.push({ y: l1 * t.a[1] + l2 * t.b[1] + l3 * t.c[1], t });
  }
  return H;
}
// the surface the car is on: the topmost road hit no more than `up` above the reference height (0.1 m along the 1 cm profile;
// 0.5 m, the box's own height, for the wheels and the footprint, since an uphill wheel sits 0.21 m over the centre at 12%)
// (the pad runs on under the ramp and the helix, so "nearest" would stay on the pad)
function heightNear(x, z, ref, up = 0.1) {
  const H = hits(x, z).filter(h => h.y <= ref + up);
  if (!H.length) return NaN;
  return Math.max(...H.map(h => h.y));
}

// ---------- helix axis, fitted ----------
const helix = g.meshes.find(m => m.name === '1ROAD_helix');
function fitCircle(pts) { // Kasa fit: x^2+z^2 + D x + E z + F = 0
  let S = Array.from({ length: 3 }, () => [0, 0, 0, 0]);
  for (const [x, z] of pts) { const r = [x, z, 1], b = -(x * x + z * z); for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) S[i][j] += r[i] * r[j]; S[i][3] += r[i] * b; } }
  for (let i = 0; i < 3; i++) { let p = i; for (let k = i + 1; k < 3; k++) if (Math.abs(S[k][i]) > Math.abs(S[p][i])) p = k; [S[i], S[p]] = [S[p], S[i]]; for (let k = 0; k < 3; k++) if (k !== i) { const f = S[k][i] / S[i][i]; for (let j = i; j < 4; j++) S[k][j] -= f * S[i][j]; } }
  const D = S[0][3] / S[0][0], E = S[1][3] / S[1][1], F = S[2][3] / S[2][2];
  const cx = -D / 2, cz = -E / 2; return { cx, cz, r: Math.sqrt(cx * cx + cz * cz - F) };
}
let rads = [];
{ const p = helix.positions; for (let k = 0; k < p.length; k += 3) rads.push([p[k], p[k + 2]]); }
const rmin0 = Math.min(...rads.map(([x, z]) => Math.hypot(x, z))), rmax0 = Math.max(...rads.map(([x, z]) => Math.hypot(x, z)));
const inner = fitCircle(rads.filter(([x, z]) => Math.hypot(x, z) < rmin0 + 0.3));
const outer = fitCircle(rads.filter(([x, z]) => Math.hypot(x, z) > rmax0 - 0.3));
log(`helix axis, fitted to the inside-edge vertices: (${inner.cx.toFixed(5)}, ${inner.cz.toFixed(5)}) r ${inner.r.toFixed(5)}; outside edge: (${outer.cx.toFixed(5)}, ${outer.cz.toFixed(5)}) r ${outer.r.toFixed(5)}`);
const AX = inner.cx, AZ = inner.cz;

// ---------- boundary edges per mesh group ----------
const q = v => v.map(c => Math.round(c * 1000)).join(',');
function boundary(tris) {
  const E = new Map();
  for (const t of tris) { const V = [t.a, t.b, t.c]; for (let i = 0; i < 3; i++) { const u = V[i], w = V[(i + 1) % 3]; const ku = q(u), kw = q(w); const k = ku < kw ? ku + '|' + kw : kw + '|' + ku; if (!E.has(k)) E.set(k, { u, w, n: 0, mesh: t.mesh }); E.get(k).n++; } }
  return [...E.values()];
}

// ---------- routes: centre lines in XZ ----------
// Ramp: the ramp mesh's lane is found from its own vertices (z extent), the run axis is x.
const rampM = g.meshes.find(m => m.name === '1ROAD_ramp');
let rz0 = 1e9, rz1 = -1e9, rx0 = 1e9, rx1 = -1e9;
{ const p = rampM.positions; for (let k = 0; k < p.length; k += 3) { rz0 = Math.min(rz0, p[k + 2]); rz1 = Math.max(rz1, p[k + 2]); rx0 = Math.min(rx0, p[k]); rx1 = Math.max(rx1, p[k]); } }
const rampZ = (rz0 + rz1) / 2;
const rampRoute = { name: 'ramp', start: [rx0 - 5, rampZ], len: (rx1 - rx0) + 10, at(s) { return { p: [rx0 - 5 + s, rampZ], t: [1, 0] }; } };
// Helix route: entry straight (along -z at x = axis + rc), the arc about the fitted axis, exit straight (along -x).
const rc = (inner.r + outer.r) / 2;
const entryM = g.meshes.find(m => m.name === '1ROAD_helix_entry');
let ez1 = -1e9; { const p = entryM.positions; for (let k = 0; k < p.length; k += 3) ez1 = Math.max(ez1, p[k + 2]); }
const pre = (ez1 - AZ) + 5; // start 5 m before the entry's far end (A's frame: seams at 5 m)
const arcL = rc * Math.PI / 2;
const helixRoute = {
  name: 'helix', len: pre + arcL + 4 + 5 + 4,
  at(s) {
    if (s <= pre) return { p: [AX + rc, AZ + pre - s], t: [0, -1] };
    if (s <= pre + arcL) { const th = (s - pre) / rc; return { p: [AX + rc * Math.cos(th), AZ - rc * Math.sin(th)], t: [-Math.sin(th), -Math.cos(th)] }; }
    const u = s - pre - arcL; return { p: [AX - u, AZ - rc], t: [-1, 0] };
  },
};
log(`helix centre-line radius ${rc.toFixed(4)} m; arc ${arcL.toFixed(4)} m; route starts ${pre.toFixed(3)} m before the arc`);

// ---------- 1. grade along the centre line ----------
function profile(R, ds = 0.01) {
  const P = []; let ref = heightNear(...R.at(0).p, 0);
  for (let s = 0; s <= R.len + 1e-9; s += ds) { const y = heightNear(...R.at(s).p, ref); P.push({ s, y }); if (!isNaN(y)) ref = y; }
  return P;
}
function gradeReport(R) {
  const P = profile(R);
  let gmax = 0, gmaxAt = 0, missing = 0;
  const G = [];
  for (let i = 1; i < P.length; i++) { if (isNaN(P[i].y) || isNaN(P[i - 1].y)) { missing++; continue; } const gr = (P[i].y - P[i - 1].y) / (P[i].s - P[i - 1].s); G.push({ s: (P[i].s + P[i - 1].s) / 2, g: gr }); if (Math.abs(gr) > gmax) { gmax = Math.abs(gr); gmaxAt = P[i].s; } }
  // seams: where the 1 cm grade differs from the grade 0.5 m earlier by > 1% of grade, merged
  const seams = [];
  const gAt = s => { let best = G[0]; for (const x of G) if (Math.abs(x.s - s) < Math.abs(best.s - s)) best = x; return best.g; };
  const mean = (a, b) => { const S = G.filter(x => x.s >= a && x.s <= b); return S.reduce((u, x) => u + x.g, 0) / S.length; };
  for (let i = 1; i < G.length; i++) if (Math.abs(G[i].g - G[i - 1].g) > 0.01) { if (!seams.length || G[i].s - seams[seams.length - 1] > 0.5) seams.push(G[i].s); }
  log(`\n[${R.name}] centre-line grade, 1 cm samples: max ${(gmax * 100).toFixed(4)}% at s=${gmaxAt.toFixed(2)} m; samples with no road under the centre: ${missing}`);
  for (const s of seams) { const before = mean(s - 1.5, s - 0.3), after = mean(s + 0.3, s + 1.5); log(`  seam at s=${s.toFixed(2)} m: ${(before * 100).toFixed(3)}% -> ${(after * 100).toFixed(3)}%, change ${(Math.abs(after - before) * 100).toFixed(3)}%`); }
  // grade change within one wheelbase, from the profile: slope rear-half vs front-half of a car centred at s
  let wbMax = 0, wbAt = 0;
  const yAt = s => { const i = Math.round(s / 0.01); return P[i] ? P[i].y : NaN; };
  for (let s = WB; s <= R.len - WB; s += 0.01) { const gr = (yAt(s) - yAt(s - WB)) / WB, gf = (yAt(s + WB) - yAt(s)) / WB; const d = Math.abs(gf - gr); if (d > wbMax) { wbMax = d; wbAt = s; } }
  log(`  most change between the mean grade of one wheelbase and the next: ${(wbMax * 100).toFixed(4)}% at s=${wbAt.toFixed(2)} m`);
  const rise = P.filter(x => !isNaN(x.y)); log(`  rise along the route: ${(rise[rise.length - 1].y - rise[0].y).toFixed(4)} m`);
  return { P, seams };
}
const rampG = gradeReport(rampRoute);
const helixG = gradeReport(helixRoute);
// the helix edges' grade (inside and outside edge lines)
for (const [nm, rr] of [['inside edge', inner.r + 0.001], ['outside edge', outer.r - 0.01]]) {
  let gm = 0, prev = null;
  for (let th = 0.0005; th < Math.PI / 2 - 0.0005; th += 0.0005) { const x = AX + rr * Math.cos(th), z = AZ - rr * Math.sin(th); const y = heightNear(x, z, prev ? prev.y : 0.3); if (prev && !isNaN(y)) gm = Math.max(gm, Math.abs(y - prev.y) / (rr * 0.0005)); prev = { y }; }
  log(`  helix ${nm} (r=${rr.toFixed(3)}): grade at most ${(gm * 100).toFixed(3)}%`);
}

// ---------- 1b. inside radius, lane width ----------
const helixB = boundary(road.filter(t => t.mesh === '1ROAD_helix'));
function segDist(px, pz, u, w) { const dx = w[0] - u[0], dz = w[2] - u[2]; let t = ((px - u[0]) * dx + (pz - u[2]) * dz) / (dx * dx + dz * dz); t = Math.max(0, Math.min(1, t)); return Math.hypot(u[0] + t * dx - px, u[2] + t * dz - pz); }
let rIn = 1e9; for (const e of helixB.filter(e => e.n === 1)) rIn = Math.min(rIn, segDist(AX, AZ, e.u, e.w));
log(`\n[radius] helix road's least distance from the fitted axis to any boundary edge (chord middles included): ${rIn.toFixed(5)} m`);
// a line across the road: crossing points with road boundary edges (XZ), nearest each side of the centre
function crossings(B, o, d) { // line o + t d
  const C = [];
  for (const e of B) { const ex = e.w[0] - e.u[0], ez = e.w[2] - e.u[2]; const den = d[0] * ez - d[1] * ex; if (Math.abs(den) < 1e-12) continue; const t = ((e.u[0] - o[0]) * ez - (e.u[2] - o[1]) * ex) / den; const v = ((e.u[0] - o[0]) * d[1] - (e.u[2] - o[1]) * d[0]) / den; if (v >= -1e-9 && v <= 1 + 1e-9) C.push(t); }
  return C;
}
function laneAcross(Bedges, R, s0, s1, step) {
  let w = 1e9, at = 0;
  for (let s = s0; s <= s1; s += step) { const { p, t } = R.at(s); const n = [-t[1], t[0]]; const C = crossings(Bedges, p, n); const L = Math.max(...C.filter(c => c < 0)), Rr = Math.min(...C.filter(c => c > 0)); if (isFinite(L) && isFinite(Rr) && Rr - L < w) { w = Rr - L; at = s; } }
  return { w, at };
}
const rampB = boundary(road.filter(t => t.mesh === '1ROAD_ramp')).filter(e => e.n === 1);
const entryB = boundary(road.filter(t => t.mesh === '1ROAD_helix_entry')).filter(e => e.n === 1);
const exitB = boundary(road.filter(t => t.mesh === '1ROAD_helix_exit')).filter(e => e.n === 1);
const lr = laneAcross(rampB, rampRoute, 5.01, 33.99, 0.05);
const le = laneAcross(entryB, helixRoute, pre - (ez1 - AZ) + 0.01, pre - 0.01, 0.05);
const lh = laneAcross(helixB.filter(e => e.n === 1), helixRoute, pre + 0.01, pre + arcL - 0.01, 0.005);
const lx = laneAcross(exitB, helixRoute, pre + arcL + 0.01, pre + arcL + 3.99, 0.05);
log(`[lane, road edge to road edge] ramp ${lr.w.toFixed(4)} (s=${lr.at.toFixed(2)}), helix entry ${le.w.toFixed(4)}, helix ${lh.w.toFixed(4)} (s=${lh.at.toFixed(3)}), helix exit ${lx.w.toFixed(4)} m`);
// clear width between walls, 0.3 m over the road: wall triangles cut by the horizontal line across the route
function wallClear(R, s0, s1, step) {
  let w = 1e9, at = 0;
  for (let s = s0; s <= s1; s += step) {
    const { p, t } = R.at(s); const y = heightNear(p[0], p[1], 1) + 0.3; const n = [-t[1], t[0]];
    const C = [];
    for (const tr of walls) { // intersect segment o + u n (u in [-8,8]) at height y with the triangle
      const o = [p[0], y, p[1]], d = [n[0], 0, n[1]];
      const e1 = tr.b.map((v, i) => v - tr.a[i]), e2 = tr.c.map((v, i) => v - tr.a[i]);
      const h = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]];
      const a = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2]; if (Math.abs(a) < 1e-12) continue;
      const f = 1 / a, sv = o.map((v, i) => v - tr.a[i]); const uu = f * (sv[0] * h[0] + sv[1] * h[1] + sv[2] * h[2]); if (uu < -1e-9 || uu > 1 + 1e-9) continue;
      const qv = [sv[1] * e1[2] - sv[2] * e1[1], sv[2] * e1[0] - sv[0] * e1[2], sv[0] * e1[1] - sv[1] * e1[0]]; const vv = f * (d[0] * qv[0] + d[1] * qv[1] + d[2] * qv[2]); if (vv < -1e-9 || uu + vv > 1 + 1e-9) continue;
      const tt = f * (e2[0] * qv[0] + e2[1] * qv[1] + e2[2] * qv[2]); if (Math.abs(tt) < 8) C.push(tt);
    }
    const L = Math.max(...C.filter(c => c < 0)), Rr = Math.min(...C.filter(c => c > 0));
    if (isFinite(L) && isFinite(Rr) && Rr - L < w) { w = Rr - L; at = s; }
  }
  return { w, at };
}
const wr = wallClear(rampRoute, 5.5, 33.5, 0.25), wh = wallClear(helixRoute, pre - 3.9, pre + arcL + 3.9, 0.05);
log(`[lane, wall face to wall face 0.3 m over the road] ramp ${wr.w.toFixed(4)} m (s=${wr.at.toFixed(2)}), helix route ${wh.w.toFixed(4)} m (s=${wh.at.toFixed(2)})`);

// ---------- 2. clearance, exact over the footprint ----------
function rot(t, deg) { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [t[0] * c - t[1] * s, t[0] * s + t[1] * c]; }
const roadEdgesAll = boundary(road).map(e => e); // every edge (interior too)
function riseUnder(R, s, drift, ref) {
  const { p, t } = R.at(s); const f = rot(t, drift), l = [-f[1], f[0]];
  const W = (a, b) => [p[0] + a * f[0] + b * l[0], p[1] + a * f[1] + b * l[1]];
  const y0 = heightNear(p[0], p[1], ref);
  const wh = [[WB / 2, TRACK / 2], [WB / 2, -TRACK / 2], [-WB / 2, TRACK / 2], [-WB / 2, -TRACK / 2]].map(([a, b]) => heightNear(...W(a, b), y0, 0.5));
  if (wh.some(isNaN)) return null;
  // least-squares plane in car coordinates over the symmetric rectangle
  const m = wh.reduce((u, v) => u + v, 0) / 4;
  const ga = ((wh[0] + wh[1]) - (wh[2] + wh[3])) / (2 * WB), gb = ((wh[0] + wh[2]) - (wh[1] + wh[3])) / (2 * TRACK);
  const plane = (a, b) => m + ga * a + gb * b;
  const res = {};
  for (const [nm, F] of [['box', BOX], ['body', BODY]]) {
    const hl = F.len / 2, hw = F.wid / 2;
    const corners = [[hl, hw], [hl, -hw], [-hl, -hw], [-hl, hw]];
    const cand = corners.slice();
    // road vertices and road edges near the footprint
    const toCar = (x, z) => { const dx = x - p[0], dz = z - p[1]; return [dx * f[0] + dz * f[1], dx * l[0] + dz * l[1]]; };
    for (const e of roadEdgesAll) {
      const [ua, ub] = toCar(e.u[0], e.u[2]), [wa, wb] = toCar(e.w[0], e.w[2]);
      if (Math.min(ua, wa) > hl + 1 || Math.max(ua, wa) < -hl - 1 || Math.min(ub, wb) > hw + 1 || Math.max(ub, wb) < -hw - 1) continue;
      for (const [a, b] of [[ua, ub], [wa, wb]]) if (Math.abs(a) <= hl && Math.abs(b) <= hw) cand.push([a, b]);
      for (let i = 0; i < 4; i++) { // edge vs footprint side
        const [c1a, c1b] = corners[i], [c2a, c2b] = corners[(i + 1) % 4];
        const d1 = [wa - ua, wb - ub], d2 = [c2a - c1a, c2b - c1b]; const den = d1[0] * d2[1] - d1[1] * d2[0]; if (Math.abs(den) < 1e-12) continue;
        const tt = ((c1a - ua) * d2[1] - (c1b - ub) * d2[0]) / den, vv = ((c1a - ua) * d1[1] - (c1b - ub) * d1[0]) / den;
        if (tt >= 0 && tt <= 1 && vv >= 0 && vv <= 1) cand.push([ua + tt * d1[0], ub + tt * d1[1]]);
      }
    }
    let best = -1e9, bestAt = null;
    for (const [a, b] of cand) { const [x, z] = W(a, b); const y = heightNear(x, z, plane(a, b), 0.5); if (isNaN(y)) continue; const r = y - plane(a, b); if (r > best) { best = r; bestAt = [a, b]; } }
    res[nm] = best; res[nm + 'At'] = bestAt;
  }
  res.y0 = y0; return res;
}
if (process.env.POSE) { const [rn, ss, dd] = process.env.POSE.split(','); const R = rn === 'ramp' ? rampRoute : helixRoute, G = rn === 'ramp' ? rampG : helixG; const r = riseUnder(R, +ss, +dd, G.P[Math.round(+ss / 0.01)].y); const { p, t } = R.at(+ss); console.log('POSE', p, t, JSON.stringify(r)); const f = rot(t, +dd); const [a, b] = r.boxAt; const x = p[0] + a * f[0] - b * f[1], z = p[1] + a * f[1] + b * f[0]; console.log('at', x, z, hits(x, z).map(h => h.t.mesh + ':' + h.y.toFixed(4))); process.exit(0); }
function clearanceTable(R, G, drifts) {
  log(`\n[clearance ${R.name}] rise of the road above the wheel plane, max within 2.5 m of each seam (exact over the footprint), in mm`);
  for (const sm of G.seams) {
    const row = [];
    for (const d of drifts) {
      let bx = -1e9, bd = -1e9, ref = NaN;
      for (let s = sm - 2.5; s <= sm + 2.5; s += 0.01) { const r = riseUnder(R, s, d, isNaN(ref) ? G.P[Math.round(s / 0.01)].y : ref); if (!r) continue; ref = r.y0; bx = Math.max(bx, r.box); bd = Math.max(bd, r.body); }
      row.push(`${d}°: box ${(bx * 1000).toFixed(1)} body ${(bd * 1000).toFixed(1)}`);
    }
    log(`  seam s=${sm.toFixed(2)}  ` + row.join(' | '));
  }
  // whole route
  for (const d of drifts) { let bx = -1e9, at = 0; for (let s = 3; s <= R.len - 3; s += 0.02) { const r = riseUnder(R, s, d, G.P[Math.round(s / 0.01)].y); if (r && r.box > bx) { bx = r.box; at = s; } } log(`  whole route, drift ${d}°: box rise at most ${(bx * 1000).toFixed(1)} mm at s=${at.toFixed(2)}`); }
}
clearanceTable(rampRoute, rampG, [0, 30, 60, -30, -60]);
clearanceTable(helixRoute, helixG, [0, 30, 60, -30, -60]);

// ---------- 3. gaps, overlaps, normals ----------
log('\n[surface]');
const allB = boundary(road).filter(e => e.n === 1);
const nonManifold = boundary(road).filter(e => e.n > 2).length;
log(`road boundary edges (used by one triangle, welded across meshes at 1 mm): ${allB.length}; edges used by more than two triangles: ${nonManifold}`);
// each boundary edge: is it covered by a collinear boundary edge of another road mesh (an unwelded seam), or by a wall face, or open?
function ptTri(pt, t) { // distance from point to triangle (3D)
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const ab = sub(t.b, t.a), ac = sub(t.c, t.a), ap = sub(pt, t.a);
  const d1 = dot(ab, ap), d2 = dot(ac, ap); if (d1 <= 0 && d2 <= 0) return Math.hypot(...ap);
  const bp = sub(pt, t.b), d3 = dot(ab, bp), d4 = dot(ac, bp); if (d3 >= 0 && d4 <= d3) return Math.hypot(...bp);
  const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); return Math.hypot(...sub(pt, t.a.map((x, i) => x + v * ab[i]))); }
  const cp = sub(pt, t.c), d5 = dot(ab, cp), d6 = dot(ac, cp); if (d6 >= 0 && d5 <= d6) return Math.hypot(...cp);
  const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); return Math.hypot(...sub(pt, t.a.map((x, i) => x + w * ac[i]))); }
  const va = d3 * d6 - d5 * d4; if (va <= 0 && (d4 - d3) >= 0 && (d5 - d6) >= 0) { const w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); return Math.hypot(...sub(pt, t.b.map((x, i) => x + w * (t.c[i] - t.b[i])))); }
  const den = 1 / (va + vb + vc), v = vb * den, w = vc * den; return Math.hypot(...sub(pt, t.a.map((x, i) => x + ab[i] * v + ac[i] * w)));
}
let open = 0, openLen = 0, seamLen = 0, wallLen = 0, tot = 0; const openList = [];
for (const e of allB) {
  const L = Math.hypot(e.w[0] - e.u[0], e.w[1] - e.u[1], e.w[2] - e.u[2]); tot += L;
  const N = Math.max(2, Math.ceil(L / 0.1));
  let allCovered = true, byRoad = true;
  for (let i = 0; i <= N; i++) {
    const pt = e.u.map((v, k) => v + (e.w[k] - v) * i / N);
    // other road triangles within 1 mm (not the edge's own triangle): an unwelded neighbour
    let r = false; for (const h of hits(pt[0], pt[2])) if (h.t.mesh !== e.mesh && Math.abs(h.y - pt[1]) < 0.001) { r = true; break; }
    if (!r) { byRoad = false; let wcov = false; for (const t of walls) if (ptTri(pt, t) < 0.002) { wcov = true; break; } if (!wcov) { allCovered = false; break; } }
  }
  if (!allCovered) { open++; openLen += L; if (openList.length < 10) openList.push(`${e.mesh} ${q(e.u)} -> ${q(e.w)}`); }
  else if (byRoad) seamLen += L; else wallLen += L;
}
log(`boundary length ${tot.toFixed(2)} m: met by another road mesh at the same height ${seamLen.toFixed(2)} m; met by a wall face ${wallLen.toFixed(2)} m; open ${openLen.toFixed(2)} m in ${open} edges`);
openList.forEach(s => log('  open: ' + s));
// normals and degenerate triangles
const per = {};
for (const t of road) { const ab = t.b.map((v, i) => v - t.a[i]), ac = t.c.map((v, i) => v - t.a[i]); const n = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]]; const A = Math.hypot(...n) / 2; per[t.mesh] = per[t.mesh] || { n: 0, down: 0, degen: 0, minNy: 1 }; const P = per[t.mesh]; P.n++; if (A < 1e-8) { P.degen++; continue; } const ny = n[1] / (2 * A); if (ny <= 0) P.down++; P.minNy = Math.min(P.minNy, ny); }
for (const [k, v] of Object.entries(per)) log(`  ${k}: ${v.n} tris, facing down ${v.down}, degenerate ${v.degen}, least normal-y ${v.minNy.toFixed(5)}`);
// stacked / overlapping road: points where the vertical ray meets more than one road triangle at different places
let multi = 0, close = 0, samples = 0, minSep = 1e9, sepAt = null;
for (let x = -80.0 + 0.137; x < 30; x += 0.25) for (let z = -30 + 0.091; z < 40; z += 0.25) {
  samples++; const H = hits(x, z); if (H.length < 2) continue;
  const ys = [...new Set(H.map(h => h.y.toFixed(5)))].map(Number).sort((a, b) => a - b); if (ys.length < 2) continue;
  multi++; for (let i = 1; i < ys.length; i++) { const d = ys[i] - ys[i - 1]; if (d < minSep) { minSep = d; sepAt = [x, z, ys[i - 1], ys[i]]; } if (d < 0.5) close++; }
}
log(`stacked road (0.25 m grid, ${samples} points): ${multi} points meet two road surfaces at different heights; least separation ${minSep === 1e9 ? '-' : minSep.toFixed(4) + ' m at ' + sepAt.map(v => v.toFixed(3)).join(',')}; points with two surfaces under 0.5 m apart: ${close}`);

require('fs').writeFileSync(process.argv[3] || 'measure_o.out.txt', out.join('\n') + '\n');

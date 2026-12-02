// acrays.js: does Assetto Corsa load this AI line, or crash on it? The check AC itself makes as it loads ai/fast_lane.ai, replayed against the meshes the export
// writes as physics surfaces.
//
//   acNormalsCheck(points, scene) -> { ok, crash }   points: the line's positions as written (float32 [x, y, z]); scene: the scene the kn5 is written from
//
// WHAT AC DOES (AISpline::calculateNormals, read from its compiled code: acs.exe 1.16, the function at 0x1402A5E10, and its constants; AC's source is not ours).
// One pass over the points, i = 0 .. n-1, with `prev` starting as the LAST point:
//   side   = (-dz, 0, dx) / hypot(dx, dz), d = P[i] - prev: level, square to the step from prev in plan
//   centre: a ray from P[i] + (0, 2, 0) straight down, at most 100 m. If it hits no physics surface the point is skipped, and prev is NOT moved on.
//   sign   = the sign of the plan cross (P[i] - prev) x (P[i+1] - P[i]) (next wraps to point 0): -1, 0 or +1
//   two side rays, from P[i] +/- 0.6 * sign * side + (0, 2, 0), straight down, at most 100 m. AC reads both hits WITHOUT checking them: a side ray that hits
//   no physics surface crashes the game as the track loads (an access violation reading 0x90; both crash dumps on record die at that instruction).
//   then prev = P[i].
// So a line crashes AC when, at a point whose centre ray hits, a ray 0.6 m to either side finds nothing below it. An OPEN line's first point is the plain case:
// its prev is the far end of the line, so its side is skewed, and one side ray falls off the road's first row (the 2026-12-02 crash, at point 0).
//
// WHAT IS NOT KNOWN, AND HOW THE CHECK STAYS ON THE SAFE SIDE. Which meshes AC's ray sees (every mesh named digit + surface key, or only the keys it defines), and
// whether it sees a surface from behind, are not in what was read. The check runs AC's pass under each of the four readings (physics: the export's road and grip
// surfaces only, or every digit-prefixed mesh; back faces seen or not) and refuses the line if ANY of them crashes. Within a reading a centre ray within
// EDGE_M of a surface counts as a hit (so its side rays are checked), and a side ray counts as a hit only EDGE_M inside one.
'use strict';

const RAY_UP_M = 2, RAY_LEN_M = 100, SIDE_M = 0.6;   // AC's constants, read from the compiled code (0x1404A6864, 0x1404ABB78, 0x1404ADA58)
const EDGE_M = 0.01;                                  // the doubt kept at an edge, either way (see above)
const CELL_M = 4;                                     // the plan grid the triangles are filed in
const NARROW = /^1(?:ROAD|GRIP\d{3})_/, WIDE = /^\d+[A-Z]/;

const f = Math.fround;

/** Every triangle of the scene's meshes whose name passes `re`, in world space: { a, b, c (plan + height), up (its normal faces up) }. */
function trianglesOf(scene, re) {
  const out = [];
  const mul = (A, B) => { const C = new Array(16); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { let s = 0; for (let k = 0; k < 4; k++) s += A[k * 4 + r] * B[c * 4 + k]; C[c * 4 + r] = s; } return C; };
  const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  (function walk(node, M) {
    const here = node.matrix ? mul(M, Array.from(node.matrix)) : M;
    if (node.type === 'mesh' && re.test(node.name || '')) {
      const P = node.positions, N = node.normals, X = node.indices, at = (i) => [P[i * 3] * here[0] + P[i * 3 + 1] * here[4] + P[i * 3 + 2] * here[8] + here[12], P[i * 3] * here[1] + P[i * 3 + 1] * here[5] + P[i * 3 + 2] * here[9] + here[13], P[i * 3] * here[2] + P[i * 3 + 1] * here[6] + P[i * 3 + 2] * here[10] + here[14]];
      const ny = (i) => (N ? N[i * 3] * here[1] + N[i * 3 + 1] * here[5] + N[i * 3 + 2] * here[9] : 0);
      for (let t = 0; t + 2 < X.length; t += 3) {
        const a = at(X[t]), b = at(X[t + 1]), c = at(X[t + 2]);
        // facing: the vertex normals' up where the mesh has them, else the winding's
        const wn = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
        const up = N ? ny(X[t]) + ny(X[t + 1]) + ny(X[t + 2]) > 0 : wn > 0;
        out.push({ a, b, c, up });
      }
    }
    for (const k of node.children || []) walk(k, here);
  })(scene.root || scene, I);
  return out;
}

/** The triangles filed by plan cell. */
function gridOf(tris) {
  const g = new Map(), key = (i, j) => i * 1000003 + j;
  tris.forEach((t, n) => {
    const x0 = Math.floor((Math.min(t.a[0], t.b[0], t.c[0]) - EDGE_M) / CELL_M), x1 = Math.floor((Math.max(t.a[0], t.b[0], t.c[0]) + EDGE_M) / CELL_M);
    const z0 = Math.floor((Math.min(t.a[2], t.b[2], t.c[2]) - EDGE_M) / CELL_M), z1 = Math.floor((Math.max(t.a[2], t.b[2], t.c[2]) + EDGE_M) / CELL_M);
    for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const k = key(i, j); let l = g.get(k); if (!l) g.set(k, (l = [])); l.push(n); }
  });
  return { tris, at: (x, z) => g.get(key(Math.floor(x / CELL_M), Math.floor(z / CELL_M))) || [] };
}

/** Does a ray at plan (x, z) from height y0 straight down, at most RAY_LEN_M, meet a triangle whose plan holds (x, z) (edges included), at a height within [lo, hi] of the ray? */
function meets(G, x, y0, z, backs, slack) {
  for (const n of G.at(x, z)) {
    const t = G.tris[n]; if (!backs && !t.up) continue;
    const { a, b, c } = t, area = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]);
    if (Math.abs(area) < 1e-12) continue;   // a triangle standing on its edge has no inside a vertical ray can meet
    const w1 = ((b[0] - x) * (c[2] - z) - (c[0] - x) * (b[2] - z)) / area, w2 = ((c[0] - x) * (a[2] - z) - (a[0] - x) * (c[2] - z)) / area, w3 = 1 - w1 - w2;
    if (w1 < -1e-9 || w2 < -1e-9 || w3 < -1e-9) continue;
    const y = w1 * a[1] + w2 * b[1] + w3 * c[1];
    if (y <= y0 + slack && y >= y0 - RAY_LEN_M - slack) return true;
  }
  return false;
}
/**
 * Does the ray at (x, z) meet a surface? Loose (a centre ray): yes if one is met anywhere within EDGE_M of it, and within EDGE_M past either end. Else (a side
 * ray): only if it is met at (x, z) AND EDGE_M away from it each way, within EDGE_M short of either end, so a ray on the edge of the road counts as a miss.
 */
function rayHits(G, x, y0, z, loose, backs) {
  const around = [[0, 0], [EDGE_M, 0], [-EDGE_M, 0], [0, EDGE_M], [0, -EDGE_M]];
  return loose ? around.some(([dx, dz]) => meets(G, x + dx, y0, z + dz, backs, EDGE_M)) : around.every(([dx, dz]) => meets(G, x + dx, y0, z + dz, backs, -EDGE_M));
}

/** AC's pass over the line under one reading: null if it loads, else the point and the side ray it crashes on. */
function replay(points, G, backs) {
  const n = points.length; let prev = points[n - 1];
  for (let i = 0; i < n; i++) {
    const p = points[i], nx = points[(i + 1) % n], y0 = f(p[1] + RAY_UP_M);
    if (!rayHits(G, p[0], y0, p[2], true, backs)) continue;   // AC skips the point, and keeps its prev
    const dx = f(p[0] - prev[0]), dz = f(p[2] - prev[2]), l = Math.hypot(dx, dz), side = l > 0 ? [-dz / l, dx / l] : [dx, 0];
    const cr = dx * (nx[2] - p[2]) - (nx[0] - p[0]) * dz, sign = cr > 0 ? 1 : cr < 0 ? -1 : 0;
    for (const k of [1, -1]) {
      const x = p[0] + k * SIDE_M * sign * side[0], z = p[2] + k * SIDE_M * sign * side[1];
      if (!rayHits(G, x, y0, z, false, backs)) return { point: i, side: k, at: [x, z] };
    }
    prev = p;
  }
  return null;
}

/** Would AC load this line over this scene? { ok, crash: null | { point, side, at, reading } } under the four readings (above). */
function acNormalsCheck(points, scene) {
  if (!Array.isArray(points) || points.length < 3) throw new TypeError('acNormalsCheck: needs the line\'s points');
  const P = points.map((p) => [f(p[0]), f(p[1]), f(p[2])]);
  for (const [name, re] of [['the road and grip surfaces', NARROW], ['every physics-named mesh', WIDE]]) {
    const G = gridOf(trianglesOf(scene, re));
    for (const backs of [false, true]) {
      const c = replay(P, G, backs);
      if (c) return { ok: false, crash: { ...c, reading: `${name}, back faces ${backs ? 'seen' : 'not seen'}` } };
    }
  }
  return { ok: true, crash: null };
}

module.exports = { acNormalsCheck, RAY_UP_M, RAY_LEN_M, SIDE_M, EDGE_M, _internal: { trianglesOf, gridOf, rayHits, replay } };

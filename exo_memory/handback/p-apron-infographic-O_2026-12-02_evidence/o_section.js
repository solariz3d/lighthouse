// o_section.js (pane O, apron infographic; scratch, read-only): the true cross-section of a track at station s, through the builder's own
// export geometry (as pane C's sect.js: resolveDoc, G.buildPath, G.buildMesh, edgelay.js edgeScene). Every vertex of the road (mesh cells, by
// each cell's matrix), the aprons (*ROAD_APRON_*) and the underside (UNDERSKIN_*) in the plane of the row nearest s, projected to world
// across (x: + to the driver's right, horizontal) and world up (y), metres, the road's centre at 0,0. Also measures the two aprons' angle
// to level from the points, to check against C's numbers.   usage: node o_section.js <tree> <track> <s> > section.json
'use strict';
const path = require('path'), fs = require('fs');
const T = path.resolve(process.argv[2]), S = Number(process.argv[4]);
const D = require(path.join(T, 'src/core/document.js')), G = require(path.join(T, 'src/geom/index.js'));
const { resolveDoc } = require(path.join(T, 'app/core/overlapjob.js')), { edgeOptsOf, edgeScene } = require(path.join(T, 'src/export/edgelay.js'));
const doc = D.parse(fs.readFileSync(process.argv[3], 'utf8')), r = resolveDoc(doc);
const p0 = G.buildPath(r.segments, { step: 2, closed: r.closed, start: r.start }), p = typeof r.lift === 'function' ? r.lift(p0) : p0;
const mesh = G.buildMesh(p, r.segments, { lean: true }), scene = edgeScene(mesh, r.segments, edgeOptsOf(doc), null, mesh.scene);
let q = p.samples[0]; for (const x of p.samples) if (Math.abs(x.s - S) < Math.abs(q.s - S)) q = x;
const pos = [...q.pos], Tv = [...q.T];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
const Th = unit([Tv[0], 0, Tv[2]]), right = [-Th[2], 0, Th[0]];   // horizontal, the driver's right when looking along T (checked below by the bank's sign)
const toW = (M, v) => [0, 1, 2].map((j) => v[0] * M[j] + v[1] * M[4 + j] + v[2] * M[8 + j] + M[12 + j]);
const groups = { road: [], apron: [], underside: [] };
mesh.cells.forEach((cell, k) => { if (cell.seam) return; const node = mesh.scene.root.children[k], m = node.children[0], M = node.matrix || [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  for (let i = 0; i < m.positions.length; i += 3) groups.road.push(toW(M, [m.positions[i], m.positions[i + 1], m.positions[i + 2]])); });
for (const n of scene.root.children) { const g = /APRON/.test(n.name) ? 'apron' : /UNDERSKIN/.test(n.name) ? 'underside' : null; if (!g) continue;
  for (let i = 0; i < n.positions.length; i += 3) groups[g].push([n.positions[i], n.positions[i + 1], n.positions[i + 2]]); }
const out = { s: +q.s.toFixed(2), apronOpts: edgeOptsOf(doc), points: {} };
for (const [g, V] of Object.entries(groups)) {
  const near = V.map((v) => ({ v, d: dot(sub(v, pos), Tv) })).filter((x) => Math.abs(x.d) < 3 && Math.hypot(...sub(x.v, pos)) < 25);   // this station only: the plane also cuts the track where it loops back
  if (!near.length) { out.points[g] = []; continue; }
  const d0 = near.reduce((b, x) => (Math.abs(x.d) < Math.abs(b.d) ? x : b)).d;   // the row plane nearest s
  const row = near.filter((x) => Math.abs(x.d - d0) < 0.25).map((x) => { const w = sub(x.v, pos); return [+dot(w, right).toFixed(3), +w[1].toFixed(3)]; });
  const seen = new Set(); out.points[g] = row.filter((pt) => { const k = pt.join(','); if (seen.has(k)) return false; seen.add(k); return true; });
  out[g + 'PlaneOffsetM'] = +d0.toFixed(3);
}
// the road's two edges (its extreme x) and each apron's outer point from that edge: the apron's angle to level, measured from these points
const road = out.points.road.slice().sort((a, b) => a[0] - b[0]), L = road[0], R = road[road.length - 1];
out.bankDeg = +((Math.atan2(R[1] - L[1], R[0] - L[0]) * 180) / Math.PI).toFixed(2);   // negative: the right edge is lower
const far = (E, sgn) => out.points.apron.filter((a) => (a[0] - E[0]) * sgn > -0.01).reduce((b, a) => (Math.hypot(a[0] - E[0], a[1] - E[1]) > Math.hypot(b[0] - E[0], b[1] - E[1]) ? a : b), E);
const OL = far(L, -1), OR = far(R, 1);
out.leftEdge = L; out.rightEdge = R; out.leftApronOuter = OL; out.rightApronOuter = OR;
out.leftApronToLevelDeg = +((Math.atan2(OL[1] - L[1], L[0] - OL[0]) * 180) / Math.PI).toFixed(2);
out.rightApronToLevelDeg = +((Math.atan2(OR[1] - R[1], OR[0] - R[0]) * 180) / Math.PI).toFixed(2);
out.leftApronAcrossM = +Math.hypot(OL[0] - L[0], OL[1] - L[1]).toFixed(3); out.rightApronAcrossM = +Math.hypot(OR[0] - R[0], OR[1] - R[1]).toFixed(3);
out.counts = Object.fromEntries(Object.entries(out.points).map(([k, v]) => [k, v.length]));
console.log(JSON.stringify(out));

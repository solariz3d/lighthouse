// o_framecheck.js (pane O, apron infographic; scratch, read-only): are the replay's world coordinates (pane C's wheelpos.json, AC's frame) the
// builder's own world? Three checks through the builder's own geometry (the export's road and apron, as o_section.js builds them):
//   1. the start: the path at s 0, and its heading, against the document's start; C's grid road point (-0.03, 0, 43.04) on the path;
//   2. an off-centre road point: C's road point under the car (H1, frame 349) and its normal, against the builder's road surface there;
//   3. every wheel of the chosen frames: its height above the builder's own surface (road or apron) straight below it.
//   usage: node o_framecheck.js <tree> <track> <wheelpos.json>
'use strict';
const path = require('path'), fs = require('fs');
const T = path.resolve(process.argv[2]);
const D = require(path.join(T, 'src/core/document.js')), G = require(path.join(T, 'src/geom/index.js'));
const { resolveDoc } = require(path.join(T, 'app/core/overlapjob.js')), { edgeOptsOf, edgeScene } = require(path.join(T, 'src/export/edgelay.js'));
const doc = D.parse(fs.readFileSync(process.argv[3], 'utf8')), r = resolveDoc(doc);
const p0 = G.buildPath(r.segments, { step: 2, closed: r.closed, start: r.start }), p = typeof r.lift === 'function' ? r.lift(p0) : p0;
const mesh = G.buildMesh(p, r.segments, { lean: true }), scene = edgeScene(mesh, r.segments, edgeOptsOf(doc), null, mesh.scene);
const WP = JSON.parse(fs.readFileSync(process.argv[4], 'utf8'));
const toW = (M, v) => [0, 1, 2].map((j) => v[0] * M[j] + v[1] * M[4 + j] + v[2] * M[8 + j] + M[12 + j]);
// the surface triangles, world space: road (mesh cells) and apron
const tris = [];
const addTris = (kind, P, I, M) => { const V = (i) => (M ? toW(M, [P[3 * i], P[3 * i + 1], P[3 * i + 2]]) : [P[3 * i], P[3 * i + 1], P[3 * i + 2]]); for (let k = 0; k < I.length; k += 3) tris.push({ kind, a: V(I[k]), b: V(I[k + 1]), c: V(I[k + 2]) }); };
mesh.cells.forEach((cell, k) => { if (cell.seam) return; const node = mesh.scene.root.children[k], m = node.children[0]; addTris('road', m.positions, m.indices, node.matrix || null); });
for (const n of scene.root.children) if (/APRON/.test(n.name)) addTris('apron', n.positions, n.indices, null);
// the surface straight below (world -y) a point: barycentric on each triangle's xz projection
function below(x, z, yTop) {
  let best = null;
  for (const t of tris) {
    const { a, b, c } = t; if (Math.min(a[0], b[0], c[0]) > x || Math.max(a[0], b[0], c[0]) < x || Math.min(a[2], b[2], c[2]) > z || Math.max(a[2], b[2], c[2]) < z) continue;
    const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-12) continue;
    const l1 = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, l2 = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d, l3 = 1 - l1 - l2;
    if (l1 < -1e-9 || l2 < -1e-9 || l3 < -1e-9) continue;
    const y = l1 * a[1] + l2 * b[1] + l3 * c[1]; if (y > yTop + 0.01) continue;   // the surface UNDER the point, the nearest one
    if (!best || y > best.y) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const nl = Math.hypot(...n); n = n.map((q) => q / nl); if (n[1] < 0) n = n.map((q) => -q); best = { kind: t.kind, y, n }; }
  }
  return best;
}
const near = (s) => p.samples.reduce((b, x) => (Math.abs(x.s - s) < Math.abs(b.s - s) ? x : b));
const out = {};
const s0 = p.samples[0]; out.start = { docStart: doc.start || null, pathS0: { pos: [...s0.pos], T: [...s0.T] } };
const g = [-0.03, 0, 43.04], sg = near(43.04); out.gridPoint = { replay: g, builderPathAtS43: [...sg.pos].map((v) => +v.toFixed(3)), builderSurfaceY: below(g[0], g[2], 50) };
const h1 = WP.find((m) => m.crossing === 'H1').lowest; const sb = below(h1.road[0], h1.road[2], h1.road[1] + 5);
out.offCentre = { replayRoadPoint: h1.road, replayNormal: h1.roadNormal, builder: sb ? { kind: sb.kind, y: +sb.y.toFixed(3), n: sb.n.map((v) => +v.toFixed(4)) } : null,
  dy: sb ? +(sb.y - h1.road[1]).toFixed(3) : null, normalAngleDeg: sb ? +((Math.acos(Math.min(1, sb.n[0] * h1.roadNormal[0] + sb.n[1] * h1.roadNormal[1] + sb.n[2] * h1.roadNormal[2])) * 180) / Math.PI).toFixed(2) : null };
out.wheels = [];
for (const m of WP) for (const which of ['lowest', 'furthest']) { const f = m[which]; if (!f) continue;
  for (const [w, v] of Object.entries(f.wheels)) { const b = below(v[0], v[2], v[1]); out.wheels.push({ crossing: m.crossing, frame: f.frame, wheel: w, over: b ? b.kind : 'none', heightAboveVerticalM: b ? +(v[1] - b.y).toFixed(3) : null, alongNormalM: b ? +((v[1] - b.y) * b.n[1]).toFixed(3) : null, replayOverApron: f.overApron.includes(w) }); } }
console.log(JSON.stringify(out, null, 1));

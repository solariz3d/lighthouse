// sect2.js <tree> <label> <track> <stations m, comma> [--mirror]: pane C, L279 read. READ ONLY, on copies. My L279 control instrument (sect.js) with the --rc
// intervention removed and two reads added: (1) each side's roll (the section lateral X to level); (2) the hull at the station: every UNDERSKIN vertex within 1 m of the
// row's plane (along the road), in that side's section frame (a = outward along X from the edge E, h = up along N): over the apron's span, the most any lies ABOVE the
// apron's plank line (E -> O; > 0 means the skin crosses the apron); under the road, the least clearance between the road's own row (its vertices in the plane, both
// edges' frames merged into side 0's) and the skin (< 0 means the skin crosses the road). The road: app/preview/edgejob.js's own steps; the edge: edgelay.js edgeScene.
'use strict';
const path = require('path'), fs = require('fs');
const T = path.resolve(process.argv[2]), LABEL = process.argv[3], TRACK = process.argv[4], ST = process.argv[5].split(',').map(Number), MIRROR = process.argv.includes('--mirror');
const D = require(path.join(T, 'src/core/document.js')), G = require(path.join(T, 'src/geom/index.js'));
const { resolveDoc } = require(path.join(T, 'app/core/overlapjob.js'));
const { edgeOptsOf, edgeScene } = require(path.join(T, 'src/export/edgelay.js'));
const AP = require(path.join(T, 'src/export/apron.js')), US = require(path.join(T, 'src/export/underskin.js'));
const centreColumn = AP.centreColumn || US.centreColumn;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(...a), unit = (a) => { const l = len(a); return a.map((x) => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const deg = (r) => (r * 180) / Math.PI, R3 = (x) => Math.round(x * 1000) / 1000, R4 = (x) => Math.round(x * 10000) / 10000;
const toW = (M, p) => [0, 1, 2].map((j) => p[0] * M[j] + p[1] * M[4 + j] + p[2] * M[8 + j] + M[12 + j]), turnW = (M, v) => [0, 1, 2].map((j) => v[0] * M[j] + v[1] * M[4 + j] + v[2] * M[8 + j]);
let doc = D.parse(fs.readFileSync(TRACK, 'utf8'));
if (MIRROR) { const PI = require(path.join(T, 'src/core/piece.js')); const m = PI.mirrored({ start: {}, pieces: doc.pieces }); doc = D.checkDoc({ ...doc, pieces: m.pieces }); }
const r = resolveDoc(doc), segs = r.segments;
const p0 = G.buildPath(segs, { step: 2, closed: r.closed, start: r.start }), p = typeof r.lift === 'function' ? r.lift(p0) : p0;
const mesh = G.buildMesh(p, segs, { lean: true });
const scene = edgeScene(mesh, segs, edgeOptsOf(doc), null, mesh.scene);
const apronV = [], skinV = [];
for (const n of scene.root.children) { const into = /^1(?:ROAD|GRIP\d{3})_APRON_/.test(n.name) ? apronV : /^UNDERSKIN/.test(n.name) ? skinV : null; if (into) for (let i = 0; i < n.positions.length; i += 3) into.push([n.positions[i], n.positions[i + 1], n.positions[i + 2]]); }
const roadRows = [], roadV = [];
mesh.cells.forEach((cell, k) => {
  if (cell.seam) return; const node = mesh.scene.root.children[k], m = node.children[0], M = node.matrix || [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  const st = mesh._state.pieces[cell.piece], K = st.K, mid = centreColumn(st);
  const idx = Number(m.name.slice(m.name.lastIndexOf('_') + 1)), rowS = st.cells && st.cells[idx] ? st.cells[idx].rowS : null; if (!rowS) return;
  for (let i = 0; i < m.positions.length; i += 3) roadV.push(toW(M, [m.positions[i], m.positions[i + 1], m.positions[i + 2]]));
  for (const side of [0, 1]) AP.sideRows(m, K, side, mid).forEach((q, i) => roadRows.push({ s: rowS[i], side, E: toW(M, q.E), X: unit(turnW(M, q.X)), N: unit(turnW(M, q.N)), rim: q.rim, D: unit(turnW(M, q.D)) }));
});
const out = { tree: LABEL, mirror: MIRROR, apron: edgeOptsOf(doc), apronVertices: apronV.length, skinVertices: skinV.length, stations: [] };
for (const s of ST) {
  const row = { s }; let frame0 = null;
  for (const side of [0, 1]) {
    const cand = roadRows.filter((q) => q.side === side); let q = cand[0]; for (const c of cand) if (Math.abs(c.s - s) < Math.abs(q.s - s)) q = c;
    const Tn = unit(cross(q.X, q.N));
    let O = null, best = -1; for (const v of apronV) { const d = sub(v, q.E); if (Math.abs(dot(d, Tn)) < 0.05) { const l = len(d); if (l > best && l < 10) { best = l; O = v; } } }
    const name = side === 0 ? 'right(col0)' : 'left(colK-1)';
    if (!O) { row[name] = { apron: 'none' }; continue; }
    const v = sub(O, q.E), aO = dot(v, q.X), hO = dot(v, q.N);
    // the hull in this side's frame
    let over = -Infinity, nSkinSpan = 0, deepest = 0;
    for (const w of skinV) { const d = sub(w, q.E); if (Math.abs(dot(d, Tn)) > 1 || len(d) > 60) continue; const a = dot(d, q.X), h = dot(d, q.N); deepest = Math.min(deepest, h);
      if (a >= 1e-3 && a <= aO - 1e-3) { nSkinSpan++; over = Math.max(over, h - (hO * a) / aO); } }
    if (side === 0) frame0 = { E: q.E, X: q.X, N: q.N, Tn };
    const rho = deg(Math.atan2(q.X[1], q.N[1]));   // the roll in the section, as underskin.js levelRoll reads it (before its bound and fade)
    row[name] = { rowS: R3(q.s), roll_X_to_level: R3(deg(Math.asin(q.X[1]))), rho: R4(rho), inSection_to_level: R4(rho - deg(Math.atan2(-hO, aO))), rim: R3(q.rim), apron_to_level: R3(deg(Math.asin(v[1] / len(v)))), apron_below_X: R4(deg(Math.atan2(-hO, aO))),
      apron_to_edgeSeg: R4(deg(Math.atan2(-hO, aO)) + q.rim), width_across: R3(Math.hypot(aO, hO)), drop_world: R3(-v[1]), drop_alongN: R3(-hO),
      skin_rows_over_apron: nSkinSpan, skin_most_above_apron: nSkinSpan ? R4(over) : null, skin_deepest_alongN: R3(-deepest) };
  }
  // under the road: the road row's vertices in side 0's frame (a, h), against the skin's (a, h) in the same frame, over the road's span
  const f = frame0, rv = roadV.map((w) => sub(w, f.E)).filter((d) => Math.abs(dot(d, f.Tn)) < 0.05 && len(d) < 60).map((d) => [dot(d, f.X), dot(d, f.N)]).sort((x, y) => x[0] - y[0]);
  const roadAt = (a) => { for (let i = 1; i < rv.length; i++) if (rv[i][0] >= a) { const [a0, h0] = rv[i - 1], [a1, h1] = rv[i]; return a1 - a0 < 1e-9 ? Math.min(h0, h1) : h0 + ((h1 - h0) * (a - a0)) / (a1 - a0); } return null; };
  let clear = Infinity, n = 0;
  if (rv.length > 1) for (const w of skinV) { const d = sub(w, f.E); if (Math.abs(dot(d, f.Tn)) > 1 || len(d) > 60) continue; const a = dot(d, f.X); if (a <= rv[0][0] + 1e-3 || a >= rv[rv.length - 1][0] - 1e-3) continue; const h = dot(d, f.N), rh = roadAt(a); if (rh === null) continue; n++; clear = Math.min(clear, rh - h); }
  row.road = { vertsInPlane: rv.length, span: rv.length ? R3(rv[rv.length - 1][0] - rv[0][0]) : 0, skinUnderRoad: n, leastClearance: n ? R4(clear) : null };
  out.stations.push(row);
}
console.log(JSON.stringify(out));

// c5.js <tree> <label> <fixture> [--mirror]: pane C, L279 read (C5). THE PREVIEW, run as the app runs it: app/preview/edgejob.js runJob({ doc }) (resolveDoc, buildPath,
// lean buildMesh, edgelay.js edgeScene), its apron chunks in world space; against what src/export/underskin.js plankAt returns for the same row's own X and N
// (src/export/apron.js sideRows on the same lean mesh) and the track's plank (apron.js apronSettingsOf -> underskin.js hullPlank, as withApron makes it).
// Per station and side: the roll (rho, as levelRoll reads it), the rim, the preview's fall from X, plankAt's fall from X, the difference, the angle below the edge segment.
// Fixtures (mine): sbend: a bowl cupped 10°, 100 m straight, a right turn of 250 m banking to 20°, a left of 300 m banking to -35°, 150 m on; slope 10°, width 1.5 m,
// underside 2 m. edgeuneq: a bowl cupped 10°, 100 m straight, then 250 m turning (kh 1/300) and banking to 25° with its edges unequal (e 12°, er 0, the core's own fields as core_edgeneg.test.js types them), 100 m on; slope 0, underside 3 m.
'use strict';
const path = require('path');
const T = path.resolve(process.argv[2]), LABEL = process.argv[3], FIX = process.argv[4], MIRROR = process.argv.includes('--mirror');
const D = require(path.join(T, 'src/core/document.js')), G = require(path.join(T, 'src/geom/index.js')), { extend } = require(path.join(T, 'src/core/extend.js'));
const TB = require(path.join(T, 'src/core/turnby.js')), { runJob } = require(path.join(T, 'app/preview/edgejob.js')), { resolveDoc } = require(path.join(T, 'app/core/overlapjob.js'));
const AP = require(path.join(T, 'src/export/apron.js')), US = require(path.join(T, 'src/export/underskin.js')), { edgeOptsOf } = require(path.join(T, 'src/export/edgelay.js'));
const DEG = Math.PI / 180, deg = (r) => r / DEG, R4 = (x) => Math.round(x * 1e4) / 1e4;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(...a), unit = (a) => { const l = len(a); return a.map((x) => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const toW = (M, p) => [0, 1, 2].map((j) => p[0] * M[j] + p[1] * M[4 + j] + p[2] * M[8 + j] + M[12 + j]), turnW = (M, v) => [0, 1, 2].map((j) => v[0] * M[j] + v[1] * M[4 + j] + v[2] * M[8 + j]);
const FIXTURES = {
  sbend: { st: [60, 180, 230, 300, 420, 520, 600, 700], doc: () => ({ ...extend(TB.extendCorner(TB.extendCorner(extend(D.createDoc('sbend'), { length: 100, family: 'bowl', first: { w: 24, c: 10 } }), { length: 250, turnDeg: -60, targets: { phi: 20 * DEG } }), { length: 300, turnDeg: 75, targets: { phi: -35 * DEG } }), { length: 150 }), edgeApronSlopeDeg: 10, edgeApronM: 1.5, undersideDepthM: 2 }) },
  edgeuneq: { st: [60, 200, 300, 350, 400], doc: () => ({ ...extend(extend(extend(D.createDoc('edgeuneq'), { length: 100, family: 'bowl', first: { w: 24, c: 10 } }), { length: 250, targets: { e: 12, er: 0, kh: 1 / 300, phi: 25 * DEG } }), { length: 100 }), edgeApronSlopeDeg: 0, undersideDepthM: 3 }) },
};
let doc = FIXTURES[FIX].doc();
if (MIRROR) { const PI = require(path.join(T, 'src/core/piece.js')); const m = PI.mirrored({ start: {}, pieces: doc.pieces }); doc = D.checkDoc({ ...doc, pieces: m.pieces }); }
const job = runJob({ doc });
const apronV = []; for (const c of job.chunks) if (/APRON_$/.test(c.cls) && /^1/.test(c.cls)) for (let i = 0; i < c.positions.length; i += 3) apronV.push([c.positions[i], c.positions[i + 1], c.positions[i + 2]]);
// the rows: the same steps on the same doc
const r = resolveDoc(doc), segs = r.segments, p0 = G.buildPath(segs, { step: 2, closed: r.closed, start: r.start }), p = typeof r.lift === 'function' ? r.lift(p0) : p0, mesh = G.buildMesh(p, segs, { lean: true });
const rows = [];
mesh.cells.forEach((cell, k) => {
  if (cell.seam) return; const node = mesh.scene.root.children[k], m = node.children[0], M = node.matrix || [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], st = mesh._state.pieces[cell.piece];
  const idx = Number(m.name.slice(m.name.lastIndexOf('_') + 1)), rowS = st.cells && st.cells[idx] ? st.cells[idx].rowS : null; if (!rowS) return;
  for (const side of [0, 1]) AP.sideRows(m, st.K, side, AP.centreColumn ? AP.centreColumn(st) : US.centreColumn(st)).forEach((q, i) => rows.push({ s: rowS[i], side, E: toW(M, q.E), X: unit(turnW(M, q.X)), N: unit(turnW(M, q.N)), rim: q.rim }));
});
const a = AP.apronSettingsOf(edgeOptsOf(doc)), plank = US.hullPlank(a.widthM, a.slopeDeg, a.level, a.depthM);
const out = { tree: LABEL, fixture: FIX, mirror: MIRROR, edge: edgeOptsOf(doc), chunks: job.chunks.length, apronV: apronV.length, stations: [] };
for (const s of FIXTURES[FIX].st) {
  const row = { s };
  for (const side of [0, 1]) {
    let q = null; for (const c of rows) if (c.side === side && (!q || Math.abs(c.s - s) < Math.abs(q.s - s))) q = c;
    const Tn = unit(cross(q.X, q.N)); let O = null, best = -1;
    for (const v of apronV) { const d = sub(v, q.E); if (Math.abs(dot(d, Tn)) < 0.05) { const l = len(d); if (l > best && l < 10) { best = l; O = v; } } }
    const lp = US.plankAt(plank, q.X, q.N), want = deg(Math.atan2(lp.drop, lp.W)), v = O ? sub(O, q.E) : null, got = v ? deg(Math.atan2(-dot(v, q.N), dot(v, q.X))) : null;
    row[side === 0 ? 'right' : 'left'] = { rowS: R4(q.s), rho: R4(deg(Math.atan2(q.X[1], q.N[1]))), rim: R4(q.rim), preview_belowX: got === null ? null : R4(got), plankAt_belowX: R4(want), diff: got === null ? null : R4(got - want), belowSeg: got === null ? null : R4(got + q.rim), toLevel: v ? R4(deg(Math.asin(v[1] / len(v)))) : null };
  }
  out.stations.push(row);
}
console.log(JSON.stringify(out));

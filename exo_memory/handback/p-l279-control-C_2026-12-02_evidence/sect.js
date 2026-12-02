// sect.js <tree> <label> <track> [stations m, comma] [--mirror]: pane C, L279. READ ONLY. The apron at given stations, through the builder's own code:
// the road from app/preview/edgejob.js's own steps (resolveDoc, G.buildPath, G.buildMesh) and the edge from src/export/edgelay.js edgeScene (what the preview and the
// export draw); the road's rows from src/export/apron.js sideRows (E the edge vertex, X the section's outward lateral, N the section's up, rim the last segment's angle
// above X), in world space by each cell's own matrix. At each station, per side: the road row nearest s, and the apron's outer vertex: the apron-top vertex in that row's
// plane (|(v - E).T| < 0.05 m) farthest from E. Reported: the road's lateral X to level, the road's last edge segment to level, the apron (E -> O) to level, to X and to the
// edge segment, its width across, its drop below E (world vertical) and along -N. Up is +y (the path's own). `--mirror` reflects the track first (D.mirror if the core has
// one, else the doc's turn and bank negated), a second path to the same geometry.
'use strict';
const path = require('path'), fs = require('fs');
const T = path.resolve(process.argv[2]), LABEL = process.argv[3], TRACK = process.argv[4];
const ST = (process.argv[5] || '50,400,1000,3000,5000,7000,9000,9600,9990').split(',').map(Number), MIRROR = process.argv.includes('--mirror');
const D = require(path.join(T, 'src/core/document.js')), G = require(path.join(T, 'src/geom/index.js'));
// --rc=zero|abs (an intervention in memory, no file edited): underskin.js's exported plankAt is replaced BEFORE apron.js is loaded (apron.js takes it by destructuring at
// require time), with the same body except the roll rc: 0 (no turn toward level), or |levelRoll| on both sides (each side turned as the high side is). 0.4.42 only.
const RC = (process.argv.find((a) => a.startsWith('--rc=')) || '').slice(5);
if (RC) { const US0 = require(path.join(T, 'src/export/underskin.js')), orig = US0.plankAt;
  US0.plankAt = (plank, X, Nc) => { if (plank.levelDeg === undefined) return plank; let rc = US0.levelRoll(X, Nc, plank.up || null); rc = RC === 'zero' ? 0 : Math.abs(rc);
    if (!(Math.abs(rc) >= 1e-6)) return plank; const lf = US0.levelFall(plank.levelDeg, rc, plank.fallMaxDeg);
    return { W: plank.W, drop: plank.W * Math.tan((lf.fallDeg * Math.PI) / 180), turned: true, baseDrop: plank.drop, ...(lf.capped ? { capped: true } : {}), ...(plank.lifts === false ? { lifts: false } : {}) }; };
  US0.plankAt.orig = orig; }
const { resolveDoc } = require(path.join(T, 'app/core/overlapjob.js'));
const { edgeOptsOf, edgeScene } = require(path.join(T, 'src/export/edgelay.js'));
const AP = require(path.join(T, 'src/export/apron.js')), US = require(path.join(T, 'src/export/underskin.js'));
const centreColumn = AP.centreColumn || US.centreColumn;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(...a), unit = (a) => { const l = len(a); return a.map((x) => x / l); };
const deg = (r) => (r * 180) / Math.PI, R3 = (x) => Math.round(x * 1000) / 1000;
const toW = (M, p) => [0, 1, 2].map((j) => p[0] * M[j] + p[1] * M[4 + j] + p[2] * M[8 + j] + M[12 + j]), turnW = (M, v) => [0, 1, 2].map((j) => v[0] * M[j] + v[1] * M[4 + j] + v[2] * M[8 + j]);
let doc = D.parse(fs.readFileSync(TRACK, 'utf8'));
if (MIRROR) {
  const PI = require(path.join(T, 'src/core/piece.js')); const m = PI.mirrored({ start: {}, pieces: doc.pieces });   // the builder's own mirror (piece.js mirrored), on the pieces
  doc = D.checkDoc({ ...doc, pieces: m.pieces });
}
const r = resolveDoc(doc), segs = r.segments;
const p0 = G.buildPath(segs, { step: 2, closed: r.closed, start: r.start }), p = typeof r.lift === 'function' ? r.lift(p0) : p0;
const mesh = G.buildMesh(p, segs, { lean: true });
const scene = edgeScene(mesh, segs, edgeOptsOf(doc), null, mesh.scene);
const apronV = []; for (const n of scene.root.children) if (/^1(?:ROAD|GRIP\d{3})_APRON_/.test(n.name)) for (let i = 0; i < n.positions.length; i += 3) apronV.push([n.positions[i], n.positions[i + 1], n.positions[i + 2]]);
// road rows, world space, with s
const roadRows = [];
mesh.cells.forEach((cell, k) => {
  if (cell.seam) return; const node = mesh.scene.root.children[k], m = node.children[0], M = node.matrix || [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  const st = mesh._state.pieces[cell.piece], K = st.K, mid = centreColumn(st);
  const idx = Number(m.name.slice(m.name.lastIndexOf('_') + 1)), rowS = st.cells && st.cells[idx] ? st.cells[idx].rowS : null; if (!rowS) return;
  for (const side of [0, 1]) AP.sideRows(m, K, side, mid).forEach((q, i) => roadRows.push({ s: rowS[i], side, E: toW(M, q.E), X: unit(turnW(M, q.X)), N: unit(turnW(M, q.N)), rim: q.rim, D: unit(turnW(M, q.D)) }));
});
const out = { tree: LABEL, mirror: MIRROR, apron: edgeOptsOf(doc), apronVertices: apronV.length, roadRows: roadRows.length, stations: [] };
for (const s of ST) {
  const row = { s };
  for (const side of [0, 1]) {
    const cand = roadRows.filter((q) => q.side === side); let q = cand[0]; for (const c of cand) if (Math.abs(c.s - s) < Math.abs(q.s - s)) q = c;
    const Tn = unit([q.X[1] * q.N[2] - q.X[2] * q.N[1], q.X[2] * q.N[0] - q.X[0] * q.N[2], q.X[0] * q.N[1] - q.X[1] * q.N[0]]);   // along the road (sign free)
    let O = null, best = -1; for (const v of apronV) { const d = sub(v, q.E); if (Math.abs(dot(d, Tn)) < 0.05) { const l = len(d); if (l > best && l < 10) { best = l; O = v; } } }
    let ps = p.samples[0]; for (const x of p.samples) if (Math.abs(x.s - s) < Math.abs(ps.s - s)) ps = x;
    const leftH = [ps.T[2], 0, -ps.T[0]], hand = dot(sub(q.E, ps.pos), leftH) > 0 ? 'left' : 'right';
    const name = side === 0 ? 'right(col0)' : 'left(colK-1)';
    const xLevel = deg(Math.asin(q.X[1])), segLevel = deg(Math.asin(q.D[1]));
    if (!O || best < 1e-3) { row[name] = { rowS: R3(q.s), X_to_level: R3(xLevel), edgeSeg_to_level: R3(segLevel), rim: R3(q.rim), apron: 'none found in the row plane' }; continue; }
    const v = sub(O, q.E), across = Math.hypot(dot(v, q.X), dot(v, q.N));
    row[name] = { rowS: R3(q.s), worldHand: hand, N_from_up: R3(deg(Math.acos(Math.max(-1, Math.min(1, q.N[1]))))), X_to_level: R3(xLevel), edgeSeg_to_level: R3(segLevel), rim: R3(q.rim),
      apron_to_level: R3(deg(Math.asin(v[1] / len(v)))), apron_below_X: R3(deg(Math.atan2(-dot(v, q.N), dot(v, q.X)))), apron_to_edgeSeg: R3(deg(Math.atan2(-dot(v, q.N), dot(v, q.X))) + q.rim),
      width_across: R3(across), drop_world: R3(-v[1]), drop_alongN: R3(-dot(v, q.N)), E: q.E.map(R3) };
  }
  out.stations.push(row);
}
console.log(JSON.stringify(out));

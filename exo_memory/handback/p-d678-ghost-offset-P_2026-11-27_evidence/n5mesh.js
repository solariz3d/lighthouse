// n5mesh.js <tree>: what is DRAWN, not only the path: the next piece's ghost batches (its own piece's cells, no seams) against the placed model's batches of that piece, world vertex for vertex
const path = require('path'), T = process.argv[2];
const { createCoreShell } = require(path.join(T, 'app/core/coreshell.js')), { createTrackModel } = require(path.join(T, 'app/preview/trackmodel.js'));
const DEG = Math.PI / 180, model = (r) => { const tm = createTrackModel(); tm.update(r); return tm; };
const world = (b) => { const M = b.model, P = b.positions, out = []; for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2]; out.push([x * M[0] + y * M[4] + z * M[8] + M[12], x * M[1] + y * M[5] + z * M[9] + M[13], x * M[2] + y * M[6] + z * M[10] + M[14]]); } return out; };
(async () => {
  for (const [name, pieces, grab] of [
    ['bank lateral', [{ length: 1000 }, { length: 1000, targets: { phi: 88.45 * DEG }, bankShape: 'rounded' }], { channel: 'lateral', s0: 1500, r: 200 }],
    ['bank height', [{ length: 1000 }, { length: 1000, targets: { phi: 88.45 * DEG }, bankShape: 'rounded' }], { channel: 'height', s0: 1500, r: 200 }],
    ['flat head', [{ length: 1000 }, { length: 1000 }], { channel: 'lateral', s0: 1980, r: 60 }],
  ]) {
    const s = await createCoreShell({ autosaveMs: 0 }); for (const o of pieces) s.extend({ family: 'bowl', ...o });
    s.beginBrush({ mode: 'local', ...grab }); s.brushTo(2); s.endBrush();
    const n = s.getState().resolved.segments.length, g = model(s.getState().resolved).ghostFor(s.candidate({ length: 100 }));
    s.extend({ family: 'bowl', length: 100 }); const placed = createTrackModel().update(s.getState().resolved);
    const pb = new Map(placed.batches.filter((b) => !b.seam).map((b) => [b.piece + "|" + b.key, b]));
    let worst = 0, matched = 0, verts = 0; const gb = g.batches.filter((b) => !b.seam);
    for (const b of gb) { const q = pb.get(b.piece + "|" + b.key); if (!q) continue; matched++; const A = world(b), B = world(q); if (A.length !== B.length) { worst = Infinity; continue; } verts += A.length; for (let i = 0; i < A.length; i++) worst = Math.max(worst, Math.hypot(A[i][0] - B[i][0], A[i][1] - B[i][1], A[i][2] - B[i][2])); }
    console.log(JSON.stringify({ name, segsPlacedBefore: n, ghostFromPiece: Math.min(...gb.map((b) => b.piece)), ghostRelaid: g.relaid, ghostBatches: gb.length, placedBatches: pb.size, matched, verts, worstVertexM: +worst.toFixed(4) }));
  }
})().catch((e) => { console.error(e); process.exit(1); });

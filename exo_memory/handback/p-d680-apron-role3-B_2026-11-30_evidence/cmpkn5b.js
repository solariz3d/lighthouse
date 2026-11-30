// cmpkn5b.js (pane B, D680 role 3): the page's OWN export (its Export button, with the page's texture set) against the page's OWN preview edge, BY GEOMETRY, per class.
// The textured export splits the underside into other nodes than the preview's chunks, so node-by-node is no test; this compares, per class (UNDERSKIN_, 1ROAD_APRON_,
// APRONSIDE_), the multiset of triangles, each triangle its three vertex positions (float32 bits, order-free within the triangle). The preview's chunks are node's
// edgejob.runJob on the same document, whose positions and indices equal the page's bit for bit (cmpkn5.js C; post680b.js hashes). Also: the largest distance from
// each page-kn5 edge vertex to the nearest preview vertex of the same class (the packet's 1e-6 m), by an exact-key lookup first, then a grid search for the rest.
//   node cmpkn5b.js <tree> <kn5dir> <t02 copy>
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const [T, KD, F] = process.argv.slice(2);
const R = (p) => require(path.join(T, p));
const D = R('src/core/document.js'), J = R('app/preview/edgejob.js');
const { readScene } = R('src/lookmatch/kn5scene.js'), { EDGE } = R('src/export/edgelay.js');
const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
const bits = (x) => { f32[0] = x; return u32[0]; };
const vkey = (P, i) => `${bits(P[i * 3])},${bits(P[i * 3 + 1])},${bits(P[i * 3 + 2])}`;
function tris(meshes, pos, idx) {
  const m = new Map(); let n = 0;
  for (const g of meshes) { const P = g[pos], I = g[idx]; for (let t = 0; t < I.length; t += 3) { const k = [vkey(P, I[t]), vkey(P, I[t + 1]), vkey(P, I[t + 2])].sort().join('|'); m.set(k, (m.get(k) || 0) + 1); n++; } }
  return { m, n };
}
const scene = readScene(fs.readFileSync(path.join(KD, 'page.kn5')));
const page = scene.meshes.filter((x) => EDGE.test(x.name)).map((x) => ({ cls: EDGE.exec(x.name)[1], pos: x.pos, idx: x.idx }));
const job = J.runJob({ doc: D.parse(fs.readFileSync(F, 'utf8')) }).chunks.map((c) => ({ cls: c.cls, pos: c.positions, idx: c.indices }));
const out = {};
for (const cls of [...new Set([...page.map((x) => x.cls), ...job.map((x) => x.cls)])]) {
  const a = tris(page.filter((x) => x.cls === cls), 'pos', 'idx'), b = tris(job.filter((x) => x.cls === cls), 'pos', 'idx');
  let onlyPage = 0, onlyPreview = 0;
  for (const [k, c] of a.m) { const d = c - (b.m.get(k) || 0); if (d > 0) onlyPage += d; }
  for (const [k, c] of b.m) { const d = c - (a.m.get(k) || 0); if (d > 0) onlyPreview += d; }
  // vertices: exact first, then the nearest preview vertex for any that is not exact
  const have = new Set(); const pv = [];
  for (const g of job.filter((x) => x.cls === cls)) for (let i = 0; i < g.pos.length / 3; i++) { have.add(vkey(g.pos, i)); pv.push([g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2]]); }
  let verts = 0, exact = 0, worst = 0; const miss = [];
  for (const g of page.filter((x) => x.cls === cls)) for (let i = 0; i < g.pos.length / 3; i++) { verts++; if (have.has(vkey(g.pos, i))) exact++; else miss.push([g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2]]); }
  if (miss.length) {
    const C = 1, grid = new Map(), key = (p) => `${Math.floor(p[0] / C)},${Math.floor(p[1] / C)},${Math.floor(p[2] / C)}`;
    for (const p of pv) { const k = key(p); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(p); }
    for (const q of miss) {
      let best = Infinity; const [x, y, z] = [Math.floor(q[0] / C), Math.floor(q[1] / C), Math.floor(q[2] / C)];
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (const p of grid.get(`${x + dx},${y + dy},${z + dz}`) || []) best = Math.min(best, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]));
      worst = Math.max(worst, best);
    }
  }
  out[cls] = { pageNodes: page.filter((x) => x.cls === cls).length, previewChunks: job.filter((x) => x.cls === cls).length, triangles: [a.n, b.n], onlyInPage: onlyPage, onlyInPreview: onlyPreview, pageVertices: verts, exactVertices: exact, worstNearestM: worst };
}
console.log(JSON.stringify(out, null, 1));

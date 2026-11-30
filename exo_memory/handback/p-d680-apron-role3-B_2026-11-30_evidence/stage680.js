// stage680.js (pane B, D680 role 3): at which stage does the asphalt texture set change the underside? The preview's own pipeline (edgejob.runJob: buildMesh lean,
// edgelay.js layEdge on mesh.scene, flattenForAc, weldSeams, weldApronJoints, mergeForAc) run twice on t02, once on mesh.scene and once on withTextureSet(mesh.scene)
// with the page's default set; at each stage the UNDERSKIN_ meshes' count, vertices, distinct positions and triangles. No lane (t02's lane does not touch the skin
// count: node's plain export equals the preview with it). Numbers only.   node stage680.js <tree> <t02>
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const [T, F] = process.argv.slice(2);
const R = (p) => require(path.join(T, p));
const G = R('src/geom/index.js'), { resolveDoc } = R('app/core/overlapjob.js'), D = R('src/core/document.js');
const { layEdge, edgeOptsOf } = R('src/export/edgelay.js'), A = R('src/export/acready.js'), { withTextureSet } = R('src/texture/set.js'), { createCoreTextures } = R('app/core/textures.js');
const doc = D.parse(fs.readFileSync(F, 'utf8')), r = resolveDoc(doc), segs = r.segments;
const p0 = G.buildPath(segs, { step: 2, closed: r.closed, start: r.start }), p = typeof r.lift === 'function' ? r.lift(p0) : p0;
const mesh = G.buildMesh(p, segs, { lean: true });
const set = createCoreTextures({ segments: () => segs, closed: () => true }).refresh();
const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer), bits = (x) => { f32[0] = x; return u32[0]; };
function count(scene) {
  const out = { meshes: 0, verts: 0, tris: 0, distinct: 0 }, s = new Set();
  const walk = (n) => { if (n.type === 'mesh' && /^UNDERSKIN_/.test(n.name)) { out.meshes++; const P = n.positions; out.verts += P.length / 3; out.tris += n.indices.length / 3; for (let i = 0; i < P.length / 3; i++) s.add(`${bits(P[i * 3])},${bits(P[i * 3 + 1])},${bits(P[i * 3 + 2])}`); } (n.children || []).forEach(walk); };
  walk(scene.root); out.distinct = s.size; return out;
}
for (const [label, base] of [['plain', mesh.scene], ['textured', withTextureSet(mesh.scene, mesh, segs, set)]]) {
  const laid = layEdge(base, mesh, segs, edgeOptsOf(doc), null);
  const flat = A.flattenForAc(laid), w1 = A.weldSeams(flat), w2 = A.weldApronJoints(w1), merged = A.mergeForAc(w2);
  console.log(label, JSON.stringify({ layEdge: count(laid), flattenForAc: count(flat), weldSeams: count(w1), weldApronJoints: count(w2), mergeForAc: count(merged) }));
}
// the two halves of layEdge: withUnderskin alone, then withApron
const U = R('src/export/underskin.js'), { withApron } = R('src/export/apron.js');
for (const [label, base] of [['plain', mesh.scene], ['textured', withTextureSet(mesh.scene, mesh, segs, set)]]) {
  const sk = U.withUnderskin(base, mesh, segs, {});
  const ap = withApron(sk, mesh, segs, {});
  const tz = U.twistZone(base.root.children, mesh, segs);
  console.log(label, 'halves', JSON.stringify({ withUnderskin: count(sk), withApron: count(ap), twistCells: tz.zone.filter(Boolean).length }));
}

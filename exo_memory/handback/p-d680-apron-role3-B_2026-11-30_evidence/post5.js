// post5.js (pane B, D680 role-4 re-read): the page's drawn edge on 37ddc15 (page680r.js PART=5, its chunk hashes h5) against node's edgejob.runJob WITH the page's
// default set (asphalt, app/core/textures.js createCoreTextures, packed by app/preview/edgerunner.js packTextures), and that job against the page Export's kn5 from the
// role-3 pass (pagekn5/page.kn5, written by the page's own Export of the same t02: the export path is unchanged 1520a7d..37ddc15) by triangles, per class.
//   node post5.js <tree> <page680.json> <kn5dir> <t02>
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const [T, PJ, KD, F] = process.argv.slice(2);
const R = (p) => require(path.join(T, p));
const D = R('src/core/document.js'), J = R('app/preview/edgejob.js'), { resolveDoc } = R('app/core/overlapjob.js'), { createCoreTextures } = R('app/core/textures.js');
const { packTextures } = R('app/preview/edgerunner.js'), { readScene } = R('src/lookmatch/kn5scene.js'), { EDGE } = R('src/export/edgelay.js');
const doc = D.parse(fs.readFileSync(F, 'utf8')), r = resolveDoc(doc);
const set = createCoreTextures({ segments: () => r.segments, closed: () => !!r.closed }).current();
const job = J.runJob({ doc, textures: packTextures(set, doc) });
const sha = (a) => (a ? crypto.createHash('sha256').update(Buffer.from(a.buffer, a.byteOffset, a.byteLength)).digest('hex') : 'none');
const hashes = job.chunks.map((c) => [c.cls, c.material, c.positions.length / 3, sha(c.positions), sha(c.normals), sha(c.uvs), sha(c.indices)].join(' '));
const page = JSON.parse(fs.readFileSync(PJ, 'utf8')).h5 || [];
const parts = ['cls', 'material', 'vertices', 'positions', 'normals', 'uvs', 'indices'];
const bad = []; for (let i = 0; i < Math.max(page.length, hashes.length); i++) if (page[i] !== hashes[i]) { const x = (page[i] || '').split(' '), y = (hashes[i] || '').split(' '); bad.push({ i, cls: x[0] || y[0], differ: parts.filter((p, k) => x[k] !== y[k]) }); }
console.log('page drawn edge vs node job with the page set:', JSON.stringify({ n: [page.length, hashes.length], unequal: bad.length, bad: bad.slice(0, 8) }));
const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer), bits = (x) => { f32[0] = x; return u32[0]; };
const vkey = (P, i) => `${bits(P[i * 3])},${bits(P[i * 3 + 1])},${bits(P[i * 3 + 2])}`;
const tris = (gs) => { const m = new Map(); let n = 0; for (const g of gs) for (let t = 0; t < g.idx.length; t += 3) { const k = [vkey(g.pos, g.idx[t]), vkey(g.pos, g.idx[t + 1]), vkey(g.pos, g.idx[t + 2])].sort().join('|'); m.set(k, (m.get(k) || 0) + 1); n++; } return { m, n }; };
const kn = readScene(fs.readFileSync(path.join(KD, 'page.kn5'))).meshes.filter((x) => EDGE.test(x.name)).map((x) => ({ cls: EDGE.exec(x.name)[1], pos: x.pos, idx: x.idx }));
const jb = job.chunks.map((c) => ({ cls: c.cls, pos: c.positions, idx: c.indices }));
for (const cls of ['UNDERSKIN_', '1ROAD_APRON_', 'APRONSIDE_']) {
  const a = tris(kn.filter((x) => x.cls === cls)), b = tris(jb.filter((x) => x.cls === cls)); let onlyKn5 = 0, onlyJob = 0;
  for (const [k, c] of a.m) { const d = c - (b.m.get(k) || 0); if (d > 0) onlyKn5 += d; } for (const [k, c] of b.m) { const d = c - (a.m.get(k) || 0); if (d > 0) onlyJob += d; }
  console.log(cls, 'page Export kn5 vs node job with the set:', JSON.stringify({ triangles: [a.n, b.n], onlyKn5, onlyJob }));
}

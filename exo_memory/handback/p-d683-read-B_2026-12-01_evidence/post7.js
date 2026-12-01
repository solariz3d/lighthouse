// post7.js (pane B, D683 read, item 2): for each knob setting the page pass reached (page683.js PART=7: out.hashes[tag], out.docs[tag], KN5DIR/page-<tag>.kn5),
// (a) the page's drawn edge against node's edgejob.runJob for the SAME document with the page's default set, chunk by chunk, every array hashed whole; and
// (b) that job against the kn5 the page's own Export button wrote for that setting, by triangles (vertex bits, order-free), per edge class.
// So "the preview equals the export" is read as: drawn == job (a), job == exported (b). Prints counts only: no name, no geometry.
//   node post7.js <tree> <page683-p7.json> <kn5dir>
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const [T, PJ, KD] = process.argv.slice(2);
const R = (p) => require(path.join(T, p));
const D = R('src/core/document.js'), J = R('app/preview/edgejob.js'), { resolveDoc } = R('app/core/overlapjob.js'), { createCoreTextures } = R('app/core/textures.js');
const { packTextures } = R('app/preview/edgerunner.js'), { readScene } = R('src/lookmatch/kn5scene.js'), { EDGE } = R('src/export/edgelay.js');
const P = JSON.parse(fs.readFileSync(PJ, 'utf8'));
const sha = (a) => (a ? crypto.createHash('sha256').update(Buffer.from(a.buffer, a.byteOffset, a.byteLength)).digest('hex') : 'none');
const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer), bits = (x) => { f32[0] = x; return u32[0]; };
const vkey = (Q, i) => `${bits(Q[i * 3])},${bits(Q[i * 3 + 1])},${bits(Q[i * 3 + 2])}`;
const tris = (gs) => { const m = new Map(); let n = 0; for (const g of gs) for (let t = 0; t < g.idx.length; t += 3) { const k = [vkey(g.pos, g.idx[t]), vkey(g.pos, g.idx[t + 1]), vkey(g.pos, g.idx[t + 2])].sort().join('|'); m.set(k, (m.get(k) || 0) + 1); n++; } return { m, n }; };
const parts = ['cls', 'material', 'vertices', 'positions', 'normals', 'uvs', 'indices'];
for (const tag of Object.keys(P.hashes || {})) {
  const row = { tag };
  try {
    const page = P.hashes[tag], txt = P.docs && P.docs[tag];
    if (!page || !txt) { row.skipped = !page ? 'no drawn hashes' : 'no document'; console.log(JSON.stringify(row)); continue; }
    const doc = D.parse(JSON.parse(txt).doc), r = resolveDoc(doc);
    row.fields = { w: doc.edgeApronM, slope: doc.edgeApronSlopeDeg, depth: doc.undersideDepthM };
    const set = createCoreTextures({ segments: () => r.segments, closed: () => !!r.closed }).current();
    const job = J.runJob({ doc, textures: packTextures(set, doc) });
    const hashes = job.chunks.map((c) => [c.cls, c.material, c.positions.length / 3, sha(c.positions), sha(c.normals), sha(c.uvs), sha(c.indices)].join(' '));
    const bad = []; for (let i = 0; i < Math.max(page.length, hashes.length); i++) if (page[i] !== hashes[i]) { const x = (page[i] || '').split(' '), y = (hashes[i] || '').split(' '); bad.push({ i, cls: x[0] || y[0], differ: parts.filter((p, k) => x[k] !== y[k]) }); }
    row.drawnVsJob = { chunks: [page.length, hashes.length], unequal: bad.length, bad: bad.slice(0, 6) };
    const kf = path.join(KD, `page-${tag}.kn5`);
    if (!fs.existsSync(kf)) row.exportVsJob = 'no kn5 from the page for this setting';
    else {
      const kn = readScene(fs.readFileSync(kf)).meshes.filter((x) => EDGE.test(x.name)).map((x) => ({ cls: EDGE.exec(x.name)[1], pos: x.pos, idx: x.idx }));
      const jb = job.chunks.map((c) => ({ cls: c.cls, pos: c.positions, idx: c.indices }));
      row.exportVsJob = {};
      for (const cls of [...new Set([...kn.map((x) => x.cls), ...jb.map((x) => x.cls)])].sort()) {
        const a = tris(kn.filter((x) => x.cls === cls)), b = tris(jb.filter((x) => x.cls === cls)); let onlyKn5 = 0, onlyJob = 0;
        for (const [k, c] of a.m) { const d = c - (b.m.get(k) || 0); if (d > 0) onlyKn5 += d; } for (const [k, c] of b.m) { const d = c - (a.m.get(k) || 0); if (d > 0) onlyJob += d; }
        row.exportVsJob[cls] = { triangles: [a.n, b.n], onlyKn5, onlyJob };
      }
    }
  } catch (e) { row.error = `${e.name}: ${e.code || ''} ${String(e.message).slice(0, 100)}`; }
  console.log(JSON.stringify(row));
}

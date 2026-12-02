// hand685.js (pane B, D685 read, item 5): an open track made here by hand (a 300 m bowl straight, then a quarter turn of radius 180 m, NOT closed), test-exported
// through a tree's own shell; the kn5 the export wrote is read back (tools/kn5.cjs) and, from each end of the AI line, a look straight down from 2 m above, r out in
// plan in 16 directions, is cast against the kn5's road meshes (names 1ROAD_/1GRIPnnn_). Prints the ends and, for each, the bare directions at 0.61 m and the
// largest r at which none is bare. Writes only a temp kn5, removed after.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), R = path.resolve(process.argv[2]);
const C = require(path.join(R, 'app/core/coreshell.js')), D = require(path.join(R, 'src/core/document.js')), { extend } = require(path.join(R, 'src/core/extend.js'));
const { makeExporter } = require(path.join(R, 'app/export/export.js')), AI = require(path.join(R, 'src/export/ailine.js')), { readKn5 } = require(path.join(R, 'tools/kn5.cjs'));
const RAD = 180, Q = (Math.PI * RAD) / 2;
(async () => {
  let d = extend(D.createDoc('hand685'), { length: 300, family: 'bowl' }); d = extend(d, { length: Q, transition: 40, targets: { kh: 1 / RAD } });
  const sh = await C.createCoreShell({ storage: { openDoc: async () => { throw new Error('none'); }, listDocs: async () => [] }, exporter: await makeExporter(async (p) => fs.readFileSync(path.join(R, p), 'utf8')), autosaveMs: 0 });
  sh.adopt(d); const out = sh.buildExport({ test: true }), files = out.folders[0].files;
  const ai = Buffer.from(files.find((x) => /fast_lane\.ai$/.test(x.path)).bytes), kb = Buffer.from(files.find((x) => /\.kn5$/.test(x.path)).bytes);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b685-')), tf = path.join(tmp, 'h.kn5'); fs.writeFileSync(tf, kb); const kn = readKn5(tf); fs.rmSync(tmp, { recursive: true, force: true });
  const tris = []; for (const m of kn.meshes) if (/^1(?:ROAD|GRIP\d{3})_/.test(m.name)) for (let t = 0; t + 2 < m.idx.length; t += 3) tris.push([0, 1, 2].map((j) => [m.pos[m.idx[t + j] * 3], m.pos[m.idx[t + j] * 3 + 1], m.pos[m.idx[t + j] * 3 + 2]]));
  const hits = (x, z, y0) => tris.some(([A, B, Cc]) => { const dd = (B[0] - A[0]) * (Cc[2] - A[2]) - (Cc[0] - A[0]) * (B[2] - A[2]); if (Math.abs(dd) < 1e-12) return false;
    const u = ((B[0] - x) * (Cc[2] - z) - (Cc[0] - x) * (B[2] - z)) / dd, v = ((Cc[0] - x) * (A[2] - z) - (A[0] - x) * (Cc[2] - z)) / dd, w = 1 - u - v; if (Math.min(u, v, w) < 0) return false;
    const y = u * A[1] + v * B[1] + w * Cc[1]; return y <= y0 && y >= y0 - 100; });
  const bare = (p, r) => { const o = []; for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8; if (!hits(p[0] + r * Math.cos(a), p[2] + r * Math.sin(a), p[1] + 2)) o.push(k * 22.5); } return o; };
  const reach = (p) => { let r = 0; for (let q = 0.05; q <= 3.001; q += 0.05) { if (bare(p, q).length) break; r = q; } return +r.toFixed(2); };
  const L = AI.readAiLine(ai), P = L.points.map((q) => q.pos), roadN = tris.length;
  const end = (p) => ({ pos: p.map((x) => +x.toFixed(3)), bare061: bare(p, 0.61), reachAllRound: reach(p) });
  console.log(JSON.stringify({ tree: path.basename(R), roadTris: roadN, points: P.length, aiBytes: ai.length, first: end(P[0]), second: P[1].map((x) => +x.toFixed(3)), last: end(P[P.length - 1]) }));
})().catch((e) => { console.log('ERR', e.code, e.message); process.exitCode = 1; });

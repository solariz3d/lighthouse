// cmpkn5c.js (pane B, D680 role 3): the underside class only, page kn5 vs preview (node runJob): area of each, preview vertices missing from the page, and node's own export with and without the default texture set.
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
const area = (gs) => { let a = 0; for (const g of gs) { const P = g.pos, I = g.idx; for (let t = 0; t < I.length; t += 3) { const [i, j, k] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3]; const u = [P[j] - P[i], P[j + 1] - P[i + 1], P[j + 2] - P[i + 2]], v = [P[k] - P[i], P[k + 1] - P[i + 1], P[k + 2] - P[i + 2]]; a += Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2; } } return a; };
const keys = (gs) => { const s = new Set(); for (const g of gs) for (let i = 0; i < g.pos.length / 3; i++) s.add(vkey(g.pos, i)); return s; };
const page = readScene(fs.readFileSync(path.join(KD, 'page.kn5'))).meshes.filter((x) => EDGE.test(x.name)).map((x) => ({ cls: EDGE.exec(x.name)[1], pos: x.pos, idx: x.idx }));
const job = J.runJob({ doc: D.parse(fs.readFileSync(F, 'utf8')) }).chunks.map((c) => ({ cls: c.cls, pos: c.positions, idx: c.indices }));
for (const cls of ['UNDERSKIN_', '1ROAD_APRON_', 'APRONSIDE_']) {
  const a = page.filter((x) => x.cls === cls), b = job.filter((x) => x.cls === cls), ka = keys(a), kb = keys(b);
  let missing = 0; for (const k of kb) if (!ka.has(k)) missing++;
  console.log(cls, JSON.stringify({ areaPage: +area(a).toFixed(3), areaPreview: +area(b).toFixed(3), distinctVertsPage: ka.size, distinctVertsPreview: kb.size, previewVertsNotInPage: missing }));
}

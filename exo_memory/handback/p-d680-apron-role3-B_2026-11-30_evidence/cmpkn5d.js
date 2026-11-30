// cmpkn5d.js (pane B, D680 role 3): is the page export's different underside the texture set's doing? node's own export of t02 WITH the page's default set
// (app/core/textures.js createCoreTextures, kind 'asphalt', as the page announces it) and WITHOUT, each against the preview edge (edgejob.runJob), by class:
// area, distinct vertices, preview vertices missing; and the textured node kn5 against the page's kn5 (every mesh's pos/idx bytes). Then the same textured
// export on a second tree (the base) against the first, whole-kn5 sha, so Q1 is seen with the set the page passes.   node cmpkn5d.js <tree> <kn5dir> <t02> [<base tree>]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const [T, KD, F, B] = process.argv.slice(2);
const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
const bits = (x) => { f32[0] = x; return u32[0]; };
const vkey = (P, i) => `${bits(P[i * 3])},${bits(P[i * 3 + 1])},${bits(P[i * 3 + 2])}`;
const area = (gs) => { let a = 0; for (const g of gs) { const P = g.pos, I = g.idx; for (let t = 0; t < I.length; t += 3) { const [i, j, k] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3]; const u = [P[j] - P[i], P[j + 1] - P[i + 1], P[j + 2] - P[i + 2]], v = [P[k] - P[i], P[k + 1] - P[i + 1], P[k + 2] - P[i + 2]]; a += Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2; } } return a; };
const keys = (gs) => { const s = new Set(); for (const g of gs) for (let i = 0; i < g.pos.length / 3; i++) s.add(vkey(g.pos, i)); return s; };
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 16);
async function kn5Of(tree, textured) {
  const R = (p) => require(path.join(tree, p));
  const D = R('src/core/document.js'), { createCoreShell } = R('app/core/coreshell.js'), { makeExporter } = R('app/export/export.js');
  const sh = await createCoreShell({ autosaveMs: 0, exporter: await makeExporter(async (rel) => fs.readFileSync(path.join(tree, rel), 'utf8')) });
  sh.adopt(D.parse(fs.readFileSync(F, 'utf8')));
  let textures = null;
  if (textured) { const { createCoreTextures } = R('app/core/textures.js'); const segs = sh.exportArgs({})[0]; textures = createCoreTextures({ segments: () => segs, closed: () => true }).refresh(); }
  const kn = sh.buildExport({ textures }).folders.flatMap((f) => f.files).find((x) => /\.kn5$/i.test(x.path));
  return Buffer.from(kn.bytes.buffer, kn.bytes.byteOffset, kn.bytes.byteLength);
}
(async () => {
  const R = (p) => require(path.join(T, p));
  const D = R('src/core/document.js'), J = R('app/preview/edgejob.js'), { readScene } = R('src/lookmatch/kn5scene.js'), { EDGE } = R('src/export/edgelay.js');
  const edge = (scene) => scene.meshes.filter((x) => EDGE.test(x.name)).map((x) => ({ cls: EDGE.exec(x.name)[1], pos: x.pos, idx: x.idx }));
  const job = J.runJob({ doc: D.parse(fs.readFileSync(F, 'utf8')) }).chunks.map((c) => ({ cls: c.cls, pos: c.positions, idx: c.indices }));
  const pageBytes = fs.readFileSync(path.join(KD, 'page.kn5')), page = readScene(pageBytes);
  const plainB = await kn5Of(T, false), texB = await kn5Of(T, true);
  const sets = { pageExport: edge(page), nodePlain: edge(readScene(plainB)), nodeTextured: edge(readScene(texB)) };
  for (const cls of ['UNDERSKIN_', '1ROAD_APRON_', 'APRONSIDE_']) {
    const pv = job.filter((x) => x.cls === cls), kp = keys(pv), row = { previewArea: +area(pv).toFixed(3), previewVerts: kp.size };
    for (const [n, gs] of Object.entries(sets)) { const g = gs.filter((x) => x.cls === cls), k = keys(g); let miss = 0; for (const x of kp) if (!k.has(x)) miss++; row[n] = { area: +area(g).toFixed(3), verts: k.size, previewVertsMissing: miss }; }
    console.log(cls, JSON.stringify(row));
  }
  const tex = readScene(texB);
  let same = 0, differ = 0; const differNames = {};
  page.meshes.forEach((m, i) => { const o = tex.meshes[i]; const eq = o && o.name === m.name && Buffer.compare(Buffer.from(m.pos.buffer, m.pos.byteOffset, m.pos.byteLength), Buffer.from(o.pos.buffer, o.pos.byteOffset, o.pos.byteLength)) === 0 && String(m.idx) === String(o.idx); if (eq) same++; else { differ++; const c = m.name.replace(/[0-9_]+$/, '').slice(0, 14); differNames[c] = (differNames[c] || 0) + 1; } });
  console.log('page kn5 vs node textured kn5, meshes (pos+idx):', JSON.stringify({ meshes: [page.meshes.length, tex.meshes.length], same, differ, differNames, wholeFileSame: sha(pageBytes) === sha(texB) }));
  if (B) { const baseTex = await kn5Of(B, true); console.log('textured kn5, base vs branch:', JSON.stringify({ base: sha(baseTex), branch: sha(texB), same: sha(baseTex) === sha(texB) })); }
})().catch((e) => { console.error(e); process.exit(1); });

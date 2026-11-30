// cmpkn5.js (pane B, D680 role 3): the page's OWN export against the page's OWN preview, both made in the browser's engine (page680.js PART=3), and both against node.
//   A. the page's kn5 (read back with src/lookmatch/kn5scene.js readScene): its edge nodes against the page's edge chunks: positions and normals, largest difference
//   B. the page's kn5 against node's kn5 of the same document (the shell's buildExport): per mesh, which arrays differ and by how much, counted by node class
//   C. node's edge job against the page's chunks: positions and normals, largest difference
// Numbers and node classes only.   node cmpkn5.js <tree> <kn5dir> <t02 copy>
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const [T, KD, F] = process.argv.slice(2);
const R = (p) => require(path.join(T, p));
const D = R('src/core/document.js'), J = R('app/preview/edgejob.js'), { createCoreShell } = R('app/core/coreshell.js'), { makeExporter } = R('app/export/export.js');
const { readScene } = R('src/lookmatch/kn5scene.js'), { EDGE } = R('src/export/edgelay.js');
const f32 = (b) => new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
const worst = (a, b) => { if (!a || !b || a.length !== b.length) return a && b ? `length ${a.length}/${b.length}` : 'missing'; let w = 0, n = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); if (d > w) w = d; if (d !== 0) n++; } return { worst: w, values: n }; };
const fold = (rows) => { const o = { compared: rows.length, exact: 0, worst: 0, valuesOff: 0, lengthOff: 0 }; for (const r of rows) { if (typeof r === 'string') { o.lengthOff++; continue; } if (r.values === 0) o.exact++; o.worst = Math.max(o.worst, r.worst); o.valuesOff += r.values; } return o; };
const cls = (name) => { const m = EDGE.exec(name); return m ? m[1] : name.replace(/[0-9_]+$/, '').slice(0, 14); };
(async () => {
  const pageScene = readScene(fs.readFileSync(path.join(KD, 'page.kn5')));
  const n = fs.readdirSync(KD).filter((x) => /^chunk\d+\.nrm$/.test(x)).length;
  const pc = Array.from({ length: n }, (_, i) => ({ pos: f32(fs.readFileSync(path.join(KD, `chunk${i}.pos`))), nrm: f32(fs.readFileSync(path.join(KD, `chunk${i}.nrm`))) }));
  const pe = pageScene.meshes.filter((m) => EDGE.test(m.name));
  const A = { pos: fold(pe.map((m, i) => worst(m.pos, pc[i] && pc[i].pos))), nrm: fold(pe.map((m, i) => worst(m.nrm, pc[i] && pc[i].nrm))), nodes: pe.length, chunks: n };
  console.log('A page kn5 edge nodes vs page chunks:', JSON.stringify(A));
  const doc = D.parse(fs.readFileSync(F, 'utf8'));
  const job = J.runJob({ doc });
  const C = { pos: fold(job.chunks.map((c, i) => worst(c.positions, pc[i] && pc[i].pos))), nrm: fold(job.chunks.map((c, i) => worst(c.normals, pc[i] && pc[i].nrm))) };
  console.log('C node job vs page chunks:', JSON.stringify(C));
  const sh = await createCoreShell({ autosaveMs: 0, exporter: await makeExporter(async (rel) => fs.readFileSync(path.join(T, rel), 'utf8')) }); sh.adopt(doc);
  const kn = sh.buildExport({}).folders.flatMap((f) => f.files).find((x) => /\.kn5$/i.test(x.path));
  const nodeScene = readScene(Buffer.from(kn.bytes.buffer, kn.bytes.byteOffset, kn.bytes.byteLength));
  const B = { meshes: [pageScene.meshes.length, nodeScene.meshes.length], namesSame: pageScene.meshes.every((m, i) => nodeScene.meshes[i] && nodeScene.meshes[i].name === m.name), byClass: {} };
  pageScene.meshes.forEach((m, i) => {
    const o = nodeScene.meshes[i]; if (!o) return;
    const k = cls(m.name), e = B.byClass[k] || (B.byClass[k] = { meshes: 0, posOff: 0, nrmOff: 0, uvOff: 0, idxOff: 0, posWorst: 0, nrmWorst: 0, uvWorst: 0 });
    e.meshes++;
    for (const [a, key] of [['pos', 'pos'], ['nrm', 'nrm'], ['uv', 'uv']]) { const r = worst(m[a], o[a]); if (typeof r === 'string') { e[`${key}Off`]++; continue; } if (r.values) { e[`${key}Off`]++; e[`${key}Worst`] = Math.max(e[`${key}Worst`], r.worst); } }
    if (String(m.idx) !== String(o.idx)) e.idxOff++;
  });
  for (const k of Object.keys(B.byClass)) { const e = B.byClass[k]; if (!e.posOff && !e.nrmOff && !e.uvOff && !e.idxOff) B.byClass[k] = `${e.meshes} meshes, equal`; }
  console.log('B page kn5 vs node kn5:', JSON.stringify(B));
})().catch((e) => { console.error(e); process.exit(1); });

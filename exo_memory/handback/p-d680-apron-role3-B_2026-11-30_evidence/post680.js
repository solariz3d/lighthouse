// post680.js (pane B, D680 role 3): what the page showed and wrote, against node, on the page's OWN document (its last autosave, after the three Redos):
//   1. the page's edge (the tapped worker answer's hashes) = edgejob.runJob on that document in node, chunk by chunk (positions, normals, uvs, indices);
//   2. the page's Export (the bytes its Export button sent, hashed in the page) = the shell's buildExport in node on that document, file by file;
//   3. the export's kn5 read back (src/lookmatch/kn5scene.js readScene): its edge nodes against the job's chunks, the largest difference in metres;
//   4. (b) the lane reds the HUD said = runJob(...).lane.red on the fixture with its lane on the road.
//   node post680.js <tree> <page680.json>
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const [T, PJ] = process.argv.slice(2);
const R = (p) => require(path.join(T, p));
const D = R('src/core/document.js'), J = R('app/preview/edgejob.js'), { createCoreShell } = R('app/core/coreshell.js'), { makeExporter } = R('app/export/export.js');
const { readScene } = R('src/lookmatch/kn5scene.js'), { EDGE } = R('src/export/edgelay.js');
const page = JSON.parse(fs.readFileSync(PJ, 'utf8'));
const sha = (a) => (a ? crypto.createHash('sha256').update(Buffer.from(a.buffer, a.byteOffset, a.byteLength)).digest('hex') : 'none');
const shaB = (b) => crypto.createHash('sha256').update(typeof b === 'string' ? Buffer.from(b, 'utf8') : Buffer.from(b.buffer, b.byteOffset, b.byteLength)).digest('hex');
const res = {};
(async () => {
  const doc = D.parse(JSON.parse(page.pageDocText).doc);
  res.fields = { edgeApronM: doc.edgeApronM, edgeApronSlopeDeg: doc.edgeApronSlopeDeg, undersideDepthM: doc.undersideDepthM };
  // 1
  const job = J.runJob({ doc }), mine = job.chunks.map((c) => [c.cls, c.material, c.positions.length / 3, sha(c.positions), sha(c.normals), sha(c.uvs), sha(c.indices)].join(' '));
  res.edge = { nodeChunks: mine.length, pageChunks: (page.h3 || []).length, equalToPageAfterRedo: JSON.stringify(mine) === JSON.stringify(page.h3), firstUnequal: mine.findIndex((x, i) => !page.h3 || x !== page.h3[i]) };
  if (page.savedText) { const rd = D.parse(page.savedText); res.savedEqualsAutosave = D.serialize(rd) === D.serialize(doc); }
  // 2
  const get = async (rel) => fs.readFileSync(path.join(T, rel), 'utf8');
  const sh = await createCoreShell({ autosaveMs: 0, exporter: await makeExporter(get) }); sh.adopt(doc);
  const ex = sh.buildExport({});
  const nodeFiles = ex.folders.flatMap((f) => f.files.map((x) => ({ path: x.path, len: x.bytes.length, sha: shaB(x.bytes) })));
  const exp = (page.steps.find((s) => s.name === 'export') || {}).exported || [];
  const pageFiles = exp.flatMap((e) => e.files);
  // the page's header paths are relative to the folder; node's are under /export/<folder>/: compare by the path's tail
  const tail = (p) => p.replace(/\\/g, '/').split('/').slice(-1)[0];
  const byTail = new Map(pageFiles.map((f) => [tail(f.path) + '|' + f.len, f.sha]));
  res.export = { nodeFiles: nodeFiles.length, pageFiles: pageFiles.length, equal: nodeFiles.filter((f) => byTail.get(tail(f.path) + '|' + f.len) === f.sha).length };
  res.export.unequalExt = nodeFiles.filter((f) => byTail.get(tail(f.path) + '|' + f.len) !== f.sha).map((f) => f.path.replace(/^.*\./, '.'));
  // 3
  const kn = ex.folders.flatMap((f) => f.files).find((x) => /\.kn5$/i.test(x.path));
  const scene = readScene(Buffer.from(kn.bytes.buffer, kn.bytes.byteOffset, kn.bytes.byteLength));
  const edges = scene.meshes.filter((m) => EDGE.test(m.name));
  let worst = 0, exactPos = 0, same = 0, vcount = 0;
  const pairs = Math.min(edges.length, job.chunks.length);
  for (let i = 0; i < pairs; i++) {
    const m = edges[i], c = job.chunks[i];
    if (m.pos.length !== c.positions.length) continue;
    same++; let ex0 = true;
    for (let k = 0; k < c.positions.length; k++) { const d = Math.abs(m.pos[k] - c.positions[k]); if (d > worst) worst = d; if (d !== 0) ex0 = false; }
    if (ex0) exactPos++; vcount += c.positions.length / 3;
  }
  res.kn5 = { edgeNodes: edges.length, jobChunks: job.chunks.length, sameLength: same, exactPositions: exactPos, worstM: worst, vertices: vcount, classesKn5: [...new Set(edges.map((m) => EDGE.exec(m.name)[1]))], classesJob: [...new Set(job.chunks.map((c) => c.cls))] };
  // 4
  if (page.bDocText) { const b = D.parse(page.bDocText), rb = J.runJob({ doc: b }); const hudStep = page.steps.find((s) => s.name === 'b-lane-reds'); res.b = { nodeRed: rb.lane && rb.lane.red, hud: hudStep && hudStep.hud }; }
  console.log(JSON.stringify(res, null, 1));
})().catch((e) => { console.error(e); process.exit(1); });

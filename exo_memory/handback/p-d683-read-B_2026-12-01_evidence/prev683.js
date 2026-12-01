// prev683.js (pane B, D683 read, item 1, prove it): the PREVIEW's edge for each track given, as the page lays it: app/preview/edgejob.js runJob with the page's default
// texture set (app/core/textures.js createCoreTextures, packed by app/preview/edgerunner.js packTextures), every chunk hashed whole (class, material, positions, normals,
// uvs, indices). Run once per tree; preview683cmp.js compares the two. Written by file number (tNN / fx<index>): no name, no geometry.
//   node prev683.js <tree> <variant: none | explicit | flat> <out.json> <track files...>
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const [T, VARIANT, OUT, ...FILES] = process.argv.slice(2), R = (p) => require(path.join(T, p));
const D = R('src/core/document.js'), J = R('app/preview/edgejob.js'), { resolveDoc } = R('app/core/overlapjob.js'), { createCoreTextures } = R('app/core/textures.js'), { packTextures } = R('app/preview/edgerunner.js');
const VARY = { none: (d) => d, explicit: (d) => D.setUndersideDepth(D.setEdgeApronSlope(D.setEdgeApron(d, 2), 25), 1.5), flat: (d) => D.setEdgeApronSlope(d, 0) }[VARIANT];
if (!VARY) throw new Error('unknown variant ' + VARIANT);
const sha = (a) => (a ? crypto.createHash('sha256').update(Buffer.from(a.buffer, a.byteOffset, a.byteLength)).digest('hex').slice(0, 24) : 'none');
const out = [];
for (const f of FILES) {
  const id = path.basename(f).replace(/\.t180track$/, ''), row = { id: /^t\d\d$/.test(id) ? id : `fx${FILES.indexOf(f)}`, variant: VARIANT };
  const t0 = Date.now();
  try {
    const doc = VARY(D.parse(fs.readFileSync(f, 'utf8'))), r = resolveDoc(doc);
    const set = createCoreTextures({ segments: () => r.segments, closed: () => !!r.closed }).current();
    const job = J.runJob({ doc, textures: packTextures(set, doc) });
    row.chunks = job.chunks.map((c) => [c.cls, c.material, c.positions.length / 3, sha(c.positions), sha(c.normals), sha(c.uvs), sha(c.indices)].join(' '));
    row.lane = job.lane ? job.lane.red : null;
  } catch (e) { row.error = `${e.name}: ${e.code || ''} ${String(e.message).slice(0, 60)}`; }
  row.ms = Date.now() - t0; out.push(row); console.error(row.id, row.error || `${row.chunks.length} chunks`, row.ms);
  fs.writeFileSync(OUT, JSON.stringify(out));
}

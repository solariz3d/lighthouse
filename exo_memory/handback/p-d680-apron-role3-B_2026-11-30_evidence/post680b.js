// post680b.js (pane B, D680 role 3): where the page's edge and node's part. (1) the page's FIRST edge (h0, t02 as restored) against node's runJob on the t02
// copy as read from disk and on the page's restored document text; (2) for each unequal chunk, which of its arrays differ (count, vertex count, the four hashes).
// (3) whether the page's autosave text equals the copy re-serialized. Numbers only.
//   node post680b.js <tree> <page680.json> <t02 copy>
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const [T, PJ, F] = process.argv.slice(2);
const D = require(path.join(T, 'src/core/document.js')), J = require(path.join(T, 'app/preview/edgejob.js'));
const page = JSON.parse(fs.readFileSync(PJ, 'utf8'));
const sha = (a) => (a ? crypto.createHash('sha256').update(Buffer.from(a.buffer, a.byteOffset, a.byteLength)).digest('hex') : 'none');
const hashes = (doc) => J.runJob({ doc }).chunks.map((c) => [c.cls, c.material, c.positions.length / 3, sha(c.positions), sha(c.normals), sha(c.uvs), sha(c.indices)].join(' '));
const parts = ['cls', 'material', 'vertices', 'positions', 'normals', 'uvs', 'indices'];
const cmp = (a, b, label) => {
  const bad = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) { const x = (a[i] || '').split(' '), y = (b[i] || '').split(' '); bad.push({ i, cls: x[0], verts: [x[2], y[2]], differ: parts.filter((p, k) => x[k] !== y[k]) }); }
  console.log(label, JSON.stringify({ n: [a.length, b.length], unequal: bad.length, bad }));
};
const disk = D.parse(fs.readFileSync(F, 'utf8'));
cmp(hashes(disk), page.h0 || [], 'first edge: node on the disk copy vs page h0:');
const last = D.parse(JSON.parse(page.pageDocText).doc);
const k2 = D.setUndersideDepth(D.setEdgeApronSlope(disk, 30), 1.2);
console.log('page doc after redo == disk copy + slope 30 + depth 1.2 (serialized):', D.serialize(last) === D.serialize(k2));
cmp(hashes(last), page.h3 || [], 'after redo: node on the page doc vs page h3:');

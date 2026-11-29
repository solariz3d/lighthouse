// time680.js <tree> <file> <label>: pane C, D680 merge. One preview edge job as O timed it (app/preview/edgejob.js runJob({ doc }) in node, p-d680-apron-preview-O §2.4):
// prints { label, ms, chunks, vertices, heapMB, closed, pit, km } and no name. The track's length and its pit lane are printed so a copy can be matched to O's t02
// (25.05 km, closed, a pit lane) without naming it.
'use strict';
const fs = require('fs'), path = require('path');
const [, , TREE, FILE, LABEL = ''] = process.argv;
if (!TREE || !FILE) { console.error('usage: time680.js <tree> <file> <label>'); process.exit(2); }
const D = require(path.join(TREE, 'src', 'core', 'document.js'));
const J = require(path.join(TREE, 'app', 'preview', 'edgejob.js'));
const A = require(path.join(TREE, 'src', 'core', 'adapter.js'));
const doc = D.parse(fs.readFileSync(FILE, 'utf8'));
const km = A.toSegments(doc).reduce((a, g) => a + (g.length || 0), 0) / 1000;
const t0 = process.hrtime.bigint(), res = J.runJob({ doc }), ms = Number(process.hrtime.bigint() - t0) / 1e6;
const vertices = res.chunks.reduce((a, c) => a + c.positions.length / 3, 0);
console.log(JSON.stringify({ label: LABEL, ms: Math.round(ms), chunks: res.chunks.length, vertices, heapMB: Math.round(process.memoryUsage().heapUsed / 1048576), closed: !!doc.closed, pit: !!doc.pitLane, km: Number(km.toFixed(2)) }));

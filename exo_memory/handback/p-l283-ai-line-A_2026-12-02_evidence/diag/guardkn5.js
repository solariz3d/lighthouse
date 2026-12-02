// guardkn5.js (pane A, L283): a tree's src/export/acrays.js acNormalsCheck on an exported track's COPIES (its kn5 through tools/kn5.cjs, its fast_lane.ai).
// usage: node guardkn5.js <tree> <track.kn5> <fast_lane.ai>
'use strict';
const path = require('path'), fs = require('fs'), T = path.resolve(process.argv[2]);
const { readKn5 } = require(path.join(T, 'tools/kn5.cjs')), { acNormalsCheck } = require(path.join(T, 'src/export/acrays.js'))   /* the draft: acrays.draft.js here, placed at src/export/acrays.js in a builder tree */;
const k = readKn5(process.argv[3]), b = fs.readFileSync(process.argv[4]), n = b.readInt32LE(4), pts = [];
for (let i = 0; i < n; i++) pts.push([0, 1, 2].map((j) => b.readFloatLE(16 + i * 20 + j * 4)));
const scene = { root: { children: k.meshes.map((m) => ({ type: 'mesh', name: m.name, positions: m.pos, normals: null, indices: m.idx })) } };
const names = {}; for (const m of k.meshes) { const key = (/^(\d*[A-Z]+)/.exec(m.name) || [, m.name])[1]; names[key] = (names[key] || 0) + 1; }
console.log('meshes by prefix', JSON.stringify(names), 'points', n);
const t0 = Date.now(), r = acNormalsCheck(pts, scene);
console.log(JSON.stringify(r), `${Date.now() - t0} ms`);

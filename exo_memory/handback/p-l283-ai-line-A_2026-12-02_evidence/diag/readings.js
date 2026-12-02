// readings.js (pane A, L283): the draft guard's AC pass under each of its four readings separately, on an exported track's copies.
'use strict';
const path = require('path'), fs = require('fs'), T = path.resolve(process.argv[2]);
const { readKn5 } = require(path.join(T, 'tools/kn5.cjs')), A = require(path.join(T, 'src/export/acrays.js'))   /* the draft: acrays.draft.js here, placed at src/export/acrays.js in a builder tree */._internal;
const k = readKn5(process.argv[3]), b = fs.readFileSync(process.argv[4]), n = b.readInt32LE(4), pts = [];
for (let i = 0; i < n; i++) pts.push([0, 1, 2].map((j) => Math.fround(b.readFloatLE(16 + i * 20 + j * 4))));
const scene = { root: { children: k.meshes.map((m) => ({ type: 'mesh', name: m.name, positions: m.pos, normals: null, indices: m.idx })) } };
for (const [name, re] of [['narrow', /^1(?:ROAD|GRIP\d{3})_/], ['wide', /^\d+[A-Z]/]]) { const G = A.gridOf(A.trianglesOf(scene, re)); for (const backs of [false, true]) { const c = A.replay(pts, G, backs); console.log(`${name}, back faces ${backs ? 'seen' : 'not seen'}: ${c ? `crash at point ${c.point}` : 'loads'}`); } }

// o_bankmap.js (pane O, L279 render; scratch, read-only): his track's copy through the tree's own adapter: length, closed, the
// pieces, and the bank to gravity along s (the road's right axis against world up), to choose stations for the views.
//   usage: node o_bankmap.js <tree> <track copy>
'use strict';
const fs = require('fs'), path = require('path');
const T = path.resolve(process.argv[2]);
const D = require(path.join(T, 'src/core/document.js')), { toPath } = require(path.join(T, 'src/core/adapter.js'));
const doc = D.parse(fs.readFileSync(process.argv[3], 'utf8'));
const P = toPath(doc, { step: 2 }).path, S = P.samples;
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const bankOf = (q) => { const R = cross(q.T, q.U); return Math.asin(Math.max(-1, Math.min(1, R[1]))) * 180 / Math.PI; };   // + : the right side is UP
let acc = 0; const pieces = doc.pieces.map((p) => { const o = { type: p.type, from: +acc.toFixed(1), length: +(p.length || 0).toFixed(1) }; acc += p.length || 0; return o; });
console.log(JSON.stringify({ closed: !!doc.closed, lengthM: +S[S.length - 1].s.toFixed(1), samples: S.length, edgeApronSlopeDeg: doc.edgeApronSlopeDeg, undersideDepthM: doc.undersideDepthM, pieces }));
for (let s = 0; s <= S[S.length - 1].s; s += 250) { const q = S.reduce((b, x) => (Math.abs(x.s - s) < Math.abs(b.s - s) ? x : b)); console.log(s, 'bank', bankOf(q).toFixed(1), 'pos', q.pos.map((v) => v.toFixed(0)).join(',')); }

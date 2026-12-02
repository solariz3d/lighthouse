// aidiff.js (pane B, D685): two AI line files (base, branch), field by field, as the base tree's readAiLine reads them: header fields, per point the position,
// length and id, per extra record each field; and the raw bytes that differ, grouped into the records they fall in.
'use strict';
const fs = require('fs'), path = require('path'), A = require(path.resolve(__dirname, 'base/src/export/ailine.js'));
const [fa, fb] = process.argv.slice(2), ba = fs.readFileSync(fa), bb = fs.readFileSync(fb), a = A.readAiLine(ba), b = A.readAiLine(bb), n = a.points.length;
const hdr = ['version', 'lapTime', 'sampleCount', 'hasGrid'].filter((k) => a[k] !== b[k]);
let posDiff = [], idDiff = 0, lenDiff = [], maxLenErr = 0;
const sh = Math.hypot(...[0, 1, 2].map((j) => a.points[1].pos[j] - a.points[0].pos[j])) - Math.hypot(...[0, 1, 2].map((j) => b.points[1].pos[j] - b.points[0].pos[j]));
for (let k = 0; k < n; k++) { const p = a.points[k], q = b.points[k];
  if (p.pos.some((x, j) => x !== q.pos[j])) posDiff.push(k); if (p.id !== q.id) idDiff++;
  if (p.length !== q.length) { lenDiff.push(k); if (k > 0) maxLenErr = Math.max(maxLenErr, Math.abs(p.length - sh - q.length)); } }
const exDiff = []; for (let k = 0; k < a.extra.length; k++) { const f = Object.keys(a.extra[k]).filter((x) => a.extra[k][x] !== b.extra[k][x]); if (f.length) exDiff.push(k + ':' + f.join('/')); }
let nb = 0; for (let i = 0; i < Math.min(ba.length, bb.length); i++) if (ba[i] !== bb[i]) nb++;
const iv = (l) => (l.length > 6 ? `${l.slice(0, 3).join(',')}..${l.slice(-2).join(',')} (${l.length})` : l.join(','));
console.log(JSON.stringify({ file: path.basename(fa), size: [ba.length, bb.length], n: [n, b.points.length], hdr, bytesDiffer: nb, posMoved: iv(posDiff), idsDiffer: idDiff,
  lengthsMoved: lenDiff.length, lengthsFrom: lenDiff[0], startShift: +sh.toFixed(4), maxLenErrVsShift: +maxLenErr.toExponential(2), extraDiff: exDiff.length > 8 ? exDiff.slice(0, 4).concat(['…'], exDiff.slice(-3)) : exDiff }));

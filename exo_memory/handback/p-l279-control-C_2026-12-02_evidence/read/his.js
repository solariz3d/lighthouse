// his.js <tree> <dir>: pane C, L279 read. READ ONLY, on copies. Each of his tracks (numbered as sorted, no names): parsed?, closed?, length, banked (any road piece's
// bank channel off 0 by more than 1e-6 rad anywhere, read every 1 m), and its apron fields as saved.
'use strict';
const fs = require('fs'), path = require('path'), T = path.resolve(process.argv[2]), DIR = process.argv[3];
const D = require(path.join(T, 'src/core/document.js'));
fs.readdirSync(DIR).filter((f) => f.endsWith('.t180track')).sort().forEach((f, n) => {
  let d; try { d = D.parse(fs.readFileSync(path.join(DIR, f), 'utf8')); } catch (e) { console.log(JSON.stringify({ track: n + 1, unparsed: e.code })); return; }
  let banked = 0, L = 0;
  for (const P of d.pieces) { L += P.length || 0; if (P.type !== 'road') continue; for (let s = 0; s <= P.length; s += 1) if (Math.abs(D.channelValue(P, 'phi', s)) > 1e-6) { banked++; break; } }
  console.log(JSON.stringify({ track: n + 1, closed: !!d.closed, pieces: d.pieces.length, L: Math.round(L), bankedPieces: banked, apron: { edgeApronM: d.edgeApronM, edgeApronSlopeDeg: d.edgeApronSlopeDeg, undersideDepthM: d.undersideDepthM }, pitLane: !!d.pitLane }));
});

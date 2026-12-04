// road.js: the landing road after a lip row, from P's profile (scratch only; no geometry leaves scratch). Returns
// { xLand, yAt(x), slopeDeg } with x horizontal from the lip row and y relative to it.
'use strict';
const fs = require('fs');
let P = null;
module.exports = function road(lipRow, file = 'C:/consonance-scratch/e-n23/lines/n23_driven_lips_runup1_9col_L.csv') {
  if (!P) P = fs.readFileSync(file, 'utf8').trim().split(/\r?\n/).slice(1).map((l) => l.split(',').map(Number));
  const L = P[lipRow]; let k = lipRow; while (P[k + 1][7] === 1 || k === lipRow) { k++; if (P[k][7] !== 1 && k > lipRow + 1) break; }
  // k: first row after the lip with air 0 (as airLanding: skip the lip row, then rows with air 1)
  k = lipRow; if (P[k][7] !== 1) k++; while (P[k][7] === 1) k++;
  const pts = []; let X = 0;
  for (let i = lipRow; i < lipRow + 600 && i < P.length; i++) { if (i > lipRow) X += Math.hypot(P[i][1] - P[i - 1][1], P[i][3] - P[i - 1][3]); pts.push({ i, x: X, y: P[i][2] - L[2] }); }
  const land = pts.find((p) => p.i === k), a = pts.find((p) => p.i === k), b = pts.find((p) => p.i === k + 5);
  const yAt = (x) => { if (x < land.x) return null; for (let j = 1; j < pts.length; j++) if (x <= pts[j].x) { const p = pts[j - 1], q = pts[j]; return p.y + (q.y - p.y) * (x - p.x) / (q.x - p.x); } return -1e9; };
  return { xLand: land.x, yAt, slopeDeg: Math.atan2(b.y - a.y, b.x - a.x) / D(), landRow: k };
};
function D() { return Math.PI / 180; }

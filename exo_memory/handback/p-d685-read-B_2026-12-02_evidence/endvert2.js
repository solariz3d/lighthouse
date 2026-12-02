// endvert.js (pane B, D685): can clearVertical, which runs after endsIn, move an open line's end point back inside END_IN_M? A road of 0.5 m stations whose
// pitch rises from 0 to PEAK degrees over its last RISE metres (a climb through vertical at its end); prints where the first and last points sit.
'use strict';
const [tree, PEAK, RISE, LEN] = process.argv.slice(2).map((x, i) => (i ? Number(x) : x));
const { generateAiLine, END_IN_M } = require(require('path').resolve(tree, 'src/export/ailine.js'));
const [A, H] = [Number(process.argv[6] || 44), Number(process.argv[7] || 49)], D2R = Math.PI / 180, PH = (s) => (s < A - 6 ? 0 : s < A ? ((s - (A - 6)) / 6) * 90 * D2R : s <= H ? 90 * D2R : (90 + ((s - H) / Math.max(0.5, LEN - H)) * PEAK) * D2R);
const stations = [], secs = []; let x = 0, y = 0; const n = Math.round(LEN / 0.5);
for (let i = 0; i <= n; i++) {
  const s = i * 0.5, ph = PH(s);
  if (i) { const p0 = PH((i - 1) * 0.5), pm = (ph + p0) / 2; x += 0.5 * Math.cos(pm); y += 0.5 * Math.sin(pm); }
  const pos = [x, y, 0], nrm = [-Math.sin(ph), Math.cos(ph), 0];
  stations.push({ s, kappa: 0, gapNext: false }); secs.push({ P: [[x, y, -5], pos, [x, y, 5]], N: [nrm, nrm, nrm], font: [0, 0] });
}
try {
  const L = generateAiLine({ stations, length: LEN }, secs, { mode: 'floor', every: 3, open: true }), P = L.points.map((p) => p.pos);
  const idx = (p) => secs.findIndex((q) => q.P[1][0] === p[0] && q.P[1][1] === p[1]);
  const a = idx(P[0]), b = idx(P[P.length - 1]);
  console.log(JSON.stringify({ tree, PEAK, RISE, first_s: a * 0.5, last_s: b * 0.5, fromEnd: +(LEN - b * 0.5).toFixed(2), END_IN_M }));
} catch (e) { console.log(JSON.stringify({ tree, PEAK, RISE, err: e.code })); }

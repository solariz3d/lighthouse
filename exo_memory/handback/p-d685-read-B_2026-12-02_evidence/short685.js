// short685.js (pane B, D685): straight open roads of L metres at 2 m stations (the export's step), generate + encode as fromwords.js does; the outcome per tree
'use strict';
const path = require('path'), out = {};
for (const t of ['base', 'br']) { const A = require(path.resolve(t, 'src/export/ailine.js'));
  for (let L = 4; L <= 20; L += 1) { const n = Math.floor(L / 2), st = [], secs = [];
    for (let i = 0; i <= n; i++) { const s = Math.min(i * 2, L), pos = [s, 0, 0], nr = [0, 1, 0]; st.push({ s, kappa: 0, gapNext: false }); secs.push({ P: [[s, 0, -5], pos, [s, 0, 5]], N: [nr, nr, nr], font: [0, 0] }); }
    let r; try { const line = A.generateAiLine({ stations: st, length: L }, secs, { mode: 'floor', DS: 2, open: true }); A.encodeAiLine(line); r = 'ok ' + line.points.length + 'pts'; } catch (e) { r = e.code || ('MSG ' + e.message.slice(0, 40)); }
    (out[L] = out[L] || {})[t] = r; } }
for (const [L, o] of Object.entries(out)) console.log(L + ' m', o.base.padEnd(14), o.br, o.base.startsWith('ok') !== o.br.startsWith('ok') ? '  <-- differs' : '');

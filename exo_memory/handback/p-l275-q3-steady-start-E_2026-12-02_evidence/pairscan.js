// pairscan.js <tree>: pane E, L275 Q3. For sideways and height nudges at the head (delta, radius, centre varied), the held offset's first two control points
// against the head's pair rounded once (v, v + m*K0/3 on the 0.1 mm grid). Counts heads where they differ on this tree.
'use strict';
const path = require('path'), T = path.resolve(process.argv[2]);
const D = require(path.join(T, 'src/core/document.js')), { createCoreShell } = require(path.join(T, 'app/core/coreshell.js')), { extendOptions } = require(path.join(T, 'app/core/panel.js'));
const BLANK = { turn: '', climb: '', bank: '', width: '', cup: '', edge: '', edgeR: '', widthR: '', start: '', tube: '' };
const q = (x) => Number(x.toFixed(4)) + 0;
(async () => {
  let n = 0, differ = 0; const ex = [];
  for (const [chName, c] of [['lateral', 'l'], ['height', 'h']]) for (const delta of [0.7, 1.3, 2.9]) for (const L0 of [437, 77, 513]) for (const L1 of [30, 47, 333]) { const r = 40, back = 15;
    const s = await createCoreShell({ autosaveMs: 0 }); s.extend({ family: 'bowl', length: L0 });
    s.beginBrush({ mode: 'local', channel: chName, s0: L0 - back, r }); s.brushTo(delta); s.endBrush();
    const E = D.endState(s.getState().history.present)[c]; if (E.m === 0) continue;
    s.extend(extendOptions({ ...BLANK, length: L1, head: s.headState() }));
    const P = s.getState().history.present.pieces.at(-1), K0 = P.knots[0], want = [q(E.v), q(E.v + E.m * K0 / 3)], got = P.channels[c].slice(0, 2);
    n++; if (got[0] !== want[0] || got[1] !== want[1]) { differ++; if (ex.length < 5) ex.push({ chName, delta, L0, L1, got, want }); }
  }
  console.log(JSON.stringify({ heads: n, differ, ex }));
})();

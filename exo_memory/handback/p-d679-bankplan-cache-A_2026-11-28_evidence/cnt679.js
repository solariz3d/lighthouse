// cnt679.js: D679 probe. On the fixtures (test/even_fixtures.js, flat and B-, the run 200..440, both edges kept), one warmed Even drag step through the core shell
// (sculptTo), counting the calls of bankPlan, toSegments (with and without a segment cache) and pieceOffsets, and on how many DISTINCT documents each ran.
// The tree must carry the counter lines (global.__CNT) added to a scratch copy only. Prints counts only. usage: node cnt679.js <probe tree>
'use strict';
const path = require('path');
const TREE = process.argv[2];
const F = require(path.join(TREE, 'test', 'even_fixtures.js'));
let on = false, calls = {}, ids = new WeakMap(), nid = 0, docsBy = {};
global.__CNT = (what, doc) => {
  if (!on) return;
  let id = ids.get(doc); if (id === undefined) ids.set(doc, (id = ++nid));
  calls[what] = (calls[what] || 0) + 1;
  (docsBy[what] || (docsBy[what] = new Set())).add(id);
};
(async () => {
  for (const fx of ['flat', 'B-']) for (const hold of ['left', 'right']) {
    const base = F.fixture(fx), sh = await F.shellOn(base), run = F.runPieces(base);
    sh.selectPiece(run.from); sh.selectPiece(run.to, { extend: true });
    sh.beginSculpt({ tool: 'even', hold });
    const b = sh.getState().brush;
    if (!(b && b.mode === 'even')) { console.log(JSON.stringify({ fx, hold, refused: true })); continue; }
    sh.sculptTo(0.5); sh.sculptTo(1);
    calls = {}; docsBy = {}; ids = new WeakMap(); nid = 0; on = true;
    sh.sculptTo(1.5);
    on = false;
    const distinct = Object.fromEntries(Object.entries(docsBy).map(([k, v]) => [k, v.size]));
    console.log(JSON.stringify({ fx, hold, calls, distinctDocs: distinct, docsSeen: nid }));
    sh.endSculpt(); if (sh.whenEvenChecked) await sh.whenEvenChecked();
  }
})().catch((e) => { console.error('FATAL', e && e.stack || e); process.exitCode = 1; });

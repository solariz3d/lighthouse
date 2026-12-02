// q3turn.js: pane E, L275 Q3, R2(e) read as a CURVE: Turn by 90 after the sideways grab, kh along the piece and the end heading, on two trees. node q3turn.js <base> <branch>
'use strict';
const path = require('path');
async function run(T) {
  const D = require(path.join(T, 'src/core/document.js')), TB = require(path.join(T, 'src/core/turnby.js')), A = require(path.join(T, 'src/core/adapter.js'));
  const { createCoreShell } = require(path.join(T, 'app/core/coreshell.js')), { extendOptions } = require(path.join(T, 'app/core/panel.js'));
  const BLANK = { turn: '', climb: '', bank: '', width: '', cup: '', edge: '', edgeR: '', widthR: '', start: '', tube: '' };
  const out = {};
  for (const [nm, mk] of [['turnby90', (d0, s) => TB.extendCorner(d0, extendOptions({ ...BLANK, length: 200, turn: 90, turnAs: 'corner', head: s.headState() }))],
                          ['extend-as-shown-300', (d0, s) => { s.extend(extendOptions({ ...BLANK, length: 300, head: s.headState() })); return s.getState().history.present; }]]) {
    const s = await createCoreShell({ autosaveMs: 0 }); s.extend({ family: 'bowl', length: 1000 }); s.extend({ family: 'bowl', length: 1000 });
    s.beginBrush({ mode: 'local', channel: 'lateral', s0: 1980, r: 60 }); s.brushTo(2); s.endBrush();
    const d1 = mk(s.getState().history.present, s), P = d1.pieces.at(-1);
    const kh = []; for (let x = 0; x <= P.length + 1e-9; x += 0.25) kh.push(D.channelAt(P, 'kh', Math.min(x, P.length)).v);
    const segs = A.toSegments(d1), last = segs.filter((g) => g.id === P.id), base = A.toPath(d1, { step: 1 }).path;
    out[nm] = { kh, nKh: P.channels.kh.length, headPos: base.head ? base.head.pos : base.samples.at(-1).pos, segEnd: last.length };
  }
  return out;
}
(async () => {
  const a = await run(path.resolve(process.argv[2])), b = await run(path.resolve(process.argv[3]));
  for (const k of Object.keys(a)) {
    let m = 0; a[k].kh.forEach((x, i) => { m = Math.max(m, Math.abs(x - b[k].kh[i])); });
    const dp = Math.hypot(...a[k].headPos.map((x, i) => x - b[k].headPos[i]));
    console.log(JSON.stringify({ case: k, khMaxDiffPerM: m, khMaxBase: Math.max(...a[k].kh.map(Math.abs)), nKh: [a[k].nKh, b[k].nKh], baseHeadPosMoved: +dp.toFixed(6) }));
  }
})().catch((e) => { console.error('FATAL', e && e.stack || e); process.exitCode = 1; });

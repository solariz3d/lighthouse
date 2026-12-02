// q3bank.js <tree>: pane E, L275 Q3 §3 (open, not built): a rate brush on the bank at the head (s0 = end - 5, r 20, as core-width-hold.test.js brushes the width), then Extend as shown 100/300/1000 m: the head's bank and its rate, the new piece's bank at its end.
'use strict';
const path = require('path'), T = path.resolve(process.argv[2]);
const D = require(path.join(T, 'src/core/document.js')), { extend } = require(path.join(T, 'src/core/extend.js'));
const { createCoreShell } = require(path.join(T, 'app/core/coreshell.js')), { extendOptions } = require(path.join(T, 'app/core/panel.js'));
const BLANK = { turn: '', climb: '', bank: '', width: '', cup: '', edge: '', edgeR: '', widthR: '', start: '', tube: '' }, DEG = 180 / Math.PI;
(async () => {
  for (const [ch, delta] of [['phi', 5 / DEG], ['phi', 15 / DEG]]) for (const len of [100, 300, 1000]) {
    const s = await createCoreShell({ brushFn: null, autosaveMs: 0 }); s.commitDoc(extend(extend(D.createDoc('hold'), { length: 120, first: { w: 19.1 }, targets: { kh: 0 } }), { length: 300, transition: 60, targets: { kh: 1 / 400 } }));
    const L = s.getState().history.present.pieces.reduce((a, P) => a + P.length, 0);
    s.beginBrush({ mode: 'rate', channel: ch, s0: L - 5, r: 20 }); s.brushTo(delta); s.endBrush();
    const E = D.endState(s.getState().history.present), n = s.getState().history.present.pieces.length;
    s.extend(extendOptions({ ...BLANK, length: len, head: s.headState() }));
    const d = s.getState().history.present, P = d.pieces.at(-1);
    console.log(JSON.stringify({ brushDeg: +(delta * DEG).toFixed(1), len, headDeg: +(E.phi.v * DEG).toFixed(4), headDegPerM: +(E.phi.m * DEG).toFixed(5), placed: d.pieces.length === n + 1, msg: d.pieces.length === n + 1 ? null : String(s.getState().message).slice(0, 160), endDeg: d.pieces.length === n + 1 ? +(D.channelAt(P, 'phi', P.length).v * DEG).toFixed(3) : null }));
  }
})().catch((e) => { console.error('FATAL', e && e.stack || e); process.exitCode = 1; });

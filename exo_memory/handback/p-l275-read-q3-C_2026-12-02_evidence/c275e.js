// c275e.js <tree> <label>: pane C, L275 Q3 read, C3's R2(e) at full precision. For Turn by after a nudge or grab (the c275v.js cases) and for a typed new piece
// after a nudge (v9), the end of the UNLIFTED path (the road's own line, no offsets): position, heading and pitch, unrounded; plus, per channel kh kv phi w on the
// added pieces, the max |control point - control point| is not comparable (knots differ), so the curves are sampled every 0.05 m. One JSON line per case.
'use strict';
const path = require('path');
const T = path.resolve(process.argv[2]), LABEL = process.argv[3];
const D = require(path.join(T, 'src/core/document.js')), TB = require(path.join(T, 'src/core/turnby.js')), A = require(path.join(T, 'src/core/adapter.js')), G = require(path.join(T, 'src/geom/index.js'));
const ZG = require(path.join(T, 'app/core/zonegrab.js')), SC = require(path.join(T, 'src/core/sculpt.js'));
const { createCoreShell } = require(path.join(T, 'app/core/coreshell.js')), { extendOptions } = require(path.join(T, 'app/core/panel.js'));
const BLANK = { turn: '', climb: '', bank: '', width: '', cup: '', edge: '', edgeR: '', widthR: '', start: '', tube: '' };
const present = (s) => s.getState().history.present;
const at = (doc, ch, s) => { const off = SC.pieceOffsets(doc); for (let i = 0; i < doc.pieces.length; i++) { const P = doc.pieces[i]; if (P.type === 'road' && s >= off[i] - 1e-9 && s <= off[i] + P.length + 1e-9) return D.channelAt(P, ch, Math.min(P.length, Math.max(0, s - off[i]))).v; } return NaN; };
const endPose = (d) => { const p = G.buildPath(A.toSegments(d), { step: 0.5, closed: false, start: { pos: d.start.pos.slice(), theta: d.start.heading, p: d.start.pitch } }), e = p.samples[p.samples.length - 1]; return { pos: e.pos, heading: Math.atan2(e.T[0], e.T[2]), pitch: Math.asin(Math.max(-1, Math.min(1, e.T[1]))) }; };
const curves = (d, n0) => { const o = {}; for (const ch of ['kh', 'kv', 'phi', 'w']) { o[ch] = []; for (const P of d.pieces.slice(n0)) for (let x = 0; x <= P.length + 1e-9; x += 0.05) o[ch].push(D.channelAt(P, ch, Math.min(x, P.length)).v); } return o; };
const out = (o) => console.log(JSON.stringify({ tree: LABEL, ...o }));
async function shellOf(doc) { const s = await createCoreShell({ autosaveMs: 0 }); if (doc) s.commitDoc(doc); return s; }
function nudge(s, channel, s0, r, delta) { s.beginBrush({ mode: 'local', channel, s0, r }); s.brushTo(delta); s.endBrush(); }
const two1000 = async () => { const s = await shellOf(null); s.extend({ family: 'bowl', length: 1000 }); s.extend({ family: 'bowl', length: 1000 }); return s; };
(async () => {
  const turn = (nm, d, deg, L) => { const d1 = TB.extendCorner(d, extendOptions({ ...BLANK, length: L, turn: deg, turnAs: 'corner' })); out({ case: nm, pose: endPose(d1), c: curves(d1, d.pieces.length) }); };
  { const s = await two1000(); nudge(s, 'lateral', 1980, 60, 2); const d = present(s);
    turn('R2e E 90/200 after l', d, 90, 200); turn('R2e 45/100 after l', d, 45, 100); turn('R2e 180/400 after l', d, 180, 400); turn('R2e -30/37 after l', d, -30, 37); }
  { const s = await two1000(); nudge(s, 'height', 1990, 30, 0.7); turn('R2e 90/200 after h', present(s), 90, 200); }
  { const s = await two1000(); nudge(s, 'lateral', 1980, 60, 2); nudge(s, 'height', 1990, 30, 0.7); const d = present(s);
    for (const [nm, typed] of [['v9 turn 45', { turn: 45 }], ['v9 climb 3', { climb: 3 }], ['v9 bank 10', { bank: 10 }], ['v9 width 16', { width: 16 }], ['v9 corner 60', { turn: 60, turnAs: 'corner' }]]) {
      const t = await shellOf(d); t.extend(extendOptions({ ...BLANK, length: 200, ...typed, head: t.headState() })); const d1 = present(t); out({ case: nm, pose: endPose(d1), c: curves(d1, d.pieces.length) }); } }
})().catch((e) => { console.error('FATAL', e && e.stack || e); process.exitCode = 1; });

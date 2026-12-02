// c275w.js <tree>: pane C, L275 Q3 read, a control for v9. On one tree: a typed piece (climb 3, turn 45 corner) laid from a level head and from a head whose WIDTH
// a rate brush left changing (the shipped width hold, L264/D678, inserts its knots), the turn and climb compared as curves every 0.05 m. If the width hold moves a
// typed climb by about one stored step too, v9's 1.006e-9 is that same knot insertion, not something the offset hold adds.
'use strict';
const path = require('path'), T = path.resolve(process.argv[2]);
const D = require(path.join(T, 'src/core/document.js'));
const { createCoreShell } = require(path.join(T, 'app/core/coreshell.js')), { extendOptions } = require(path.join(T, 'app/core/panel.js'));
const BLANK = { turn: '', climb: '', bank: '', width: '', cup: '', edge: '', edgeR: '', widthR: '', start: '', tube: '' };
const present = (s) => s.getState().history.present;
(async () => {
  const mk = async (brush) => { const s = await createCoreShell({ autosaveMs: 0 }); s.extend({ family: 'bowl', length: 1000 }); s.extend({ family: 'bowl', length: 1000 }); if (brush) { s.beginBrush({ mode: 'rate', channel: 'w', s0: 1995, r: 20 }); s.brushTo(1.37); s.endBrush(); } return s; };
  for (const [nm, typed, ch] of [['climb 3', { climb: 3 }, 'kv'], ['corner 60', { turn: 60, turnAs: 'corner' }, 'kh'], ['turn 45', { turn: 45 }, 'kh']]) {
    const c = []; for (const brush of [false, true]) { const s = await mk(brush); const E = D.endState(present(s)); s.extend(extendOptions({ ...BLANK, length: 200, ...typed, head: s.headState() })); const P = present(s).pieces.at(-1), v = []; for (let x = 0; x <= 200 + 1e-9; x += 0.05) v.push(D.channelAt(P, ch, Math.min(x, 200)).v); c.push({ v, wm: E.w.m, knots: P.knots.length }); }
    let m = 0; for (let i = 0; i < c[0].v.length; i++) m = Math.max(m, Math.abs(c[0].v[i] - c[1].v[i]));
    console.log(JSON.stringify({ tree: process.argv[3], typed: nm, ch, headWidthSlope: c[1].wm, knotsLevel: c[0].knots, knotsHeld: c[1].knots, maxCurveDiff: m }));
  }
})().catch((e) => { console.error('FATAL', e && e.stack || e); process.exitCode = 1; });

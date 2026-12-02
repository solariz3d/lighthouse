// c275r3.js <tree> <label>: pane C, L275 Q3 read, C3's R3 (the ghost). For a nudge or grab at the head, the drag's CHEAP ghost of the next piece (the panel's
// candidate(opts, { coarse: true }) through the preview's ghostFor(.., { cheap: true })) and the FULL ghost, against the road placing lays. The placed road is read
// at each ghost station's exact s two ways: (1) "exact": a second track model of the placed document with stations every 0.02 m, linear between them (chord
// error under 1e-8 m at these curvatures); (2) "e270's way": the preview's own placed path (2 m stations), linear between them. Max distance on the new piece.
'use strict';
const path = require('path');
const T = path.resolve(process.argv[2]), LABEL = process.argv[3];
const D = require(path.join(T, 'src/core/document.js')), SC = require(path.join(T, 'src/core/sculpt.js')), G = require(path.join(T, 'src/geom/index.js')), ZG = require(path.join(T, 'app/core/zonegrab.js'));
const { createCoreShell } = require(path.join(T, 'app/core/coreshell.js')), { createTrackModel } = require(path.join(T, 'app/preview/trackmodel.js')), { extendOptions } = require(path.join(T, 'app/core/panel.js'));
const BLANK = { turn: '', climb: '', bank: '', width: '', cup: '', edge: '', edgeR: '', widthR: '', start: '', tube: '' };
const present = (s) => s.getState().history.present;
const at = (doc, ch, s) => { const off = SC.pieceOffsets(doc); for (let i = 0; i < doc.pieces.length; i++) { const P = doc.pieces[i]; if (P.type === 'road' && s >= off[i] - 1e-9 && s <= off[i] + P.length + 1e-9) return D.channelAt(P, ch, Math.min(P.length, Math.max(0, s - off[i]))).v; } return NaN; };
function lin(P, s) { const S = P.samples; let lo = 0, hi = S.length - 1; if (s <= S[0].s) return S[0].pos; if (s >= S[hi].s) return S[hi].pos; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m].s <= s) lo = m; else hi = m; } const t = (s - S[lo].s) / (S[hi].s - S[lo].s); return S[lo].pos.map((v, i) => v + t * (S[hi].pos[i] - v)); }
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
function nudge(s, channel, s0, r, delta) { s.beginBrush({ mode: 'local', channel, s0, r }); s.brushTo(delta); s.endBrush(); }
function grabW(s, sAt, want, r = 30) {
  const d = present(s), rs = s.getState().resolved, pathB = G.buildPath(rs.segments, { step: 1, closed: false, ...(rs.start ? { start: rs.start } : {}) });
  const fr = ZG.frameAt(pathB, rs.segments, sAt, -1), e = want - at(d, 'w', sAt), delta = ZG.follow(fr.R.map((k) => -k * e), fr, {});
  s.setSculpt(true); s.beginFollow({ s0: fr.s, r }); s.brushTo(delta); s.endBrush(); s.setSculpt(false);
}
const L0of = (d) => d.pieces.reduce((a, P) => a + (P.type === 'road' ? P.length : 0), 0);
async function one(name, setup, len = 100, typed = {}) {
  const s = await createCoreShell({ autosaveMs: 0 }); await setup(s);
  const L0 = L0of(present(s)), tm = createTrackModel(); tm.update(s.getState().resolved);
  const o = extendOptions({ ...BLANK, length: len, ...typed, head: s.headState() });
  const cheap = tm.ghostFor(s.candidate(o, { coarse: true }), { cheap: true }), full = tm.ghostFor(s.candidate(o), {});
  s.extend(o); tm.update(s.getState().resolved);
  const fine = createTrackModel({ pathOpts: { step: 0.02 } }); fine.update(s.getState().resolved);
  const read = (g) => { let ex = 0, exAt = null, li = 0, liAt = null, n = 0; for (const y of g.path.samples) { if (y.s < L0 - 1e-6) continue; n++; const a = dist(lin(fine.path, y.s), y.pos), b = dist(lin(tm.path, y.s), y.pos); if (a > ex) { ex = a; exAt = y.s; } if (b > li) { li = b; liAt = y.s; } } return { n, exactMax: +ex.toExponential(3), exactAt: exAt && +exAt.toFixed(2), linMax: +li.toExponential(3), linAt: liAt && +liAt.toFixed(2) }; };
  console.log(JSON.stringify({ tree: LABEL, case: name, len, cheap: read(cheap), full: read(full) }));
}
const base2 = async (s) => { s.extend({ family: 'bowl', length: 1000 }); s.extend({ family: 'bowl', length: 1000, targets: { w: 14 } }); };
(async () => {
  await one('E cheap: l at head (2 m, 1980 r60)', async (s) => { await base2(s); nudge(s, 'lateral', 1980, 60, 2); });
  await one('mine: w+l grab at head', async (s) => { await base2(s); grabW(s, 1990, 17, 30); });
  await one('mine: bank then l at head', async (s) => { s.extend({ family: 'bowl', length: 1000 }); s.extend(extendOptions({ ...BLANK, length: 1000, bank: 15, head: s.headState() })); nudge(s, 'lateral', 1980, 60, 2); });
  await one('mine: strong l+ h-', async (s) => { await base2(s); nudge(s, 'lateral', 1990, 30, 20); nudge(s, 'height', 1995, 15, -5); });
  await one('mine: h only', async (s) => { await base2(s); nudge(s, 'height', 1990, 30, 0.7); });
  await one('mine: l at head, 10 m piece', async (s) => { await base2(s); nudge(s, 'lateral', 1980, 60, 2); }, 10);
  await one('control: no offset, straight', async (s) => { await base2(s); });
  await one('control: no offset, turn 60 typed', async (s) => { await base2(s); }, 100, { turn: 60 });
  await one('mine: l at head, turn 60 typed', async (s) => { await base2(s); nudge(s, 'lateral', 1980, 60, 2); }, 100, { turn: 60 });
})().catch((e) => { console.error('FATAL', e && e.stack || e); process.exitCode = 1; });

// n5flat.js <tree>: on a flat road, a grab whose window reaches the head; the head's l, and the next piece's ghost against where placing lays it (from the head on)
const path = require('path'), T = process.argv[2];
const { createCoreShell } = require(path.join(T, 'app/core/coreshell.js')), { createTrackModel } = require(path.join(T, 'app/preview/trackmodel.js'));
const D = require(path.join(T, 'src/core/document.js'));
const DEG = Math.PI / 180, model = (r) => { const tm = createTrackModel(); tm.update(r); return tm; };
const at = (d, ch, s) => { let a = 0; for (const P of d.pieces) { if (s <= a + P.length + 1e-9) return D.channelAt(P, ch, Math.max(0, Math.min(P.length, s - a))).v; a += P.length; } };
(async () => { for (const [s0, r] of [[1980, 60], [1950, 100], [2000, 50], [1500, 200]]) {
  const s = await createCoreShell({ autosaveMs: 0 }); for (const o of [{ length: 1000 }, { length: 1000, targets: { phi: 0 } }]) s.extend({ family: 'bowl', ...o });
  s.beginBrush({ mode: 'local', channel: 'lateral', s0, r }); s.brushTo(2); s.endBrush(); const msg = s.getState().message;
  const d = s.getState().history.present, n = s.getState().resolved.segments.length;
  const g = model(s.getState().resolved).ghostFor(s.candidate({ length: 100 }));
  s.extend({ family: 'bowl', length: 100 }); const d2 = s.getState().history.present, P = model(s.getState().resolved).path;
  let worst = 0; for (let k = P.segFirst[n]; k < P.samples.length; k++) { const a = g.path.samples[k].pos, b = P.samples[k].pos; worst = Math.max(worst, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); }
  console.log(JSON.stringify({ s0, r, msg, headL: +at(d, 'l', 2000).toFixed(4), newPieceL0: +D.channelAt(d2.pieces[d2.pieces.length - 1], 'l', 0).v.toFixed(4), relaid: g.relaid, ghostOffPlacedM: +worst.toFixed(4) }));
} })().catch((e) => { console.error(e); process.exit(1); });

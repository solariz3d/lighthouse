// flatcheck.js <tree>: the picture's flat road (A's flat turn, a sideways 2 m grab at s 570 over r 60) in node: the head's l, a next-piece preview that builds, and the ghost against placing
const path = require('path'), T = path.resolve(process.argv[2]);
const D = require(path.join(T, 'src/core/document.js')), TB = require(path.join(T, 'src/core/turnby.js'));
const { createCoreShell } = require(path.join(T, 'app/core/coreshell.js')), { extendOptions } = require(path.join(T, 'app/core/panel.js')), { createTrackModel } = require(path.join(T, 'app/preview/trackmodel.js'));
const FLAT = [{ length: 200, turn: 0, bank: 0 }, ...[1, 2, 3, 4].map(() => ({ length: 60, turn: 30, bank: 0 })), { length: 150, turn: 0, bank: 0 }];
function build(list) { let d = D.createDoc('even'); for (const p of list) d = TB.extendCorner(d, extendOptions({ length: p.length, turn: p.turn, climb: 0, bank: p.bank, width: 12, turnAs: 'corner' })); return Object.freeze(d); }
const model = (r) => { const tm = createTrackModel(); tm.update(r); return tm; };
(async () => {
  const sh = await createCoreShell({}); sh.commitDoc(build(FLAT));
  sh.beginBrush({ mode: 'local', channel: 'lateral', s0: 570, r: 60 }); sh.brushTo(2); sh.endBrush(); const msg = sh.getState().message; sh.setSculpt(false);
  const d = sh.getState().history.present, h = d.pieces[d.pieces.length - 1], n = sh.getState().resolved.segments.length, NEXT = extendOptions({ length: 100, turn: 0, climb: 0, bank: 0, width: 12, turnAs: 'corner' });
  let ghost; try { ghost = model(sh.getState().resolved).ghostFor(sh.candidate(NEXT)); } catch (e) { console.log(JSON.stringify({ msg, previewError: e.message })); return; }
  sh.extend(NEXT); const P = model(sh.getState().resolved).path, k0 = P.segFirst[n];
  let worst = 0; for (let k = k0; k < P.samples.length; k++) { const a = ghost.path.samples[k].pos, b = P.samples[k].pos; worst = Math.max(worst, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); }
  const a = ghost.path.samples[k0].pos, b = P.samples[k0].pos;
  console.log(JSON.stringify({ msg, headL: +D.channelAt(h, 'l', h.length).v.toFixed(4), relaid: ghost.relaid, extendMsg: sh.getState().message, ghostAtHeadM: +Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]).toFixed(4), ghostWorstM: +worst.toFixed(4) }));
})().catch((e) => { console.error(e); process.exit(1); });

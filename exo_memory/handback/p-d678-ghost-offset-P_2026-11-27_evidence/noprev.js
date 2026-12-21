// noprev.js <tree>: the section 9 case in node. A's flat turn (head at 590), a Sculpt width grab (one rim held, ZG.follow, as the page's handle does and as pic678.js made it) to 16 m at s 575
// over r 30; then the next 100 m piece with EVERY field left as shown (the panel sends no target: extendOptions({ length: 100 }) = { length: 100, targets: {} }).
// Reads: the head's width, cup and their rates; the ghost (candidate) built or refused; the readout's NEXT numbers; the new piece's width and cup along it; Extend placed or refused.
const path = require('path'), T = path.resolve(process.argv[2]);
const D = require(path.join(T, 'src/core/document.js')), TB = require(path.join(T, 'src/core/turnby.js')), G = require(path.join(T, 'src/geom/index.js')), ZG = require(path.join(T, 'app/core/zonegrab.js'));
const { createCoreShell } = require(path.join(T, 'app/core/coreshell.js')), { extendOptions } = require(path.join(T, 'app/core/panel.js'));
const FLAT = [{ length: 200, turn: 0 }, ...[1, 2, 3, 4].map(() => ({ length: 60, turn: 30 })), { length: 150, turn: 0 }];
function build(list) { let d = D.createDoc('even'); for (const p of list) d = TB.extendCorner(d, extendOptions({ length: p.length, turn: p.turn, climb: 0, bank: 0, width: 12, turnAs: 'corner' })); return Object.freeze(d); }
function at(d, ch, s) { let a = 0; for (const P of d.pieces) { if (s <= a + P.length + 1e-9) return D.channelAt(P, ch, Math.max(0, Math.min(P.length, s - a))).v; a += P.length; } }
const present = (sh) => sh.getState().history.present;
function grab(sh, s, want, r = 30) {
  const d = present(sh), rs = sh.getState().resolved, pathB = G.buildPath(rs.segments, { step: 1, closed: false, ...(rs.start ? { start: rs.start } : {}) });
  const fr = ZG.frameAt(pathB, rs.segments, s, -1), e = want - at(d, 'w', s), delta = ZG.follow(fr.R.map((k) => -k * e), fr, {});
  sh.beginFollow({ s0: fr.s, r }); sh.brushTo(delta); sh.endBrush();
}
const R4 = (x) => (Number.isFinite(x) ? Math.round(x * 1e4) / 1e4 : x), DEG = 180 / Math.PI;
// a channel's value and its rate (per metre) at the end of a piece, by a 0.01 m difference
const endOf = (P, ch) => { const v = D.channelAt(P, ch, P.length).v, u = D.channelAt(P, ch, P.length - 0.01).v; return { v: R4(v), perM: R4((v - u) / 0.01) }; };
const along = (P, ch, k = 1) => { const xs = []; for (let i = 0; i <= 10; i++) xs.push(R4(D.channelAt(P, ch, (P.length * i) / 10).v * k)); return xs; };
(async () => {
  const sh = await createCoreShell({ autosaveMs: 0 }); sh.commitDoc(build(FLAT)); sh.setSculpt(true); grab(sh, 575, 16, 30);
  const out = { tree: path.basename(T), grabMsg: sh.getState().message }; sh.setSculpt(false);
  const d = present(sh), h = d.pieces[d.pieces.length - 1];
  out.head = { w: endOf(h, 'w'), cupDeg: (() => { const e = endOf(h, 'c'); return { v: R4(e.v * DEG), perM: R4(e.perM * DEG) }; })(), l: endOf(h, 'l') };
  const NEXT = extendOptions({ length: 100 }); out.next = NEXT;
  try { sh.candidate(NEXT); out.ghost = 'built'; } catch (e) { out.ghost = `refused: ${e.code || e.name}: ${String(e.message).slice(0, 120)}`; }
  try { const r = sh.candidateReadout(NEXT); out.readout = JSON.stringify(r).slice(0, 600); } catch (e) { out.readout = `refused: ${String(e.message).slice(0, 120)}`; }
  try { const dn = TB.extendCorner(d, NEXT), P = dn.pieces[dn.pieces.length - 1]; out.newPiece = { w: along(P, 'w'), cupDeg: along(P, 'c', DEG) }; } catch (e) { out.newPiece = `refused: ${String(e.message).slice(0, 160)}`; }
  const n0 = present(sh).pieces.length; sh.extend(NEXT); out.extend = present(sh).pieces.length > n0 ? 'placed' : `refused: ${String(sh.getState().message).slice(0, 160)}`;
  console.log(JSON.stringify(out, null, 1));
})().catch((e) => { console.error(e); process.exit(1); });

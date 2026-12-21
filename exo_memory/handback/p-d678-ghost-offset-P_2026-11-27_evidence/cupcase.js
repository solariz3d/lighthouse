// cupcase.js <tree>: two reads beside section 9's case (node only, no code changed).
//   dip: on the width-grab road of noprev.js, the new piece's least width over its first 20 m (the hold's ramp), at 0.5 m steps
//   cup: a road with its OWN cup (cup 20° typed on every piece), a Sculpt cup brush (channel c, +10°) centred at the head's 15 m before, r 30, so the head's cup is still changing;
//        then the next 100 m piece with every field left as shown: the cup at the head, its rate, and the new piece's cup along it, and the readout's cup from -> to
const path = require('path'), T = path.resolve(process.argv[2]);
const D = require(path.join(T, 'src/core/document.js')), TB = require(path.join(T, 'src/core/turnby.js')), G = require(path.join(T, 'src/geom/index.js')), ZG = require(path.join(T, 'app/core/zonegrab.js'));
const { createCoreShell } = require(path.join(T, 'app/core/coreshell.js')), { extendOptions } = require(path.join(T, 'app/core/panel.js'));
const FLAT = [{ length: 200, turn: 0 }, ...[1, 2, 3, 4].map(() => ({ length: 60, turn: 30 })), { length: 150, turn: 0 }];
function build(list, more = {}) { let d = D.createDoc('even'); for (const p of list) d = TB.extendCorner(d, extendOptions({ length: p.length, turn: p.turn, climb: 0, bank: 0, width: 12, turnAs: 'corner', ...more })); return Object.freeze(d); }
function at(d, ch, s) { let a = 0; for (const P of d.pieces) { if (s <= a + P.length + 1e-9) return D.channelAt(P, ch, Math.max(0, Math.min(P.length, s - a))).v; a += P.length; } }
const present = (sh) => sh.getState().history.present, R4 = (x) => (Number.isFinite(x) ? Math.round(x * 1e4) / 1e4 : x);
function grab(sh, s, want, r = 30) {
  const d = present(sh), rs = sh.getState().resolved, pathB = G.buildPath(rs.segments, { step: 1, closed: false, ...(rs.start ? { start: rs.start } : {}) });
  const fr = ZG.frameAt(pathB, rs.segments, s, -1), e = want - at(d, 'w', s), delta = ZG.follow(fr.R.map((k) => -k * e), fr, {});
  sh.beginFollow({ s0: fr.s, r }); sh.brushTo(delta); sh.endBrush();
}
const endOf = (P, ch) => { const v = D.channelAt(P, ch, P.length).v, u = D.channelAt(P, ch, P.length - 0.01).v; return { v: R4(v), perM: R4((v - u) / 0.01) }; };
(async () => {
  const out = { tree: path.basename(T) };
  { // dip
    const sh = await createCoreShell({ autosaveMs: 0 }); sh.commitDoc(build(FLAT)); sh.setSculpt(true); grab(sh, 575, 16, 30); sh.setSculpt(false);
    const d = present(sh), w0 = D.channelAt(d.pieces[d.pieces.length - 1], 'w', d.pieces[d.pieces.length - 1].length).v;
    try { const dn = TB.extendCorner(d, extendOptions({ length: 100 })), P = dn.pieces[dn.pieces.length - 1]; let lo = Infinity, loAt = 0; for (let s = 0; s <= 20; s += 0.5) { const v = D.channelAt(P, 'w', s).v; if (v < lo) { lo = v; loAt = s; } }
      out.dip = { headW: R4(w0), leastW: R4(lo), atM: loAt, dipM: R4(w0 - lo), at20: R4(D.channelAt(P, 'w', 20).v), at100: R4(D.channelAt(P, 'w', 100).v) }; } catch (e) { out.dip = `refused: ${String(e.message).slice(0, 120)}`; }
  }
  { // cup
    const sh = await createCoreShell({ autosaveMs: 0 }); sh.commitDoc(build(FLAT, { cup: 20 }));
    const d0 = present(sh), h0 = d0.pieces[d0.pieces.length - 1]; out.cupBefore = { hasCup: !!h0.cup, head: endOf(h0, 'c') };
    sh.beginBrush({ mode: 'local', channel: 'c', s0: 575, r: 30 }); const m1 = sh.getState().message; sh.brushTo(10); sh.endBrush(); out.cupBrushMsg = m1 || sh.getState().message; sh.setSculpt(false);
    const d = present(sh), h = d.pieces[d.pieces.length - 1]; out.cupAfterBrush = { head: endOf(h, 'c'), w: endOf(h, 'w') };
    const NEXT = extendOptions({ length: 100 });
    try { const r = sh.candidateReadout(NEXT); out.cupReadout = { from: R4(r.cupFromDeg), to: R4(r.cupToDeg) }; } catch (e) { out.cupReadout = `refused: ${String(e.message).slice(0, 120)}`; }
    try { const dn = TB.extendCorner(d, NEXT), P = dn.pieces[dn.pieces.length - 1]; const xs = []; for (let i = 0; i <= 10; i++) xs.push(R4(D.channelAt(P, 'c', (P.length * i) / 10).v)); out.cupAlongNewPiece = xs; } catch (e) { out.cupAlongNewPiece = `refused: ${String(e.message).slice(0, 120)}`; }
  }
  console.log(JSON.stringify(out));
})().catch((e) => { console.error(e); process.exit(1); });

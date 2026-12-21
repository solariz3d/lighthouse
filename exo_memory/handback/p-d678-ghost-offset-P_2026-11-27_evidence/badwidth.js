// badwidth.js <tree>: A's flat turn, a Sculpt width grab (one rim held, ZG.follow, as the page's handle does) to 16 m at s 575 over r 30, the head at 590: does the next piece build?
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
(async () => {
  for (const [s, r] of [[575, 30], [560, 30], [575, 15]]) {
    const sh = await createCoreShell({ autosaveMs: 0 }); sh.commitDoc(build(FLAT)); sh.setSculpt(true); grab(sh, s, 16, r); const gm = sh.getState().message; sh.setSculpt(false);
    const d = present(sh), h = d.pieces[d.pieces.length - 1], NEXT = extendOptions({ length: 100, turn: 0, climb: 0, bank: 0, width: 12, turnAs: 'corner' });
    const row = { grabAt: s, r, grabMsg: gm, head: { w: +D.channelAt(h, 'w', h.length).v.toFixed(4), l: +D.channelAt(h, 'l', h.length).v.toFixed(4) } };
    try { sh.candidate(NEXT); row.candidate = 'built'; } catch (e) { row.candidate = String(e.message).slice(0, 140); }
    const n0 = present(sh).pieces.length; sh.extend(NEXT); row.extend = present(sh).pieces.length > n0 ? 'placed' : 'refused: ' + String(sh.getState().message).slice(0, 140);
    console.log(JSON.stringify(row));
  }
})().catch((e) => { console.error(e); process.exit(1); });

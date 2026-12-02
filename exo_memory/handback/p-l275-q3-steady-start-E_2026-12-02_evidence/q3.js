// q3.js <tree> <label>: pane E, L275 Q3, rows R1 and R2 (registered in p-l275-q3-steady-start-E_2026-12-02.md §0). One JSON line per case.
'use strict';
const path = require('path'), crypto = require('crypto');
const T = path.resolve(process.argv[2]), LABEL = process.argv[3] || T;
const D = require(path.join(T, 'src/core/document.js')), SC = require(path.join(T, 'src/core/sculpt.js')), TB = require(path.join(T, 'src/core/turnby.js'));
const { extend } = require(path.join(T, 'src/core/extend.js'));
const G = require(path.join(T, 'src/geom/index.js')), ZG = require(path.join(T, 'app/core/zonegrab.js'));
const { createCoreShell } = require(path.join(T, 'app/core/coreshell.js')), { extendOptions } = require(path.join(T, 'app/core/panel.js'));
const BLANK = { turn: '', climb: '', bank: '', width: '', cup: '', edge: '', edgeR: '', widthR: '', start: '', tube: '' };
const R = (x) => (Number.isFinite(x) ? Math.round(x * 1e6) / 1e6 : x);
const hash = (x) => crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 16);
const present = (sh) => sh.getState().history.present;
const at = (doc, ch, s) => { const off = SC.pieceOffsets(doc); for (let i = 0; i < doc.pieces.length; i++) { const P = doc.pieces[i]; if (P.type === 'road' && s >= off[i] - 1e-9 && s <= off[i] + P.length + 1e-9) return D.channelAt(P, ch, Math.min(P.length, Math.max(0, s - off[i]))).v; } return NaN; };
const out = (o) => console.log(JSON.stringify({ tree: LABEL, ...o }));
/** The new piece P's channel ch against the head h = { v, m }: the most off h.v from R on, at the end, the end slope, the most off inside the ramp, the joint. */
function drift(P, ch, h, Rm) {
  let after = 0, inRamp = 0;
  for (let s = 0; s <= P.length + 1e-9; s += 0.5) { const x = Math.min(s, P.length), d = Math.abs(D.channelAt(P, ch, x).v - h.v); if (x >= Rm - 1e-9) after = Math.max(after, d); else inRamp = Math.max(inRamp, d); }
  const e = D.channelAt(P, ch, P.length), j = D.channelAt(P, ch, 0), K0 = P.knots.length ? P.knots[0] : P.length;
  return { head: { v: R(h.v), m: R(h.m) }, afterRampMaxOff: R(after), endOff: R(e.v - h.v), endSlope: R(e.d1), inRampMaxOff: R(inRamp), inRampBound: R(Math.abs(h.m) * K0 / 3 + 1e-4), K0: R(K0), joint: { dv: R(j.v - h.v), dm: R(j.d1 - h.m) } };
}
function grabW(sh, s, want, r = 30) {   // B's even_fixtures.js grab (6aaec86:test/even_fixtures.js:130), as C's noprev.js copied it
  const d = present(sh), rs = sh.getState().resolved, pathB = G.buildPath(rs.segments, { step: 1, closed: false, ...(rs.start ? { start: rs.start } : {}) });
  const fr = ZG.frameAt(pathB, rs.segments, s, -1); if (!fr) throw new Error(`no frame at ${s}`);
  const e = want - at(d, 'w', s), delta = ZG.follow(fr.R.map((k) => -k * e), fr, {}); if (!delta) throw new Error(`no follow at ${s}`);
  sh.beginFollow({ s0: fr.s, r }); if (!sh.getState().brush) throw new Error(`beginFollow at ${s}: ${sh.getState().message}`);
  sh.brushTo(delta); sh.endBrush();
}
const RAMP = (L) => { const K = D.evenKnots(L); return K.length ? K[0] : L; };
(async () => {
  // R1 (a), (b): 2 x 1000 m bowl, a local brush of 2 m at 1980 r60, Extend as shown 100/300/1000
  for (const [nm, chName, c] of [['R1a sideways', 'lateral', 'l'], ['R1b height', 'height', 'h']]) {
    for (const len of [100, 300, 1000]) {
      const s = await createCoreShell({ autosaveMs: 0 }); s.extend({ family: 'bowl', length: 1000 }); s.extend({ family: 'bowl', length: 1000 });
      s.beginBrush({ mode: 'local', channel: chName, s0: 1980, r: 60 }); s.brushTo(2); s.endBrush();
      const d0 = present(s), E = D.endState(d0), n0 = d0.pieces.length;
      s.extend(extendOptions({ ...BLANK, length: len, head: s.headState() }));
      const d1 = present(s); if (d1.pieces.length !== n0 + 1) { out({ row: nm, len, refused: s.getState().message }); continue; }
      const P = d1.pieces.at(-1);
      out({ row: nm, len, [c]: drift(P, c, E[c], RAMP(len)), other: { ch: c === 'l' ? 'h' : 'l', endOff: R(D.channelAt(P, c === 'l' ? 'h' : 'l', P.length).v - E[c === 'l' ? 'h' : 'l'].v) }, khHash: hash(P.channels.kh), docHash: hash(d1) });
    }
  }
  // R1 (c): C's case
  {
    const FLAT = [{ length: 200, turn: 0, bank: 0 }, ...[1, 2, 3, 4].map(() => ({ length: 60, turn: 30, bank: 0 })), { length: 150, turn: 0, bank: 0 }];
    let d = D.createDoc('even'); for (const p of FLAT) d = TB.extendCorner(d, extendOptions({ length: p.length, turn: p.turn, climb: 0, bank: p.bank, width: 12, turnAs: 'corner' }));
    const sh = await createCoreShell({}); sh.commitDoc(d); sh.setSculpt(true); grabW(sh, 575, 16, 30); sh.setSculpt(false);
    const d0 = present(sh), E = D.endState(d0), n0 = d0.pieces.length;
    sh.extend(extendOptions({ length: 100 }));
    const d1 = present(sh); if (d1.pieces.length !== n0 + 1) out({ row: 'R1c', refused: sh.getState().message });
    else { const P = d1.pieces.at(-1); out({ row: 'R1c width grab', len: 100, l: drift(P, 'l', E.l, RAMP(100)), h: drift(P, 'h', E.h, RAMP(100)), w: drift(P, 'w', E.w, RAMP(100)), lAlong: [0, 25, 50, 75, 100].map((x) => R(D.channelAt(P, 'l', x).v)), docHash: hash(d1) }); }
  }
  // R2 (a): a constant turn, then three Extends as shown
  {
    const s = await createCoreShell({ autosaveMs: 0 }); s.extend(extendOptions({ ...BLANK, length: 200, turn: 30 }));
    const msgs = []; for (const len of [100, 200, 300]) { const n = present(s).pieces.length; s.extend(extendOptions({ ...BLANK, length: len, head: s.headState() })); if (present(s).pieces.length !== n + 1) msgs.push(s.getState().message); }
    const d1 = present(s), kh = d1.pieces.slice(1).map((P) => { let lo = Infinity, hi = -Infinity; for (let x = 0; x <= P.length; x += 1) { const k = D.channelAt(P, 'kh', x).v; lo = Math.min(lo, k); hi = Math.max(hi, k); } return [R(lo * 1e3), R(hi * 1e3)]; });
    out({ row: 'R2a constant turn', pieces: d1.pieces.length, refused: msgs, khRangePerMilliM: kh, docHash: hash(d1) });
  }
  // R2 (b): a clothoid, the rate brush on kh at the head; (d) a width-only rate brush at the head
  for (const [nm, ch, delta] of [['R2b clothoid (rate brush on kh at head)', 'kh', 0.002], ['R2d width-only rate brush at head', 'w', 1.37]]) {
    const s = await createCoreShell({ brushFn: null, autosaveMs: 0 }); s.commitDoc(extend(extend(D.createDoc('hold'), { length: 120, first: { w: 19.1 }, targets: { kh: 0 } }), { length: 300, transition: 60, targets: { kh: 1 / 400, phi: 8 * Math.PI / 180 } }));
    const L = present(s).pieces.reduce((a, P) => a + P.length, 0);
    s.beginBrush({ mode: 'rate', channel: ch, s0: L - 5, r: 20 }); s.brushTo(delta); s.endBrush();
    const E = D.endState(present(s)); s.extend(extendOptions({ ...BLANK, length: 300, head: s.headState() }));
    const d1 = present(s); out({ row: nm, head: Object.fromEntries(['kh', 'w', 'l', 'h'].map((c) => [c, { v: R(E[c].v), m: R(E[c].m) }])), msg: s.getState().message || null, docHash: hash(d1) });
  }
  // R2 (c): a hill short of the head
  {
    const s = await createCoreShell({ autosaveMs: 0 }); s.extend({ family: 'bowl', length: 1000 }); s.extend({ family: 'bowl', length: 1000 });
    s.beginBrush({ mode: 'local', channel: 'height', s0: 1500, r: 200 }); s.brushTo(2); s.endBrush();
    const E = D.endState(present(s)); s.extend(extendOptions({ ...BLANK, length: 300, head: s.headState() }));
    out({ row: 'R2c hill short of the head', head: { h: E.h, l: E.l }, docHash: hash(present(s)) });
  }
  // R2 (e): Turn by after the sideways grab of R1(a)
  {
    const s = await createCoreShell({ autosaveMs: 0 }); s.extend({ family: 'bowl', length: 1000 }); s.extend({ family: 'bowl', length: 1000 });
    s.beginBrush({ mode: 'local', channel: 'lateral', s0: 1980, r: 60 }); s.brushTo(2); s.endBrush();
    const d0 = present(s), E = D.endState(d0);
    const d1 = TB.extendCorner(d0, extendOptions({ ...BLANK, length: 200, turn: 90, turnAs: 'corner', head: s.headState() }));
    const P = d1.pieces.at(-1);
    out({ row: 'R2e Turn by 90 after the sideways grab', khHash: hash(P.channels.kh), kvHash: hash(P.channels.kv), knots: hash(P.knots), lEndOff: R(D.channelAt(P, 'l', P.length).v - E.l.v), lHead: { v: R(E.l.v), m: R(E.l.m) } });
  }
})().catch((e) => { console.error('FATAL', e && e.stack || e); process.exitCode = 1; });

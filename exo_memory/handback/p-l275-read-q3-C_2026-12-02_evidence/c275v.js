// c275v.js <tree> <label>: pane C, L275 Q3 read, condition C1 (the drift, varied) and the data for C3's R1 joint clause. One JSON line per case.
// For every new piece laid after a nudge or grab: the head's l and h (value, slope); on the new piece(s), read by D.channelAt every 0.25 m: the end's offset from
// the head's value, the end slope, the most off from the ramp's end R on, the most off inside the ramp against |m| x K0 + 1e-3 (registered bound), and the joint
// read as the document checks it (value; slope 3(c1 - c0)/h against slopeTol = 6 qv / min(h, 1) + 6 qv |m|, document.js:458-461).
'use strict';
const path = require('path'), crypto = require('crypto');
const T = path.resolve(process.argv[2]), LABEL = process.argv[3];
const D = require(path.join(T, 'src/core/document.js')), SC = require(path.join(T, 'src/core/sculpt.js')), TB = require(path.join(T, 'src/core/turnby.js'));
const A = require(path.join(T, 'src/core/adapter.js')), G = require(path.join(T, 'src/geom/index.js')), ZG = require(path.join(T, 'app/core/zonegrab.js'));
const FN = require(path.join(T, 'src/core/finish.js')), JU = require(path.join(T, 'src/core/jump.js')), RO = require(path.join(T, 'src/core/readout.js'));
const { createCoreShell } = require(path.join(T, 'app/core/coreshell.js')), { extendOptions } = require(path.join(T, 'app/core/panel.js'));
const BLANK = { turn: '', climb: '', bank: '', width: '', cup: '', edge: '', edgeR: '', widthR: '', start: '', tube: '' };
const sha = (x) => crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 20);
const R = (x) => (Number.isFinite(x) ? Math.round(x * 1e7) / 1e7 : x);
const present = (s) => s.getState().history.present;
const out = (o) => console.log(JSON.stringify({ tree: LABEL, ...o }));
const RAMP = (L) => { const K = D.evenKnots(L); return K.length ? K[0] : L; };
const at = (doc, ch, s) => { const off = SC.pieceOffsets(doc); for (let i = 0; i < doc.pieces.length; i++) { const P = doc.pieces[i]; if (P.type === 'road' && s >= off[i] - 1e-9 && s <= off[i] + P.length + 1e-9) return D.channelAt(P, ch, Math.min(P.length, Math.max(0, s - off[i]))).v; } return NaN; };

/** channel ch on new piece P against head h: the registered measures. */
function meas(P, ch, h) {
  const Rm = RAMP(P.length), K0 = P.knots.length ? P.knots[0] : P.length;
  let after = 0, inRamp = 0;
  for (let s = 0; s <= P.length + 1e-9; s += 0.25) { const x = Math.min(s, P.length), d = Math.abs(D.channelAt(P, ch, x).v - h.v); if (x >= Rm - 1e-9) after = Math.max(after, d); else inRamp = Math.max(inRamp, d); }
  const e = D.channelAt(P, ch, P.length), c = P.channels[ch], qv = 10 ** -D.DEC[ch], hspan = K0;
  const mJ = (3 * (c[1] - c[0])) / hspan, tol = (6 * qv) / Math.min(hspan, 1) + 6 * qv * Math.abs(h.m);
  return { endOff: R(e.v - h.v), endSlope: R(e.d1), afterMax: R(after), inRampMax: R(inRamp), inRampBound: R(Math.abs(h.m) * K0 + 1e-3), K0: R(K0), R: R(Rm),
    joint: { dv: R(c[0] - h.v), dm: R(mJ - h.m), tol: R(tol), grid: R((2 * qv) / hspan) } };
}
const headOf = (d) => { const E = D.endState(d); return { l: E.l, h: E.h, kh: E.kh, kv: E.kv }; };
const hd = (H) => ({ l: [R(H.l.v), R(H.l.m)], h: [R(H.h.v), R(H.h.m)] });
async function shellOf(doc) { const s = await createCoreShell({ autosaveMs: 0 }); if (doc) s.commitDoc(doc); return s; }
function nudge(s, channel, s0, r, delta) { s.beginBrush({ mode: 'local', channel, s0, r }); if (!s.getState().brush) throw new Error(`brush at ${s0}: ${s.getState().message}`); s.brushTo(delta); s.endBrush(); }
function grabW(s, sAt, want, r = 30) {
  const d = present(s), rs = s.getState().resolved, pathB = G.buildPath(rs.segments, { step: 1, closed: false, ...(rs.start ? { start: rs.start } : {}) });
  const fr = ZG.frameAt(pathB, rs.segments, sAt, -1); if (!fr) throw new Error(`no frame at ${sAt}`);
  const e = want - at(d, 'w', sAt), delta = ZG.follow(fr.R.map((k) => -k * e), fr, {}); if (!delta) throw new Error(`no follow at ${sAt}`);
  s.setSculpt(true); s.beginFollow({ s0: fr.s, r }); if (!s.getState().brush) throw new Error(`follow at ${sAt}: ${s.getState().message}`); s.brushTo(delta); s.endBrush(); s.setSculpt(false);
}
const ext = (s, len, typed = {}) => { const n0 = present(s).pieces.length; s.extend(extendOptions({ ...BLANK, length: len, ...typed, head: s.headState() })); return present(s).pieces.length === n0 ? String(s.getState().message).slice(0, 120) : null; };
/** lay one Extend as shown (or typed) from doc and report l and h on the new piece. */
async function caseExt(name, doc, len, typed = {}, extra = {}) {
  const s = await shellOf(doc), H = headOf(doc), msg = ext(s, len, typed);
  if (msg) return out({ case: name, len, head: hd(H), refused: msg });
  const d1 = present(s), P = d1.pieces[d1.pieces.length - 1];
  out({ case: name, len, head: hd(H), l: meas(P, 'l', H.l), h: meas(P, 'h', H.h), docHash: sha(d1), ...extra });
  return d1;
}
const two1000 = async () => { const s = await shellOf(null); s.extend({ family: 'bowl', length: 1000 }); s.extend({ family: 'bowl', length: 1000 }); return s; };

(async () => {
  // v0 anchor: E's R1a (2 m sideways local brush at 1980 r60), 100 m
  { const s = await two1000(); nudge(s, 'lateral', 1980, 60, 2); await caseExt('v0 anchor E R1a', present(s), 100); }
  // v1: a nudge whose window straddles the joint(s) before the head
  { const s = await shellOf(null); s.extend({ family: 'bowl', length: 1000 }); s.extend({ family: 'bowl', length: 30 }); nudge(s, 'lateral', 1010, 25, 1.5); const d = present(s);
    for (const len of [100, 300]) await caseExt('v1 straddle 1000+30, l s0 1010 r25', d, len); }
  { const s = await shellOf(null); s.extend({ family: 'bowl', length: 500 }); s.extend({ family: 'bowl', length: 15 }); s.extend({ family: 'bowl', length: 12 }); nudge(s, 'height', 515, 20, 0.8); nudge(s, 'lateral', 520, 22, -1.1); const d = present(s);
    for (const len of [100, 300]) await caseExt('v1 straddle 500+15+12, h and l', d, len); }
  // v2: Undo then Redo of the nudge, then Extend; and Undo alone (the head is level again: same bytes as with no nudge)
  { const s = await two1000(); const d0 = present(s); nudge(s, 'lateral', 1985, 40, 1.2); const dN = present(s); s.undo(); const dU = present(s); s.redo(); const dR = present(s);
    out({ case: 'v2 redo returns the nudged doc', same: sha(dR) === sha(dN), undoSameAsNone: sha(dU) === sha(d0) });
    await caseExt('v2 after undo+redo', dR, 100); await caseExt('v2 after undo (level head)', dU, 100); await caseExt('v2 no nudge control', d0, 100);
    // grab, extend, undo the extend, extend 300: the second lay from the same head
    const t = await shellOf(dN); ext(t, 100); t.undo(); await caseExt('v2 extend, undo, extend 300', present(t), 300); }
  // v3: Even's run ending at the head (hold left moves the line); widths scalloped first by a width grab near the head
  { let d = D.createDoc('even'); for (const L of [400, 300, 300]) d = TB.extendCorner(d, extendOptions({ ...BLANK, length: L, turn: 20, climb: 0, bank: 0, width: 12, turnAs: 'corner' }));
    const s = await shellOf(d); grabW(s, 960, 15, 40);
    for (const hold of ['left', 'right', 'centre']) {
      const t = await shellOf(present(s)); t.evenRun({ value: 13, hold, from: 1, to: 2 }); const de = present(t);
      if (de === present(s)) { out({ case: `v3 even hold ${hold}`, refused: String(t.getState().message).slice(0, 120) }); continue; }
      await caseExt(`v3 even hold ${hold} to the head`, de, 100); } }
  // v4: Sharp after a nudge
  { const s = await two1000(); nudge(s, 'lateral', 1980, 60, 2); nudge(s, 'height', 1990, 30, 0.7); const d = present(s), H = headOf(d);
    for (const [deg, Rr] of [[60, 80], [-90, 120]]) {
      const t = await shellOf(d), n0 = d.pieces.length; t.extendSharp(extendOptions({ ...BLANK, length: 100, head: t.headState() }), { deg, R: Rr, ramp: 20 });
      const d1 = present(t); if (d1.pieces.length === n0) { out({ case: `v4 sharp ${deg} R${Rr}`, refused: String(t.getState().message).slice(0, 120) }); continue; }
      const added = d1.pieces.slice(n0), Pl = added[added.length - 1];
      out({ case: `v4 sharp ${deg} R${Rr}`, head: hd(H), pieces: added.length, first: { l: meas(added[0], 'l', H.l), h: meas(added[0], 'h', H.h) },
        lastEnd: { l: R(D.channelAt(Pl, 'l', Pl.length).v - H.l.v), h: R(D.channelAt(Pl, 'h', Pl.length).v - H.h.v), lm: R(D.channelAt(Pl, 'l', Pl.length).d1), hm: R(D.channelAt(Pl, 'h', Pl.length).d1) }, docHash: sha(d1) }); } }
  // v5: Finish after a nudge: three 90 deg corners of 200 m, a nudge at the head, then the core's finishToStart
  { let d = D.createDoc('fin'); d = TB.extendCorner(d, extendOptions({ ...BLANK, length: 300, turn: 0, turnAs: 'corner' })); for (let k = 0; k < 3; k++) d = TB.extendCorner(d, extendOptions({ ...BLANK, length: 200, turn: 90, turnAs: 'corner' }));
    d = TB.extendCorner(d, extendOptions({ ...BLANK, length: 150, turn: 0, turnAs: 'corner' }));
    const s = await shellOf(d), L = d.pieces.reduce((a, P) => a + P.length, 0); nudge(s, 'lateral', L - 15, 30, 1.0); const dn = present(s), H = headOf(dn);
    for (const [nm, dd] of [['v5 finish, no nudge (control)', d], ['v5 finish after nudge', dn]]) {
      let f, fr; try { fr = FN.finishToStart(dd); f = fr.doc || fr; } catch (e) { out({ case: nm, refused: `${e.code || ''} ${e.message}`.slice(0, 120) }); continue; }
      const n0 = dd.pieces.length, added = f.pieces.slice(n0), Hh = headOf(dd), first = added.find((P) => P.type === 'road');
      out({ case: nm, closed: !!f.closed, added: added.length, head: hd(Hh), first: first ? { l: meas(first, 'l', Hh.l), h: meas(first, 'h', Hh.h) } : null,
        maxOffAdded: added.filter((P) => P.type === 'road').reduce((a, P) => { for (let x = 0; x <= P.length; x += 1) a = Math.max(a, Math.abs(D.channelAt(P, 'l', x).v - Hh.l.v), Math.abs(D.channelAt(P, 'h', x).v - Hh.h.v)); return R(a); }, 0), docHash: sha(f) }); } }
  // v6: a jump after a nudge: the Jump button (extendOpts, the new piece first) and from the track as it is (null)
  { const s = await two1000(); nudge(s, 'height', 1990, 30, 1.5); nudge(s, 'lateral', 1985, 40, -1); const d = present(s), H = headOf(d);
    for (const [nm, eo] of [['v6 jump button (100 m first)', extendOptions({ ...BLANK, length: 100 })], ['v6 jump from the head as it is', null]]) {
      let j; try { j = JU.jumpHere(d, eo); } catch (e) { out({ case: nm, refused: `${e.code || ''} ${e.message}`.slice(0, 120) }); continue; }
      const f = j.pieces.findIndex((P) => P.type === 'flight'), o = RO.pieceReadout(j, f), take = j.pieces[f - 1];
      out({ case: nm, head: hd(H), takeoffEnd: { l: R(D.channelAt(take, 'l', take.length).v - H.l.v), h: R(D.channelAt(take, 'h', take.length).v - H.h.v), lm: R(D.channelAt(take, 'l', take.length).d1), hm: R(D.channelAt(take, 'h', take.length).d1) },
        landing: o && o.landing ? Object.fromEntries(Object.entries(o.landing).filter(([k, v]) => typeof v === 'number').map(([k, v]) => [k, R(v)])) : null, docHash: sha(j) }); } }
  // v7: short new pieces (the ramp is the whole piece); v8: l and h of opposite signs, strong and weak; v10: two Extends in a row
  { const s = await two1000(); nudge(s, 'lateral', 1980, 60, 2); const d = present(s); for (const len of [5, 10, 20, 25]) await caseExt('v7 short piece', d, len); }
  for (const [nm, a, b] of [['v8 strong l+ h-', ['lateral', 1990, 30, 20], ['height', 1995, 15, -5]], ['v8 weak l- h+', ['lateral', 1990, 60, -0.05], ['height', 1985, 40, 0.02]], ['v8 l only, wide r200', ['lateral', 1950, 200, 3], null]]) {
    const s = await two1000(); nudge(s, ...a); if (b) nudge(s, ...b); const d = present(s);
    for (const len of [100, 1000]) await caseExt(nm, d, len); }
  { const s = await two1000(); nudge(s, 'lateral', 1980, 60, 2); nudge(s, 'height', 1990, 30, 0.7); const d1 = await caseExt('v10 first extend', present(s), 100); await caseExt('v10 second extend (head level)', d1, 300); }
  // v9: a typed new piece after a nudge: the offsets rest, and the typed field is laid as before (kh, kv, phi, w compared as curves by c275cmp.js)
  { const s = await two1000(); nudge(s, 'lateral', 1980, 60, 2); nudge(s, 'height', 1990, 30, 0.7); const d = present(s);
    for (const [nm, typed] of [['v9 turn 45', { turn: 45 }], ['v9 climb 3', { climb: 3 }], ['v9 bank 10', { bank: 10 }], ['v9 width 16', { width: 16 }], ['v9 corner 60', { turn: 60, turnAs: 'corner' }]]) {
      const d1 = await caseExt(nm, d, 200, typed); if (!d1) continue; const P = d1.pieces[d1.pieces.length - 1];
      const samp = {}; for (const ch of ['kh', 'kv', 'phi', 'w']) { samp[ch] = []; for (let x = 0; x <= P.length + 1e-9; x += 0.25) samp[ch].push(D.channelAt(P, ch, Math.min(x, P.length)).v); }
      out({ case: nm + ' curves', samp }); } }
  // R2(e) varied: Turn by after a nudge or grab; kh sampled every 0.25 m and the end heading of the unlifted path
  const heading = (d) => { const segs = A.toSegments(d), p = G.buildPath(segs, { step: 2, closed: false, start: { pos: d.start.pos.slice(), theta: d.start.heading, p: d.start.pitch } }), Tn = p.samples[p.samples.length - 1].T; return [Math.atan2(Tn[0], Tn[2]), Math.asin(Math.max(-1, Math.min(1, Tn[1])))]; };
  const turnCase = async (nm, d, deg, L) => {
    let d1; try { d1 = TB.extendCorner(d, extendOptions({ ...BLANK, length: L, turn: deg, turnAs: 'corner', head: null })); } catch (e) { return out({ case: nm, refused: `${e.code || ''} ${e.message}`.slice(0, 120) }); }
    const added = d1.pieces.slice(d.pieces.length), kh = [], H = headOf(d);
    for (const P of added) for (let x = 0; x <= P.length + 1e-9; x += 0.25) kh.push(D.channelAt(P, 'kh', Math.min(x, P.length)).v);
    const Pl = added[added.length - 1];
    out({ case: nm, head: hd(H), pieces: added.length, khKnots: added.map((P) => P.channels.kh.length), kh, heading: heading(d1).map(R), lEnd: R(D.channelAt(Pl, 'l', Pl.length).v - H.l.v), hEnd: R(D.channelAt(Pl, 'h', Pl.length).v - H.h.v), first: { l: meas(added[0], 'l', H.l), h: meas(added[0], 'h', H.h) } });
  };
  { const s = await two1000(); nudge(s, 'lateral', 1980, 60, 2); const d = present(s);
    await turnCase('R2e E 90/200 after l', d, 90, 200); await turnCase('R2e 45/100 after l', d, 45, 100); await turnCase('R2e 180/400 after l', d, 180, 400); await turnCase('R2e -30/37 after l', d, -30, 37); }
  { const s = await two1000(); nudge(s, 'height', 1990, 30, 0.7); await turnCase('R2e 90/200 after h', present(s), 90, 200); }
  { const FLAT = [{ length: 200, turn: 0 }, ...[1, 2, 3, 4].map(() => ({ length: 60, turn: 30 })), { length: 150, turn: 0 }];
    let d = D.createDoc('even'); for (const p of FLAT) d = TB.extendCorner(d, extendOptions({ length: p.length, turn: p.turn, climb: 0, bank: 0, width: 12, turnAs: 'corner' }));
    const s = await shellOf(d); grabW(s, 575, 16, 30); const dg = present(s);
    await caseExt('v0 anchor my L270 grab (E R1c)', dg, 100); await turnCase('R2e 90/200 after w+l grab', dg, 90, 200); await turnCase('R2e 60/120 after w+l grab', dg, 60, 120); }
  // a typed circle carrying on (the guard on a turning head), after a nudge: the turn as a curve must not move
  { const s = await shellOf(null); s.extend(extendOptions({ ...BLANK, length: 400, turn: 40 })); const L = present(s).pieces[0].length; nudge(s, 'lateral', L - 10, 30, 1.3); const d = present(s);
    const d1 = await caseExt('v11 circle head + nudge', d, 300); if (d1) { const P = d1.pieces[d1.pieces.length - 1], kh = []; for (let x = 0; x <= P.length + 1e-9; x += 0.25) kh.push(D.channelAt(P, 'kh', Math.min(x, P.length)).v); out({ case: 'v11 circle head + nudge curves', samp: { kh } }); } }
})().catch((e) => { console.error('FATAL', e && e.stack || e); process.exitCode = 1; });

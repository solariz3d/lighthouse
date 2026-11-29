// d679x.js (pane B, D679b role 2, the reader of the delta): can a cached bank plan ever differ from the uncached one?
//   node d679x.js <builder tree, 5602380>
// Every document: the plan the memo answers (asked twice: the second is a hit) against the plan of the same document copied unfrozen (structuredClone, never keyed),
// every key, every null, every value every 0.5 m and at both ends (Object.is); and toSegments the same, field for field. Documents of my own, not A's rows:
// a row of grabs (every history step), a tube between banked pieces, a flight between banked runs, refined knots, an Undo/Redo walk through an Even drag, and a
// rotation of 20 documents so the bound of 8 evicts and plans again. Then the edges no builder document reaches (a getter, a hidden field, a cycle) and a write
// into a plan from this strict file. One JSON line per row.
'use strict';
const path = require('path');
const os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const T = path.resolve(process.argv[2]);
const F = require(path.join(T, 'test/even_fixtures.js'));
const D = require(path.join(T, 'src/core/document.js'));
const TB = require(path.join(T, 'src/core/turnby.js'));
const AD = require(path.join(T, 'src/core/adapter.js'));
const { extendOptions } = require(path.join(T, 'app/core/panel.js'));
const say = (o) => console.log(JSON.stringify(o));
const thaw = (d) => structuredClone(d);
const df = (o) => { if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); for (const k of Object.keys(o)) df(o[k]); } return o; };

function planDiff(pa, pb, doc) {
  const out = [];
  if (pa.length !== pb.length) return [`length ${pa.length} vs ${pb.length}`];
  for (let i = 0; i < pa.length; i++) {
    const a = pa[i], b = pb[i];
    if (a.key !== b.key) out.push(`key ${i}`);
    if (!a.fn !== !b.fn) { out.push(`fn null ${i}`); continue; }
    if (!a.fn) continue;
    const L = doc.pieces[i].length;
    for (let s = 0; s <= L + 1e-9; s += 0.5) if (!Object.is(a.fn(s), b.fn(s))) { out.push(`fn ${i}@${s}`); break; }
    if (!Object.is(a.fn(L), b.fn(L))) out.push(`fn ${i}@end`);
  }
  return out;
}
function deepDiff(a, b, p = '', out = []) {
  if (out.length > 3) return out;
  if (typeof a === 'function' || typeof b === 'function') return out;
  if (typeof a === 'number' || typeof b === 'number') { if (!Object.is(a, b)) out.push(p); return out; }
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') { if (a !== b) out.push(p); return out; }
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) { out.push(`${p} keys`); return out; }
  for (const k of ka) deepDiff(a[k], b[k], `${p}.${k}`, out);
  return out;
}
let rows = 0, bad = 0;
function check(label, doc, extra0 = {}) { let extra = extra0;
  rows++;
  const p1 = AD.bankPlan(doc), p2 = AD.bankPlan(doc), cp = thaw(doc), pu = AD.bankPlan(cp);
  const dPlan = planDiff(p1, pu, doc), dHit = p1 === p2 ? [] : planDiff(p2, pu, doc);
  let dSeg = [];
  const segOf = (d) => { try { return { v: AD.toSegments(d) }; } catch (e) { return { threw: e.code || e.message }; } };
  const sa = segOf(doc), sb = segOf(cp);
  dSeg = (sa.threw || sb.threw) ? (sa.threw === sb.threw ? [] : [`threw ${sa.threw} vs ${sb.threw}`]) : deepDiff(sa.v, sb.v);
  extra = { ...extra, ...(sa.threw ? { segThrewBoth: sa.threw } : {}) };
  const carried = p1.filter((e) => e.fn).length, rounded = p1.filter((e) => e.key.includes('#')).length;
  const ok = !dPlan.length && !dHit.length && !dSeg.length; if (!ok) bad++;
  say({ label, pieces: doc.pieces.length, kinds: doc.pieces.map((P) => (P.type === 'flight' ? 'F' : P.tube ? 'T' : 'r')).join(''), carried, rounded, hitSame: p1 === p2, ok, dPlan: dPlan.slice(0, 3), dHit: dHit.slice(0, 3), dSeg, ...extra });
}
function road(list) {
  let d = D.createDoc('b679');
  for (const p of list) d = TB.extendCorner(d, extendOptions({ length: p.length, turn: p.turn || 0, climb: 0, bank: p.bank || 0, width: 12, turnAs: 'corner', tube: p.tube || 0 }));
  return d;
}
function evenDrag(sh, { from, to }, hold, values) {
  sh.selectPiece(from); if (to !== from) sh.selectPiece(to, { extend: true });
  sh.beginSculpt({ tool: 'even', hold });
  const b = sh.getState().brush; if (!(b && b.mode === 'even')) return { opened: false, said: sh.getState().message, steps: [] };
  const steps = []; for (const v of values) { sh.sculptTo(v - b.value0); steps.push(F.present(sh)); }
  sh.endSculpt();
  return { opened: true, said: sh.getState().message, steps };
}
const histDocs = (sh) => { const h = sh.getState().history; return [...h.past, h.present, ...h.future]; };

(async () => {
  // 1. a row of grabs: every document of the history, flat and B-, and B+
  for (const fx of ['flat', 'B-', 'B+']) {
    const sh = await F.shellOn(F.fixture(fx));
    for (const s of [205, 235, 265, 295, 325, 355, 385, 415, 445, 475]) F.grab(sh, s, 16);
    histDocs(sh).forEach((d, k) => check(`grabs ${fx} #${k}`, d));
  }

  // 2. a tube between banked pieces (and a tube that is banked itself)
  let tubeDoc = null;
  for (const [label, list] of [
    ['tube between banked', [{ length: 120 }, { length: 80, bank: -20 }, { length: 60, turn: 30, bank: -20 }, { length: 80, tube: 300 }, { length: 60, turn: 30, bank: -20 }, { length: 100, bank: 0 }]],
    ['banked tube', [{ length: 100 }, { length: 80, bank: -20 }, { length: 80, turn: 30, bank: -25, tube: 300 }, { length: 80, bank: -10 }, { length: 100 }]],
  ]) {
    let d; try { d = road(list); } catch (e) { say({ label, built: false, err: e.message.slice(0, 200) }); continue; }
    if (!tubeDoc) tubeDoc = d;
    check(label, d);
    // grabs on the banked pieces either side of the tube
    const sh = await F.shellOn(d); for (const s of [230, 300]) { try { F.grab(sh, s, 15); } catch (e) { say({ label: `${label} grab ${s}`, err: e.message }); } }
    histDocs(sh).forEach((x, k) => check(`${label}, grabs #${k}`, x));
  }

  // 2b. a tube between banked pieces, made by hand on B- (the flag and a t channel of 300 on one middle piece at a time; checkDoc, then frozen all the way down),
  //     and grabs on the banked road either side through the shell
  for (const fx of ['B-', 'Bhold']) {
    const base = F.fixture(fx);
    for (let k = 1; k < base.pieces.length - 1; k++) {
      const c = thaw(base), P = c.pieces[k]; if (P.type !== 'road' || P.cup) continue;
      P.tube = true; P.channels.t = P.channels.phi.map((_, j, a) => (j < 2 || j > a.length - 3 ? 2 * 11.678999999999998 : 300)); delete P.split; delete P.channels.wd;
      const lab = `hand tube ${fx} at ${k}`;
      let d; try { d = df(D.checkDoc(c)); } catch (e) { say({ label: lab, built: false, err: e.message.slice(0, 200) }); continue; }
      check(lab, d);
      const sh = await F.shellOn(d); for (const s2 of [215, 330, 425]) { try { F.grab(sh, s2, 15); } catch (e) { /* a press on the tube */ } }
      histDocs(sh).slice(1).forEach((x, j) => check(`${lab}, grabs #${j + 1}`, x));
    }
  }

  // 3. a flight between banked runs: B- then a Jump (one undo step), then banked pieces after the landing
  {
    const sh = await F.shellOn(F.fixture('B-'));
    sh.setSculpt(false);
    sh.jump(extendOptions({ length: 60, turn: 0, climb: 0, bank: -20, width: 12, turnAs: 'corner' }));
    const msg1 = sh.getState().message;
    sh.extend(extendOptions({ length: 80, turn: 30, climb: 0, bank: -20, width: 12, turnAs: 'corner' }));
    sh.extend(extendOptions({ length: 80, turn: 0, climb: 0, bank: 0, width: 12, turnAs: 'corner' }));
    sh.setSculpt(true);
    try { F.grab(sh, 700, 15); } catch (e) { say({ label: 'flight grab', err: e.message }); }
    histDocs(sh).forEach((x, k) => check(`flight #${k}`, x, k === 0 ? { msg: msg1 } : {}));
  }

  // 4. refined knots: B-'s turn pieces cut to 3.75 m spans (exact, and rounded once), and after a grab
  for (const fx of ['B-', 'Bhold']) {
    const base = F.fixture(fx);
    for (const p of [2, 3, 5]) {
      const P = base.pieces[p]; if (!P || P.type !== 'road') continue;
      for (const roundOnce of [false, true]) {
        const r = D.refineKnots(base, P.id, 0, P.length, 3.75, { roundOnce }).doc;
        check(`refine ${fx} piece ${p} roundOnce ${roundOnce}`, r, { knotsBefore: P.knots.length, knotsAfter: r.pieces[p].knots.length });
      }
    }
    const sh = await F.shellOn(base); F.grab(sh, 320, 16); const g = F.present(sh), P = g.pieces[3];
    check(`refine after grab ${fx}`, D.refineKnots(g, P.id, 0, P.length, 3.75, { roundOnce: true }).doc);
  }

  // 5. an Undo/Redo walk: B-, T2b's eight grabs, an Even drag of five values, a second Even, then Undo x4, Redo x2, Undo, and a grab on the undone state
  {
    const base = F.fixture('B-'), sh = await F.shellOn(base);
    for (const s of F.EIGHT) F.grab(sh, s, 16);
    const run = F.runPieces(F.present(sh));
    const r1 = evenDrag(sh, run, 'left', [15, 15.5, 16, 15.5, 14]);
    r1.steps.forEach((d, k) => check(`walk even step ${k}`, d));
    const r2 = evenDrag(sh, run, 'right', [13, 13.5]);
    r2.steps.forEach((d, k) => check(`walk even2 step ${k}`, d));
    const walk = ['undo', 'undo', 'undo', 'undo', 'redo', 'redo', 'undo'];
    for (const [k, op] of walk.entries()) { sh[op](); check(`walk ${k} ${op}`, F.present(sh), { msg: sh.getState().message.slice(0, 60) }); }
    F.grab(sh, 330, 17); check('walk grab after undo', F.present(sh));
    sh.undo(); check('walk undo that grab', F.present(sh));
    say({ label: 'walk opened', r1: r1.opened, r2: r2.opened, said: (r2.said || '').slice(0, 80) });
  }

  // 6. a rotation of 20 documents (more than the 8 kept), asked three times round: evicted plans are planned again and must still be equal
  {
    const sh = await F.shellOn(F.fixture('B-'));
    for (let k = 0; k < 19; k++) F.grab(sh, 200 + 12 * k, 14 + (k % 5) * 0.5);
    const docs = histDocs(sh).slice(-20);
    const first = docs.map((d) => AD.bankPlan(d));
    let same = 0, diff = 0;
    for (let round = 0; round < 3; round++) for (const [k, d] of docs.entries()) { const p = AD.bankPlan(d); if (p === first[k]) same++; if (planDiff(p, first[k], d).length || planDiff(p, AD.bankPlan(thaw(d)), d).length) diff++; }
    rows++; if (diff) bad++;
    say({ label: 'rotation of 20', docs: docs.length, askedAgain: 60, sameObjectAgain: same, differing: diff });
  }

  // 7. edges no builder document reaches (a document is plain data, made by document.js deepFreeze or parse): reported, not scored
  {
    const base = F.fixture('B-'), i = 3, P = base.pieces[i];
    // (a) a getter: a frozen piece whose channels come from a getter that can answer two frozen things
    const alt = thaw(P.channels); alt.phi = alt.phi.map((x) => x * 0.5); df(alt);
    let which = P.channels;
    const Pg = Object.freeze(Object.defineProperty({ ...P, channels: undefined }, 'channels', { get: () => which, enumerable: true }));
    const dg = Object.freeze({ ...base, pieces: Object.freeze(base.pieces.map((x, k) => (k === i ? Pg : x))) });
    const pa = AD.bankPlan(dg); which = alt; const pb = AD.bankPlan(dg), pfresh = AD.bankPlan(thaw(dg));
    say({ label: 'edge: getter', note: 'not a builder document', keptStale: pa === pb, staleDiffers: planDiff(pb, pfresh, dg).length > 0 });
    // (b) a hidden field: the knots non-enumerable and unfrozen under a frozen piece
    const K = [...P.knots], Ph = Object.freeze(Object.defineProperty({ ...P, knots: undefined }, 'knots', { value: K, enumerable: false }));
    const dh = Object.freeze({ ...base, pieces: Object.freeze(base.pieces.map((x, k) => (k === i ? Ph : x))) });
    let hb = null; try { const h1 = AD.bankPlan(dh); K[Math.floor(K.length / 2)] += 1; const h2 = AD.bankPlan(dh); hb = { keptAfterWrite: h1 === h2, staleDiffers: planDiff(h2, AD.bankPlan(thaw({ ...dh, pieces: dh.pieces.map((x) => (x === Ph ? { ...P, knots: [...K] } : x)) })), dh).length > 0 }; } catch (e) { hb = { threw: e.message.slice(0, 80) }; }
    say({ label: 'edge: hidden knots', note: 'not a builder document', ...hb });
    // (c) a cycle
    const cyc = thaw(base); cyc.self = cyc; df(cyc);
    let cr; try { AD.bankPlan(cyc); cr = 'planned'; } catch (e) { cr = `threw ${e.name}`; }
    say({ label: 'edge: a cycle under a frozen top', note: 'not a builder document; not frozen all the way down', result: cr });
  }

  // 8. a write into a plan, from this strict-mode file and from a sloppy function
  {
    const p = AD.bankPlan(F.fixture('B-')), k = p.findIndex((e) => e.fn);
    let strict; try { p[k].fn = null; strict = 'no error'; } catch (e) { strict = `threw ${e.name}`; }
    let strictArr; try { p[0] = null; strictArr = 'no error'; } catch (e) { strictArr = `threw ${e.name}`; }
    const sloppy = new Function('p', 'k', 'p[k].fn = null; return p[k].fn === null ? "written" : "dropped silently";')(p, k);
    say({ label: 'write into a plan', fromStrictEntry: strict, fromStrictArray: strictArr, fromSloppy: sloppy, stillThere: !!p[k].fn });
  }
  say({ label: 'TOTAL', rows, bad });
})().catch((e) => { console.error('FATAL', e && e.stack || e); process.exitCode = 1; });

// sv679.js: D679, his saved files (from copies in scratch, never committed) through the tip and the base.
//   - every document a copy holds (a track; an undo sidecar's present, past and future; the autosave's doc and its undo) parsed on both trees: serialize(parse())
//     on the tip equals it on the base, byte for byte;
//   - X1 on the tip: bankPlan of the parsed document (frozen as parse returns it), asked twice, against bankPlan of its unfrozen copy (structuredClone): every key,
//     every null, every value every 0.5 m and at both ends, Object.is;
//   - X2 on the tip, for each track and each sidecar's present: toSegments against the unfrozen copy's, segment for segment (isDeepStrictEqual).
// Prints counts and booleans only: no name, no place, no geometry. usage: node sv679.js <tip tree> <base tree> <copies dir>
'use strict';
const fs = require('fs'), path = require('path'), { isDeepStrictEqual } = require('util');
const [TIP, BASE, DIR] = process.argv.slice(2);
const DT = require(path.join(TIP, 'src/core/document.js')), AT = require(path.join(TIP, 'src/core/adapter.js'));
const DB = require(path.join(BASE, 'src/core/document.js'));
const thaw = (d) => structuredClone(d);
function planDiff(doc, got) {
  const want = AT.bankPlan(thaw(doc));
  if (got.length !== want.length) return 1;
  let bad = 0;
  got.forEach((e, i) => {
    const w = want[i], P = doc.pieces[i];
    if (e.key !== w.key || !e.fn !== !w.fn) { bad++; return; }
    if (!e.fn) return;
    const L = P.length; for (let s = 0; s <= L; s += 0.5) if (!Object.is(e.fn(s), w.fn(s))) { bad++; return; }
    if (!Object.is(e.fn(L), w.fn(L))) bad++;
  });
  return bad;
}
const out = { files: 0, docs: 0, parseRefusedBoth: 0, parseRefusedOneSide: 0, serializeSame: 0, serializeDiffer: 0, frozenDown: 0, notFrozenDown: 0, planChecked: 0, planBad: 0, planKeptSecondAsk: 0, segsChecked: 0, segsBad: 0, errors: 0 };
const frozenDown = (o) => !o || typeof o !== 'object' || (Object.isFrozen(o) && Object.keys(o).every((k) => frozenDown(o[k])));
function one(text, segs) {
  out.docs++;
  let a = null, b = null;
  try { a = DT.parse(text); } catch (e) { a = null; }
  try { b = DB.parse(text); } catch (e) { b = null; }
  if (!a && !b) { out.parseRefusedBoth++; return; }
  if (!a !== !b) { out.parseRefusedOneSide++; return; }
  if (DT.serialize(a) === DB.serialize(b)) out.serializeSame++; else out.serializeDiffer++;
  if (frozenDown(a)) out.frozenDown++; else out.notFrozenDown++;
  try {
    const p1 = AT.bankPlan(a), p2 = AT.bankPlan(a);
    out.planChecked++; if (p1 === p2) out.planKeptSecondAsk++;
    if (planDiff(a, p1) || planDiff(a, p2)) out.planBad++;
    if (segs) {
      out.segsChecked++;
      const g = AT.toSegments(a), w = AT.toSegments(thaw(a));
      if (g.length !== w.length || g.some((x, i) => !isDeepStrictEqual(x, w[i]))) out.segsBad++;
    }
  } catch (e) { out.errors++; }
}
for (const f of fs.readdirSync(DIR).sort()) {
  const text = fs.readFileSync(path.join(DIR, f), 'utf8'); out.files++;
  let o = null; try { o = JSON.parse(text); } catch (e) { o = null; }
  if (o && o.kind === 'core-undo') { one(o.present, true); for (const t of [...(o.past || []), ...(o.future || [])]) one(t, false); continue; }
  if (o && o.kind === 'core' && typeof o.doc === 'string') {
    one(o.doc, true);
    if (typeof o.undo === 'string') { let u = null; try { u = JSON.parse(o.undo); } catch (e) { u = null; } if (u && u.kind === 'core-undo') for (const t of [u.present, ...(u.past || []), ...(u.future || [])]) one(t, false); }
    continue;
  }
  one(text, true);
}
console.log(JSON.stringify(out));

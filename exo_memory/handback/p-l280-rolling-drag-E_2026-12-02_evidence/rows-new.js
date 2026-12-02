// A review of 212e78d timed a drag carried on PAST what fits (60 moves of 24 px): each move that lands in a new 1° cell builds one probe road, so the rolling drag
// ran 2.5-3 × the early one. Since 33c54aa an extra bank is laid wherever the road AS BUILT carries it (extend.js bankAsBuilt: within BUILT_TOL, 0.5°, of the
// document). So the two pieces now part ways past what fits, and each is a row of its own:
// - the ROLLING piece (its first bank still rolling under the change, which turns it back) is carried all the way: the drag is not held, and the bank is laid;
// - the EARLY piece (its bank at rest at the mark) would have its built road round a bigger change back over the hold, so the core refuses past −163.5° and the
//   panel holds the drag there.
// Only the timing stays a todo: the same bar and the same order as the row at the top (the code warm, the memo cold), read by hand under the timing rule.
const PAST_FITS = HAS || 'the drag past what fits builds one probe road a move, as the row at the top (the core\'s probe cost): a timing row, read by hand';
test('D642: dragging the extra bank on past what fits, the first time, costs a move within 2 × the same drag with the bank early (p95)', { todo: PAST_FITS }, async (t) => {
  const drag = async (early) => { const p = await his(early), r = dragBack(p, 24); p.panel.unmount(); return r; };
  await drag(true);
  const rolling = await drag(false), early = [await drag(true), await drag(true)];
  const e = Math.min(...early.map((x) => x.p95));
  t.diagnostic(`rolling (first drag, past what fits) p95 ${rolling.p95.toFixed(1)} ms a move, early p95 ${e.toFixed(1)} ms: ${(rolling.p95 / e).toFixed(2)} ×; rolling ended at ${rolling.ended}°, early at ${early[0].ended}°`);
  assert.ok(rolling.p95 <= 2 * e, `the rolling drag's p95 is ${rolling.p95.toFixed(1)} ms a move, the early drag's ${e.toFixed(1)} ms: ${(rolling.p95 / e).toFixed(2)} ×, over 2 ×`);
});

test('D642: on the early piece, the extra bank dragged on past what fits is held short of where the pointer went, at −163.5°, and the core lays what it keeps', { todo: HAS }, async (t) => {
  const p = await his(true), r = dragBack(p, 24);
  t.diagnostic(`early piece: the drag ended at ${r.ended}°; the core: ${p.refusal() || 'laid'}`);
  assert.equal(r.ended, -163.5, `held at −163.5° (the drag ended at ${r.ended}°)`);
  assert.equal(p.refusal(), null, 'the core lays the bank the panel kept');
  p.panel.unmount();
});

// The ROLLING piece past what fits, read on the road as built: the adapter's bank (bankPlan) against the document's, every 0.5 m from 250 m before the change's mark to
// the piece's end (a distance, stricter than the core's own range test after the mark). A piece the adapter builds as laid (no fn) is the document itself
const AD = require('../../src/core/adapter.js'), DOC = require('../../src/core/document.js');
test('D642: on the rolling piece, the extra bank dragged on past −142.55° is laid, and its built bank stays within 0.5° of the document', { todo: HAS }, async (t) => {
  const p = await his(false), r = dragBack(p, 24);
  assert.ok(r.ended < -142.55, `the drag runs on past −142.55° (it ended at ${r.ended}°)`);
  assert.equal(p.refusal(), null, 'the core lays the bank the panel kept');
  const d = TB.extendCorner(p.shell.getState().history.present, p.panel.options()), i = d.pieces.length - 1, P = d.pieces[i], F = p.changes().phi[0].from, fn = AD.bankPlan(d)[i].fn;
  let off = 0;
  if (fn) for (let s = Math.max(0, F - 250); s <= P.length + 1e-9; s += 0.5) { const x = Math.min(s, P.length); off = Math.max(off, Math.abs(fn(x) - DOC.channelValue(P, 'phi', x))); }
  t.diagnostic(`rolling piece: the drag ended at ${r.ended}° (from ${F} m); the built bank is at most ${(off / DEG).toFixed(4)}° off the document`);
  assert.ok(off <= 0.5 * DEG, `the built bank is ${(off / DEG).toFixed(4)}° off the document, over 0.5°`);
  p.panel.unmount();
});

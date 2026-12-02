
// ── pane C, L281: the measurement, appended after the row's own harness (lines 1-93 of 2406936's app/test/core-extra-bank-drag-cost.test.js, requires re-pointed to TREE).
// (1) the row's drag: 60 moves of 24 px past what fits, the rolling piece (and the early one), where it ended, and whether the core lays what the panel ended at.
// (2) the extra bank typed at T from -90 to -360 (secondExtra, the handle's own entry): what the panel keeps, and whether the core lays it (refusal null) or names a refusal.
// (3) for each laid value, 33c54aa's own test re-read by me on the built road: adapter.js bankPlan's fn against the document's phi over [mark - 250, end], the most
//     the built bank leaves the document (degrees), and the document's steepest roll (deg/m) on the change.
const A281 = require(TREE + '/src/core/adapter.js'), D281 = require(TREE + '/src/core/document.js');
function built(p) {
  let d; try { d = TB.extendCorner(p.shell.getState().history.present, p.panel.options()); } catch (e) { return { refused: `${e.code}: ${String(e.message).slice(0, 160)}` }; }
  const n = d.pieces.length, piece = d.pieces[n - 1], before = n > 1 ? d.pieces[n - 2] : null, mini = { closed: false, start: d.start, pieces: before && before.type === 'road' ? [before, piece] : [piece] };
  const plan = A281.bankPlan(mini)[mini.pieces.length - 1], fn = plan && plan.fn, c = (p.panel.options().changes || {}).phi, F = c ? c[0].from : 0;
  let worst = 0, rate = 0, prev = null;
  for (let t = Math.max(0, F - 250); t <= piece.length + 1e-9; t += 0.5) {
    const s = Math.min(t, piece.length), v = D281.channelValue(piece, 'phi', s), b = fn ? fn(s) : v; worst = Math.max(worst, Math.abs(b - v));
    if (prev !== null && s > F) rate = Math.max(rate, Math.abs(v - prev) / 0.5); prev = v;
  }
  return { laid: true, builtFn: !!fn, builtOffMaxDeg: +(worst / DEG).toFixed(4), docRollMaxDegPerM: +(rate / DEG).toFixed(4), endDeg: +(D281.channelValue(piece, 'phi', piece.length) / DEG).toFixed(3) };
}
(async () => {
  const out = { tree: TREE.split(/[\\/]/).pop() };
  // (1)
  const pe = await his(true); const early = dragBack(pe, 24); out.earlyDrag = { ended: early.ended, core: built(pe) }; pe.panel.unmount();
  const pr = await his(false); const rolling = dragBack(pr, 24);
  const msg = String(pr.shell.getState().message || '').slice(0, 200);
  out.rollingDrag = { ended: rolling.ended, core: built(pr), message: msg }; pr.panel.unmount();
  // (2)+(3)
  out.typed = [];
  for (const T of [-90, -100, -120, -130, -140, -142.55, -145, -150, -170, -200, -250, -300, -340, -359, -360]) {
    const p = await his(false), x = p.panel.extraHandles().find((e) => e.field === 'bank' && e.unused);
    if (!x) { out.typed.push({ T, note: 'no unused extra bank' }); p.panel.unmount(); continue; }
    p.panel.secondExtra(x.id, T); p.tick();
    const c = (p.panel.options().changes || {}).phi, kept = c ? { from: c[0].from, deg: +(c[0].target / DEG).toFixed(3) } : null;
    out.typed.push({ T, kept, core: built(p) }); p.panel.unmount();
  }
  console.log(JSON.stringify(out));
})().catch((e) => { console.error('FATAL', e && e.stack || e); process.exitCode = 1; });

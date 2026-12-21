// n5siblings.js <tree>: the same missing lift in the other ghost senders, on the flat road whose head a grab moved (N5 row 4's road). Findings, not fixed in N5.
//   jump: the Jump ghost (candidateJump) against the track after jump() places it, from the head on
//   undo: extend 100 m, grab its middle sideways 2 m, undo the grab (the grab is the last step, so the undo ghost is of... see `what`), against the track as it was before the undo
const path = require('path'), T = process.argv[2];
const { createCoreShell } = require(path.join(T, 'app/core/coreshell.js')), { createTrackModel } = require(path.join(T, 'app/preview/trackmodel.js'));
const model = (r) => { const tm = createTrackModel(); tm.update(r); return tm; };
function far(gpath, ppath, fromSeg) {
  let worst = 0; const k0 = ppath.segFirst[fromSeg], n = Math.min(gpath.samples.length, ppath.samples.length);
  for (let k = k0; k < n; k++) { const a = gpath.samples[k].pos, b = ppath.samples[k].pos; worst = Math.max(worst, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); }
  return { worst: +worst.toFixed(4), stations: n - k0, sameCount: gpath.samples.length === ppath.samples.length };
}
const flat = async () => { const s = await createCoreShell({ autosaveMs: 0 }); for (const o of [{ length: 1000 }, { length: 1000 }]) s.extend({ family: 'bowl', ...o }); s.beginBrush({ mode: 'local', channel: 'lateral', s0: 1980, r: 60 }); s.brushTo(2); s.endBrush(); return s; };
(async () => {
  // Jump
  try {
    const s = await flat(), n = s.getState().resolved.segments.length, c = s.candidateJump({ length: 100 });
    const g = model(s.getState().resolved).ghostFor(c); s.jump({ length: 100 });
    console.log(JSON.stringify({ sender: 'jump', liftHandedOn: typeof c.lift, msg: s.getState().message, ...far(g.path, model(s.getState().resolved).path, n) }));
  } catch (e) { console.log(JSON.stringify({ sender: 'jump', error: String(e && e.message || e).slice(0, 200) })); }
  // Undo ghost: the last step is an Extend placed AFTER the grab, so undoing it shows the undone piece as a ghost; it was placed from the offset head
  try {
    const s = await flat(), n = s.getState().resolved.segments.length; s.extend({ family: 'bowl', length: 100 });
    const placedPath = model(s.getState().resolved).path; s.undo(); const ug = s.getState().undoGhost;
    if (!ug) { console.log(JSON.stringify({ sender: 'undo', note: 'no undoGhost in state after undo', msg: s.getState().message })); }
    else { const g = model(s.getState().resolved).ghostFor(ug.candidate); console.log(JSON.stringify({ sender: 'undo', liftHandedOn: typeof ug.candidate.lift, ...far(g.path, placedPath, n) })); }
  } catch (e) { console.log(JSON.stringify({ sender: 'undo', error: String(e && e.message || e).slice(0, 200) })); }
})().catch((e) => { console.error(e); process.exit(1); });

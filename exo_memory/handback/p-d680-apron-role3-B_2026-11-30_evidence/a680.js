// a680.js (pane B, D680 role 3, (a), prove it): a mid-lap HEADING (Bend, kh) or PITCH (Climb, kv) edit on a CLOSED lap, made by the shell's own route tool and its
// re-close (coreshell.js beginBrush/brushTo/endBrush, then brushRelease: releaseRoute), then the preview's edge job with the lane cache in the page's order: the unedited
// lap, the drag's open document, the re-closed one. At each, the cached job against a FRESH job (no cache) on the same document, every value (a generic deep compare:
// typed arrays element by element with Object.is, objects key by key; only `ms` and `lane.kept` left out), and the cache's lane (`pit`) against a fresh
// src/export/pitlane.js laneForExport on the job's own path and mesh, every value (functions are counted, not compared). Prints one JSON line per row; numbers only.
//   node a680.js <tree> <t02 copy>        ORDER=direct: skip the open stage, so the cache holds the unedited lap when the re-closed lap's job runs
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const [T, F] = process.argv.slice(2);
const D = require(path.join(T, 'src/core/document.js')), G = require(path.join(T, 'src/geom/index.js'));
const { createCoreShell } = require(path.join(T, 'app/core/coreshell.js'));
const J = require(path.join(T, 'app/preview/edgejob.js')), PL = require(path.join(T, 'src/export/pitlane.js')), { resolveDoc } = require(path.join(T, 'app/core/overlapjob.js'));
const now = () => Number(process.hrtime.bigint() / 1000000n);

let fnCount = 0;
/** the first path where a and b differ, or null; `skip(key, path)` leaves a key out */
function diff(a, b, p = '', seen = new Map(), skip = () => false) {
  if (Object.is(a, b)) return null;
  if (typeof a === 'function' || typeof b === 'function') { if (typeof a === typeof b) { fnCount++; return null; } return `${p}: function / ${typeof b}`; }
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return `${p}: ${String(a).slice(0, 40)} / ${String(b).slice(0, 40)}`;
  if (seen.get(a) === b) return null; seen.set(a, b);
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return `${p}: ${a.constructor && a.constructor.name} / ${b.constructor && b.constructor.name}`;
  if (ArrayBuffer.isView(a)) { if (a.length !== b.length) return `${p}: length ${a.length} / ${b.length}`; for (let i = 0; i < a.length; i++) if (!Object.is(a[i], b[i])) return `${p}[${i}]: ${a[i]} / ${b[i]}`; return null; }
  if (a instanceof Map) { if (a.size !== b.size) return `${p}: map size ${a.size} / ${b.size}`; for (const [k, v] of a) { if (!b.has(k)) return `${p}: map key missing`; const d = diff(v, b.get(k), `${p}<${String(k).slice(0, 20)}>`, seen, skip); if (d) return d; } return null; }
  if (a instanceof Set) { if (a.size !== b.size) return `${p}: set size`; return null; }
  const ka = Object.keys(a).filter((k) => !skip(k, p)), kb = Object.keys(b).filter((k) => !skip(k, p));
  if (ka.length !== kb.length || ka.some((k, i) => k !== kb[i])) return `${p}: keys ${ka.length} / ${kb.length}`;
  for (const k of ka) { const d = diff(a[k], b[k], `${p}.${k}`, seen, skip); if (d) return d; }
  return null;
}
const jobSkip = (k, p) => (p === '' && k === 'ms') || (p === '.lane' && k === 'kept');

function freshLane(doc) {
  const r = resolveDoc(doc), p0 = G.buildPath(r.segments, { step: 2, closed: r.closed, start: r.start }), p = typeof r.lift === 'function' ? r.lift(p0) : p0;
  const m = G.buildMesh(p, r.segments, { lean: true });
  return PL.laneForExport(p, r.segments, m, doc.pitLane);
}

(async () => {
  const doc0 = D.parse(fs.readFileSync(F, 'utf8'));
  if (!doc0.closed || !doc0.pitLane) throw new Error('needs a closed lap with a pit lane');
  const cache = J.createLaneCache();
  let t = now(); const j0 = J.runJob({ doc: doc0 }, { laneCache: cache });
  const orig = { inputs: cache.inputs, pit: cache.pit };
  console.log(JSON.stringify({ row: 'unedited', ms: now() - t, red: j0.lane.red, kept: j0.lane.kept, chunks: j0.chunks.length, leave: orig.pit.lane.joins.leave.s, rejoin: orig.pit.lane.joins.rejoin.s, firstPieceM: doc0.pieces[0].length }));
  // the control: the same lap parsed again (new objects, equal values) must be kept, and equal to fresh
  const EDITS = [['same', null, null, null], ['bend', 1500, 5e-4], ['bend', 5000, 5e-4], ['bend', 12500, 5e-4], ['bend', 20000, 5e-4], ['bend', 24500, 5e-4], ['climb', 1500, 5e-4], ['climb', 12500, 5e-4], ['climb', 24500, 5e-4]];
  for (const [tool, s0, delta] of EDITS) {
    const row = { tool, s0, delta };
    let stages;
    t = now();
    if (tool === 'same') stages = [['closed', D.parse(fs.readFileSync(F, 'utf8'))]];
    else {
      const sh = await createCoreShell({ autosaveMs: 0 }); sh.adopt(doc0);
      sh.beginBrush({ tool, s0, r: 80 });
      if (!sh.getState().brush) { row.refused = (sh.getState().message || '').slice(0, 160); console.log(JSON.stringify(row)); continue; }
      sh.brushTo(delta);
      const open = sh.getState().history.present;
      row.openClosed = !!open.closed; row.dragMsg = (sh.getState().message || '').slice(0, 120);
      sh.endBrush(); await sh.brushRelease();
      const after = sh.getState().history.present;
      row.closeMs = now() - t; row.msg = (sh.getState().message || '').slice(0, 200);
      row.afterClosed = !!after.closed; row.dropped = after === doc0 || D.serialize(after) === D.serialize(doc0);
      row.changedPieces = after.pieces.map((P, i) => (JSON.stringify(P) === JSON.stringify(doc0.pieces[i]) ? -1 : i)).filter((i) => i >= 0);
      row.piecesN = after.pieces.length === doc0.pieces.length;
      row.firstMoved = row.changedPieces.includes(0);
      stages = process.env.ORDER === 'direct' ? (row.dropped ? [] : [['closed', after]]) : [['open', open], ...(row.dropped ? [] : [['closed', after]])];   // direct: the re-closed lap straight after the unedited one (a job that ran with no refresh between)
    }
    cache.inputs = orig.inputs; cache.pit = orig.pit;   // the worker's cache holds the unedited lap's lane, as after the job on screen before the drag
    row.stages = [];
    for (const [stage, d] of stages) {
      const s = { stage };
      try {
        let t1 = now(); const got = J.runJob({ doc: d }, { laneCache: cache }); s.ms = now() - t1;
        s.kept = got.lane ? got.lane.kept : null; s.red = got.lane ? got.lane.red : null;
        t1 = now(); const fresh = J.runJob({ doc: d }); s.freshMs = now() - t1;
        fnCount = 0; s.jobDiff = diff(got, fresh, '', new Map(), jobSkip); s.jobFns = fnCount;
        const fl = freshLane(d); fnCount = 0; s.laneDiff = diff(cache.pit, fl); s.laneFns = fnCount;
        s.origVsFresh = diff(orig.pit, fl);   // the comparer's own control: where the lane really changed this must NOT be null
        s.chunks = got.chunks.length; s.arrays = got.chunks.reduce((a, c) => a + 4 + (c.uvs ? 1 : 0), 0);
      } catch (e) { s.error = String(e.message).slice(0, 200); }
      row.stages.push(s);
    }
    console.log(JSON.stringify(row));
  }
})().catch((e) => { console.error(e); process.exit(1); });

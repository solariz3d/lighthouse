// closelane.js (pane B, D682 read, item 4): can Close land a lap whose pit lane the panel then counts red? The level-end fixture with its lane laid on the road (open:
// the lane's problems are amber, what a Test export warns about) is closed with the real shell's one press (coreshell closeBest, on the page path: no closeRunner), and
// the lane is checked before and after with the edge job (edgejob.runJob, the count the HUD and the panel show). Then the closed lap is exported as the page's Export would
// (the shell's buildExport, as cmpkn5d.js ran it in role 3; not a Test export) to see whether Export refuses it. Prints numbers and messages only.
//   node closelane.js <tree> <level-end fixture>
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const [T, F] = process.argv.slice(2), R = (p) => require(path.join(T, p));
const D = R('src/core/document.js'), J = R('app/preview/edgejob.js'), { createCoreShell } = R('app/core/coreshell.js');
(async () => {
  const lv = D.parse(fs.readFileSync(F, 'utf8')), doc0 = D.setPitLane(lv, { ...lv.pitLane, offsetM: 0 });
  const t0 = Date.now(), before = J.runJob({ doc: doc0 });
  console.log('open:', JSON.stringify({ closed: !!doc0.closed, laneRed: before.lane && before.lane.red, ms: Date.now() - t0 }));
  const { makeExporter } = R('app/export/export.js'); const sh = await createCoreShell({ autosaveMs: 0, exporter: await makeExporter(async (rel) => fs.readFileSync(path.join(T, rel), 'utf8')) }); sh.adopt(doc0);
  const t1 = Date.now(); await sh.closeBest(); const st = sh.getState(), d1 = st.history.present;
  console.log('close:', JSON.stringify({ closed: !!d1.closed, changed: d1 !== doc0, ms: Date.now() - t1, message: String(st.message || '').slice(0, 400) }));
  if (!d1.closed) return;
  const after = J.runJob({ doc: d1 });
  console.log('closed lap:', JSON.stringify({ laneRed: after.lane && after.lane.red }));
  const t2 = Date.now();
  try { const r = sh.buildExport({}); console.log('export: returned', JSON.stringify({ ms: Date.now() - t2, keys: r ? Object.keys(r) : null, error: r && r.error ? String(r.error.message || r.error).slice(0, 200) : null, files: r && r.folders ? r.folders.reduce((n, f) => n + f.files.length, 0) : null, message: String(sh.getState().message || '').slice(0, 300) })); }
  catch (e) { const red = (e.details && e.details.red) || e.red || (e.info && e.info.red) || null; console.log('export:', JSON.stringify({ name: e.name, code: e.code, reds: red ? red.length : null, reasons: red ? [...new Set(red.map((x) => x.reason))] : null, ms: Date.now() - t2, msg: String(e.message).slice(0, 160) })); }
})().catch((e) => { console.error(e); process.exit(1); });

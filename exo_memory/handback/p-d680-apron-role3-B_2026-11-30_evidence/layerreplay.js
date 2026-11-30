// layerreplay.js (pane B, D680 role 3, (a) follow-on, check it): the page's order through the REAL edge layer (app/preview/edgelayer.js) with the real job
// (edgejob.runJob, as the layer's own tests run it in place): the unedited closed lap shown; then a Climb drag (coreshell beginBrush / brushTo: the document under
// the hand is the OPEN lap) and its release (endBrush / brushRelease: re-closed). The layer is updated with each document in that order, as preview.js:233 does
// on each refresh. At the moment the open lap's edge lands and the closed lap's job starts, the layer's state() is what the HUD reads (preview.js:448:
// ` · pit lane: N problems the export would refuse` whenever state().laneRed is truthy). Prints the states, numbers only.
//   node layerreplay.js <tree> <t02 copy> <tool> <s0>
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const [T, F, TOOL, S0] = process.argv.slice(2);
const D = require(path.join(T, 'src/core/document.js')), J = require(path.join(T, 'app/preview/edgejob.js')), { createCoreShell } = require(path.join(T, 'app/core/coreshell.js'));
const { createEdgeLayer } = require(path.join(T, 'app/preview/edgelayer.js'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const snaps = [];
let L, closedDoc = null, openDoc = null;
const cache = J.createLaneCache();
const run = (doc) => {
  const tag = doc === closedDoc ? 'closed' : doc === openDoc ? 'open' : 'unedited';
  setTimeout(() => snaps.push({ at: `job for the ${tag} lap just started`, ...L.state(), hudLine: L.state().laneRed ? `pit lane: ${L.state().laneRed} problems the export would refuse` : null }), 0);
  return { promise: new Promise((res, rej) => setTimeout(() => { try { const r = J.runJob({ doc }, { laneCache: cache }); res(r); } catch (e) { rej(e); } }, 20)), cancel() {} };
};
const settle = async () => { while (L.state().building) await sleep(100); await sleep(50); };
(async () => {
  L = createEdgeLayer({ run });
  const doc0 = D.parse(fs.readFileSync(F, 'utf8'));
  L.update(doc0, null); await settle();
  snaps.push({ at: 'unedited lap shown', ...L.state() });
  const sh = await createCoreShell({ autosaveMs: 0 }); sh.adopt(doc0);
  sh.beginBrush({ tool: TOOL, s0: Number(S0), r: 80 }); sh.brushTo(5e-4);
  openDoc = sh.getState().history.present;
  L.update(openDoc, null);                        // the refresh during the drag: the open lap's job starts
  sh.endBrush(); await sh.brushRelease();
  closedDoc = sh.getState().history.present;
  snaps.push({ at: 'released', closedAgain: !!closedDoc.closed, openWasClosed: !!openDoc.closed, msg: (sh.getState().message || '').slice(0, 120) });
  L.update(closedDoc, null);                      // the refresh after the release: waits for the open lap's job
  await settle();
  snaps.push({ at: 'closed lap shown', ...L.state() });
  for (const s of snaps) console.log(JSON.stringify(s));
})().catch((e) => { console.error(e); process.exit(1); });

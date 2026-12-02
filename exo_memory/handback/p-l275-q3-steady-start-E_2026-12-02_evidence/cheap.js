// cheap.js <tree> <label>: pane E, L275 Q3. The drag (cheap) ghost against the full ghost of the same next piece, at shared stations, before any placing:
// (a) a 100 m piece with a turn typed (a curved turn, no offsets): the cheap ghost's design error; (b) after a 2 m sideways nudge at the head, the piece as shown.
'use strict';
const path = require('path'), T = path.resolve(process.argv[2]);
const { createCoreShell } = require(path.join(T, 'app/core/coreshell.js')), { createTrackModel } = require(path.join(T, 'app/preview/trackmodel.js')), { extendOptions } = require(path.join(T, 'app/core/panel.js'));
const BLANK = { turn: '', climb: '', bank: '', width: '', cup: '', edge: '', edgeR: '', widthR: '', start: '', tube: '' };
(async () => {
  for (const [nm, typed, nudge] of [['turn 60/100 typed, no offset', { turn: 60 }, false], ['climb 8/100 typed, no offset', { climb: 8 }, false], ['as shown after a 2 m sideways nudge', {}, true], ['turn 60/100 typed after the nudge', { turn: 60 }, true]]) {
    const s = await createCoreShell({ autosaveMs: 0 }); s.extend({ family: 'bowl', length: 1000 }); s.extend({ family: 'bowl', length: 1000 });
    if (nudge) { s.beginBrush({ mode: 'local', channel: 'lateral', s0: 1980, r: 60 }); s.brushTo(2); s.endBrush(); }
    const tm = createTrackModel(); tm.update(s.getState().resolved);
    const o = extendOptions({ ...BLANK, length: 100, ...typed, head: s.headState() });
    const full = tm.ghostFor(s.candidate(o)), cheap = tm.ghostFor(s.candidate(o, { coarse: true }), { cheap: true });
    const byS = new Map(full.path.samples.map((x) => [Math.round(x.s * 1000), x])); let worst = 0, at = null, n = 0;
    for (const y of cheap.path.samples) { const x = byS.get(Math.round(y.s * 1000)); if (!x) continue; n++; const d = Math.hypot(...x.pos.map((v, i) => v - y.pos[i])); if (d > worst) { worst = d; at = y.s; } }
    console.log(JSON.stringify({ tree: process.argv[3], case: nm, shared: n, cheapStations: cheap.path.samples.length, worstM: +worst.toFixed(6), at }));
  }
})().catch((e) => { console.error('FATAL', e && e.stack || e); process.exitCode = 1; });

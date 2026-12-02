// cheap2.js <tree> <label>: pane E, L275 Q3. e270's "f cheap, l at head" case (FLAT: 1000 m, then 1000 m to w 14; a 2 m sideways local brush at 1980 r60), and a control with a
// turn typed and no offset: the cheap ghost against the road placing lays, read two ways: (1) at the stations the two paths share, exactly; (2) e270's way, the placed path
// linear between its stations at each ghost station's s.
'use strict';
const path = require('path'), T = path.resolve(process.argv[2]);
const { createCoreShell } = require(path.join(T, 'app/core/coreshell.js')), { createTrackModel } = require(path.join(T, 'app/preview/trackmodel.js')), { extendOptions } = require(path.join(T, 'app/core/panel.js'));
const BLANK = { turn: '', climb: '', bank: '', width: '', cup: '', edge: '', edgeR: '', widthR: '', start: '', tube: '' };
function lin(P, s) { const S = P.samples; let lo = 0, hi = S.length - 1; if (s <= S[0].s) return S[0].pos; if (s >= S[hi].s) return S[hi].pos; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m].s <= s) lo = m; else hi = m; } const t = (s - S[lo].s) / (S[hi].s - S[lo].s); return S[lo].pos.map((v, i) => v + t * (S[hi].pos[i] - v)); }
(async () => {
  for (const [nm, typed, nudge] of [['f cheap, l at head (as shown)', {}, true], ['control: turn 60/100 typed, no offset', { turn: 60 }, false]]) {
    const s = await createCoreShell({ autosaveMs: 0 }); s.extend({ family: 'bowl', length: 1000 }); s.extend({ family: 'bowl', length: 1000, targets: { w: 14 } });
    if (nudge) { s.beginBrush({ mode: 'local', channel: 'lateral', s0: 1980, r: 60 }); s.brushTo(2); s.endBrush(); }
    const tm = createTrackModel(); tm.update(s.getState().resolved);
    const o = extendOptions({ ...BLANK, length: 100, ...typed, head: s.headState() }), g = tm.ghostFor(s.candidate(o, { coarse: true }), { cheap: true });
    s.extend(o); tm.update(s.getState().resolved);
    const P = tm.path, byS = new Map(P.samples.map((x) => [Math.round(x.s * 1000), x]));
    let shared = 0, sharedWorst = 0, linWorst = 0, linAt = null, n = 0;
    for (const y of g.path.samples) { if (y.s < 2000 - 1e-6) continue; n++; const x = byS.get(Math.round(y.s * 1000)); if (x) { shared++; sharedWorst = Math.max(sharedWorst, Math.hypot(...x.pos.map((v, i) => v - y.pos[i]))); }
      const d = Math.hypot(...lin(P, y.s).map((v, i) => v - y.pos[i])); if (d > linWorst) { linWorst = d; linAt = y.s; } }
    const sp = []; for (let k = 1; k < P.samples.length; k++) if (P.samples[k].s > 2000 && P.samples[k].s < 2030) sp.push(+(P.samples[k].s - P.samples[k - 1].s).toFixed(3));
    console.log(JSON.stringify({ tree: process.argv[3], case: nm, ghostStationsOnNewPiece: n, shared, sharedWorstM: +sharedWorst.toFixed(6), linearWorstM: +linWorst.toFixed(6), linearAt: linAt && +linAt.toFixed(2), placedSpacingIn2000to2030: [...new Set(sp)] }));
  }
})().catch((e) => { console.error('FATAL', e && e.stack || e); process.exitCode = 1; });

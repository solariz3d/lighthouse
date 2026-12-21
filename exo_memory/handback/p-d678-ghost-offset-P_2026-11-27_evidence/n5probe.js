// n5probe.js <tree>: how far the next piece's ghost lies from the road placing builds, on his D642 bank with a 2 m grab (lateral, height), from the ghost's own start
const path = require('path'), T = process.argv[2];
const { createCoreShell } = require(path.join(T, 'app/core/coreshell.js')), { createTrackModel } = require(path.join(T, 'app/preview/trackmodel.js'));
const DEG = Math.PI / 180, HIS = [{ length: 1000 }, { length: 1000, targets: { phi: 88.45 * DEG }, bankShape: 'rounded' }];
const model = (r) => { const tm = createTrackModel(); tm.update(r); return tm; };
(async () => { for (const channel of ['lateral', 'height']) {
  const s = await createCoreShell({ autosaveMs: 0 }); for (const o of HIS) s.extend({ family: 'bowl', ...o });
  s.beginBrush({ mode: 'local', channel, s0: 1500, r: 200 }); s.brushTo(2); s.endBrush();
  const g = model(s.getState().resolved).ghostFor(s.candidate({ length: 100 }));
  s.extend({ family: 'bowl', length: 100 }); const P = model(s.getState().resolved).path;
  let side = 0, up = 0, at = 0; for (let k = P.segFirst[g.relaid]; k < P.samples.length; k++) { const a = g.path.samples[k].pos, b = P.samples[k].pos, d = Math.hypot(a[0] - b[0], a[2] - b[2]); if (d > side) { side = d; at = P.samples[k].s; } up = Math.max(up, Math.abs(a[1] - b[1])); }
  console.log(JSON.stringify({ channel, ghostFrom: g.relaid, fromS: P.starts[g.relaid].s, horizontalMax: +side.toFixed(4), atS: at, heightMax: +up.toFixed(4) }));
} })().catch((e) => { console.error(e); process.exit(1); });

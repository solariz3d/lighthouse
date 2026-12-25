'use strict';
// one hub: what the mirror's rule sees at the hub's own camera and at points down the drive. node diag.cjs <checkout> <name> [cars-from]
const B = 'C:/consonance-scratch/e-d798-timing-rec/consonance/benches/', { openHub } = require(B + 'lib/hubworld.js'), path = require('path');
const [root, name, ac = ''] = process.argv.slice(2), out = 'C:/consonance-scratch/e-d798-out/';
const end = setTimeout(() => { console.log('ended by its own clock'); process.exit(3); }, 170000);
const NONE = '    const cam = frame.camera, none = lean && tall(cam) < MIRROR.LEAST;\n';
const mine = require('fs').readFileSync(path.join(root, 'app/home/world/themes/og.js'), 'utf8').includes('MIRROR.LEAST');
(async () => {
  const hub = await openHub({ root, ac, cars: 14, px: [1600, 900], scale: 1, date: '2026-12-21T12:00:00', hold: true, still: false,
    patches: mine ? [{ id: 'say', file: '/world/themes/og.js', from: NONE, to: NONE + "    { const q = window.__say || (window.__say = []); q.push([W.frames, +tall(cam).toFixed(3), none, clear.has(cam), cam.uuid.slice(0, 4), cam.type, cam.matrixWorld.elements.slice(12, 15).map((v) => +v.toFixed(1))]); if (q.length > 400) q.splice(4, 200); }\n" }] : [] });
  try {
    const pg = hub.page;
    await pg.evaluate(async () => { const W = window.__W; await Promise.all([W.restDone, W.sharpDone, W.looksWarm, W.drawnWhole]); });
    const r = await pg.evaluate(async () => {
      const W = window.__W, cam = W.camera, R = W.renderer, raf = () => new Promise((r) => requestAnimationFrame(() => r())), rows = []; window.__hand = true;
      let draws = 0; const go = async (what, pos, at) => { for (let k = 0; k < 6; k++) { await raf(); W.tick(1 / 120); if (pos) { cam.position.set(...pos); cam.lookAt(...at); } W.render(); draws = R.info.render.drawCalls; await W.done(); } const s = W.mirror.state();
        rows.push({ what, draws, inMirror: s.inMirror, cars: s.cars, pending: s.pending, failed: s.failed, drawn: s.drawn, eye: cam.position.toArray().map((v) => +v.toFixed(1)), said: (window.__say || []).slice(-1)[0] || null }); };
      const first = (window.__say || []).slice(0, 4);
      await go('hub'); W.mirror.lean(false); await go('hub, the old way'); W.mirror.lean(true); await go('hub, again');
      for (const d of [130, 160, 170, 180, 190, 200, 290, 160]) await go('drive ' + d, [-0.2585 * d, 1.65, 0.966 * d], [0, 0, 1.5]);
      await go('hub, after the drive');
      return { first, rows };
    });
    console.log(name, 'patched', hub.applied().join(',')); r.first.forEach((x) => console.log('  first', JSON.stringify(x))); r.rows.forEach((x) => console.log('  ' + JSON.stringify(x)));
    await pg.screenshot({ path: out + 'diag-' + name + '.jpg', type: 'jpeg', quality: 85 });
    hub.errors.slice(0, 5).forEach((e) => console.log('  FAULT', e));
  } finally { clearTimeout(end); await hub.close(); }
})().catch((e) => { console.error(e); process.exit(1); });

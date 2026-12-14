// C L365 (scratch): the car park Showroom's stills, headless on E's L327 bench page (zz-headless-test, --mute-audio; E's files untouched).
// A look, not a timing. Refuses while acs.exe runs (the bench reads his car folders).
//   E_TREE=<tree> node stills.cjs <label>   -> out/<label>_<view>.png, out/<label>.json (W.solar.info(), the ramp as built, errors)
'use strict';
const fs = require('fs'), path = require('path');
const label = process.argv[2]; if (!label) { console.error('usage: E_TREE=<tree> node stills.cjs <label>'); process.exit(2); }
const { open, state } = require('C:/consonance-scratch/e-l327/bench/bench.cjs');
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  if (state().acs) throw new Error('acs.exe is running: no stills while his game runs');
  const o = await open(1707, 1040, 1.5, 'page.html', 1.5);
  const row = { label, tree: process.env.E_TREE, shots: [] };
  const shot = async (name) => { const f = path.join(OUT, `${label}_${name}.png`); await o.page.screenshot({ path: f }); row.shots.push(name); };
  const ev = (f, a) => o.page.evaluate(f, a);
  try {
    row.open = await ev(async () => { const B = window.B; await B.settle(); const W = B.world.W; await W.sharpDone;
      window.__fr = (dt) => new Promise((res) => requestAnimationFrame(async () => { W.tick(dt); W.render(); await W.done(); res(); }));
      window.__frames = async (n) => { for (let i = 0; i < n; i++) await window.__fr(1 / 60); };
      await window.__frames(30);
      return { n: W.n, ringR: W.ringR, chosen: W.chosen(), info: W.solar.info(), steps: W.steps.map((s) => [s.name, Math.round(s.ms ?? 0)]) }; });
    delete row.open.info.bayVis;
    await shot('1_hub');
    // the glide: to the next bay, a still at its middle, then at rest there
    row.glide = await ev(async () => { const W = window.B.world.W, to = (W.chosen() + 1) % W.n; W.go(to); let k = 0; while (W.moving() && k < 600) { await window.__frames(1); k++; } return { to, frames: k }; });
    await ev(async (half) => { const W = window.B.world.W; W.go((W.chosen() + 1) % W.n); await window.__frames(half); }, Math.max(1, Math.round(row.glide.frames / 2)));
    await shot('2_glide_mid');
    await ev(async () => { const W = window.B.world.W; let k = 0; while (W.moving() && k < 600) { await window.__frames(1); k++; } await window.__frames(20); });
    await shot('2b_bay');
    await ev(async () => { window.B.world.W.solar.view('wide'); await window.__frames(8); }); await shot('3_wide');
    await ev(async () => { window.B.world.W.solar.view('close'); await window.__frames(8); }); await shot('4_close');
    // the ramp: from the ring between two bays looking in at it, and from its lane at the foot looking up it
    const cams = {
      '5_ramp_from_ring': (W, R) => { const a = Math.PI / 2 + Math.PI / W.n, d = W.ringR - 3; return { p: [Math.cos(a) * d, 1.7, Math.sin(a) * d], t: [0, 3.2, 0], fov: 60 }; },
      '6_ramp_lane': (W, R) => { const a = -Math.PI / 2 + 0.05, b = a + 0.55; return { p: [Math.cos(a) * R.rc, 1.25, Math.sin(a) * R.rc], t: [Math.cos(b) * R.rc, 1.25 + 0.55 * R.rc * R.grade / 100 * 0.8, Math.sin(b) * R.rc], fov: 62 }; },
      '7_well': (W, R) => ({ p: [0.5, 1.6, -(R.rin - 0.6)], t: [0, 2.2, 0], fov: 70 }),
    };
    for (const [name, fn] of Object.entries(cams)) {
      await ev(async (src) => { const W = window.B.world.W, R = W.solar.info().ramp, f = (0, eval)(src), c = f(W, R); W.solar.view(null); await window.__frames(4);
        const place = () => { W.camera.position.set(...c.p); W.camera.lookAt(...c.t); W.camera.fov = c.fov; W.camera.updateProjectionMatrix(); };
        place(); for (let i = 0; i < 6; i++) { W.render(); await W.done(); } }, fn.toString());
      await shot(name);
    }
    row.errs = o.errs;
  } finally { await o.close(); }
  fs.writeFileSync(path.join(OUT, `${label}.json`), JSON.stringify(row, null, 1));
  console.log(JSON.stringify({ open: row.open, glide: row.glide, shots: row.shots.length, errs: row.errs }, null, 1));
})().catch((e) => { console.error(e && e.stack || e); process.exit(1); });

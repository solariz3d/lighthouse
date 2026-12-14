// O L365 stage 1b (scratch): the car park at dawn, noon, dusk and midnight (W.solar.clock, the debug override), four views each, headless on E's L327
// bench (page.html, zz-headless-test, --mute-audio; E's files untouched). A look, not a timing: one ordinary heavy-run slot.
//   E_TREE=<tree> node stills.cjs <label> [date for the open]   -> out/<label>_<time>_<view>.png, out/<label>.json
'use strict';
const fs = require('fs'), path = require('path');
const [label, openAt] = process.argv.slice(2); if (!label) { console.error('usage: E_TREE=<tree> node stills.cjs <label> [open date]'); process.exit(2); }
require('C:/Consonance/lighthouse/consonance/tools/heavy-run.js').hold({ cmd: `O L365 day/night stills (${label}), headless, no timing` });
const { open } = require('C:/consonance-scratch/e-l327/bench/bench.cjs');
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const TIMES = { dawn: '2026-12-14T07:55:00', noon: '2026-12-14T12:00:00', dusk: '2026-12-14T16:25:00', midnight: '2026-12-14T00:00:00', moon: '2026-12-20T00:00:00' };
const D = require('C:/consonance-scratch/o-l365/wt/app/home/world/themes/daylight.js');
(async () => {
  const o = await open(1707, 1040, 1.5, 'page.html', 1.5, openAt ? `&solarClock=${encodeURIComponent(openAt)}` : '');
  const row = { label, openAt: openAt || null, shots: {} };
  try {
    row.open = await o.page.evaluate(async () => { const B = window.B; await B.settle(); const W = B.world.W; await W.sharpDone;
      window.__fr = (dt) => new Promise((res) => requestAnimationFrame(async () => { W.tick(dt); W.render(); await W.done(); res(); }));
      for (let i = 0; i < 30; i++) await window.__fr(1 / 60);
      return { steps: W.steps.map((s) => [s.name, Math.round(s.ms ?? 0)]), sky: W.solar.sky(), info: (({ rr, half, helix }) => ({ rr, half, helix }))(W.solar.info()) }; });
    for (const [name, at] of Object.entries(TIMES)) {
      row.shots[name] = await o.page.evaluate(async (at) => { const W = window.B.world.W; return W.solar.clock(at); }, at);
      const views = name === 'moon' ? ['rest', 'out_moon'] : ['rest', 'wide', 'out_south', 'out_north'], tm = D.lightAt(new Date(at)).moon.toMoon;
      for (const view of views) {
        await o.page.evaluate(async (view, tm) => {
          const W = window.B.world.W, fr = window.__fr; W.solar.view(view === 'wide' ? 'wide' : null);
          for (let i = 0; i < 8; i++) await fr(1 / 60);
          if (view.startsWith('out')) { const h = W.solar.info().half, s = view === 'out_south' ? -1 : 1, c = W.camera;
            c.position.set(4, 2.2, s * (h - 9)); c.lookAt(4 + 0.5, 3.0, s * (h + 60)); c.fov = 55; c.updateProjectionMatrix();
            for (let i = 0; i < 4; i++) { W.render(); await W.done(); } }
          if (view === 'out_moon') { const h = W.solar.info().half, s = Math.sign(tm[2]) || 1, c = W.camera;   // outside the parapet on the moon's side, looking at it
            c.position.set(4, 2.2, s * (h + 3)); c.lookAt(4 + tm[0] * 50, 2.2 + tm[1] * 50, s * (h + 3) + tm[2] * 50); c.fov = 40; c.updateProjectionMatrix();
            for (let i = 0; i < 4; i++) { W.render(); await W.done(); } }
        }, view, tm);
        const f = path.join(OUT, `${label}_${name}_${view}.png`); await o.page.screenshot({ path: f });
      }
      await o.page.evaluate(() => window.B.world.W.solar.view(null));
    }
    row.parity = await o.page.evaluate(async (at) => {   // the page's bake against the worker's, for one clock (a look run: frame ms indicative only)
      const W = window.B.world.W, fr = window.__fr; W.solar.clock(at); const page = W.solar.digest();
      const t0 = performance.now(), p = W.solar.rebake(); let n = 0; while (W.solar.digest().fading || W.solar.digest().baking || n < 2) { await fr(1 / 60); if (++n > 2000) break; }
      const ok = await p; return { at, page, worker: W.solar.digest(), ok, frames: n, ms: Math.round(performance.now() - t0) }; }, TIMES.noon);
    row.errs = o.errs;
  } finally { await o.close(); }
  fs.writeFileSync(path.join(OUT, `${label}.json`), JSON.stringify(row, null, 1)); console.log(JSON.stringify({ open: row.open, shots: row.shots, parity: row.parity, errs: row.errs }, null, 1));
})().catch((e) => { console.error(e); process.exit(1); });

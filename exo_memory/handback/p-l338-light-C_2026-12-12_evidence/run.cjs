// C L338: before and after, on E's L327 bench (copied here; E's files untouched), every page under ONE heavy-run EXCLUSIVE hold (timing session).
//   node run.cjs <plan>   -> out/<plan>_<label>_<stamp>.json each, and out/<plan>.log
// before = E's own measuring tree (builder bb49977f8 + E's two measuring lines), served read only; after = this lap's world.js + the same two lines and
// the SSR switches (C:\consonance-scratch\c-l338\meas). His window: 1707 x 1040 CSS at 1.5; 240 Hz sustained, turning then moving.
'use strict';
const fs = require('fs'), path = require('path');
const plan = process.argv[2] || 'l338';
const W = 1707, H = 1040;
const BEFORE = 'C:/consonance-scratch/e-l327/wt', AFTER = 'C:/consonance-scratch/c-l338/meas';
const PLANS = {
  smoke: [['after', AFTER, '', [240]]],
  l338: [
    ['before', BEFORE, '', [240]],
    ['after-lights-only', AFTER, '&nomask', [240]],
    ['after-mask', AFTER, '', [240]],
    ['after-quarter', AFTER, '&nomask&scale=0.25', [240]],
    ['after-mask-quarter', AFTER, '&scale=0.25', [240]],
    ['after-mask-floorlit', AFTER, '&floorlit', [240]],
  ],
  final: [
    ['before', BEFORE, '', [240]],
    ['after-final', AFTER, '', [240]],
    ['before-repeat', BEFORE, '', [240]],
    ['after-final-repeat', AFTER, '', [240]],
  ],
};
const h = require('C:/Consonance/lighthouse/consonance/tools/heavy-run.js').hold({ cmd: `C L338 light and SSR bench (${plan}): world renders on the one GPU`, exclusive: true, timing: true });
const { one, state } = require('./bench.cjs');
const OUT = path.join(__dirname, 'out'), log = path.join(OUT, `${plan}.log`);
fs.mkdirSync(OUT, { recursive: true });
const say = (s) => { fs.appendFileSync(log, s + '\n'); console.log(s); };
(async () => {
  say(`# ${new Date().toISOString()} plan ${plan}, exclusive hold taken; GPU at start ${JSON.stringify(state())}`);
  for (const [label, tree, query, hzs] of PLANS[plan]) {
    try {
      process.env.E_TREE = tree;
      const r = await one(label, W, H, 1.5, [], hzs, query);
      r.tree = tree; r.query = query;
      const f = path.join(OUT, `${plan}_${label}_${new Date().toISOString().replace(/[:.]/g, '-')}.json`); fs.writeFileSync(f, JSON.stringify(r, null, 1));
      say(`${label.padEnd(20)} ssr x${r.ssrScale} | turn gpu p50/p95 ${r.turningGpu && r.turningGpu.p50}/${r.turningGpu && r.turningGpu.p95} ms | glide gpu p50/p95 ${r.glideGpu && r.glideGpu.p50}/${r.glideGpu && r.glideGpu.p95} | glide frame p95/max ${r.glide.p95}/${r.glide.max} ms | ` +
        r.sustain.map((s) => `${s.hz}Hz${s.moving ? ' mov' : ''} ${s.fps}fps ${s.gpuPct}% ${s.watts}W ${s.clockMHz}MHz`).join(' ; ') + ` | paused ${r.paused.gpuPct}% ${r.paused.watts}W | errs ${r.consoleErrors.length}`);
      if (r.consoleErrors.length) say(`  errors: ${r.consoleErrors.slice(0, 4).join(' || ')}`);
    } catch (e) { say(`${label} FAILED: ${e && e.message}`); }
  }
  say(`# ${new Date().toISOString()} done; GPU at end ${JSON.stringify(state())}`);
  h.release && h.release();
})().catch((e) => { say(`FAILED ${e && e.stack}`); process.exit(1); });

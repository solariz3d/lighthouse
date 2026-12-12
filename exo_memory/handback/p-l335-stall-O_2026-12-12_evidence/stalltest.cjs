// O L335: THE RED/GREEN TEST for the car-change stall (from E's L327 stall.cjs, E's files untouched). Under the heavy-run EXCLUSIVE timing hold.
//   node stalltest.cjs <label> [runs]   -> out/stalltest_<label>_<stamp>.json; exit 1 when any frame of a first-lap glide is over LIMIT_MS
// 1707 x 1040 CSS @ 1.5 (his screen; the world drawn at ratio 1.5 as in E's runs), 7 moves to the next car, twice round (lap 2 for comparison).
// A frame is E's: rAF start -> tick + render -> the GPU's work done. The verdict reads the glide frames of lap 1 (not the 30 tail frames after each).
'use strict';
const fs = require('fs'), path = require('path');
const LIMIT_MS = 50, W = 1707, H = 1040, RATIO = 1.5;
const [label = 'run', runsS] = process.argv.slice(2), runs = +runsS || 2;
require('C:/Consonance/lighthouse/consonance/tools/heavy-run.js').hold({ cmd: `O L335 car-change stall test (${label}): world renders on the one GPU`, exclusive: true, timing: true });
const { idle, open, state } = require('./bench.cjs');
(async () => {
  const out = { label, css: [W, H], ratio: RATIO, limitMs: LIMIT_MS, runs: [] };
  let worst = 0, badErrs = 0;   // any console error but the page's favicon 404 fails the test (a pipeline that failed validation passed the first green)
  for (let r = 0; r < runs; r++) {
    const s0 = await idle(); const o = await open(W, H, RATIO, 'stall.html');
    try {
      await o.page.evaluate(() => window.B.settle());
      const res = await o.page.evaluate(() => window.S.run({ moves: 7, after: 30, laps: 2 }));
      const per = (lap) => res.marks.filter((m) => m.lap === lap).map((mk) => { const fr = res.frames.filter((f) => f.lap === lap && f.m === mk.move && !f.tail); return { move: mk.move, to: mk.to, frames: fr.length, longest: fr.length ? Math.max(...fr.map((f) => f.all)) : null }; });
      const lap1 = per(1), lap2 = per(2), tails = res.frames.filter((f) => f.tail).map((f) => f.all);
      const long1 = Math.max(...lap1.map((x) => x.longest || 0)); worst = Math.max(worst, long1);
      const bad = o.errs.filter((e) => !/status of 404/.test(e)); badErrs += bad.length;
      const sync = res.pipes.filter((p) => p.sync);
      out.runs.push({ before: s0, after: state(), lap1, lap2, tailLongest: Math.max(...tails), pipes: res.pipes, syncPipes: sync.length, longtasks: res.longtasks, reads: res.reads.map((x) => [x.file, x.MB, x.ms]), errs: o.errs });
      console.log(`run ${r + 1}: lap 1 longest per car ${lap1.map((x) => `->${x.to} ${x.longest}`).join(', ')} | lap 2 ${lap2.map((x) => x.longest).join(', ')} | tails max ${Math.max(...tails)} | pipelines ${res.pipes.length} (sync ${sync.length}${sync.length ? ': ' + sync.map((p) => `${p.mat} ${p.lights} lights frag ${p.frag}`).join('; ') : ''}) | errs ${o.errs.length}`);
    } finally { await o.close(); }
  }
  const f = path.join(__dirname, 'out', `stalltest_${label}_${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  out.worstLap1 = worst; out.badErrs = badErrs; out.pass = worst <= LIMIT_MS && badErrs === 0; fs.writeFileSync(f, JSON.stringify(out, null, 1));
  console.log(`${out.pass ? 'PASS' : 'FAIL'}: the longest first-lap glide frame ${worst} ms (limit ${LIMIT_MS}), console errors but the 404: ${badErrs} -> ${f}`);
  process.exit(out.pass ? 0 : 1);
})().catch((e) => { console.error(e && e.stack || e); process.exit(2); });

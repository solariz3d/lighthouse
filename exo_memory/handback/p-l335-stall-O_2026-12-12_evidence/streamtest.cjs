// O L335 §551 (scratch, the red row for the streamed cars): every compile the world asks for after its first frame (the streamed cars at world.js :572,
// and wear's sets) must REACH the meshes it was given: three's compileAsync builds a pipeline only for a render object it projects, and it projects
// nothing hidden (visible === false) or out of the camera's view. Hooked in the page before the world starts: renderer.compileAsync (the object asked
// for) and renderer._objects.get (each render object the compile projects). FAIL when a compile after the first frame reaches fewer of its meshes than
// it holds. Not timing: it asks for no frames of its own, but it renders the world on the one GPU, so under the heavy-run exclusive hold.
// node streamtest.cjs <label> -> out/streamtest_<label>_<stamp>.json
'use strict';
const fs = require('fs'), path = require('path');
const [label = 'run'] = process.argv.slice(2);
require('C:/Consonance/lighthouse/consonance/tools/heavy-run.js').hold({ cmd: `O L335 §551 streamed-car compile test (${label}): world renders on the one GPU`, exclusive: true, timing: true });
const { idle, open } = require('./bench.cjs');
const PRE = () => {
  const CALLS = window.STREAM = [];
  const t = setInterval(() => {
    const w = window.B && window.B.world, R = w && w._renderer;
    if (!R || !R._objects) return; clearInterval(t);
    const meshesOf = (o) => { const out = new Set(); o.traverse((x) => { if (x.isMesh) out.add(x); }); return out; };
    let cur = null;
    const get0 = R._objects.get.bind(R._objects);
    R._objects.get = (object, ...rest) => { if (cur && cur.meshes.has(object)) cur.reached.add(object); return get0(object, ...rest); };
    const c0 = R.compileAsync.bind(R);
    R.compileAsync = async (obj, camera, target = null, onP = null) => {
      if (obj.isScene) return c0(obj, camera, target, onP);   // the open's whole-scene compile: not this row's
      const W = w.W || {};
      const rec = { afterFirstFrame: W.firstFrameMs !== undefined, inScene: (() => { let p = obj; while (p.parent) p = p.parent; return !!p.isScene; })(), visible: obj.visible, meshes: meshesOf(obj), reached: new Set() };
      cur = rec;
      try { return await c0(obj, camera, target, onP); } finally {
        cur = null;
        CALLS.push({ afterFirstFrame: rec.afterFirstFrame, inScene: rec.inScene, visible: rec.visible, meshes: rec.meshes.size, reached: rec.reached.size });
      }
    };
  }, 1);
};
(async () => {
  await idle(); const o = await open(1707, 1040, 1.5, 'stall.html', 1.5, '', PRE);
  try {
    await o.page.waitForFunction(() => !!(window.B.world.W && window.B.world.W.restDone), { timeout: 120000 });
    await o.page.evaluate(() => window.B.world.W.restDone);
    await o.page.evaluate(() => window.B.settle());
    const calls = await o.page.evaluate(() => window.STREAM);
    const after = calls.filter((c) => c.afterFirstFrame), short = after.filter((c) => c.reached < c.meshes);
    const bad = o.errs.filter((e) => !/status of 404/.test(e));
    const out = { label, calls, afterFirstFrame: after.length, short: short.length, errs: o.errs, pass: after.length > 0 && short.length === 0 && bad.length === 0 };
    const f = path.join(__dirname, 'out', `streamtest_${label}_${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
    fs.writeFileSync(f, JSON.stringify(out, null, 1));
    for (const c of calls) console.log(`${c.afterFirstFrame ? 'after first frame' : 'before          '} ${c.inScene ? 'in scene' : 'detached'} ${c.visible ? 'visible' : 'HIDDEN '} meshes ${c.meshes} reached ${c.reached}`);
    console.log(`${out.pass ? 'PASS' : 'FAIL'}: ${after.length} compiles after the first frame, ${short.length} reached fewer meshes than they hold; console errors but the 404: ${bad.length} -> ${f}`);
    process.exitCode = out.pass ? 0 : 1;
  } finally { await o.close(); }
})().catch((e) => { console.error(e && e.stack || e); process.exit(2); });

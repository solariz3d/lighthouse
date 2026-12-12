// O L335 part 2 (scratch, the red row for E's L341 BLOCKING): wears after the open must not pile up render objects. The chosen car changes skin back and
// forth (W.wear, both skins read once first), each wear drawn and settled; the renderer's render objects (three's RenderObjects._renderObjects) are counted
// after the first two wears and after N more. FAIL when the count after the N grows past the count after the first two, when any wear makes a
// render pipeline synchronously (a new pipeline key outside compileAsync), or on any console error but the favicon 404.
// O_NO_COMPILESET=1 (bench.cjs) serves world.js with wear()'s compileSet call taken out: part 1 alone.   node wearstest.cjs <label> [N]
'use strict';
const fs = require('fs'), path = require('path');
const [label = 'run', nS] = process.argv.slice(2), N = +nS || 6;
require('C:/Consonance/lighthouse/consonance/tools/heavy-run.js').hold({ cmd: `O L335 part 2 wear test (${label}): world renders on the one GPU`, exclusive: true, timing: true });
const { idle, open } = require('./bench.cjs');
const PRE = () => {
  const K = window.WEARK = { inCompile: 0, newKeys: [] };
  const t = setInterval(() => {
    const R = window.B && window.B.world && window.B.world._renderer, P = R && R._pipelines;
    if (!P) return; clearInterval(t);
    const k0 = P._getRenderCacheKey.bind(P);
    P._getRenderCacheKey = (ro, v, f) => { const k = k0(ro, v, f); if (!P.caches.has(k)) K.newKeys.push({ at: +performance.now().toFixed(1), sync: K.inCompile === 0, mat: ro.material.type, tag: K.tag || null }); return k; };
    const c0 = R.compileAsync.bind(R);
    R.compileAsync = async (...a) => { K.inCompile++; try { return await c0(...a); } finally { K.inCompile--; } };
  }, 1);
};
(async () => {
  await idle(); const o = await open(1707, 1040, 1.5, 'stall.html', 1.5, '', PRE);
  try {
    await o.page.waitForFunction(() => !!(window.B.world.W && window.B.world.W.restDone), { timeout: 120000 });
    await o.page.evaluate(() => window.B.world.W.restDone);
    await o.page.evaluate(() => window.B.settle());
    const res = await o.page.evaluate(async (N) => {
      const W = B.world.W, R = B.world._renderer, K = window.WEARK;
      const frames = async (n) => { for (let i = 0; i < n; i++) await new Promise((r) => requestAnimationFrame(async () => { W.tick(1 / 144); W.render(); await W.done(); r(); })); };
      const count = () => R._objects._renderObjects.size;
      const cars = (await (await fetch('/ac/cars')).json()).list;
      // the chosen car's id: the slot under the camera wears; the bench page's chosen car is ma_t180_typee (bench.cjs open)
      const chosenId = new URL(location.href).searchParams.get('car'), sk = cars.find((c) => c.id === chosenId).skins.map((s) => s.id);
      if (sk.length < 2) return { err: `the chosen car ${chosenId} has ${sk.length} skin(s): a skin change needs two` };
      await frames(10);
      const steps = []; const step = async (tag, skin) => { K.tag = tag; const n0 = K.newKeys.length; const ms = await W.wear(skin); await frames(20); steps.push({ tag, skin, ms, objects: count(), newKeys: K.newKeys.slice(n0) }); };
      const base = count();
      await step('wear 1 (a skin not yet read)', sk[1]); await step('wear 2 (back, cached)', sk[0]);
      for (let k = 0; k < N; k++) await step(`repeat ${k + 1}`, sk[(k + 1) % 2]);
      return { chosenId, skins: sk.length, base, steps };
    }, N);
    if (res.err) throw new Error(res.err);
    const two = res.steps[1].objects, last = res.steps[res.steps.length - 1].objects, sync = res.steps.flatMap((s) => s.newKeys.filter((k) => k.sync));
    const bad = o.errs.filter((e) => !/status of 404/.test(e));
    const out = { label, noCompileSet: !!process.env.O_NO_COMPILESET, ...res, afterTwo: two, afterAll: last, grew: last - two, sync: sync.length, errs: o.errs, pass: last <= two && sync.length === 0 && bad.length === 0 };
    const f = path.join(__dirname, 'out', `wearstest_${label}_${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
    fs.writeFileSync(f, JSON.stringify(out, null, 1));
    console.log(`${label}${out.noCompileSet ? ' (compileSet OFF)' : ''}: ${res.chosenId}, ${res.skins} skins, render objects base ${res.base}`);
    for (const s of res.steps) console.log(`  ${s.tag} -> ${s.skin}: wear ${s.ms} ms, render objects ${s.objects}, new pipelines ${s.newKeys.length} (sync ${s.newKeys.filter((k) => k.sync).length})`);
    console.log(`${out.pass ? 'PASS' : 'FAIL'}: render objects after the first two wears ${two}, after ${N} more ${last} (grew ${last - two}); sync pipelines ${sync.length}; console errors but the 404: ${bad.length} -> ${f}`);
    process.exitCode = out.pass ? 0 : 1;
  } finally { await o.close(); }
})().catch((e) => { console.error(e && e.stack || e); process.exit(2); });

// where the script of a frame goes: V8's own profiler over frames taken by hand, at the sheet's three places, and with nothing in the scene at all
const { openHub } = require('C:/consonance-scratch/e-l403-sheet/consonance/benches/lib/hubworld.js'), fs = require('fs');
const OUT = 'C:/consonance-scratch/lib-frame-profile/', N = 160; fs.mkdirSync(OUT, { recursive: true });
const PLACES = { hub: null, outside: { pos: [-95.9, 2.6, 99.3], at: [0, 13, 0], fov: 39.8 }, map: { pos: [-234.9, 120, -348.2], at: [350, 0, 606.2], fov: 45.7 }, empty: 'empty' };
(async () => {
  const hub = await openHub({ root: 'C:/consonance-scratch/e-l403-t180', cars: 14, px: [1600, 900], date: '2026-12-21T12:00:00', still: false, flags: ['--disable-gpu-vsync', '--disable-frame-rate-limit'] });
  const out = { backend: hub.world.backend, places: {} };
  try {
    const page = hub.page, cdp = await page.createCDPSession(); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 150 });
    await page.evaluate(async () => {
      const W = window.__W, D = window.__desert || {}; await Promise.all([W.sharpDone, W.looksWarm]); if (D.areas && D.areas.settled) await D.areas.settled(); window.__hand = true;
      const R = W.renderer, cam = W.camera, raf = () => new Promise((r) => requestAnimationFrame(() => r())), P = window.__p = { pose: null, calls: null };
      const was = R.render.bind(R); R.render = (s, c) => { const t = performance.now(), d = R.info.render.drawCalls, r = was(s, c); if (P.calls) P.calls.push([s.name || s.type || '?', (c && (c.name || c.type)) || '?', performance.now() - t, R.info.render.drawCalls - d, R.getRenderTarget() ? (R.getRenderTarget().width + 'x' + R.getRenderTarget().height + ' t' + R.getRenderTarget().textures.length) : 'screen']); return r; };
      const look = (p) => { cam.position.set(...p.pos); cam.lookAt(...p.at); if (cam.fov !== p.fov) { cam.fov = p.fov; cam.updateProjectionMatrix(); } };
      P.run = async (n) => { const tick = [], render = [], whole = []; let draws = 0; window.dispatchEvent(new Event('pointermove')); for (let k = 0; k < n; k++) { await raf(); const t0 = performance.now(); W.tick(1 / 120); if (P.pose) look(P.pose); const t1 = performance.now(); W.render(); const t2 = performance.now(); draws = R.info.render.drawCalls; await W.done(); whole.push(performance.now() - t0); tick.push(t1 - t0); render.push(t2 - t1); } const m = (a) => [...a].sort((x, y) => x - y)[a.length >> 1]; return { tick: m(tick), render: m(render), whole: m(whole), draws }; };
      P.go = async (pose) => { P.pose = pose; let last = '', same = 0; for (let i = 0; i < 40 && same < 3; i++) { await P.run(12); if (D.areas && D.areas.settled) await Promise.race([D.areas.settled(), new Promise((r) => setTimeout(r, 4000))]); const j = JSON.stringify(D.areas && D.areas.info ? Object.entries(D.areas.info().areas).map(([n, a]) => n + a.side) : 0); same = j === last ? same + 1 : 0; last = j; } return last; };
    });
    for (const [id, pose] of Object.entries(PLACES)) {
      if (pose === 'empty') await page.evaluate(() => { window.__p.pose = null; for (const c of window.__W.scene.children) c.visible = false; }); else await page.evaluate((p) => window.__p.go(p), pose);
      const plain = await page.evaluate((n) => window.__p.run(n), 60);
      const calls = await page.evaluate(async () => { const P = window.__p; P.calls = []; await P.run(1); const c = P.calls; P.calls = null; return c; });
      const count = await page.evaluate(() => { let all = 0, vis = 0, auto = 0; const walk = (o, v) => { all++; const s = v && o.visible; if (s) vis++; if (o.matrixAutoUpdate) auto++; for (const c of o.children) walk(c, s); }; walk(window.__W.scene, true); return { all, vis, auto }; });
      await cdp.send('Profiler.start'); const prof = await page.evaluate((n) => window.__p.run(n), N); const { profile } = await cdp.send('Profiler.stop');
      fs.writeFileSync(OUT + id + '.cpuprofile', JSON.stringify(profile)); out.places[id] = { plain, underProfiler: prof, count, calls }; console.log(id, JSON.stringify({ plain, prof, count }));
    }
    fs.writeFileSync(OUT + 'out.json', JSON.stringify(out, null, 1));
  } finally { await hub.close(); }
})().catch((e) => { console.log('FAILED', e.stack.slice(0, 900)); process.exit(1); });

// pair.js (seat O, scratch; after the librarian's still_trial.js): script in the drawing with still things left alone and the mirror's short list
// ON and OFF, in pairs in chance order in one page, at the sheet's three places; then every object's place compared between the two ways.
//   node pair.js <checkout> [rounds]
'use strict';
const { openHub } = require('C:/consonance-scratch/e-l403-sheet/consonance/benches/lib/hubworld.js'), fs = require('fs'), path = require('path');   // E's: the page's own loop stands still while window.__hand is set
const root = path.resolve(process.argv[2]), rounds = Number(process.argv[3] || 60);
const PLACES = { hub: null, outside: { pos: [-95.9, 2.6, 99.3], at: [0, 13, 0], fov: 39.8 }, map: { pos: [-234.9, 120, -348.2], at: [350, 0, 606.2], fov: 45.7 } };
(async () => {
  setTimeout(() => { console.log('ended by its own clock at 5.5 minutes'); process.exit(2); }, 330000).unref();
  const hub = await openHub({ root, cars: 14, px: [1600, 900], date: '2026-12-21T12:00:00', still: false, flags: ['--disable-gpu-vsync', '--disable-frame-rate-limit'] });
  try {
    const page = hub.page; await page.evaluate(async () => {
      const W = window.__W, D = window.__desert || {}; await Promise.all([W.sharpDone, W.looksWarm]); if (D.areas && D.areas.settled) await Promise.race([D.areas.settled(), new Promise((r) => setTimeout(r, 90000))]);
      window.__hand = true;
      const R = W.renderer, S = W.scene, cam = W.camera, raf = () => new Promise((r) => requestAnimationFrame(() => r())), P = window.__p = { pose: null };
      const look = (p) => { cam.position.set(...p.pos); cam.lookAt(...p.at); if (cam.fov !== p.fov) { cam.fov = p.fov; cam.updateProjectionMatrix(); } };
      const one = P.one = async (tick = true) => { await raf(); const t0 = performance.now(); if (tick) W.tick(1 / 120); if (P.pose) look(P.pose); const t1 = performance.now(); W.render(); const t2 = performance.now(), d = R.info.render.drawCalls; await W.done(); return [t2 - t1, performance.now() - t0, d]; };
      const set = (on) => { W.still(on); W.mirror.lean(on); };
      P.go = async (pose) => { P.pose = pose; window.dispatchEvent(new Event('pointermove')); let last = '', same = 0; for (let i = 0; i < 40 && same < 3; i++) { for (let k = 0; k < 12; k++) await one(); if (D.areas && D.areas.settled) await Promise.race([D.areas.settled(), new Promise((r) => setTimeout(r, 4000))]); const j = JSON.stringify(D.areas && D.areas.info ? Object.entries(D.areas.info().areas).map(([n, a]) => n + a.side) : 0); same = j === last ? same + 1 : 0; last = j; } };
      P.count = () => { let all = 0, held = 0; const key = Symbol.for('t180.still'), tops = []; S.traverse((o) => { all++; }); const go = (o, under) => { const f = under || !!o[key]; if (f) held++; if (o[key]) tops.push(o.name || o.type); for (const c of o.children) go(c, f); }; go(S, false); return { all, held, tops: tops.length, names: [...new Set(tops.map((n) => n.replace(/-\d+-\d+$/, '-#')))].slice(0, 30), passed: W.mirror.state().passed }; };
      P.trial = async (n) => { const r = { off: { render: [], whole: [], draws: 0 }, on: { render: [], whole: [], draws: 0 } }, falls = []; window.dispatchEvent(new Event('pointermove'));
        for (let i = 0; i < n + 4; i++) { const ks = Math.random() < 0.5 ? ['off', 'on'] : ['on', 'off'], got = {}; for (const k of ks) { set(k === 'on'); const [a, b, d] = await one(); got[k] = a; if (i > 3) { r[k].render.push(a); r[k].whole.push(b); r[k].draws = d; } } if (i > 3) falls.push(100 * (1 - got.on / got.off)); } set(true);
        const m = (a) => +[...a].sort((x, y) => x - y)[a.length >> 1].toFixed(2); return { off: { render: m(r.off.render), whole: m(r.off.whole), draws: r.off.draws }, on: { render: m(r.on.render), whole: m(r.on.whole), draws: r.on.draws }, fallOfMedians: +(100 * (1 - m(r.on.render) / m(r.off.render))).toFixed(1), medianOfPairFalls: m(falls), pairs: falls.length }; };
      // every object's place, the two ways: the still way first, then one frame of the old way without a tick between
      P.same = async () => { const l = []; S.traverse((o) => l.push(o)); set(true); for (let k = 0; k < 3; k++) await one(); const a = l.map((o) => o.matrixWorld.elements.slice()); set(false); await one(false); let worst = 0, who = '', n = 0; l.forEach((o, i) => { let d = 0; for (let q = 0; q < 16; q++) d = Math.max(d, Math.abs(o.matrixWorld.elements[q] - a[i][q])); if (d > 1e-9) n++; if (d > worst) { worst = d; who = o.name || o.type; } }); set(true); return { worst, who, differ: n, of: l.length }; };
      // the movers move with the still way on: the chosen car's turn and the sun's light between two frames
      P.moving = async () => { set(true); const car = []; S.traverse((o) => { if (o.isMesh && o.userData.mat !== undefined) car.push(o); }); const m0 = car.map((o) => o.matrixWorld.elements.slice()); for (let k = 0; k < 20; k++) await one(); return { cars: car.length, moved: car.filter((o, i) => o.matrixWorld.elements.some((x, q) => x !== m0[i][q])).length }; };
    });
    const out = {}; console.log('frozen:', JSON.stringify(await page.evaluate(() => window.__p.count())));
    for (const [id, pose] of Object.entries(PLACES)) { await page.evaluate((p) => window.__p.go(p), pose); out[id] = await page.evaluate((n) => window.__p.trial(n), rounds); out[id].same = await page.evaluate(() => window.__p.same()); console.log(id, JSON.stringify(out[id])); }
    out.moving = await page.evaluate(() => window.__p.moving()); console.log('moving', JSON.stringify(out.moving));
    out.frozen = await page.evaluate(() => window.__p.count()); console.log('frozen at the end:', out.frozen.held, 'of', out.frozen.all);
    fs.writeFileSync(path.join(__dirname, 'pair.json'), JSON.stringify(out, null, 1)); const errs = hub.errors.filter((e) => !/^warn/.test(e)); console.log('page errors:', errs.length, errs.slice(0, 4).join(' | '));
  } finally { await hub.close(); }
})().catch((e) => { console.log('FAILED', (e.stack || String(e)).slice(0, 900)); process.exit(1); });

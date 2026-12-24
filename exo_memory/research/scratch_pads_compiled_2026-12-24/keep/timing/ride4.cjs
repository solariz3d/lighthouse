// node ride4.cjs <out> <checkout>: BY NIGHT, does the Ring with its cars cost frames? One browser, one page, every place and the three cars in before the first number, 22:00: standing in the gate, and home from
// the bridge (d 215 to 57), eye height, 18 m/s, paced at 2.78 ms, 2560 x 1440, 14 boxes of 30 draws. The whole Ring off, on, off, on, then on, off, on, off, so neither side has the later legs; then, with it on, one
// part left out at a time while the four minutes last. The bench's cars are boxes, so the loop has our plain cars: in the stone's own mesh, no draw more than the installed ones, but fewer triangles.
// THE RULE, WRITTEN BEFORE THE RUN. The page swings between a fast and a slow state with an unchanged view, so like is compared with like:
//   gate   each leg is cut in ten stretches; a stretch with its script's median under 4.5 ms is fast, else slow. A side's figure in a state is the median of its stretches there, 3 stretches at least
//   home   each leg's script median; if the largest gap between the sorted legs is 1.5 ms or more, the legs under it are fast and those over it slow, else there is one state. A side's figure is the median of its legs there
//   THE ANSWER for a stretch is YES if ON is dearer than off by more than 0.5 ms in a state both sides were in; NO if it is not in any such state; NONE if they share no state
require('./guard.cjs');
const fs = require('fs'), path = require('path'), { openHub } = require('C:/Consonance/lighthouse/consonance/benches/lib/hubworld.js'), [out, root] = process.argv.slice(2), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const DAY = '2026-12-21T12:00:00', NIGHT = '2026-12-21T22:00:00', LIMIT = 0.5, t0 = Date.now(), took = () => (Date.now() - t0) / 1000, sec = () => took().toFixed(0), legs = [];
const PARTS = { 'palms and olives': ['drive-green-tall'], 'hedges, bushes, their shadow': ['ring-green', '-drive-green-tall'], 'the loop, its cars and the walls': ['ring-stone'], 'water and arcs': ['ring-water', 'ring-flow', 'ring-jets-foot', 'ring-jets-out'] };
const mid = (a, s = 0.5) => { const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(s * b.length))]; }, script = (p) => p.f.map((x) => x[1]);
const say = () => {
  for (const p of legs) { const a = p.f.map((x) => x[0]), c = script(p), n = Math.floor(c.length / 10); p.tenths = Array.from({ length: 10 }, (_, k) => mid(c.slice(k * n, (k + 1) * n)));
    console.log(`${p.n} ${p.leg} | ${p.what} | ${p.f.length} frames | median ${mid(a)} p95 ${mid(a, 0.95)} longest ${mid(a, 1)} | over 17 ms ${a.filter((x) => x > 17).length}, 50 ${a.filter((x) => x > 50).length} | script median ${mid(c)} | most ${(Math.max(...p.f.map((x) => x[3])) / 1000).toFixed(0)} k, ${Math.max(...p.f.map((x) => x[4]))} draws | in order ${p.tenths.map((x) => x.toFixed(1)).join(' ')}`); }
  fs.writeFileSync(path.join(out, 'night_on_off.json'), JSON.stringify(legs));
  const sides = (leg) => ['Ring off', 'Ring ON'].map((w) => legs.filter((p) => p.leg === leg && p.what === w)), judge = (leg, states) => { let yes = false, any = false; for (const [name, [off, on], least] of states) { const have = off.length >= least && on.length >= least; if (!have) { console.log(`${leg}, ${name}: off ${off.length}, ON ${on.length}: not on both sides`); continue; } any = true; const d = mid(on) - mid(off); if (d > LIMIT) yes = true; console.log(`${leg}, ${name}: off ${mid(off).toFixed(2)} (${off.length}: ${Math.min(...off).toFixed(1)} to ${Math.max(...off).toFixed(1)}), ON ${mid(on).toFixed(2)} (${on.length}: ${Math.min(...on).toFixed(1)} to ${Math.max(...on).toFixed(1)}), ON dearer by ${d.toFixed(2)} ms`); } console.log(`ANSWER, ${leg}: ${any ? (yes ? 'YES' : 'NO') : 'NONE'}`); };
  { const s = sides('gate').map((l) => l.flatMap((p) => p.tenths)); judge('gate', [['fast', s.map((l) => l.filter((x) => x < 4.5)), 3], ['slow', s.map((l) => l.filter((x) => x >= 4.5)), 3]]); }
  { const s = sides('home').map((l) => l.map((p) => mid(script(p)))), all = s.flat().sort((a, b) => a - b); let gap = 0, cut = Infinity; for (let i = 1; i < all.length; i++) if (all[i] - all[i - 1] > gap) { gap = all[i] - all[i - 1]; cut = (all[i] + all[i - 1]) / 2; }
    judge('home', gap >= 1.5 ? [[`fast (under ${cut.toFixed(1)})`, s.map((l) => l.filter((x) => x < cut)), 1], ['slow', s.map((l) => l.filter((x) => x >= cut)), 1]] : [['one state', s, 1]]); } };
setTimeout(() => { console.log(`${sec()} s: four minutes, ended`); if (legs.length) say(); process.exit(9); }, 236000).unref();
(async () => { fs.mkdirSync(out, { recursive: true });
  const hub = await openHub({ root, cars: 14, carDraws: 30, px: [2560, 1440], scale: 1, date: DAY, hold: true, still: false, flags: ['--disable-gpu-vsync', '--disable-frame-rate-limit'],
    patches: [{ id: 'group', file: '/world/outside/desert.js', from: '  scene.add(group);\n', to: '  scene.add(group); window.__group = group;\n' }],
    before: (page) => page.evaluateOnNewDocument(() => { const raf = window.requestAnimationFrame.bind(window); window.__raw = raf; window.__cpu = 0; window.requestAnimationFrame = (f) => raf((t) => { const a = performance.now(); try { f(t); } finally { window.__cpu += performance.now() - a; } }); }) }), { page } = hub;
  try {
    await page.evaluate(() => { document.title = 'zz-headless-test';
      const A = 105 * Math.PI / 180, C = Math.cos(A), S = Math.sin(A), L = window.__desert.land; window.__one = (d, way) => { const x = d * C, z = d * S; return { pos: [x, Math.max(0, L.at(x, z)) + 1.6, z], dir: [way * C * 0.997, 0.077, way * S * 0.997], fov: 50 }; }; window.__still = { pose: window.__one(57, 1), ev: 0 }; });
    const all = await page.evaluate(async () => { const W = window.__W, D = window.__desert, end = new Promise((r) => setTimeout(() => r(false), 110000)), cars = (async () => { while (!(W.ringCars && W.ringCars.state === 'done')) await new Promise((r) => setTimeout(r, 200)); })(); return Promise.race([end, Promise.all([W.sharpDone, W.looksWarm, D.areas.settled(), cars]).then(() => true)]); });
    const cars = await page.evaluate(() => { const c = window.__W.ringCars; return c ? `${c.state}: ${c.cars.map((x) => `${x.name} ${x.real ? 'installed' : 'plain'} ${x.tris}`).join(', ')}` : 'none'; });
    await page.evaluate((x) => window.__W.solar.clock(x), NIGHT); await sleep(2500);
    const found = await page.evaluate((PARTS) => { const G = window.__group; window.__part = {}; for (const [k, names] of Object.entries(PARTS)) { const set = new Set(); for (const n of names) G.traverse((o) => { if (o.name === n.replace(/^-/, '')) o.traverse((q) => { if (q.isMesh) { if (n[0] === '-') set.delete(q); else set.add(q); } }); }); window.__part[k] = [...set]; } return { ring: !!G.getObjectByName('desert-ring'), ...Object.fromEntries(Object.entries(window.__part).map(([k, l]) => [k, l.length])) }; }, PARTS);
    console.log(`${sec()} s every place and car in ${all}; the loop's cars ${cars}; meshes ${JSON.stringify(found)}`); if (!all) throw new Error('not everything is in: the legs would not be alike'); for (const k in found) if (!found[k]) throw new Error(`not found: ${k}`);
    const side = (on) => [on ? 'Ring ON' : 'Ring off', on, null], runs = [...[false, true, false, true, true, false, true, false].map(side), ...Object.keys(PARTS).map((k) => [`without ${k}`, true, k])];
    for (const [n, [what, on, part]] of runs.entries()) { if (took() > 218) { console.log(`${sec()} s: no time left for: ${runs.slice(n).map((r) => r[0]).join('; ')}`); break; }
      const got = await page.evaluate(async (on, part) => {
        const SPEED = 18, wait = () => new Promise((r) => window.__raw(r)), i = window.__W.renderer.info, one = window.__one, got = [], ring = window.__group.getObjectByName('desert-ring'), less = part ? window.__part[part] : [], masks = less.map((o) => o.layers.mask); ring.visible = on; less.forEach((o) => { o.layers.mask = 0; });
        let held = true, due = 0; const tick = () => { if (!held) return; while (performance.now() < due); due = performance.now() + 2.78; window.__raw(tick); }; window.__raw(tick);
        const row = (t, was, cpu, m) => [+(t - was).toFixed(2), +(window.__cpu - cpu).toFixed(2), +m.toFixed(1), i.render.triangles, i.render.drawCalls];
        window.__still = { pose: one(57, 1), ev: 0 }; for (let k = 0; k < 50; k++) await wait();
        { const f = []; let was = await wait(), cpu = window.__cpu; for (let k = 0; k < 220; k++) { const t = await wait(); f.push(row(t, was, cpu, 57)); was = t; cpu = window.__cpu; } got.push({ leg: 'gate', f }); }
        window.__still = { pose: one(215, -1), ev: 0 }; for (let k = 0; k < 50; k++) await wait();
        { const f = [], s = await wait(); let was = s, cpu = window.__cpu; for (;;) { const t = await wait(), m = (t - s) / 1000 * SPEED; f.push(row(t, was, cpu, 215 - m)); was = t; cpu = window.__cpu; if (m >= 158) break; window.__still = { pose: one(215 - m, -1), ev: 0 }; } got.push({ leg: 'home', f }); }
        held = false; ring.visible = true; less.forEach((o, k) => { o.layers.mask = masks[k]; }); return got; }, on, part);
      legs.push(...got.map((g) => ({ ...g, what, n: n + 1 }))); }
    console.log(`${sec()} s the legs are in`); say(); console.log('faults', JSON.stringify([...hub.errors.filter((e) => !/^warn/.test(e)), ...hub.missing].slice(0, 6)));
  } finally { await hub.close(); }
  console.log(`${sec()} s: done`); process.exit(0); })().catch((e) => { console.error(e && e.stack || e); if (legs.length) say(); process.exit(1); });

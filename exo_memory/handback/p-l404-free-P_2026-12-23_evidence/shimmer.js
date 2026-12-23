// shimmer.cjs <checkout>: does the land's new order blink more than the old one as the camera moves? One hub, the land switched back and forth in the page.
const fs = require('fs'), path = require('path'), Module = require('module');
const B = 'C:/consonance-scratch/p-l404-free-rec/consonance/benches/world/map-stills', f = path.resolve(B, 'same.js');
const m = new Module(f, module); m.filename = f; m.paths = Module._nodeModulePaths(B); m._compile(fs.readFileSync(f, 'utf8').replace('module.exports = {', 'module.exports = { inPage, CLOCK, DT,'), f);
const { inPage, CLOCK, DT, png, marked } = m.exports, { openHub } = require(path.resolve(B, '../../lib/hubworld.js')), standin = require(path.resolve(B, 'standin.js'));
const root = process.argv[2], OUT = 'C:/consonance-scratch/p-l404-out/free/shimmer', kept = JSON.parse(fs.readFileSync(process.env.TEMP + '/map-stills-same/935f8ecd1-a3e358d5824d/pass.json', 'utf8'));
const MOVES = [['map-south', 1], ['solartower-air', 0.5], ['out', 0.1], ['path', 0.03]], N = 12, T = 12, W = 1600, H = 900; fs.mkdirSync(OUT, { recursive: true });
const off = (a, b, p) => Math.max(Math.abs(a[p] - b[p]), Math.abs(a[p + 1] - b[p + 1]), Math.abs(a[p + 2] - b[p + 2]));
(async () => { const t0 = Date.now(), end = setTimeout(() => { console.log('not done in 200 s'); process.exit(3); }, 200000);
  const hub = await openHub({ root, cars: 14, px: [W, H], scale: 1, date: '2026-12-21T12:00:00', hold: true, log: () => {}, inject: standin.inject(root) + '\n' + CLOCK, patches: DT }), { page } = hub;
  try { await page.evaluate(`(${inPage})()`); console.log('open', Date.now() - t0, 'ms');
    const set = (now) => page.evaluate((now) => { const W = window.__W, mats = new Set(); let n = 0; W.scene.traverse((o) => { if (/^desert-land-/.test(o.name || '')) { n++; o.renderOrder = now ? 0.1 : -1; mats.add(o.material); } }); for (const x of mats) { x.depthFunc = now ? 2 : 3; x.needsUpdate = true; } return n + ' tiles, ' + mats.size + ' materials'; }, now);
    const film = async (tag) => { const r = {}; await page.evaluate((p) => window.__same.still(p, 'x', 10), kept.poses.noon_in);
      for (const [name, step] of MOVES) { const p0 = kept.poses['noon_' + name], d = p0.pose.dir, l = Math.hypot(d[0], d[2]), side = [-d[2] / l, 0, d[0] / l];
        const s = await page.evaluate((p) => window.__same.still(p, 'first', 40), p0); if (s.late) throw new Error(s.late);
        const poses = Array.from({ length: N }, (_, k) => ({ ...p0, pose: { ...p0.pose, pos: p0.pose.pos.map((v, i) => v + side[i] * step * k) } })), F = [];
        for (let k = 0; k < N; k++) { await page.evaluate(async (p) => { const S = window.__same; window.__still = p; S.step = 0; S.frame(); await S.keep('f'); await new Promise((r) => setTimeout(r, 0)); }, poses[k]); F.push(Buffer.from(await page.evaluate(() => window.__same.give('f')), 'base64')); }
        r[name] = { print: s.print, F }; } console.log(tag, 'filmed', Date.now() - t0, 'ms'); return r; };
    console.log('land as it was:', await set(false)); const was = await film('was'); console.log('land as it is now:', await set(true)); const now = await film('now');
    for (const [name, step] of MOVES) { const a = was[name], b = now[name];
      console.log(`${name}: control, the old way against the base's kept picture: ${a.print === kept.prints['noon_' + name].print ? 'the same print' : 'NOT the same'}; new way the same as old: ${a.print === b.print}`);
      const blink = (F) => { let n = 0, sum = 0; const at = new Uint8Array(W * H); for (let t = 1; t + 1 < N; t++) for (let i = 0, p = 0; i < W * H; i++, p += 3) { const d1 = off(F[t], F[t - 1], p); sum += d1; if (d1 > T && off(F[t + 1], F[t], p) > T && off(F[t + 1], F[t - 1], p) <= T / 2) { n++; at[i] = 1; } } return { n, sum, at }; };
      const x = blink(a.F), y = blink(b.F); let differ = 0; for (let t = 0; t < N; t++) for (let p = 0; p < W * H * 3; p += 3) if (off(a.F[t], b.F[t], p)) differ++;
      console.log(`  step ${step} m, ${N} frames: blinks was ${x.n}, now ${y.n} (${((y.n / x.n - 1) * 100).toFixed(2)} %); change from frame to frame ${((y.sum / x.sum - 1) * 100).toFixed(3)} %; pixels off between the two, a frame: ${Math.round(differ / N)}`);
      const only = Buffer.alloc(W * H * 3); let ox = 0, oy = 0; for (let i = 0; i < W * H; i++) { const p = i * 3, g = (b.F[1][p] + b.F[1][p + 1] + b.F[1][p + 2]) / 9, o = x.at[i] && !y.at[i], n = y.at[i] && !x.at[i]; ox += o; oy += n; only[p] = n ? 255 : g; only[p + 1] = o ? 255 : g; only[p + 2] = o ? 255 : g; }
      console.log(`  places that blink only the old way ${ox}, only the new way ${oy}`); fs.writeFileSync(`${OUT}/${name}_blinks.png`, png(only, W, H)); for (const [k, F] of [['was', a.F], ['now', b.F]]) for (const t of [0, 1, 2]) fs.writeFileSync(`${OUT}/${name}-${t}_${k}.png`, png(F[t], W, H)); fs.writeFileSync(`${OUT}/${name}-0_where.png`, png(marked(a.F[0], b.F[0]), W, H)); }
    console.log('page errors', JSON.stringify(hub.errors.filter((e) => !/^warn/.test(e)).slice(0, 5)), 'took', Date.now() - t0, 'ms');
  } finally { clearTimeout(end); await hub.close(); } })().catch((e) => { console.log('FAILED', e.stack); process.exit(1); });

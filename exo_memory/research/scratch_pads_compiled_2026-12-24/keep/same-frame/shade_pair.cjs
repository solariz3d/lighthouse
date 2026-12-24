// node shade_pair.cjs: one opening of the hub; the same frozen frame with the nine readings and with the four, turned by one switch that is only in the served copy.
// the hub's own camera by day and by moon, then two places of the kit by day
const fs = require('fs'), { execFileSync } = require('child_process'), B = 'C:/Consonance/lighthouse/consonance/benches', { openHub } = require(B + '/lib/hubworld.js'), standin = require(B + '/world/map-stills/standin.js');
const root = 'C:/consonance-scratch/c-l405-shade', out = 'C:/consonance-scratch/c-l405-out/shade/', PLACES = JSON.parse(fs.readFileSync(B + '/world/map-stills/places.json', 'utf8')); fs.mkdirSync(out, { recursive: true });
if (/t180-track-builder\.exe|acs\.exe/i.test(execFileSync('tasklist', { encoding: 'utf8', windowsHide: true }))) { console.log('his hub or his game is open: not now'); process.exit(3); }
const nine = (R, w, q, z) => `(() => { let sum = float(0); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) sum = sum.add(readDepth(depth, ${q}.add(vec2(i * ${R} / size, j * ${R} / size)), ${z}).mul(${w})); return sum; })()`;
const patches = [
  { id: 'switch', file: '/world/kit/shadow.js', from: 'export const readDepth =', to: 'export const uOld = uniform(0); window.__shade = uOld;\nexport const readDepth =' },
  { id: 'kit', file: '/world/kit/shadow.js', from: 'v.assign(softDepth(depth, size, p, z)); }', to: `If(uOld.greaterThan(0.5), () => { v.assign(${nine(1.25, '1 / 9', 'p', 'z')}); }).Else(() => { v.assign(softDepth(depth, size, p, z)); }); }` },
  { id: 'hub-import', file: '/world/hub/sun_shadow.js', from: 'import { readDepth, softDepth }', to: 'import { uOld, readDepth, softDepth }' },
  { id: 'hub', file: '/world/hub/sun_shadow.js', from: 'v.assign(softDepth(depth, size, q.xy, q.z)); }', to: `If(uOld.greaterThan(0.5), () => { v.assign(${nine(1.4, '(2 - Math.abs(i)) * (2 - Math.abs(j)) / 16', 'q.xy', 'q.z')}); }).Else(() => { v.assign(softDepth(depth, size, q.xy, q.z)); }); }` },
  { id: 'skip', file: '/world/hub/sun.js', from: 'If(up.and(nl.greaterThan(0)).and(open).and(rOf(P).lessThan(HUB_FAR)), () => {', to: 'If(window.__shade.greaterThan(0.5).or(up.and(nl.greaterThan(0)).and(open).and(rOf(P).lessThan(HUB_FAR))), () => {' },
];
const end = setTimeout(() => { console.log('five minutes: ended'); process.exit(5); }, 300000);
(async () => {
  const hub = await openHub({ root, cars: 14, px: [2560, 1440], hold: true, date: '2026-12-21T14:00:00', log: console.log, inject: standin.inject(root) + '\nsetInterval(() => window.dispatchEvent(new Event("pointermove")), 3000);', patches });
  try { const { page } = hub; console.log('switches in', hub.applied().join() || 'NO'); if (patches.some((p) => !hub.applied().includes(p.id))) throw new Error('a switch did not go in');
    await page.evaluate(() => { document.title = 'zz-headless-test'; });
    const shot = async (name) => { const c = await page.createCDPSession(), b = Buffer.from((await c.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'); await c.detach(); fs.writeFileSync(out + name + '.png', b); return b.toString('base64'); };
    const pair = async (view) => { await page.evaluate(async () => { window.__hand = true; const f = () => new Promise((r) => requestAnimationFrame(r)); await f(); await f(); window.__W.tick(0); }); const got = [];
      for (const [name, v] of [['before', 1], ['after', 0], ['again', 1]]) { await page.evaluate(async (x) => { window.__shade.value = x; const f = () => new Promise((r) => requestAnimationFrame(r)); for (let k = 0; k < 8; k++) { window.__W.render(); await f(); } }, v); got.push(await shot(view + '_' + name)); }
      const r = await page.evaluate(async (u) => { const px = async (b) => { const i = await createImageBitmap(new Blob([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))])), g = new OffscreenCanvas(i.width, i.height).getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height); };
        const [a, b, c] = [await px(u[0]), await px(u[1]), await px(u[2])], W = a.width; const far = (p, q) => { let max = 0, at = null, o3 = 0, o10 = 0, o25 = 0; const cell = new Map(); for (let i = 0; i < p.data.length; i += 4) { const d = Math.max(Math.abs(p.data[i] - q.data[i]), Math.abs(p.data[i + 1] - q.data[i + 1]), Math.abs(p.data[i + 2] - q.data[i + 2])), n = i / 4, x = n % W, y = (n - x) / W; if (d > max) { max = d; at = [x, y]; } if (d > 3) o3++; if (d > 10) { o10++; const k = Math.floor(x / 160) + ',' + Math.floor(y / 160); cell.set(k, (cell.get(k) || 0) + 1); } if (d > 25) o25++; }
          return { max, at, over3: o3, over10: o10, over25: o25, of: p.data.length / 4, where: [...cell].sort((x, y) => y[1] - x[1]).slice(0, 3).map(([k, n]) => [...k.split(',').map((v) => v * 160), n]) }; };
        return { change: far(a, b), standing: far(a, c) }; }, got);
      console.log(view, JSON.stringify(r)); await page.evaluate(() => { window.__shade.value = 0; window.__hand = false; }); };
    await pair('hub_day');
    await page.evaluate(() => { window.__W.solar.clock('2026-12-21T22:00:00'); }); await new Promise((r) => setTimeout(r, 2500)); await pair('hub_night');
    await page.evaluate(() => { window.__W.solar.clock('2026-12-21T14:00:00'); });
    for (const name of ['solarfarm-close', 'base-close']) { const p = PLACES.find((x) => x.name === name), v = p.look.map((x, i) => x - p.cam[i]), n = Math.hypot(...v);
      await page.evaluate(async (f) => { window.__still = f; const D = window.__desert, end = performance.now() + 45000, frame = () => new Promise((r) => requestAnimationFrame(() => r())); for (let k = 0; k < 4; k++) await frame();
        if (D && D.areas && D.areas.settled) await Promise.race([D.areas.settled(), new Promise((r) => setTimeout(r, 45000))]); while (D && D.shade && D.shade.busy && D.shade.busy() && performance.now() < end) await frame(); }, { pose: { pos: p.cam, dir: v.map((x) => x / n), fov: 2 * Math.atan(20.25 / 2 / p.lens) * 180 / Math.PI }, ev: -1 });
      await new Promise((r) => setTimeout(r, 2500)); await pair(name); }
    console.log('faults', JSON.stringify([...hub.errors.filter((e) => !/^warn/.test(e)), ...hub.missing]).slice(0, 3000));
  } finally { await hub.close(); clearTimeout(end); }
})().catch((e) => { console.error(e && e.stack || e); process.exit(1); });

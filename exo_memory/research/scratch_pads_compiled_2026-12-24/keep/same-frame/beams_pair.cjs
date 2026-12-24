// node beams_pair.cjs: one opening of the hub at its own camera, by day; the same frame drawn with the old forty steps and with the new air, turned by one switch that is only in the served copy
const fs = require('fs'), B = 'C:/Consonance/lighthouse/consonance/benches', { openHub } = require(B + '/lib/hubworld.js'), standin = require(B + '/world/map-stills/standin.js');
const root = 'C:/consonance-scratch/c-l405-beams', out = 'C:/consonance-scratch/c-l405-out/beams/', HEAD = '  const air = (P) => {\n';
const OLD = `  const uOld = uniform(0); window.__beams = uOld;
  const airOld = (P) => { const ro = cameraPosition, seg = P.sub(ro), Lr = length(seg), rd = seg.div(Lr), t = inRoom(P).toVar(), len = t.y.sub(t.x).mul(Lr), dt = len.div(STEPS), from = t.x.mul(Lr), j = interleavedGradientNoise(screenCoordinate);
    const acc = float(0).toVar(); Loop(STEPS, ({ i }) => { acc.addAssign(shadow.tap(ro.add(rd.mul(from.add(i.toFloat().add(j).mul(dt)))))); });
    const c = dot(rd, toSun).max(0), phase = float(0.35).add(c.mul(0.6)).add(pow(c, float(6)).mul(1.6)); return sunCol.mul(acc.mul(dt).mul(SUN_AIR).mul(phase)); };
  const air = (P) => { const o = vec3(0).toVar(); If(uOld.greaterThan(1.5), () => { o.assign(vec3(0)); }).ElseIf(uOld.greaterThan(0.5), () => { o.assign(airOld(P)); }).Else(() => { o.assign(airNew(P)); }); return o; };
  const airNew = (P) => {\n`;
(async () => {
  const hub = await openHub({ root, cars: 14, px: [2560, 1440], date: '2026-12-21T14:00:00', log: console.log, inject: standin.inject(root) + '\nsetInterval(() => window.dispatchEvent(new Event("pointermove")), 3000);', patches: [{ id: 'old', file: '/world/hub/sun.js', from: HEAD, to: OLD }] });
  try { const { page } = hub; console.log('switch in', hub.applied().join() || 'NO');
    await page.evaluate(async () => { document.title = 'zz-headless-test'; window.__hand = true; const f = () => new Promise((r) => requestAnimationFrame(r)); await f(); await f(); window.__W.tick(0); });
    for (const [name, v] of [['before', 1], ['after', 0], ['none', 2]]) {
      await page.evaluate(async (x) => { window.__beams.value = x; const f = () => new Promise((r) => requestAnimationFrame(r)); for (let k = 0; k < 6; k++) { window.__W.render(); await f(); } }, v);
      const c = await page.createCDPSession(); fs.writeFileSync(out + name + '.png', Buffer.from((await c.send('Page.captureScreenshot', { format: 'png' })).data, 'base64')); await c.detach(); }
    console.log(JSON.stringify(await page.evaluate(async (u) => { const px = async (b) => { const i = await createImageBitmap(new Blob([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))])), g = new OffscreenCanvas(i.width, i.height).getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
      const [a, b, n] = [await px(u[0]), await px(u[1]), await px(u[2])], far = (p, q) => { let max = 0, over = 0; for (let i = 0; i < p.length; i += 4) { const d = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2])); if (d > max) max = d; if (d > 2) over++; } return { max, over, of: p.length / 4 }; };
      return { beforeAfter: far(a, b), beforeNoBeams: far(a, n) }; }, ['before', 'after', 'none'].map((n) => fs.readFileSync(out + n + '.png').toString('base64')))));
    console.log('faults', JSON.stringify([...hub.errors.filter((e) => !/^warn/.test(e)), ...hub.missing]));
  } finally { await hub.close(); }
})().catch((e) => { console.error(e && e.stack || e); process.exit(1); });

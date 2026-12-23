// The farms' draws counted by the thing that makes them, and what each puts on the screen. After C's trial.js (L404).
// node farmcount.js <checkout> <out dir> <date> [poses: map,air,ground,hub]
const { openHub } = require('C:/consonance-scratch/b-d765-farmcount-rec/consonance/benches/lib/hubworld.js'), fs = require('fs'), path = require('path');
const [ROOT, OUT, DATE] = process.argv.slice(2), WANT = (process.argv[5] || 'map').split(','); fs.mkdirSync(OUT, { recursive: true });
setTimeout(() => { console.log('ENDED ITSELF at 5 min 40'); process.exit(3); }, 340000).unref();
const PL = JSON.parse(fs.readFileSync('C:/consonance-scratch/b-d765-farmcount-rec/consonance/benches/world/map-stills/places.json', 'utf8')), fov = (l) => 2 * Math.atan(20.25 / 2 / l) * 180 / Math.PI;
const from = (n) => { const p = PL.find((q) => q.name === n); return { pos: p.cam, at: p.look, fov: fov(p.lens) }; };
const POSES = { map: { pos: [-234.9, 120, -348.2], at: [350, 0, 606.2], fov: 45.7 }, air: from('farms-air'), ground: from('farms-ground'), hubview: from('farms-hub'), hub: null };
const RET = '  return { group, far: new THREE.Group(), near, swap: 640,';
const patches = [{ id: 'farm-seen', file: '/areas/farms/index.js', from: RET, to: '  window.__farm = group;\n' + RET }];
(async () => {
  const t0 = Date.now(), say = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', ...a);
  const hub = await openHub({ root: ROOT, cars: 14, px: [1600, 900], date: DATE, still: false, inject: 'window.__T180_WORLD_TIMING__ = true;', patches, flags: ['--disable-gpu-vsync', '--disable-frame-rate-limit'] });
  try { const page = hub.page; say('open', hub.applied().join());
    await page.evaluate(async () => { const W = window.__W, D = window.__desert; await Promise.all([W.sharpDone, W.looksWarm]); await D.areas.settled(); window.__hand = true; if (!window.__farm) throw new Error('no farms: ' + JSON.stringify(D.areas.info().failed));
      const R = W.renderer, cam = W.camera, g = window.__farm, raf = () => new Promise((r) => requestAnimationFrame(() => r())), T = window.__t = { pose: null }, draws = (o) => o.isMesh || o.isLine || o.isPoints || o.isSprite;
      const look = (p) => { cam.position.set(...p.pos); cam.lookAt(...p.at); if (cam.fov !== p.fov) { cam.fov = p.fov; cam.updateProjectionMatrix(); } };
      T.one = async (tick = true, grab = null) => { await raf(); if (tick) W.tick(1 / 120); if (T.pose) look(T.pose); W.render(); const i = R.info.render, f = { draws: i.drawCalls, tris: i.triangles }; if (grab) grab(R.domElement); await W.done(); return f; };
      T.go = async (pose) => { T.pose = pose; let was = '', same = 0; const end = performance.now() + 25000; while (performance.now() < end && same < 3) { window.dispatchEvent(new Event('pointermove')); for (let k = 0; k < 10; k++) await T.one(); await Promise.race([D.areas.settled(), new Promise((r) => setTimeout(r, 4000))]); const s = Object.entries(D.areas.info().areas).map(([n, a]) => n + a.side).join(), busy = D.shade && D.shade.busy && D.shade.busy(); same = !busy && s === was ? same + 1 : 0; was = s; } return { calm: same >= 3, sides: was }; };
      const hide = async (list, f) => { const l = list.map((o) => [o, o.layers.mask]); l.forEach(([o]) => { o.layers.mask = 0; }); try { return await f(); } finally { l.forEach(([o, m]) => { o.layers.mask = m; }); } };
      T.count = async () => { const rows = [], hits = new Map(), un = [], meshes = T.meshes = []; g.traverse((o) => { if (draws(o)) meshes.push(o); });
        for (const o of meshes) { const own = Object.prototype.hasOwnProperty.call(o, 'onBeforeRender') ? o.onBeforeRender : null; o.onBeforeRender = function (r, s, c, ...x) { if (own) own.call(o, r, s, c, ...x); if (c !== cam) return; const G = o.geometry, full = G.index ? G.index.count : G.attributes.position.count, n = Math.min(G.drawRange.count, full), h = hits.get(o) || { n: 0, tris: 0 }; h.n++; h.tris += n / 3 * (o.isInstancedMesh ? o.count : 1); hits.set(o, h); }; un.push(() => { if (own) o.onBeforeRender = own; else delete o.onBeforeRender; }); }
        const all = (await T.one(false)).draws, again = (await T.one(false)).draws; un.forEach((f) => f()); const without = await hide(meshes, async () => (await T.one(false)).draws);
        meshes.forEach((o, i) => { let far = null, tile = '', chain = ''; for (let p = o; p && p !== g; p = p.parent) { chain = (p.name || p.type) + '/' + chain; if (p.parent && p.parent.isLOD) far = p.parent.levels.findIndex((q) => q.object === p) > 0; }
          const G = o.geometry, h = hits.get(o) || { n: 0, tris: 0 }, m = o.material; o.geometry.computeBoundingSphere && !G.boundingSphere && G.computeBoundingSphere();
          rows.push({ i, name: o.name || o.type, chain, far, thin: !!o.userData.leafed, see: !!m.transparent, test: m.alphaTest || 0, two: m.side === 2, single: !!m.forceSinglePass, mat: m.name, matId: m.uuid, geo: G.uuid, inst: !!o.isInstancedMesh, copies: o.isInstancedMesh ? o.count : 1, tris: Math.round((G.index ? G.index.count : G.attributes.position.count) / 3), points: G.attributes.position.count, drawn: h.n / 2, drawnTris: Math.round(h.tris / 2) }); });
        return { all, again, without, rows }; };
      // what each drawn mesh puts on the screen: hidden alone between two whole frames on a stopped clock. A dot counts where the two whole frames agree and the one without it does not
      T.dots = async (groups) => { const cv = R.domElement, w = cv.width, h = cv.height, c = new OffscreenCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true }), nf = R._nodes && R._nodes.nodeFrame, was = nf && nf.update; if (nf) nf.update = function () { this.frameId++; this.deltaTime = 0; };
        const take = async () => { let d; await T.one(false, (src) => { x.clearRect(0, 0, w, h); x.drawImage(src, 0, 0); }); d = x.getImageData(0, 0, w, h).data; return d; };
        try { const out = []; let a = await take(), noise = 0; { const b = await take(); for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) noise++; a = b; }
          for (const ids of groups) { const b = await hide(ids.map((i) => T.meshes[i]), take), z = await take(); let any = 0, over8 = 0, worst = 0, sum = 0; for (let i = 0; i < a.length; i += 4) { if (Math.abs(a[i] - z[i]) + Math.abs(a[i + 1] - z[i + 1]) + Math.abs(a[i + 2] - z[i + 2])) continue; const e = Math.max(Math.abs(b[i] - a[i]), Math.abs(b[i + 1] - a[i + 1]), Math.abs(b[i + 2] - a[i + 2])); if (e) { any++; sum += e; if (e > 8) over8++; if (e > worst) worst = e; } } out.push({ any, over8, worst, mean: any ? +(sum / any).toFixed(1) : 0 }); a = z; }
          return { noise, frozen: !!nf, out }; } finally { if (nf) nf.update = was; } }; });
    const file = path.join(OUT, 'out.json'), out = { date: DATE };
    for (const id of WANT) { const calm = await page.evaluate((p) => window.__t.go(p), POSES[id]), c = await page.evaluate(() => window.__t.count()), o = out[id] = { calm, count: c }, on = c.rows.filter((r) => r.drawn);
      say(id, JSON.stringify(calm), 'whole', c.all, c.again, 'without farms', c.without, '=> farms', c.all - c.without, '| meshes', c.rows.length, 'drawn', on.length, 'rows sum', on.reduce((s, r) => s + r.drawn * (r.see && r.two && !r.single ? 2 : 1), 0));
      fs.writeFileSync(file, JSON.stringify(out));
      o.dots = await page.evaluate((l) => window.__t.dots(l), on.map((r) => [r.i])); o.dots.ids = on.map((r) => r.i); say(id, 'dots done, noise', o.dots.noise, 'clock stopped', o.dots.frozen, 'draws with no dot', o.dots.out.filter((d) => !d.any).length, 'of', on.length); fs.writeFileSync(file, JSON.stringify(out));
      // all that showed nothing alone, hidden together; then the same with all under 9 of 255; then the whole of the farms, which must show
      const ids = o.dots.ids, d = o.dots.out, none = ids.filter((_, k) => !d[k].any), weak = ids.filter((_, k) => !d[k].over8); o.together = await page.evaluate((l) => window.__t.dots(l), [none, weak, ids]); say(id, "together: none", none.length, "weak", weak.length, "all", ids.length, JSON.stringify(o.together)); fs.writeFileSync(file, JSON.stringify(out)); }
    if (hub.errors.length) say('page said', hub.errors.slice(0, 5).join(' | ')); say('done');
  } finally { await hub.close(); }
})().catch((e) => { console.log('FAILED', e.stack.slice(0, 1800)); process.exit(1); });

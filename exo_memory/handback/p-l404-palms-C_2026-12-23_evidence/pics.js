// The palms in pictures: by tiles (as shipped), one list a surface, one list one material, none at all; each held against the shipped frame taken just before it AND just after.
// A dot counts only when it differs from both, so what moves by itself (water, steam) does not count. node pics.js <checkout> <out dir> <date>
const { openHub } = require('C:/consonance-scratch/c-l404-rec/consonance/benches/lib/hubworld.js'), fs = require('fs'), path = require('path');
const ROOT = process.argv[2], OUT = process.argv[3], DATE = process.argv[4]; fs.mkdirSync(OUT, { recursive: true });
setTimeout(() => { console.log('ENDED ITSELF at 5 min 40'); process.exit(3); }, 340000).unref();
const PL = JSON.parse(fs.readFileSync('C:/consonance-scratch/c-l404-rec/consonance/benches/world/map-stills/places.json', 'utf8')), fov = (l) => 2 * Math.atan(20.25 / 2 / l) * 180 / Math.PI;
const from = (n) => { const p = PL.find((q) => q.name === n); return { pos: p.cam, at: p.look, fov: fov(p.lens) }; };
// own: in the plant's own frame. The palms stand either side of the road up from the gate, x -52 and -8, z 172 to 588
const POSES = { under: { own: true, pos: [-44, 2, 306], at: [-52, 8, 288], fov: 60 }, road: { own: true, pos: [-30, 3, 480], at: [-30, 9, 200], fov: 45 }, mid: { own: true, pos: [-30, 45, 960], at: [-30, 5, 380], fov: 30 },
  far: { own: true, pos: [-30, 160, 1900], at: [-30, 5, 380], fov: 12 }, air: from('nuclear-air'), map: { pos: [-234.9, 120, -348.2], at: [350, 0, 606.2], fov: 45.7 } };
const LINE = "  group.add(kit.list(G.palm, at.palm, { tile: 150, thin: LEAVES, shadow: S, wear: GREEN_WEAR }));\n", O = 'thin: LEAVES, shadow: S, wear: GREEN_WEAR';
const patches = [{ id: 'three-ways', file: '/areas/nuclear/index.js', from: LINE, to: `  { const v = { tiles: kit.many(G.palm, at.palm, { tile: 150, ${O} }), three: kit.many(G.palm, at.palm, { tile: Infinity, ${O}, cast: false }), one: kit.list(G.palm, at.palm, { tile: 150, ${O}, cast: false }) }; for (const k in v) { v[k].name = 'palms-' + k; group.add(v[k]); } window.__palms = { v, group }; }\n` }];
(async () => {
  const t0 = Date.now(), say = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', ...a);
  const hub = await openHub({ root: ROOT, cars: 14, px: [1600, 900], date: DATE, still: false, patches, flags: ['--disable-gpu-vsync', '--disable-frame-rate-limit'] });
  try { const page = hub.page; say('open');
    await page.evaluate(async () => { const W = window.__W, D = window.__desert; await Promise.all([W.sharpDone, W.looksWarm]); await D.areas.settled(); window.__hand = true;
      if (!window.__palms) throw new Error('the plant did not build: ' + JSON.stringify(D.areas.info().failed));
      const R = W.renderer, cam = W.camera, raf = () => new Promise((r) => requestAnimationFrame(() => r())), T = window.__t = { pose: null }, pv = window.__palms;
      T.arm = (k) => { for (const q in pv.v) { const o = pv.v[q]; if (q === k) { if (!o.parent) pv.group.add(o); } else if (o.parent) pv.group.remove(o); } };
      const V = cam.position.clone(), look = (p) => { const w = (a) => (p.own ? pv.group.localToWorld(V.set(...a)).toArray() : a); cam.position.set(...w(p.pos)); cam.lookAt(...w(p.at)); if (cam.fov !== p.fov) { cam.fov = p.fov; cam.updateProjectionMatrix(); } };
      T.one = async (tick = true, grab = null) => { await raf(); if (tick) W.tick(1 / 120); if (T.pose) look(T.pose); W.render(); const i = R.info.render, f = { draws: i.drawCalls, tris: i.triangles }; if (grab) grab(R.domElement); await W.done(); return f; };
      T.go = async (pose) => { T.pose = pose; T.arm('tiles'); let was = '', same = 0; const end = performance.now() + 25000; while (performance.now() < end && same < 3) { window.dispatchEvent(new Event('pointermove')); for (let k = 0; k < 10; k++) await T.one(); await Promise.race([D.areas.settled(), new Promise((r) => setTimeout(r, 4000))]); const s = Object.entries(D.areas.info().areas).map(([n, a]) => n + a.side).join(), busy = D.shade && D.shade.busy && D.shade.busy(); same = !busy && s === was ? same + 1 : 0; was = s; } return same >= 3; };
      T.pics = async () => { const cv = R.domElement, w = cv.width, h = cv.height, take = async (k) => { T.arm(k); await T.one(false); await T.one(false); const c = new OffscreenCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true }), f = await T.one(false, (src) => x.drawImage(src, 0, 0)); return { f, c, d: x.getImageData(0, 0, w, h).data }; };
        const out = { w, h }, P = {}; let before = await take('tiles'); P.tiles = before;
        for (const k of ['again', 'one', 'three', 'none']) { const me = await take(k === 'again' ? 'tiles' : k === 'none' ? '' : k), after = await take('tiles'), a = before.d, b = after.d, q = me.d; let any = 0, over8 = 0, over32 = 0, worst = 0; P[k] = me;
          for (let i = 0; i < q.length; i += 4) { let e = 0, g = 0; for (let c = 0; c < 3; c++) { e = Math.max(e, Math.abs(q[i + c] - a[i + c])); g = Math.max(g, Math.abs(q[i + c] - b[i + c])); } e = Math.min(e, g); if (e > 1) any++; if (e > 8) over8++; if (e > 32) over32++; if (e > worst) worst = e; }
          out[k] = { over1: any, over8, over32, worst, draws: me.f.draws - before.f.draws, tris: me.f.tris - before.f.tris }; before = after; }
        const b64 = async (c) => { const b = new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); }; out.png = { tiles: await b64(P.tiles.c), one: await b64(P.one.c), three: await b64(P.three.c) }; T.arm('tiles'); return out; };
    });
    const out = { date: DATE };
    for (const [id, pose] of Object.entries(POSES)) { const calm = await page.evaluate((p) => window.__t.go(p), pose), p = await page.evaluate(() => window.__t.pics());
      for (const k in p.png) fs.writeFileSync(path.join(OUT, `${id}_${k}.png`), Buffer.from(p.png[k], 'base64')); delete p.png; out[id] = { calm, ...p }; say(id, calm ? '' : '(not calm)', JSON.stringify(p)); fs.writeFileSync(path.join(OUT, 'pics.json'), JSON.stringify(out, null, 1)); }
    if (hub.errors.length) say('page said', hub.errors.slice(0, 5).join(' | ')); say('done');
  } finally { await hub.close(); }
})().catch((e) => { console.log('FAILED', e.stack.slice(0, 1800)); process.exit(1); });

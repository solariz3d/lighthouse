'use strict';
/* cost.js: the cost sheet's half in the browser. It opens the hub, holds the camera at a place and takes the same frames again and again, each time with one
 * thing switched off. For every frame: the time in script (the page's own thread, from the frame's start to its last command), the time on the card (the
 * card's own clock over every pass of the frame), the whole frame (until the card says it is done), the draws and the triangles.
 * No file of the checkout is changed. A thing is switched off on the page (hidden, or its pass not run), or, where it can only be left out as the page is
 * built, by a small change to a file as it is served, in an opening of its own. sheet.js does the arithmetic.
 * The frames are taken by hand, one for each animation frame, with the hub's own loop standing still: so every frame is the same work, start to end. */
const { openHub } = require('../../lib/hubworld.js');

// where the camera is held: the first is wherever the hub puts its own; the others are fixed points on the map, in metres from the hub's middle
const PLACES = {
  hub: { what: 'the hub\'s own camera', pose: null },
  outside: { what: 'outside, looking at the hub', pose: { pos: [-95.9, 2.6, 99.3], at: [0, 13, 0], fov: 39.8 } },
  map: { what: 'over the map', pose: { pos: [-234.9, 120, -348.2], at: [350, 0, 606.2], fov: 45.7 } },
};
// the mirror under the cars draws them a second time from inside its own update: one line as served lets a flag on the page skip that draw
const MIRROR = '  base.updateBefore = function (frame) {\n';
const SERVED = [{ id: 'mirror', file: '/world/themes/og.js', from: MIRROR, to: MIRROR + '    if (window.__off && window.__off.mirror) return;\n' }];
// what can only be left out as the page is built: an opening each, laid beside a second opening with nothing changed
// the sun's shadows are pictures taken when the sun moves, and a frame only reads them: with these two lines every such reading answers "in the sun"
const READ_HUB = '  const read = (uv, z) => texture(depth, uv).compare(z);\n', READ_KIT = 'sum = sum.add(texture(depth, p.add(vec2(i * R, j * R))).compare(z));';
const OPENINGS = [
  { id: 'shadows', what: 'shadows: the reading of the sun\'s pictures', patches: [{ id: 'shadows-hub', file: '/world/hub/sun_shadow.js', from: READ_HUB, to: '  const read = (uv, z) => float(1);\n' }, { id: 'shadows-kit', file: '/world/kit/shadow.js', from: READ_KIT, to: 'sum = sum.add(float(1));' }] },
  { id: 'smoothing', what: 'the edge smoothing', patches: [{ id: 'smoothing', file: '/world/hub/garden_leaf.js', from: 'export const SAMPLES = 4;', to: 'export const SAMPLES = 0;' }] },
  { id: 'again', what: 'nothing, in a second opening', patches: [] },
];
const EVERY = 5;   // a row with nothing switched off after this many others, so a drift of the machine is seen and taken out

/* Runs in the page once the hub is whole. Leaves window.__sheet: go(pose, limit), list(), set(id), clear(), take({ n, warm }), plant(what, ms), calibrate(ms, n). */
async function install({ served }) {
  const W = window.__W, D = window.__desert || {}, R = W.renderer, cam = W.camera, DT = 1 / 120;
  const raf = () => new Promise((r) => requestAnimationFrame(() => r()));
  const S = window.__sheet = { pose: null, script: 0, card: false, undo: null, burn: null };
  window.__off = {}; window.__hand = true;   // the hub's own loop draws nothing from here on
  let THREE = null, TSL = null;   // three, the very copy the hub runs on: for a glass made plain and for the cost planted on the card
  try { THREE = await import('/app/vendor/three/build/three.webgpu.js'); TSL = await import('/app/vendor/three/build/three.tsl.js'); } catch (e) { THREE = TSL = null; }
  const pool = () => R.backend && R.backend.timestampQueryPool && R.backend.timestampQueryPool.render;
  const clock = !!(R.backend && R.backend.trackTimestamp && typeof R.resolveTimestampsAsync === 'function');
  // every pass since the last reading, summed: three's own answer is one frame's by its own count of frames, which a frame taken by hand need not match
  const cardMs = async () => { if (!clock) return null; await R.resolveTimestampsAsync('render'); const p = pool(); if (!p || !p.timestamps) return null; let s = 0; for (const d of p.timestamps.values()) s += d; return s; };
  const busy = (ms) => { const t = performance.now(); while (performance.now() - t < ms); };
  const look = (p) => { cam.position.set(p.pos[0], p.pos[1], p.pos[2]); cam.lookAt(p.at[0], p.at[1], p.at[2]); if (cam.fov !== p.fov) { cam.fov = p.fov; cam.updateProjectionMatrix(); } };
  const one = async () => {
    await raf();   // one frame to an animation frame, as the hub draws: what three does once a frame (the screen reflections among it) is then done once for each
    const t0 = performance.now();
    W.tick(DT); if (S.pose) look(S.pose);
    if (S.script) busy(S.script);
    W.render();
    const i = R.info.render, draws = i.drawCalls, tris = i.triangles;
    if (S.card && S.burn) S.burn.draw();
    const t1 = performance.now();
    await W.done();
    const t2 = performance.now(), card = await cardMs();
    return { script: t1 - t0, card, whole: t2 - t0, draws, tris };
  };
  S.take = async ({ n, warm }) => {
    window.dispatchEvent(new Event('pointermove'));   // the idle cameras stay away
    const out = { script: [], card: [], whole: [], draws: 0, triangles: 0 };
    for (let k = 0; k < warm + n; k++) { const f = await one(); if (k < warm) continue; out.script.push(f.script); if (f.card !== null) out.card.push(f.card); out.whole.push(f.whole); out.draws = f.draws; out.triangles = f.tris; }
    return out;
  };
  // the camera to a place, and frames drawn there until the areas have stopped changing their near and far versions
  const sides = () => { const i = D.areas && D.areas.info ? D.areas.info() : null; return i ? Object.entries(i.areas).map(([n, a]) => n + ':' + (a.side || '-')).join(' ') : ''; };
  S.go = async (pose, limit) => {
    S.pose = pose; const end = performance.now() + limit; let was = null, same = 0;
    while (performance.now() < end) {
      window.dispatchEvent(new Event('pointermove')); for (let k = 0; k < 12; k++) await one();
      if (D.areas && D.areas.settled) await Promise.race([D.areas.settled(), new Promise((r) => setTimeout(r, 5000))]);
      const now = sides(), still = !(D.shade && D.shade.busy && D.shade.busy()); same = still && now === was ? same + 1 : 0; was = now;
      if (same >= 3) return { settled: true, sides: now };
    }
    return { settled: false, sides: was || '' };
  };

  // ---- the switches ----
  const named = (re) => { const hit = []; W.scene.traverse((o) => { if (o.name && re.test(o.name)) hit.push(o); }); return hit.filter((o) => { for (let p = o.parent; p; p = p.parent) if (hit.includes(p)) return false; return true; }); };
  const bytesOf = (objs) => { const seen = new Set(); let b = 0; const add = (a) => { const arr = a && a.array; if (arr && !seen.has(arr)) { seen.add(arr); b += arr.byteLength; } };
    for (const o of objs) o.traverse((m) => { const g = m.geometry; if (g) { for (const k in g.attributes) add(g.attributes[k]); add(g.index); } add(m.instanceMatrix); }); return b; };
  // hidden: the thing itself not visible, and every part of it out of the camera's layer, since the world shows and hides some parts again each frame
  const hide = (re) => { const objs = named(re); if (!objs.length) return null; const was = [], shown = objs.map((o) => o.visible);
    for (const o of objs) { o.traverse((m) => { was.push([m, m.layers.mask]); m.layers.mask = 0; }); o.visible = false; }
    return { n: objs.length, bytes: bytesOf(objs), undo: () => { objs.forEach((o, k) => { o.visible = shown[k]; }); for (const [m, l] of was) m.layers.mask = l; } }; };
  // made plain: the same shapes, moved the same way, in one flat colour
  const plain = (re, mat) => { if (!THREE || !TSL) return null; const swaps = [], made = new Map();
    for (const o of named(re)) o.traverse((m) => { const was = m.material; if (!was || Array.isArray(was) || !mat.test(was.name || '')) return;
      let p = made.get(was); if (!p) { p = new THREE.MeshBasicNodeMaterial({ side: was.side, transparent: was.transparent, depthWrite: was.depthWrite }); p.positionNode = was.positionNode || null; p.vertexNode = was.vertexNode || null; p.colorNode = TSL.vec3(0.45, 0.47, 0.5); p.setupEnvironment = () => null; made.set(was, p); }
      swaps.push([m, was]); m.material = p; });
    if (!swaps.length) return null;
    return { n: swaps.length, bytes: 0, undo: () => { for (const [m, was] of swaps) m.material = was; for (const p of made.values()) p.dispose(); } }; };
  const SW = [], add = (id, what, on, why = 'nothing by that name in the scene') => SW.push({ id, what, on, why });
  add('mirror', 'the mirror under the cars', () => (served.includes('mirror') && W.mirror ? (window.__off.mirror = true, { n: 1, bytes: 0, undo: () => { window.__off.mirror = false; } }) : null), 'this hub has no such mirror, or not the line that draws it');
  add('reflections', 'the screen reflections', () => { const p = W.ssr && W.ssr.pass; if (!p || typeof p.updateBefore !== 'function') return null; p.updateBefore = () => {}; return { n: 1, bytes: 0, undo: () => { delete p.updateBefore; } }; }, 'this hub has no such pass');
  add('garden', 'plants: the hub\'s own garden', () => hide(/^hub-garden$/));
  add('wild', 'plants: the desert\'s', () => hide(/^wild-(?!stone|pebble|shade)/));
  add('land', 'the land', () => hide(/^desert-land$/));
  add('shade', 'shadows: the dark sheets laid under things', () => hide(/(^|-)(shade|shadow)(-|$)/));
  for (const n of (D.areas && D.areas.info && D.areas.info() ? Object.keys(D.areas.info().areas) : [])) add('area-' + n, 'area: ' + n, () => hide(new RegExp('^area-' + n + '$')));
  add('field-off', 'the mirror field', () => hide(/^heliostat/));
  add('field-plain', 'the mirror field', () => plain(/^heliostat/, /^heliostat-(glass|slab)$/), 'its glass could not be made plain');
  add('rows-off', 'the solar farm\'s rows', () => hide(/^tracker-rows$/));
  add('rows-plain', 'the solar farm\'s rows', () => plain(/^tracker-rows$/, /^solarfarm-(glass|sheet)/), 'its glass could not be made plain');
  S.list = () => SW.map((s) => ({ id: s.id, what: s.what, why: s.why }));
  S.clear = () => { if (S.undo) S.undo(); S.undo = null; S.script = 0; S.card = false; };
  S.set = (id) => { S.clear(); const r = SW.find((s) => s.id === id).on(); if (!r) return null; S.undo = r.undo; return { n: r.n, bytes: r.bytes }; };

  // ---- the planted costs: a wait in script; on the card a square filled by a long sum, as many times round as the wall clock says makes the size asked ----
  if (THREE && TSL && THREE.QuadMesh) try {
    const { Fn, Loop, float, uniform, uv, sin, vec4 } = TSL, count = uniform(0, 'int'), m = new THREE.MeshBasicNodeMaterial();
    m.colorNode = Fn(() => { const a = float(0).toVar(); Loop(count, ({ i }) => { a.assign(sin(a.add(float(i)).add(uv().x)).mul(0.5).add(0.5)); }); return vec4(a, a, a, 1); })();
    const rt = new THREE.RenderTarget(512, 512), quad = new THREE.QuadMesh(m);
    S.burn = { set: (c) => { count.value = Math.max(0, Math.round(c)); }, draw: () => { const was = R.getRenderTarget(), mrt = R.getMRT(); R.setRenderTarget(rt); R.setMRT(null); try { quad.render(R); } finally { R.setRenderTarget(was); R.setMRT(mrt); } } };
  } catch (e) { S.burn = null; S.noBurn = String((e && e.message) || e); }
  S.plant = (what, ms) => { S.clear(); if (what === 'script') { S.script = ms; return true; } if (!S.burn || !S.count) return false; S.burn.set(S.count); S.card = true; return true; };
  S.calibrate = async (ms, n) => {
    if (!S.burn) return null;
    const mid = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)], whole = async (c) => { S.burn.set(c); S.card = c > 0; const r = await S.take({ n, warm: 4 }); S.card = false; return mid(r.whole); };
    // what c rounds add by the wall clock: the frame with the square against the frame without, three times in turn, the middle answer
    const added = async (c) => { const d = []; for (let k = 0; k < 3; k++) { const off = await whole(0); d.push((await whole(c)) - off); } return mid(d); };
    await whole(1);   // its pipeline built
    let c = S.count || 4096, d = await added(c);   // at a second place, from the first place's answer
    for (let k = 0; k < 10 && d < ms / 3; k++) { c *= 4; d = await added(c); }
    for (let k = 0; k < 4 && Math.abs(d - ms) > 0.05 * ms; k++) { c = Math.max(1, Math.round(c * ms / Math.max(d, ms / 20))); d = await added(c); }
    S.count = c; return { rounds: c, wall: d };
  };
  return { clock, three: !!THREE, burn: !!S.burn, noBurn: S.noBurn || null };
}

const UNCAPPED = ['--disable-gpu-vsync', '--disable-frame-rate-limit', '--enable-webgpu-developer-features'];   // the last: the card's clock unrounded

/** One opening: { id, what, places: [{ id, what, settled, sides, rows, missing }] }, or { id, what, missing } when a line it needs is not in this hub. */
async function opening(root, { inputs, log }, { id, what, patches = [], full }) {
  const [w, h] = inputs.window.split('x').map(Number), n = Number(inputs.frames), plant = Number(inputs.plant), warm = 8;
  const hub = await openHub({ root, ac: inputs['cars-from'], cars: Number(inputs.cars), px: [w, h], scale: Number(inputs.scale), date: inputs.clock, still: false, inject: 'window.__T180_WORLD_TIMING__ = true;',
    flags: inputs.rate === 'uncapped' ? UNCAPPED : [], patches: [...SERVED, ...patches] });
  try {
    const { page } = hub, applied = hub.applied();
    if (patches.some((p) => !applied.includes(p.id))) return { id, what, missing: 'this hub has no such line to change' };
    await page.evaluate(async () => { const W = window.__W, D = window.__desert; await Promise.all([W.sharpDone, W.looksWarm]); if (D && D.areas && D.areas.settled) await D.areas.settled(); });
    const how = await page.evaluate(install, { served: applied }), out = { id, what, clock: how.clock, cars: hub.world.n, places: [] };
    if (!how.clock) log('note: the card\'s own clock could not be read here, so its column is empty');
    for (const pid of inputs.places.split(',').map((s) => s.trim()).filter(Boolean)) {
      const P = PLACES[pid], rows = [], missing = [], at = await page.evaluate((pose, limit) => window.__sheet.go(pose, limit), P.pose, Number(inputs['settle-seconds']) * 1000);
      const take = async (rid, rwhat, more = {}) => { rows.push({ id: rid, what: rwhat, ...more, ...(await page.evaluate((o) => window.__sheet.take(o), { n, warm })) }); };
      await take('nothing', 'nothing');
      if (full && plant) {   // first, before any row of the table is taken: a sheet that cannot show these says nothing by the rest
        const cal = how.burn ? await page.evaluate((ms, f) => window.__sheet.calibrate(ms, f), plant, Math.min(n, 20)) : null;
        if (cal) log(`  the cost planted on the card at ${P.what}: ${cal.rounds} rounds of its sum, ${cal.wall.toFixed(2)} ms by the wall clock`);
        await take('nothing', 'nothing');
        for (const [kind, name] of [['script', 'a cost planted in script'], ['card', 'a cost planted on the card']]) {
          if (!(await page.evaluate((x, ms) => window.__sheet.plant(x, ms), kind, plant))) { missing.push({ id: 'planted-' + kind, what: name, why: how.noBurn || 'this hub gives no way to draw it' }); continue; }
          await take('planted-' + kind, name, { kind: 'planted', ...(kind === 'card' && cal ? { rounds: cal.rounds, wall: +cal.wall.toFixed(2) } : {}) }); await page.evaluate(() => window.__sheet.clear());
        }
        await take('nothing', 'nothing');
      }
      if (full) {
        let k = 0;
        for (const s of await page.evaluate(() => window.__sheet.list())) {
          const on = await page.evaluate((x) => window.__sheet.set(x), s.id);
          if (!on) { if (!missing.some((m) => m.id === s.id.replace(/-plain$/, '-off'))) missing.push({ id: s.id, what: s.what, why: s.why }); continue; }   // a thing that is not there is said once, not again for its glass
          await take(s.id, s.what, { bytes: on.bytes, things: on.n }); await page.evaluate(() => window.__sheet.clear());
          if (++k % EVERY === 0) await take('nothing', 'nothing');
        }
        if (k % EVERY) await take('nothing', 'nothing');
      } else await take('nothing', 'nothing');
      out.places.push({ id: pid, what: P.what, settled: at.settled, sides: at.sides, rows, missing });
      log(`  ${id}, ${P.what}: ${rows.length} rows${missing.length ? ', ' + missing.length + ' not there' : ''}${at.settled ? '' : ' (the areas were still changing when the time to settle ran out)'}`);
    }
    out.errors = hub.errors.filter((e) => !/^warn/.test(e));
    return out;
  } finally { await hub.close(); }
}

/** The whole sheet of one checkout, raw: the page as it ships with every switch, then an opening for each thing that can only be left out as the page is built. */
async function sheet(root, { inputs, log }) {
  for (const p of inputs.places.split(',').map((s) => s.trim()).filter(Boolean)) if (!PLACES[p]) throw Object.assign(new Error('places are ' + Object.keys(PLACES).join(', ') + ', with commas'), { refused: true });
  const raw = { plant: Number(inputs.plant), clock: true, openings: [] };
  raw.openings.push(await opening(root, { inputs, log }, { id: 'main', what: 'as it ships', full: true })); raw.clock = !!raw.openings[0].clock;
  for (const o of OPENINGS) raw.openings.push(await opening(root, { inputs, log }, { ...o, full: false }));
  return raw;
}
module.exports = { sheet, PLACES };

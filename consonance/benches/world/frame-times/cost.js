'use strict';
/* cost.js: the cost sheet's half in the browser. It opens the hub, holds the camera at a place and takes frames in pairs: one with nothing switched off
 * and one with one thing off, in an order drawn by chance for each pair. For every frame: the time in script (the page's own thread, from the frame's start
 * to its last command), the time on the card (the card's own clock over every pass of the frame), the whole frame (until the card says it is done), the
 * draws and the triangles.
 * WHY PAIRS: the machine moves in spells of half a second or so (the card's time for the very same frame steps up and down by a quarter), so a second of
 * frames with a thing off, laid beside a second of frames taken later, measures the spells. A pair is two frames one after the other: a spell falls on both.
 * No file of the checkout is changed. A thing is switched off on the page (hidden, or its pass not run), or, where it can only be left out as the page is
 * built, by a small change to a file as it is served: that takes a second opening, in a browser of its own, its frames taken in pairs with the first's.
 * The frames are taken by hand, one for each animation frame, with the hub's own loop standing still. sheet.js does the arithmetic. */
const { openHub } = require('../../lib/hubworld.js');

// where the camera is held: the first is wherever the hub puts its own; the others are fixed points on the map, in metres from the hub's middle
const PLACES = {
  hub: { what: 'the hub\'s own camera', pose: null },
  outside: { what: 'outside, looking at the hub', pose: { pos: [-95.9, 2.6, 99.3], at: [0, 13, 0], fov: 39.8 } },
  map: { what: 'over the map', pose: { pos: [-234.9, 120, -348.2], at: [350, 0, 606.2], fov: 45.7 } },
  drive: { what: 'the drive to the Ring, at a driver\'s height', pose: { pos: [-81.71, 2.2, 294.9], at: [-48.14, 11.5, 179.66], fov: 44.1 } },
  needle: { what: 'the stand that looks at the race circuit\'s free tower', pose: { pos: [-1656, 61.2, -6562], at: [-1480, 52, -6545], fov: 53 } },
  ledge: { what: 'the race circuit\'s ledge round that tower, at a driver\'s height', pose: { pos: [-1459.5, 52, -6428.5], at: [-1498.5, 47.4, -6430.2], fov: 53 } },
  gate: { what: 'stepping out of the gate', pose: { pos: [-15, 2.2, 56], at: [-48.1, 11.5, 179.7], fov: 55 } },
  town: { what: 'the town, its main street', pose: { pos: [86, 4.6, 1048], at: [184, 5, 1268], fov: 55 } },
  circuit: { what: 'the race circuit, the grid', pose: { pos: [-1810, 6.2, -5958], at: [-2690, 6, -5843], fov: 55 } },
};
// places of your own: 'name: x,y,z to x,y,z [fov 55]' with ; between them, the world's metres. They join the others, and their names come back
function own(text) {
  return String(text || '').split(';').map((s) => s.trim()).filter(Boolean).map((s) => {
    const m = /^([\w-]+)\s*:\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s+to\s+([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)(?:\s+fov\s+([\d.]+))?$/.exec(s), n = m && m.slice(2, 8).map(Number);
    if (!m || !n.every(Number.isFinite)) throw Object.assign(new Error('an eye is name: x,y,z to x,y,z [fov 55], not ' + s), { refused: true });
    PLACES[m[1]] = { what: 'an eye of your own', pose: { pos: n.slice(0, 3), at: n.slice(3), fov: Number(m[8]) || 55 } }; return m[1]; });
}
// the mirror under the cars draws them a second time from inside its own update: one line as served lets a flag on the page skip that draw
const MIRROR = '  base.updateBefore = function (frame) {\n';
const SERVED = [{ id: 'mirror', file: '/world/themes/og.js', from: MIRROR, to: MIRROR + '    if (window.__off && window.__off.mirror) return;\n' }];
// the sun's shadows are pictures taken when the sun moves, and a frame only reads them: with these two lines every such reading answers "in the sun"
const READ_HUB = '  const read = (uv, z) => texture(depth, uv).compare(z);\n', READ_KIT = 'sum = sum.add(texture(depth, p.add(vec2(i * R, j * R))).compare(z));';
// what can only be left out as the page is built. The last changes nothing: it says how far two openings of the same page stand apart
const OPENINGS = [
  { id: 'shadows', what: 'shadows: the reading of the sun\'s pictures', patches: [{ id: 'shadows-hub', file: '/world/hub/sun_shadow.js', from: READ_HUB, to: '  const read = (uv, z) => float(1);\n' }, { id: 'shadows-kit', file: '/world/kit/shadow.js', from: READ_KIT, to: 'sum = sum.add(float(1));' }] },
  { id: 'smoothing', what: 'the edge smoothing', patches: [{ id: 'smoothing', file: '/world/hub/garden_leaf.js', from: 'export const SAMPLES = 4;', to: 'export const SAMPLES = 0;' }] },
  { id: 'again', what: 'nothing, in a second opening', patches: [] },
];
const EVERY = 5, WARM = 6;   // a row with nothing switched off after this many others; pairs taken and thrown away at the head of each row

/* Runs in the page once the hub is whole. Leaves window.__sheet: go(pose, limit), list(), row(id, { n, warm, ms }), frame(), calibrate(ms, n). */
async function install({ served, flags = [], only = false }) {
  const W = window.__W, D = window.__desert || {}, R = W.renderer, cam = W.camera, DT = 1 / 120;
  const raf = () => new Promise((r) => requestAnimationFrame(() => r()));
  const S = window.__sheet = { script: 0, card: false, burn: null, count: 0 };
  // THE CAMERA STANDS THERE BEFORE THE HUB'S OWN TICK, by the line the stills are held with (hubworld.js hold), and look() puts it there exactly after it. In its tick the hub chooses by where the
  // camera is: which cars wear their light copies, which stand behind the building. Placed after the tick alone it chose from its own camera, and outside the cars were 100 draws too many
  let pose = null; Object.defineProperty(S, 'pose', { get: () => pose, set: (p) => { pose = p; if (!p) { window.__still = null; return; } const d = p.at.map((v, i) => v - p.pos[i]), l = Math.hypot(...d); window.__still = { pose: { pos: p.pos, dir: d.map((v) => v / l), fov: p.fov }, ev: 0 }; } });
  window.__off = {}; window.__hand = true;   // the hub's own loop draws nothing from here on
  let THREE = null, TSL = null;   // three, the very copy the hub runs on: for a glass made plain and for the cost planted on the card
  try { THREE = await import('/app/vendor/three/build/three.webgpu.js'); TSL = await import('/app/vendor/three/build/three.tsl.js'); } catch (e) { THREE = TSL = null; }
  const pool = () => R.backend && R.backend.timestampQueryPool && R.backend.timestampQueryPool.render;
  const clock = !!(R.backend && R.backend.trackTimestamp && typeof R.resolveTimestampsAsync === 'function');
  // every pass since the last reading, summed: three's own answer is one frame's by its own count of frames, which a frame taken by hand need not match
  const cardMs = async () => { if (!clock) return null; await R.resolveTimestampsAsync('render'); const p = pool(); if (!p || !p.timestamps) return null; let s = 0; for (const d of p.timestamps.values()) s += d; return s; };
  const busy = (ms) => { const t = performance.now(); while (performance.now() - t < ms); };
  const look = (p) => { cam.position.set(p.pos[0], p.pos[1], p.pos[2]); cam.lookAt(p.at[0], p.at[1], p.at[2]); if (cam.fov !== p.fov) { cam.fov = p.fov; cam.updateProjectionMatrix(); } };
  const one = S.frame = async () => {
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
  const still = () => window.dispatchEvent(new Event('pointermove'));   // the idle cameras stay away
  // n pairs, each a frame with the thing off and a frame with it on, the first of the two drawn by chance; the first `warm` pairs are thrown away
  const pairs = async ({ n, warm }, on, off) => {
    const of = () => ({ script: [], card: [], whole: [], draws: 0, triangles: 0 }), A = of(), B = of(); still();
    try { for (let k = 0; k < warm + n; k++) for (const b of Math.random() < 0.5 ? [true, false] : [false, true]) {
      if (b) on(); else off();
      const f = await one(), T = b ? B : A; if (k < warm) continue;
      T.script.push(f.script); if (f.card !== null) T.card.push(f.card); T.whole.push(f.whole); T.draws = f.draws; T.triangles = f.tris; } } finally { off(); }
    return { ...B, base: A };
  };
  // the camera to a place, and frames drawn there until the areas have stopped changing their near and far versions
  const sides = () => { const i = D.areas && D.areas.info ? D.areas.info() : null; return i ? Object.entries(i.areas).map(([n, a]) => n + ':' + (a.side || '-')).join(' ') : ''; };
  S.go = async (pose, limit) => {
    S.pose = pose; const end = performance.now() + limit; let was = null, same = 0;
    while (performance.now() < end) {
      still(); for (let k = 0; k < 12; k++) await one();
      if (D.areas && D.areas.settled) await Promise.race([D.areas.settled(), new Promise((r) => setTimeout(r, 5000))]);
      const now = sides(), calm = !(D.shade && D.shade.busy && D.shade.busy()); same = calm && now === was ? same + 1 : 0; was = now;
      if (same >= 3) return { settled: true, sides: now };
    }
    return { settled: false, sides: was || '' };
  };

  // ---- the switches: make() gives { n, bytes, on(), off(), end() }, or nothing when the thing is not in this hub ----
  const named = (re) => { const hit = []; W.scene.traverse((o) => { if (o.name && re.test(o.name)) hit.push(o); }); return hit.filter((o) => { for (let p = o.parent; p; p = p.parent) if (hit.includes(p)) return false; return true; }); };
  const bytesOf = (objs) => { const seen = new Set(); let b = 0; const add = (a) => { const arr = a && a.array; if (arr && !seen.has(arr)) { seen.add(arr); b += arr.byteLength; } };
    for (const o of objs) o.traverse((m) => { const g = m.geometry; if (g) { for (const k in g.attributes) add(g.attributes[k]); add(g.index); } add(m.instanceMatrix); }); return b; };
  // hidden: the thing itself not visible, and every part of it out of the camera's layer, since the world shows and hides some parts again each frame
  const hide = (re) => () => { const objs = named(re); if (!objs.length) return null; const parts = [], shown = objs.map((o) => o.visible);
    for (const o of objs) o.traverse((m) => parts.push([m, m.layers.mask]));
    return { n: objs.length, bytes: bytesOf(objs), on: () => { for (const o of objs) o.visible = false; for (const [m] of parts) m.layers.mask = 0; }, off: () => { objs.forEach((o, k) => { o.visible = shown[k]; }); for (const [m, l] of parts) m.layers.mask = l; } }; };
  // made plain: the same shapes, moved the same way, in one flat colour
  const plain = (re, mat) => () => { if (!THREE || !TSL) return null; const swaps = [], made = new Map();
    for (const o of named(re)) o.traverse((m) => { const was = m.material; if (!was || Array.isArray(was) || !mat.test(was.name || '')) return;
      let p = made.get(was); if (!p) { p = new THREE.MeshBasicNodeMaterial({ side: was.side, transparent: was.transparent, depthWrite: was.depthWrite }); p.positionNode = was.positionNode || null; p.vertexNode = was.vertexNode || null; p.colorNode = TSL.vec3(0.45, 0.47, 0.5); p.setupEnvironment = () => null; made.set(was, p); }
      swaps.push([m, was, p]); });
    if (!swaps.length) return null;
    return { n: swaps.length, bytes: 0, on: () => { for (const [m, , p] of swaps) m.material = p; }, off: () => { for (const [m, was] of swaps) m.material = was; }, end: () => { for (const p of made.values()) p.dispose(); } }; };
  const flag = (set) => ({ n: 1, bytes: 0, on: () => set(true), off: () => set(false) });
  const SW = [], add = (id, what, make, why = 'nothing by that name in the scene') => SW.push({ id, what, make, why });
  add('mirror', 'the mirror under the cars', () => (served.includes('mirror') && W.mirror ? flag((b) => { window.__off.mirror = b; }) : null), 'this hub has no such mirror, or not the line that draws it');
  add('reflections', 'the screen reflections', () => { const p = W.ssr && W.ssr.pass; return p && typeof p.updateBefore === 'function' ? flag((b) => { if (b) p.updateBefore = () => {}; else delete p.updateBefore; }) : null; }, 'this hub has no such pass');
  add('garden', 'plants: the hub\'s own garden', hide(/^hub-garden$/));
  add('wild', 'plants: the desert\'s', hide(/^wild-(?!stone|pebble|shade)/));
  add('land', 'the land', hide(/^desert-land$/));
  add('shade', 'shadows: the dark sheets laid under things', hide(/(^|-)(shade|shadow)(-|$)/));
  add('cars', 'the cars', () => { const objs = [], parts = []; W.scene.traverse((o) => { if (o.isGroup && 'assembly' in o.userData && o.parent) objs.push(o); }); if (!objs.length) return null; for (const o of objs) o.traverse((m) => parts.push([m, m.layers.mask]));
    return { n: objs.length, bytes: bytesOf(objs), on: () => { for (const [m] of parts) m.layers.mask = 0; }, off: () => { for (const [m, l] of parts) m.layers.mask = l; } }; }, 'no car in the scene');
  add('shell', 'the building: walls and floor', hide(/^hub-(shell|floor)$/)); add('roof', 'the building: its roof', hide(/^hub-roof$/));
  add('roads', 'the roads', hide(/^(desert-roads|hub-roads)$/)); add('roadside', 'the roadside: rails, signs, lamps, the Ring', hide(/^(desert-roadside|ring-.*)$/));
  for (const n of (D.areas && D.areas.info && D.areas.info() ? Object.keys(D.areas.info().areas) : [])) add('area-' + n, 'area: ' + n, hide(new RegExp('^area-' + n + '$')));
  add('field-off', 'the mirror field', hide(/^heliostat/));
  add('field-plain', 'the mirror field', plain(/^heliostat/, /^heliostat-(glass|slab)$/), 'its glass could not be made plain');
  add('rows-off', 'the solar farm\'s rows', hide(/^tracker-rows$/));
  add('rows-plain', 'the solar farm\'s rows', plain(/^tracker-rows$/, /^solarfarm-(glass|sheet)/), 'its glass could not be made plain');
  // switches the checkout reads for itself, as window.__off.<name>: each is a row
  if (only) SW.length = 0;
  for (const f of flags) add('flag-' + f, 'the checkout\'s own switch: ' + f, () => flag((b) => { window.__off[f] = b; }));
  S.list = () => SW.map((s) => ({ id: s.id, what: s.what, why: s.why }));

  // ---- the planted costs: a wait in script; on the card a square filled by a long sum, as many times round as the wall clock says makes the size asked ----
  if (THREE && TSL && THREE.QuadMesh) try {
    const { Fn, Loop, float, uniform, uv, sin, vec4 } = TSL, count = uniform(0, 'int'), m = new THREE.MeshBasicNodeMaterial();
    m.colorNode = Fn(() => { const a = float(0).toVar(); Loop(count, ({ i }) => { a.assign(sin(a.add(float(i)).add(uv().x)).mul(0.5).add(0.5)); }); return vec4(a, a, a, 1); })();
    const rt = new THREE.RenderTarget(512, 512), quad = new THREE.QuadMesh(m);
    S.burn = { set: (c) => { count.value = Math.max(0, Math.round(c)); }, draw: () => { const was = R.getRenderTarget(), mrt = R.getMRT(); R.setRenderTarget(rt); R.setMRT(null); try { quad.render(R); } finally { R.setRenderTarget(was); R.setMRT(mrt); } } };
  } catch (e) { S.burn = null; S.noBurn = String((e && e.message) || e); }
  const mid = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
  // how many rounds make `ms` by the wall clock: the whole frame with the square against the whole frame without, in pairs, the middle difference
  S.calibrate = async (ms, n) => {
    if (!S.burn) return null;
    const added = async (c) => { S.burn.set(c); const r = await pairs({ n, warm: 3 }, () => { S.card = true; }, () => { S.card = false; }); return mid(r.whole.map((x, k) => x - r.base.whole[k])); };
    let c = S.count || 4096, d = await added(c);   // at a second place, from the first place's answer
    for (let k = 0; k < 10 && d < ms / 3; k++) { c *= 4; d = await added(c); }
    for (let k = 0; k < 4 && Math.abs(d - ms) > 0.05 * ms; k++) { c = Math.max(1, Math.round(c * ms / Math.max(d, ms / 20))); d = await added(c); }
    S.count = c; return { rounds: c, wall: d };
  };
  /** One row: the thing's frames and, pair by pair, the frames with nothing off. Nothing back when the thing is not there. */
  S.row = async (id, { n, warm, ms }) => {
    let s = null;
    if (id === 'nothing') s = flag(() => {});
    else if (id === 'planted-script') s = flag((b) => { S.script = b ? ms : 0; });
    else if (id === 'planted-card') s = S.burn && S.count ? (S.burn.set(S.count), flag((b) => { S.card = b; })) : null;
    else s = SW.find((x) => x.id === id).make();
    if (!s) return null;
    try { return { ...(await pairs({ n, warm }, s.on, s.off)), things: s.n, bytes: s.bytes }; } finally { if (s.end) s.end(); }
  };
  return { clock, three: !!THREE, burn: !!S.burn, noBurn: S.noBurn || null };
}

const UNCAPPED = ['--disable-gpu-vsync', '--disable-frame-rate-limit', '--enable-webgpu-developer-features'];   // the last: the card's clock unrounded
const list = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);

/** The hub open and ready for frames by hand: { hub, page, how }, or { missing } when a line the opening needs is not in this hub. */
async function open(root, inputs, patches) {
  const [w, h] = inputs.window.split('x').map(Number);
  const hub = await openHub({ root, ac: inputs['cars-from'], cars: Number(inputs.cars), carDraws: Number(inputs['car-draws'] || 1), px: [w, h], scale: Number(inputs.scale), date: inputs.clock, hold: true, still: false, inject: 'window.__T180_WORLD_TIMING__ = true;',
    flags: inputs.rate === 'uncapped' ? UNCAPPED : [], patches: [...SERVED, ...patches] });
  try {
    const applied = hub.applied();
    if (patches.some((p) => !applied.includes(p.id))) { await hub.close(); return { missing: 'this hub has no such line to change' }; }
    await hub.page.evaluate(async () => { const W = window.__W, D = window.__desert; await Promise.all([W.sharpDone, W.looksWarm]); if (D && D.areas && D.areas.settled) await D.areas.settled(); });
    return { hub, page: hub.page, how: await hub.page.evaluate(install, { served: applied, flags: list(inputs.flags || ''), only: inputs['flags-only'] === 'yes' }) };
  } catch (e) { await hub.close(); throw e; }
}

/** The whole sheet of one checkout, raw: at each place every switch of the page as it ships, then each thing that needs an opening of its own beside it. */
async function sheet(root, { inputs, log }) {
  const ids = list(inputs.places), n = Number(inputs.frames), plant = Number(inputs.plant), limit = Number(inputs['settle-seconds']) * 1000;
  for (const p of ids) if (!PLACES[p]) throw Object.assign(new Error('places are ' + Object.keys(PLACES).join(', ') + ', with commas'), { refused: true });
  const main = await open(root, inputs, []), places = [], later = [], errors = [];
  try {
    const { page, how } = main;
    if (!how.clock) log('note: the card\'s own clock could not be read here, so its column is empty');
    for (const pid of ids) {
      const P = PLACES[pid], rows = [], missing = [], at = await page.evaluate((pose, ms) => window.__sheet.go(pose, ms), P.pose, limit);
      const take = async (id, what, more = {}) => { const r = await page.evaluate((x, o) => window.__sheet.row(x, o), id, { n, warm: WARM, ms: plant }); if (r) rows.push({ id, what, ...more, ...r }); return !!r; };
      await take('nothing', 'nothing');
      if (plant) {   // first, before any row of the table is taken: a sheet that cannot show these says nothing by the rest
        const cal = how.burn ? await page.evaluate((ms, f) => window.__sheet.calibrate(ms, f), plant, Math.min(n, 16)) : null;
        if (cal) log(`  the cost planted on the card at ${P.what}: ${cal.rounds} rounds of its sum, ${cal.wall.toFixed(2)} ms by the wall clock`);
        for (const [kind, name] of [['script', 'a cost planted in script'], ['card', 'a cost planted on the card']])
          if (!(await take('planted-' + kind, name, { kind: 'planted', ...(kind === 'card' && cal ? { rounds: cal.rounds, wall: +cal.wall.toFixed(2) } : {}) }))) missing.push({ id: 'planted-' + kind, what: name, why: how.noBurn || 'this hub gives no way to draw it' });
        await take('nothing', 'nothing');
      }
      let k = 0;
      for (const s of await page.evaluate(() => window.__sheet.list())) {
        if (await take(s.id, s.what)) { if (++k % EVERY === 0) await take('nothing', 'nothing'); }
        else if (!missing.some((m) => m.id === s.id.replace(/-plain$/, '-off'))) missing.push({ id: s.id, what: s.what, why: s.why });   // a thing that is not there is said once, not again for its glass
      }
      if (k % EVERY) await take('nothing', 'nothing');
      places.push({ id: pid, what: P.what, settled: at.settled, sides: at.sides, rows, missing });
      log(`  ${P.what}: ${rows.length} rows${missing.length ? ', ' + missing.length + ' not there' : ''}${at.settled ? '' : ' (the areas were still changing when the time to settle ran out)'}`);
    }
    // a thing left out as the page is built: a second browser beside the first, the camera of both at the place, a frame of one and a frame of the other in pairs
    for (const o of inputs.openings === 'no' ? [] : OPENINGS) {
      const other = await open(root, inputs, o.patches);
      if (other.missing) { later.push({ id: o.id, what: o.what, missing: other.missing }); continue; }
      try {
        for (const pl of places) {
          const pose = PLACES[pl.id].pose, go = (pg) => pg.evaluate((p, ms) => window.__sheet.go(p, ms), pose, limit), frame = (pg) => pg.evaluate(() => window.__sheet.frame());
          await go(page); await go(other.page);
          const of = () => ({ script: [], card: [], whole: [], draws: 0, triangles: 0 }), A = of(), B = of();
          for (let k = 0; k < WARM + n; k++) for (const b of Math.random() < 0.5 ? [true, false] : [false, true]) {
            const f = await frame(b ? other.page : page), T = b ? B : A; if (k < WARM) continue;
            T.script.push(f.script); if (f.card !== null) T.card.push(f.card); T.whole.push(f.whole); T.draws = f.draws; T.triangles = f.tris; }
          pl.rows.push({ id: o.id, what: o.what, opening: true, ...B, base: A, bytes: 0 });
        }
        errors.push(...other.hub.errors);
      } finally { await other.hub.close(); }
      log(`  ${o.what}: a second opening beside the first, at ${places.length} place${places.length === 1 ? '' : 's'}`);
    }
    errors.push(...main.hub.errors);
    return { plant, clock: !!how.clock, cars: main.hub.world.n, openings: [{ id: 'main', what: 'as it ships', places, errors: errors.filter((e) => !/^warn/.test(e)) }, ...later] };
  } finally { await main.hub.close(); }
}
module.exports = { sheet, open, own, PLACES };

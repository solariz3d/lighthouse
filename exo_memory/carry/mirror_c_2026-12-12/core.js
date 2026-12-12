// L337 A (scratch): the CORE a theme plugs into, as P's theme plan sketches it (plan_hub_themes_2026-12-12.md section 2). It is the hub world's shared half
// cut down to what the Reflection Point prototype needs: the renderer, the cars read from the player's AC folder (world.js's own reader, materials and
// textures, taken word for word where it could be), one slot record a car with its turn group, the frame loop, and the measuring surface B (E's L327
// bench shape: time, sustain). Everything a theme owns is in reflection.js behind build(). No product file.
import * as THREE from '/app/vendor/three/build/three.webgpu.js';
import * as TSL from '/app/vendor/three/build/three.tsl.js';
import { RectAreaLightTexturesLib } from '/app/vendor/three/addons/lights/RectAreaLightTexturesLib.js';
import '/app/home/world/kn5car.js';
import { build } from './reflection.js';

window.__T180_WORLD_TIMING__ = true;
const B = window.B = { err: [], THREE, TSL };
window.addEventListener('error', (e) => B.err.push(String(e.message)));
const Q = new URLSearchParams(location.search);
const { skinOverrides } = window.T180WorldKn5;
const TURN_BASE = 0.36;   // the hub's slow turn, rad/s (world.js TURN.BASE)

// ---- world.js's texture and material code (bb49977 :83-125), unchanged in behaviour ----
const BC_FORMAT = { bc1: THREE.RGBA_S3TC_DXT1_Format, bc2: THREE.RGBA_S3TC_DXT3_Format, bc3: THREE.RGBA_S3TC_DXT5_Format, bc7: THREE.RGBA_BPTC_Format };
const finish = (t, srgb) => { t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true; return t; };
function texFromPlan(p, srgb) {
  let t;
  if (p.upload === 'compressed') {
    t = new THREE.CompressedTexture(p.mips.map((m) => ({ data: m.data, width: m.width, height: m.height })), p.mips[0].width, p.mips[0].height, BC_FORMAT[p.format]);
    t.generateMipmaps = false; t.minFilter = p.mips.length > 1 ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  } else { const m = p.mips[0]; t = new THREE.DataTexture(m.data, m.width, m.height, THREE.RGBAFormat, THREE.UnsignedByteType); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; }
  return finish(t, srgb);
}
async function texFromImage(bytes, srgb) { const img = await createImageBitmap(new Blob([bytes]), { imageOrientation: 'none' }); const t = new THREE.Texture(img); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return finish(t, srgb); }
const isDds = (b) => b.length >= 4 && b[0] === 0x44 && b[1] === 0x44 && b[2] === 0x53 && b[3] === 0x20;
const propA = (m, name) => { const p = m.props.find((x) => x.name === name); return p ? p.a[0] : 0; };
const sampler = (m, name) => { const s = m.samplers.find((x) => x.name === name); return s ? s.texture : null; };
function pbrFor(m, tex) {
  const exp = propA(m, 'ksSpecularEXP') || 1, rough = Math.min(1, Math.max(0.04, Math.sqrt(2 / (exp + 2))));
  const p = { color: 0xffffff, roughness: rough, metalness: 0, side: THREE.FrontSide };
  const d = sampler(m, 'txDiffuse'), map = d && tex(d, true); if (map) p.map = map;
  const n = sampler(m, 'txNormal'), nrm = n && !/7F7FFF/i.test(n) && tex(n, false); if (nrm) p.normalMap = nrm;
  if (/MultiMap/.test(m.shader)) Object.assign(p, { roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.04 });
  else if (/Reflection/.test(m.shader) && propA(m, 'fresnelMaxLevel') >= 1) Object.assign(p, { metalness: propA(m, 'ksSpecular') >= 0.9 ? 1 : 0.85, roughness: Math.min(rough, 0.3) });
  if (m.shader === 'ksTyres') p.roughness = 0.88;
  if (m.name === 'mirror') Object.assign(p, { metalness: 1, roughness: 0.02, map: null });
  if (m.alphaBlend) Object.assign(p, { transparent: true, depthWrite: false, roughness: 0.05 });
  if (m.alphaTested) Object.assign(p, { alphaTest: 0.5 });
  return new THREE.MeshPhysicalMaterial(p);
}

(async () => {
  const list = await (await fetch('/ac/cars')).json();
  const invoke = async (cmd, args) => { const r = await fetch(`/ac/${cmd}?path=${encodeURIComponent(args.path)}`); if (!r.ok) throw new Error(await r.text()); return cmd === 'world_read' ? r.arrayBuffer() : r.json(); };
  // the cars this page shows: ?cars=a,b,c (ids without the ma_t180_ head), in that order; by default three
  const want = (Q.get('cars') || 'typee,gigerbon,hangul').split(',').map((s) => `ma_t180_${s}`);
  const cars = want.map((id) => list.list.find((c) => c.id === id)).filter(Boolean), N = cars.length;
  if (!N) throw new Error('no car of the list was found');

  const host = document.getElementById('slot'), canvas = document.createElement('canvas'); canvas.style.cssText = 'display:block;width:100%;height:100%'; host.append(canvas);
  const renderer = new THREE.WebGPURenderer({ canvas, antialias: false, powerPreference: 'high-performance', trackTimestamp: true });
  const ratio = Math.min(devicePixelRatio || 1, 1.5);   // L325: the display's ratio, capped at 1.5
  renderer.setPixelRatio(ratio);
  await renderer.init();
  const bc = (() => { try { return renderer.hasFeature('texture-compression-bc'); } catch (e) { return false; } })();
  THREE.RectAreaLightNode.setLTC(RectAreaLightTexturesLib.init());
  const done = () => (renderer.backend.device ? renderer.backend.device.queue.onSubmittedWorkDone() : Promise.resolve());
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 12000);

  // ---- the theme ----
  const theme = await build({ THREE, TSL, renderer, scene, camera, cars, N, look: Q.get('look') || 'reflection', query: Q });
  B.theme = theme;

  // ---- the cars: world.js's reader (worker parse, DDS plans, a skin's overrides) ----
  const worker = new Worker('/app/home/world/parse-worker.js'), asks = new Map(); let askId = 0;
  worker.onmessage = (e) => { const a = asks.get(e.data.id); if (!a) return; asks.delete(e.data.id); if (e.data.ok) a.res(e.data); else a.rej(new Error(e.data.message)); };
  const parse = (kind, buf) => new Promise((res, rej) => { const id = ++askId; asks.set(id, { res, rej }); worker.postMessage({ id, kind, bytes: buf, bc }, [buf]); });
  const carDir = (id) => `${list.acRoot}\\content\\cars\\${id}`;
  async function loadCar(car) {
    const listing = await invoke('world_car', { path: carDir(car.id) });
    const parsed = (await parse('car', await invoke('world_read', { path: listing.kn5 }))).car;
    const byName = new Map(parsed.textures.map((x) => [x.name.toLowerCase(), x])), mine = new Map(), waits = [];
    const kn5Tex = (name, srgb) => { const key = name.toLowerCase() + (srgb ? '|s' : '|l'); if (mine.has(key)) return; const x = byName.get(name.toLowerCase()); if (!x) return; mine.set(key, null);
      if (x.plan) mine.set(key, texFromPlan(x.plan, srgb)); else waits.push(texFromImage(x.bytes, srgb).then((tx) => { mine.set(key, tx); })); };
    for (const m of parsed.materials) for (const s of m.samplers) if (s.texture) kn5Tex(s.texture, s.name === 'txDiffuse');
    await Promise.all(waits);
    const used = new Set(parsed.materials.flatMap((m) => m.samplers.map((s) => s.texture.toLowerCase())));
    const skinId = car.skins[0] && car.skins[0].id, over = skinOverrides((skinId && listing.skins[skinId]) || [], used), local = new Map(), pend = [];
    const tex = (name, srgb) => {
      const lower = name.toLowerCase(), key = lower + (srgb ? '|s' : '|l');
      if (!over.has(lower)) return mine.get(key) || null;
      if (!local.has(key)) { local.set(key, new THREE.Texture()); pend.push((async () => { const buf = await invoke('world_read', { path: over.get(lower) }), b = new Uint8Array(buf);
        local.set(key, isDds(b) ? texFromPlan((await parse('tex', buf)).plan, srgb) : await texFromImage(b, srgb)); })()); }
      return local.get(key);
    };
    parsed.materials.forEach((m) => { for (const s of m.samplers) if (s.texture) tex(s.texture, s.name === 'txDiffuse'); });
    await Promise.all(pend);
    const materials = parsed.materials.map((m) => pbrFor(m, tex));
    const group = new THREE.Group(); let tris = 0;
    for (const g of parsed.groups) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(g.positions, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(g.normals, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(g.uvs, 2));
      geo.setIndex(new THREE.BufferAttribute(g.indices, 1)); tris += g.indices.length / 3;
      const mesh = new THREE.Mesh(geo, materials[g.material] || new THREE.MeshStandardMaterial({ color: 0x050505 })); group.add(mesh);
    }
    const lo = parsed.bounds ? parsed.bounds.lo : [-1, 0, -2], hi = parsed.bounds ? parsed.bounds.hi : [1, 1, 2];
    group.position.set(-(lo[0] + hi[0]) / 2, -lo[1] + theme.standHeight, -(lo[2] + hi[2]) / 2);   // the plan's "has to move" 1: the theme gives the stand height
    return { group, tris, half: [(hi[0] - lo[0]) / 2, (hi[2] - lo[2]) / 2], height: hi[1] - lo[1] };
  }

  // ---- the slots: the core makes the record and its turn group; the theme gives the frame and dresses it ----
  const slots = [];
  for (let i = 0; i < N; i++) {
    const f = theme.frameOf(i), sg = new THREE.Group(); sg.position.set(f.x, 0, f.z); sg.rotation.y = f.rotY; scene.add(sg); sg.updateMatrixWorld(true);
    const turn = new THREE.Group(); sg.add(turn);
    const sl = { i, sg, turn, car: cars[i], placed: null, angle: 0, model: null }; slots.push(sl);
    theme.dress(sl);
  }
  let chosen = Math.max(0, cars.findIndex((c) => c.id === `ma_t180_${Q.get('car') || ''}`)); if (chosen < 0) chosen = 0;
  if (Q.has('piece')) chosen = Math.min(N - 1, +Q.get('piece') || 0);

  // ---- the frame: one scene pass, the theme's post chain over it ----
  const pp = new THREE.RenderPipeline(renderer);
  const scenePass = TSL.pass(scene, camera);
  pp.outputNode = theme.post(scenePass, pp);
  const size = () => { const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); B.size = [w, h]; };
  size(); new ResizeObserver(size).observe(host);
  const render = () => pp.render();

  // ---- load: the chosen car first, then the rest; each handed to the theme (the hook the plan's shape lacks: the theme needs the car's own meshes) ----
  const place = async (sl) => { const model = await loadCar(sl.car); sl.model = model; sl.turn.add(model.group); sl.placed = model.group; await theme.wear(sl, model); };
  await place(slots[chosen]);
  theme.flight.cut(chosen); theme.lights.arrive(chosen, true);
  const tick = (dt) => {
    const sl = slots[theme.flight.at()]; if (sl && !B.hold) sl.angle += TURN_BASE * dt;
    for (const s of slots) s.turn.rotation.y = s.angle;
    const f = theme.flight.tick(dt); camera.position.copy(f.pose.position); camera.lookAt(f.pose.target); if (camera.fov !== f.fov) { camera.fov = f.fov; camera.updateProjectionMatrix(); }
    theme.tick(dt, camera);
  };
  tick(0); await theme.warm(); render(); await done();
  B.firstFrameMs = +performance.now().toFixed(0);
  B.restDone = (async () => { for (const sl of slots) if (!sl.placed) { await place(sl); await new Promise((r) => setTimeout(r, 0)); } await theme.warm(); })();

  // ---- the measuring surface (E's L327 bench shape) ----
  const gpuMs = async () => { const v = await renderer.resolveTimestampsAsync('render'); return typeof v === 'number' ? v : NaN; };
  const frame = (dt) => new Promise((res) => requestAnimationFrame(async () => { const t0 = performance.now(); tick(dt); render(); await done(); const ms = performance.now() - t0; res([ms, await gpuMs()]); }));
  const stat = (a) => { a = a.filter((x) => Number.isFinite(x)); if (!a.length) return null; const s = [...a].sort((x, y) => x - y), p = (k) => s[Math.min(s.length - 1, Math.floor(k * s.length))]; return { n: s.length, p50: +p(0.5).toFixed(2), p95: +p(0.95).toFixed(2), max: +s[s.length - 1].toFixed(2), mean: +(s.reduce((x, y) => x + y, 0) / s.length).toFixed(2) }; };
  Object.assign(B, { renderer, scene, camera, slots, tick, render, done, frame, pp, scenePass, chosen: () => theme.flight.at(),
    go: (i) => { theme.lights.depart(theme.flight.at()); theme.flight.go(i, theme.flight.at()); },
    moving: () => theme.flight.moving(),
    settle: async () => { await B.restDone; await new Promise((r) => setTimeout(r, 800)); },
    stats: () => { let tris = 0, draws = 0; scene.traverse((o) => { if ((o.isMesh || o.isInstancedMesh) && o.visible) { let v = true; for (let p = o.parent; p; p = p.parent) if (!p.visible) v = false; if (!v) return; draws++; const n = o.geometry.index ? o.geometry.index.count / 3 : o.geometry.attributes.position.count / 3; tris += n * (o.isInstancedMesh ? o.count : 1); } }); return { draws, tris: Math.round(tris), canvas: [canvas.width, canvas.height], ratio }; },
    // at rest: the chosen car turning, the world's slow time running
    time: async ({ frames = 300 } = {}) => { for (let i = 0; i < 60; i++) await frame(1 / 144); const a = [], g = []; for (let i = 0; i < frames; i++) { const [x, y] = await frame(1 / 144); a.push(x); g.push(y); } return { rest: stat(a), restGpu: stat(g), stats: B.stats() }; },
    sustain: ({ hz = 240, ms = 9000, moving = false } = {}) => new Promise((res) => {
      const period = 1000 / hz, t0 = performance.now(); let due = t0, last = t0, n = 0, dir = 1; const home = theme.flight.at();
      const step = () => { const now = performance.now();
        if (now - t0 >= ms) return res({ hz, ms, moving, frames: n, fps: +(n / ((now - t0) / 1000)).toFixed(1) });
        if (now >= due - 0.2) { const dt = Math.min(0.1, (now - last) / 1000); last = now; n++; due = Math.max(due + period, now);
          if (moving && !theme.flight.moving()) { B.go((home + (dir > 0 ? 1 : 0)) % N); dir = -dir; }
          tick(dt); render(); }
        ch.port2.postMessage(0); };
      const ch = new MessageChannel(); ch.port1.onmessage = step; step(); }),
    // a settled still: the car held at one angle, the world's time held at t
    still: async (angle = 0.6, t = null) => { B.hold = true; slots[theme.flight.at()].angle = angle; if (t !== null) theme.setTime(t); for (let i = 0; i < 6; i++) await frame(0); },
  });
  B.isReady = true;
})().catch((e) => { B.err.push(String((e && e.stack) || e)); B.failed = true; console.error(e); });

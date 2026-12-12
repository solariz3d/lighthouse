// C L338 copy of E's L327 bench page (E's files untouched): adds the scale and nomask query switches.
// E L327 bench page (scratch; built from A's L325 page.js, A's files untouched): the tree's real world.js (patched in scratch only to expose its
// passes as W.E and to take the pixel ratio from window.__E_L327_RATIO__), a stand-in home, invoke answered by the server as world.rs does.
// Each figure is the L319 timing table's: one frame = rAF callback start -> W.tick(dt); W.render(); await W.done() (the GPU's work done), plus the
// GPU's own time for that frame from WebGPU timestamp queries (renderer.resolveTimestampsAsync('render'), three's trackTimestamp, on when timing).
'use strict';
window.__T180_WORLD_TIMING__ = true;
const q = new URLSearchParams(location.search);
window.__E_L327_RATIO__ = +(q.get('ratio') || 1);
window.__L338_SCALE__ = +(q.get('scale') || 0); window.__L338_NOMASK__ = q.has('nomask'); window.__L338_FLOORLIT__ = q.has('floorlit');   // C L338: the SSR variants (the meas tree reads them)
const B = window.B = { log: [], err: [] };
window.addEventListener('error', (e) => B.err.push(String(e.message)));
(async () => {
  const cars = await (await fetch('/ac/cars')).json();
  const chosen = q.get('car') || cars.list[0].id;
  let state = { scan: { status: 'done', acRoot: cars.acRoot }, cars: cars.list, choice: { car: chosen, skin: q.get('skin') || cars.list.find((c) => c.id === chosen).skins[0].id } };
  const subs = new Set();
  const home = { get state() { return state; }, subscribe: (f) => { subs.add(f); return () => subs.delete(f); },
    selectCar: (id) => { const c = state.cars.find((x) => x.id === id); state = { ...state, choice: { car: id, skin: c.skins[0] ? c.skins[0].id : null } }; for (const f of [...subs]) f(state); } };
  const invoke = async (cmd, args) => {
    const r = await fetch(`/ac/${cmd}?path=${encodeURIComponent(args.path)}`);
    if (!r.ok) throw new Error(await r.text());
    return cmd === 'world_read' ? r.arrayBuffer() : r.json();
  };
  B.THREE = await import('/app/vendor/three/build/three.webgpu.js');
  B.TSL = await import('/app/vendor/three/build/three.tsl.js');
  if (q.has('smaa')) B.SMAA = await import('/app/vendor/three/addons/tsl/display/SMAANode.js');   // L334: a tree whose world wraps its output in SMAA (A's L331 ?smaa)
  await import(`/app/home/world/world.js`);
  await customElements.whenDefined('t180-world');
  const world = document.createElement('t180-world');
  document.getElementById('slot').append(world);
  B.world = world;
  await world.connect({ home, invoke, active: () => false });
  B.isReady = true;
})().catch((e) => { B.err.push(String(e && e.stack || e)); B.failed = true; });

// ---- the switches: each one takes a piece out of the frame, as a tier would ----
B.apply = (offs) => {
  const W = B.world.W, E = W.E, T = B.THREE, { vec3, vec4, float } = B.TSL, done = [];
  const carMeshes = () => E.slots.filter((s) => s.placed).flatMap((s) => s.placed.children);
  for (const k of offs) {
    if (k === 'ssr') {   // (L334) where the world wrapped its output in SMAA with the transform inside (A's ?smaa: outputColorTransform false), keep that wrapper
      const plain = vec4(E.col.rgb.mul(E.reflT.g), E.col.a);
      E.pp.outputNode = E.pp.outputColorTransform === false && B.SMAA ? B.SMAA.smaa(B.TSL.renderOutput(plain)) : plain; E.pp.needsUpdate = true; }
    else if (k === 'rect') { E.rig.removeFromParent(); }
    else if (k === 'floor') {   // the baked floor light (sky tile + pool) replaced by one constant: no texture reads, no per-pixel slot maths
      E.groundMat.emissiveNode = vec3(0.02, 0.02, 0.024); E.groundMat.needsUpdate = true;
      for (const s of E.slots) { const m = s.turn.children[0].material; m.emissiveNode = E.deckAlbedo.mul(0.5); m.needsUpdate = true; }
    } else if (k === 'skins') {   // every car material without its pictures (diffuse and normal): the skins' and the kn5's textures not sampled
      const seen = new Set(); for (const m of carMeshes()) { const mt = m.material; if (!mt || seen.has(mt)) continue; seen.add(mt); mt.map = null; mt.normalMap = null; mt.needsUpdate = true; }
    } else if (k === 'carsplain') {   // every car in one plain standard material: no clearcoat, no physical layers, no textures
      const plain = new T.MeshStandardMaterial({ color: 0x777777, roughness: 0.4, metalness: 0.3 }); for (const m of carMeshes()) m.material = plain;
    } else if (k === 'carshidden') { for (const s of E.slots) if (s.placed) s.placed.visible = false; }
    else if (k === 'farcars') {   // only the chosen car and one either side drawn: the far side of the ring hidden
      const n = W.n, c = W.chosen(); for (const s of E.slots) { const d = Math.abs(s.i - c) % n; if (Math.min(d, n - d) > 1 && s.placed) s.placed.visible = false; }
    } else if (k === 'ringlights' || k === 'bladelights' || k === 'barlights') {   // one kind of the rig's area lights removed (rig order: 2 bars, 2 blades, 4 ring quads)
      const idx = { barlights: [0, 1], bladelights: [2, 3], ringlights: [4, 5, 6, 7] }[k], kids = [...E.rig.children]; for (const i of idx) kids[i].removeFromParent();
    } else if (k === 'litnear') {   // the area lights reach only the chosen car and its deck: every other material gets an empty lights node
      const { lights } = B.TSL, none = lights([]), c = W.chosen(), keep = new Set();
      const sl = E.slots[c]; if (sl.placed) for (const m of sl.placed.children) keep.add(m.material); keep.add(sl.turn.children[0].material);
      const all = new Set(); W.scene.traverse((o) => { if (o.isMesh && o.material) all.add(o.material); });
      let n = 0; for (const m of all) if (!keep.has(m)) { m.lightsNode = none; m.needsUpdate = true; n++; } B.litnearCount = n;
    } else throw new Error(`no switch ${k}`);
    done.push(k);
  }
  return done;
};

const gpuMs = async () => { const v = await B.world.W.renderer.resolveTimestampsAsync('render'); return typeof v === 'number' ? v : NaN; };
const frame = (dt) => new Promise((res) => requestAnimationFrame(async () => { const W = B.world.W, t0 = performance.now(); W.tick(dt); W.render(); await W.done(); const ms = performance.now() - t0; res([ms, await gpuMs()]); }));
const stat = (a) => { a = a.filter((x) => Number.isFinite(x)); if (!a.length) return null; const s = [...a].sort((x, y) => x - y), p = (k) => s[Math.min(s.length - 1, Math.floor(k * s.length))]; return { n: s.length, p50: +p(0.5).toFixed(2), p95: +p(0.95).toFixed(2), max: +s[s.length - 1].toFixed(2), mean: +(s.reduce((x, y) => x + y, 0) / s.length).toFixed(2) }; };
B.settle = async () => { const W = B.world.W; await W.restDone; await W.looksWarm; await new Promise((r) => setTimeout(r, 1500)); };
B.time = async ({ turnFrames = 300, moves = 4 } = {}) => {
  const W = B.world.W, cv = B.world.querySelector('canvas');
  for (let i = 0; i < 60; i++) await frame(1 / 144);   // warm: the switches' recompiles land here
  const turn = [], tg = []; for (let i = 0; i < turnFrames; i++) { const [a, g] = await frame(1 / 144); turn.push(a); tg.push(g); }
  const glide = [], gg = []; const start = W.chosen();
  for (let m = 1; m <= moves; m++) { W.go((start + m) % W.n); let k = 0; do { const [a, g] = await frame(1 / 144); glide.push(a); gg.push(g); } while (W.moving() && ++k < 2000); }
  W.go(start); { let k = 0; do { await frame(1 / 144); } while (W.moving() && ++k < 2000); }
  return { dpr: devicePixelRatio, ratio: window.__E_L327_RATIO__, css: W.size, canvas: [cv.width, cv.height], ssrScale: W.E.ssrPass.resolutionScale,
    turning: stat(turn), turningGpu: stat(tg), glide: stat(glide), glideGpu: stat(gg), stats: W.stats() };
};
// sustained: the app's own loop shape (tick + render each frame, no wait on the GPU), paced at hz, for ms; moving = glides back and forth throughout
B.sustain = ({ hz = 240, ms = 9000, moving = false } = {}) => new Promise((res) => {
  // paced by a MessageChannel spin, not rAF (headless Chrome's rAF runs at 60 Hz) and not setTimeout (clamped to 4 ms when nested): each frame is due period ms after the last one was due
  const W = B.world.W, period = 1000 / hz, t0 = performance.now(); let due = t0, last = t0, n = 0, start = W.chosen(), dir = 1;
  const step = () => {
    const now = performance.now();
    if (now - t0 >= ms) return res({ hz, ms, moving, frames: n, fps: +(n / ((now - t0) / 1000)).toFixed(1) });
    if (now >= due - 0.2) {
      const dt = Math.min(0.1, (now - last) / 1000); last = now; n++; due = Math.max(due + period, now);
      if (moving && !W.moving()) { W.go((start + dir + W.n) % W.n); dir = -dir; }
      W.tick(dt); W.render();
    }
    ch.port2.postMessage(0);
  };
  const ch = new MessageChannel(); ch.port1.onmessage = step;
  step();
});

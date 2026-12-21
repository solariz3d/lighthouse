// C L392 bench page (scratch): the tree's real world.js, its default world, a stand-in home (from E's L327 page.js; E's files untouched).
// Counts every render pipeline the GPU device is asked for, by phase: 'load' (the open and the rest), 'open' (frames at the open pose),
// 'turn' (a full circle of the camera's look in 10-degree steps, from where it stands). A sync createRenderPipeline in 'turn' is a pipeline
// built in a frame: the hitch.
'use strict';
const P = window.__PIPES = { phase: 'load', log: [] };
for (const [k, sync] of [['createRenderPipeline', true], ['createRenderPipelineAsync', false]]) {
  const f = GPUDevice.prototype[k];
  GPUDevice.prototype[k] = function (d) { P.log.push({ phase: P.phase, sync, label: d && d.label, t: +performance.now().toFixed(1) }); return f.apply(this, arguments); };
}
const q = new URLSearchParams(location.search);
const B = window.B = { err: [] };
window.addEventListener('error', (e) => B.err.push(String(e.message)));
(async () => {
  const cars = await (await fetch('/ac/cars')).json();
  const chosen = q.get('car') || cars.list[0].id;
  let state = { scan: { status: 'done', acRoot: cars.acRoot }, cars: cars.list, choice: { car: chosen, skin: cars.list.find((c) => c.id === chosen).skins[0].id } };
  const subs = new Set();
  const home = { get state() { return state; }, subscribe: (f) => { subs.add(f); return () => subs.delete(f); },
    selectCar: (id) => { const c = state.cars.find((x) => x.id === id); state = { ...state, choice: { car: id, skin: c.skins[0] ? c.skins[0].id : null } }; for (const f of [...subs]) f(state); } };
  const invoke = async (cmd, args) => {
    const r = await fetch(`/ac/${cmd}?path=${encodeURIComponent(args.path)}`);
    if (!r.ok) throw new Error(await r.text());
    return cmd === 'world_read' ? r.arrayBuffer() : r.json();
  };
  await import('/app/home/world/world.js');
  await customElements.whenDefined('t180-world');
  const world = document.createElement('t180-world');
  document.getElementById('slot').append(world);
  B.world = world;
  await world.connect({ home, invoke, active: () => false });
  B.isReady = true;
})().catch((e) => { B.err.push(String(e && e.stack || e)); B.failed = true; });

B.run = async () => {
  const W = B.world.W, cam = W.camera;
  await W.restDone; await W.looksWarm; await W.sharpDone; await new Promise((r) => setTimeout(r, 1500));
  const frame = (dt) => new Promise((res) => requestAnimationFrame(async () => { W.tick(dt); W.render(); await W.done(); res(); }));
  P.phase = 'open'; for (let i = 0; i < 10; i++) await frame(1 / 60);
  const pos = cam.position.clone(), d = pos.clone(); cam.getWorldDirection(d);
  const yaw0 = Math.atan2(d.z, d.x), pitch = Math.asin(Math.max(-1, Math.min(1, d.y)));
  const pose = { pos: pos.toArray().map((x) => +x.toFixed(2)), yawDeg: +(yaw0 * 180 / Math.PI).toFixed(1), pitchDeg: +(pitch * 180 / Math.PI).toFixed(1), fov: cam.fov, aspect: +cam.aspect.toFixed(3) };
  P.phase = 'turn';
  for (let s = 1; s <= 36; s++) {
    const a = yaw0 + s * Math.PI / 18, c = Math.cos(pitch);
    cam.position.copy(pos); cam.lookAt(pos.x + Math.cos(a) * c, pos.y + Math.sin(pitch), pos.z + Math.sin(a) * c); cam.updateMatrixWorld();
    await new Promise((r) => requestAnimationFrame(r)); W.render(); await W.done();
  }
  const mats = {}; W.scene.traverse((o) => { if (!o.material) return; for (const m of [].concat(o.material)) (mats[m.id] = mats[m.id] || new Set()).add(o.name || o.type); });
  const late = P.log.filter((x) => x.sync && x.phase === 'turn').map((x) => { const id = +String(x.label).split('_').pop(); return { label: x.label, objects: mats[id] ? [...mats[id]].slice(0, 6) : null }; });
  const count = (ph) => ({ sync: P.log.filter((x) => x.phase === ph && x.sync).length, async: P.log.filter((x) => x.phase === ph && !x.sync).length });
  return { pose, load: count('load'), open: count('open'), turn: count('turn'), late, openSync: P.log.filter((x) => x.sync && x.phase === 'open').map((x) => x.label), loadSync: P.log.filter((x) => x.sync && x.phase === 'load').map((x) => x.label),
    steps: W.steps.map((s) => [s.name, s.ms]), wholeMs: W.wholeMs, cars: W.cars, err: B.err };
};

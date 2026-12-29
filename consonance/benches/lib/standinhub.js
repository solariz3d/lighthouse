'use strict';
/* standinhub.js: a tiny stand-in for the T-180 hub, for the checks of the benches that open it: it paints one flat colour made from its camera's place and
 * its clock, answers the few calls the benches make, and turns and idles in a second or two. Its frames can be taken by hand too (window.__hand): then three
 * things in its scene each cost a known time in script or on its card, and its stand-in for three lets a cost be planted on that card. */
const { FRAME } = require('./hubworld.js');
const HUB = {
  'src/export/kn5write.js': 'exports.writeKn5 = () => Buffer.from("car");\n',
  'app/home/controller.js': 'window.T180Home = { createHomeController: () => ({ state: { cars: [{ id: "a" }] }, scan: async () => {}, selectCar() {} }) };\n',
  'app/home/demo.js': 'window.T180HomeDemo = () => ({ invoke: async () => ({}) });\n',
  'app/home/world/idlecam.js': 'export function make(shots, base) {\n  const room = () => 0, ctxNow = () => 0, measuresOf = () => 0, evOf = () => 0, poseOf = (s) => ({ pos: [s.at, 0, 0], dir: [0, 0, 1], fov: 40 });\n' + FRAME + '    return null; };\n  return frame;\n}\n',
  'app/home/world/outside/desert.js': 'export function build(shade) {\n  const group = 1, land = { at: () => 5 }, areas = { settled: async () => { window.__settled = (window.__settled || 0) + 1; }, info: () => ({ areas: { dam: {} }, failed: {} }) };\n  return { group, areas, land, };\n}\n',
  'app/home/world/world.js': `import { make } from './idlecam.js'; import { build } from './outside/desert.js';
build({ busy: () => false }); let clock = new URLSearchParams(location.search).get('solarClock');
const frame = make(Array.from({ length: 12 }, (_, i) => ({ name: 's' + i, at: i })));
customElements.define('t180-world', class extends HTMLElement { async connect() {
  let to = 0, t0 = 0, looks = 0, card = 0;   // a shot lasts four looks, not a time, so a busy machine misses none
  window.addEventListener('pointermove', () => { t0 = 0; }, { capture: true, passive: true });   // as the hub does: input is an event of the window, and there is no call for it
  const at = [0], spin = (ms) => { const t = performance.now(); while (performance.now() - t < ms); };
  // a frame taken by hand: each thing costs [ms in script, ms on the card] while it is shown, so a bench that switches things off has something to find
  const thing = (name, script, onCard) => ({ name, visible: true, parent: null, layers: { mask: 1 }, cost: [script, onCard], traverse(f) { f(this); } }), things = [thing('hub-garden', 3, 0), thing('area-dam', 0, 6), thing('desert-land', 1, 2)];
  const info = { render: { triangles: 1200, drawCalls: 7 } }, stamps = new Map();
  const c = document.createElement('canvas'); c.width = 320; c.height = 180; c.style.width = '100%'; this.append(c); const g = c.getContext('2d'), W = this.W = { n: 14, go: (i) => { to = i; }, idle: { start: () => { t0 = performance.now(); }, state: () => (t0 ? { state: 'run', shot: Math.floor(looks++ / 4) % 12 } : { state: 'wait', shot: 0 }) }, renderer: { info, backend: { trackTimestamp: true, timestampQueryPool: { render: { timestamps: stamps } } }, resolveTimestampsAsync: async () => { stamps.clear(); stamps.set('f', card); }, getRenderTarget: () => null, getMRT: () => null, setRenderTarget() {}, setMRT() {} },
    scene: { traverse: (f) => things.forEach((t) => f(t)) }, restDone: 1, drawnWhole: 1, camera: { matrixWorld: { elements: at }, position: { toArray: () => this.at || [0, 0, 0], set: (x, y, z) => { this.at = [x, y, z]; } }, lookAt() {}, updateProjectionMatrix() {}, fov: 40 }, solar: { info: () => ({}), clock: (d) => { clock = d; } } };
  W.tick = () => { const d = to - at[0]; at[0] = Math.abs(d) < 0.3 ? to : at[0] + Math.sign(d) * 0.25; };
  W.render = () => { const p = frame(0, 0, 1); if (p) { this.at = p.pos; g.fillStyle = 'rgb(' + (new Date(clock).getHours() * 10) + ',' + (Math.abs(Math.round(p.pos[0])) % 200) + ',90)'; g.fillRect(0, 0, 320, 180); }
    if (!window.__hand) return; const on = things.filter((t) => t.visible && t.layers.mask), off = things.length - on.length;
    spin(on.reduce((s, t) => s + t.cost[0], 0)); card = on.reduce((s, t) => s + t.cost[1], 0); info.render.drawCalls = 7 - off; info.render.triangles = 1200 - 200 * off; };
  W.done = async () => { card += window.__burnt || 0; window.__burnt = 0; spin(card); };   // the card's work, and whatever the stand-in three planted on it
  const draw = () => { if (!window.__hand) { W.tick(); W.render(); } requestAnimationFrame(draw); }; draw(); } });
`,
  // three, as far as a bench reaches into it: a square drawn on the card costs 0.01 ms for each round of the sum its colour asks for
  'app/vendor/three/build/three.webgpu.js': 'export class MeshBasicNodeMaterial { constructor(o) { Object.assign(this, o); } dispose() {} }\nexport class RenderTarget {}\nexport class QuadMesh { constructor(m) { this.material = m; } render() { window.__burnt = (window.__burnt || 0) + (window.__rounds ? window.__rounds.value : 0) * 0.01; } }\n',
  'app/vendor/three/build/three.tsl.js': 'const node = () => ({ toVar: node, add: node, mul: node, assign: node, x: 0 });\nexport const float = node, int = node, uv = node, sin = node, vec3 = node, vec4 = node, Loop = (o, f) => f({ i: 0 }), Fn = (f) => () => { f(); return node(); }, uniform = (v) => (window.__rounds = { value: v });\n',
};
module.exports = { HUB };

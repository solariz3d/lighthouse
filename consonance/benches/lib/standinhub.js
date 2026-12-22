'use strict';
/* standinhub.js: a tiny stand-in for the T-180 hub, for the checks of the benches that open it: it paints one flat colour made from its camera's place and
 * its clock, answers the few calls the benches make, and turns and idles in a second or two. */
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
  let to = 0, t0 = 0, looks = 0;   // a shot lasts four looks, not a time, so a busy machine misses none
  const at = [0];
  const c = document.createElement('canvas'); c.width = 320; c.height = 180; c.style.width = '100%'; this.append(c); const g = c.getContext('2d'), W = this.W = { n: 14, go: (i) => { to = i; }, idle: { start: () => { t0 = performance.now(); }, state: () => (t0 ? { state: 'run', shot: Math.floor(looks++ / 4) % 12 } : { state: 'wait', shot: 0 }) }, renderer: { info: { render: { triangles: 1200, drawCalls: 7 } } }, restDone: 1, drawnWhole: 1, camera: { matrixWorld: { elements: at }, position: { toArray: () => this.at || [0, 0, 0] }, fov: 40 }, solar: { info: () => ({}), clock: (d) => { clock = d; } } };
  const draw = () => { const d = to - at[0]; at[0] = Math.abs(d) < 0.3 ? to : at[0] + Math.sign(d) * 0.25; const p = frame(0, 0, 1); if (p) { this.at = p.pos; g.fillStyle = 'rgb(' + (new Date(clock).getHours() * 10) + ',' + (Math.abs(Math.round(p.pos[0])) % 200) + ',90)'; g.fillRect(0, 0, 320, 180); } requestAnimationFrame(draw); }; draw(); } });
`,
};
module.exports = { HUB };

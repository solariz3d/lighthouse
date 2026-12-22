'use strict';
// One short example for each variation the card lists, in a real headless browser, on a tiny stand-in hub that paints its camera's name and light as a
// flat colour. bench.js check runs this file.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { project } = require('../../lib/fixture.js');
const { FRAME } = require('../../lib/hubworld.js');
const { pick, lightsOf, ALL } = require('./run.js');

const P = project();
process.env.CONSONANCE_HEAVY_RUN_TOKEN = 'check';   // a stand-in hub is no heavy run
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
  const c = document.createElement('canvas'); c.width = 320; c.height = 180; c.style.width = '100%'; this.append(c); const g = c.getContext('2d'), W = this.W = { n: 14, restDone: 1, drawnWhole: 1, camera: { position: { toArray: () => this.at || [0, 0, 0] }, fov: 40 }, solar: { info: () => ({}), clock: (d) => { clock = d; } } };
  const draw = () => { const p = frame(0, 0, 1); if (p) { this.at = p.pos; g.fillStyle = 'rgb(' + (new Date(clock).getHours() * 10) + ',' + (Math.abs(Math.round(p.pos[0])) % 200) + ',90)'; g.fillRect(0, 0, 320, 180); } requestAnimationFrame(draw); }; draw(); } });
`,
};
P.commit(HUB, 'hub');
const has = (dir, f) => fs.existsSync(path.join(dir, f)) && fs.statSync(path.join(dir, f)).size > 500;

let first;
test('one-area: five pictures of the area and its sheet', async () => {
  first = await useHub({ places: 'dam' });
  assert.strictEqual(first.exit, 0, first.said);
  for (const k of ['ground', 'car', 'close', 'air', 'hub']) assert.ok(has(first.out, `noon_dam-${k}.jpg`), k);
  assert.ok(has(first.out, 'sheet_dam.jpg')); assert.match(first.said, /areas standing: dam/);
});
test('four-lights: one opening, and the clock is really moved for each light', async () => {
  const r = await useHub({ places: 'farms-air', lights: 'all' });
  assert.strictEqual(r.exit, 0, r.said);
  const pics = ['noon', 'low', 'dusk', 'night'].map((l) => fs.readFileSync(path.join(r.out, `${l}_farms-air.jpg`)).toString('base64'));
  assert.strictEqual(new Set(pics).size, 4);
});
test('against-last-pass: the pictures in both passes are laid side by side', async () => {
  const r = await useHub({ places: 'dam-air', against: first.out });
  assert.strictEqual(r.exit, 0, r.said); assert.ok(has(r.out, 'beside_dam.jpg'));
});
test('two-finished-passes: nothing is drawn again, and a pass with no picture in common is a fault', async () => {
  const bench = require('../../bench.js'), card = bench.readCards().find((c) => c.name === 'map-stills'), said = [], one = first.out + '-copy';
  fs.cpSync(first.out, one, { recursive: true }); fs.rmSync(path.join(one, 'beside_dam.jpg'), { force: true });
  assert.strictEqual(await bench.use(card, { against: first.out }, { seat: 'T', root: P.root, out: one, log: (l) => said.push(l) }), 0, said.join('\n'));
  assert.ok(has(one, 'beside_dam.jpg'));
  const empty = first.out + '-other'; fs.mkdirSync(empty); fs.writeFileSync(path.join(empty, 'noon_cave-air.jpg'), 'x');
  assert.strictEqual(await bench.use(card, { against: empty }, { seat: 'T', root: P.root, out: one, log: (l) => said.push(l) }), 1);
});
test('hub-idle-shots: idle shots are taken by number, at their own poses', async () => {
  const r = await useHub({ places: 'idle,out' }), rec = JSON.parse(fs.readFileSync(path.join(r.out, 'stills.json'), 'utf8'));
  assert.strictEqual(r.exit, 0, r.said); assert.strictEqual(Object.keys(rec.shots).length, 13);
  assert.strictEqual(rec.shots['noon_shot05.jpg'].pos[0], 4);
});
test('older-hub: a hub with no land and no areas is photographed all the same', async () => {
  P.commit({ 'app/home/world/outside/desert.js': 'export function build() {}\n' }, 'older');
  const r = await useHub({ places: 'out' }); P.commit(HUB, 'back');
  assert.strictEqual(r.exit, 0, r.said); assert.ok(has(r.out, 'noon_out.jpg'));
});
test('a page that complains is a fault that names its picture, and a hub whose cameras cannot be held is refused', async () => {
  P.commit({ 'app/home/world/world.js': HUB['app/home/world/world.js'].replace('clock = d;', 'console.error("no sky");') }, 'bad');
  const r = await useHub({ places: 'out', lights: 'noon,low' }); assert.strictEqual(r.exit, 1); assert.match(r.said, /FAULT low out: error: no sky/);
  P.commit({ 'app/home/world/idlecam.js': HUB['app/home/world/idlecam.js'].replace('exposure) =>', 'exposure ) =>') }, 'moved');
  await assert.rejects(useHub({ places: 'out' }), /cameras cannot be held/); P.commit(HUB, 'back');
});
test('names: a wrong place or light is refused, and every place has its own name', () => {
  assert.throws(() => pick('damm'), /no place called damm/); assert.throws(() => lightsOf('noon,evening'), /no light called evening/);
  assert.strictEqual(new Set(ALL.map((p) => p.name)).size, 68); assert.strictEqual(pick('-air').length, 9); assert.strictEqual(pick('4')[0].name, 'shot04');
});
let n = 0;
async function useHub(set) {
  const bench = require('../../bench.js'), card = bench.readCards().find((c) => c.name === 'map-stills'), said = [], out = path.join(P.base, 'pass-' + ++n);
  const exit = await bench.use(card, { checkout: P.repo, scale: '0.3', ...set }, { seat: 'T', root: P.root, out, log: (l) => said.push(l) });
  return { exit, said: said.join('\n'), out };
}

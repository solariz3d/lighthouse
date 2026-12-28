'use strict';
// One short example for each variation the card lists, on a made-up checkout: a road along z = 30 and three places with one pump each: open ground, a pump walled in, a pump in a lane 5.8 m wide. bench.js check runs this file.
const { test, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const scratch = require('../../../tools/scratch.js');
const bench = require('../../bench.js');

const base = scratch.mkdtemp('drive-through-'), W = path.join(base, 'repo/app/home/world');
process.env.CONSONANCE_DATA = path.join(base, 'data'); fs.mkdirSync(process.env.CONSONANCE_DATA); delete process.env.CONSONANCE_HEAVY_RUN_TOKEN;   // its own data folder, so its own hold
after(() => fs.rmSync(base, { recursive: true, force: true }));
const put = (name, text) => { const f = path.join(W, name); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
fs.mkdirSync(path.join(base, 'repo'), { recursive: true }); fs.writeFileSync(path.join(base, 'repo/package.json'), '{ "type": "module" }\n');
// a box as triangles: its four upright sides
const box = 'export const box = (x0, x1, z0, z1, y0, y1) => { const p = [], side = (a, b, c, d) => p.push(a, y0, b, c, y0, d, c, y1, d, a, y0, b, c, y1, d, a, y1, b); side(x0, z0, x1, z0); side(x1, z0, x1, z1); side(x1, z1, x0, z1); side(x0, z1, x0, z0); return { index: null, attributes: { position: { count: p.length / 3, getX: (i) => p[3 * i], getY: (i) => p[3 * i + 1], getZ: (i) => p[3 * i + 2] } } }; };\n';
put('box.js', box);
put('outside/network.js', 'export const FLATS = [], ROADS = [{ name: "the road", kind: "paved", w: 8, p: [[-200, 30], [200, 30]] }];\n');
put('areas/plan.js', 'export const toLocal = (f, x, z) => [x - f.x, z - f.z], toWorld = (f, x, z) => [x + f.x, z + f.z];\n');
put('hub/roads_yards.js', 'export const yardAt = () => () => 1;\n');
put('areas/stops/parts.js', 'export class Works { constructor() { this.of = new Map(); } put(s, g) { this.of.set(s, [...(this.of.get(s) || []), g]); } async settle() {} }\n');
put('areas/stops/index.js', 'export const STOPS = { inn: { x: 0, z: 0 }, walled: { x: 0, z: 0 }, lane: { x: 0, z: 0 } }, ORDER = Object.keys(STOPS);\n');
put('areas/stores/places.js', `import { box } from '../../box.js';
export const LAY = { inn: 1, walled: 1, lane: 1 };
const wall = (w, ...a) => w.put('white', box(...a, 0, 2));
export function lay(w, id) { w.stands.push({ set: { file: 'a.glb' }, node: 'pump', m: { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] } });
  if (id === 'walled') { wall(w, -9, 9, -9, -8.8); wall(w, -9, 9, 8.8, 9); wall(w, -9, -8.8, -9, 9); wall(w, 8.8, 9, -9, 9); }
  if (id === 'lane') { wall(w, -15, 15, 2.9, 3.1); wall(w, -15, 15, -3.1, -2.9); } return { paved: [] }; }
`);
fs.mkdirSync(path.join(base, 'repo/src/export'), { recursive: true });
fs.writeFileSync(path.join(base, 'repo/src/export/worldplace.js'), "import { box } from '../../app/home/world/box.js';\nexport const openWorld = async () => ({ kit: { load: async () => ({ pump: { prims: [{ geometry: box(-0.4, 0.4, -0.3, 0.3, 0, 1.6) }] } }) } });\n");

let n = 0;
async function use(set) {
  const out = path.join(base, 'out-' + ++n), card = bench.readCards().find((c) => c.name === 'drive-through');
  await bench.use(card, { checkout: path.join(base, 'repo'), plan: 'no', ...set }, { seat: 'T', root: path.join(base, 'root'), out, log: () => {} });
  return Object.fromEntries(JSON.parse(fs.readFileSync(path.join(out, 'drive-through.json'), 'utf8')).results.map((r) => [r.place, r]));
}
test('every-stop: each place is driven, and a pump nobody can get to is named', async () => { const r = await use({}); assert.deepEqual(Object.keys(r), ['inn', 'walled', 'lane']); assert.equal(r.inn.ok, 2); assert.equal(r.lane.ok, 2); assert.equal(r.walled.ok, 0); assert.match(r.walled.not[0].why, /cannot be reached/); });
test('one-new-place: only the place that is named is driven', async () => { const r = await use({ places: 'inn' }); assert.deepEqual(Object.keys(r), ['inn']); });
test('a-wider-car: what lets a car through stops a wider one', async () => { const r = await use({ places: 'lane', car: '7.0x2.3', circle: '16' }); assert.equal(r.lane.ok, 0); assert.match(r.lane.not[0].why, /no room to stand/); });

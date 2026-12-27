'use strict';
// One short example for each variation the card lists, on a made-up checkout: one flat, one road, a yard, and a maker that puts down one white box and an old floor. bench.js check runs this file.
const { test, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const scratch = require('../../../tools/scratch.js');
const bench = require('../../bench.js');

const base = scratch.mkdtemp('place-plan-'), W = path.join(base, 'repo/app/home/world');
process.env.CONSONANCE_DATA = path.join(base, 'data'); fs.mkdirSync(process.env.CONSONANCE_DATA); delete process.env.CONSONANCE_HEAVY_RUN_TOKEN;   // its own data folder, so its own hold
after(() => fs.rmSync(base, { recursive: true, force: true }));
const put = (name, text) => { const f = path.join(W, name); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
fs.mkdirSync(path.join(base, 'repo'), { recursive: true }); fs.writeFileSync(path.join(base, 'repo/package.json'), '{ "type": "module" }\n');
put('outside/network.js', 'export const FLATS = [{ name: "inn", x: 100, z: 0, w: 20, d: 20 }], ROADS = [{ name: "the road", w: 8, p: [[0, 30], [200, 30]] }];\n');
put('areas/plan.js', 'export const toLocal = (f, x, z) => [x - f.x, z - f.z], toWorld = (f, x, z) => [x + f.x, z + f.z];\n');
put('hub/roads_yards.js', 'export const yardAt = () => (x, z) => (Math.abs(x - 100) < 15 && z > 12 && z < 26 ? 1 : -1);\n');
const quad = 'const quad = (x0, x1, z0, z1, y) => ({ attributes: { position: { array: [x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z0, x1, y, z1, x0, y, z1] } } });\n';
put('areas/stops/parts.js', 'export class Works { constructor() { this.of = new Map(); } put(s, g) { this.of.set(s, [...(this.of.get(s) || []), g]); } }\n');
put('areas/inn.js', quad + 'export function make(w) { w.put("asphalt", quad(-20, 20, -10, 24, 5)); w.put("white", quad(2, 6, -6, -2, 3)); }\n');

/** the colour at x, z of the place */
function dots(file, box, scale) {
  const b = fs.readFileSync(file), w = b.readUInt32BE(16), n = b.readUInt32BE(33), raw = zlib.inflateSync(b.subarray(41, 41 + n));
  return (x, z) => { const i = Math.floor((box[1] - x) * scale), j = Math.floor((z - box[2]) * scale), k = j * (w * 3 + 1) + 1 + 3 * i; return [...raw.subarray(k, k + 3)]; };
}
let n = 0;
async function use(set) {
  const out = path.join(base, 'out-' + ++n), card = bench.readCards().find((c) => c.name === 'place-plan');
  await bench.use(card, { checkout: path.join(base, 'repo'), place: 'inn', box: '-40,40,-20,40', scale: '4', ...set }, { seat: 'T', root: path.join(base, 'root'), out, log: () => {} });
  return dots(path.join(out, 'plan.png'), [-40, 40, -20, 40], 4);
}
test('ground-alone: the yard, the road and the sand each lie where the checkout has them', async () => {
  const at = await use({}); assert.deepStrictEqual(at(5, 15), [118, 112, 108]); assert.deepStrictEqual(at(5, 28), [72, 72, 78]); assert.deepStrictEqual(at(-33, 15), [214, 160, 112]); assert.deepStrictEqual(at(4.5, -4.5), [222, 170, 122]);
});
test('with-its-pieces: what the maker puts down is drawn to the left of the middle where x is above 0, and the old floor is left out', async () => {
  const at = await use({ pieces: 'areas/inn.js' }); assert.deepStrictEqual(at(4.5, -4.5), [245, 245, 245]); assert.notDeepStrictEqual(at(-4.5, -4.5), [245, 245, 245]); assert.deepStrictEqual(at(5, 15), [118, 112, 108]);
  const all = await use({ pieces: 'areas/inn.js', without: '' }); assert.notDeepStrictEqual(all(5, 15), [118, 112, 108]);
});
test('what was given wrong is refused in a sentence', async () => {
  const no = (set, why) => assert.rejects(use(set), (e) => { assert.match(e.message, why); assert.ok(e.refused, e.stack); return true; });
  await no({ place: 'barn' }, /no flat ground called "barn"; there are: inn/); await no({ box: '1,2' }, /box is x from/); await no({ scale: '0' }, /scale is a number/); await no({ pieces: 'areas/out.js' }, /there is no areas\/out\.js/); await no({ checkout: base }, /has no road network/);
});

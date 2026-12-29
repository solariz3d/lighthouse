'use strict';
// One short example a variation, on a made-up car whose steering wheel and road wheels wear one picture, as his demo chassis has it, and a lamp that has its own.
const { test, after } = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const { run, kindOf } = require('./run.js'), scratch = require('../../../tools/scratch.js');
const base = scratch.mkdtemp('car-parts-'), cars = path.join(base, 'cars'), checkout = path.join(base, 'checkout'); after(() => fs.rmSync(base, { recursive: true, force: true }));
for (const n of ['first', 'other']) { fs.mkdirSync(path.join(cars, n), { recursive: true }); fs.writeFileSync(path.join(cars, n, 'a.kn5'), 'x'); }
const write = (f, text) => { const p = path.join(checkout, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); };
write('app/home/world/kn5car.js', `const tri = (n) => new Uint16Array(3 * n), mesh = (path, name, material, n, visible = true) => ({ path, name, material, visible, indices: tri(n) });
exports.shownPictures = (m) => (m.pic ? [{ slot: 'txDiffuse', texture: m.pic }] : []); exports.assemblyOf = () => ({ tagOf: (m) => (/WHEEL_LF/.test(m.path) ? 1 : 0) });
exports.readCar = () => ({ materials: [{ name: 'Rubber', pic: 'Dark.dds' }, { name: 'Tire', pic: 'dark.dds' }, { name: 'Light', pic: 'lamp.dds' }, { name: 'Bare' }],
  meshes: [mesh('/STEER_HR/Grip', 'Grip_SUB0', 0, 5), mesh('/WHEEL_LF/Tyre_LF', 'Tyre_LF', 1, 9), mesh('/Lamps/Bulb', 'Bulb.001', 2, 4), mesh('/Body', 'Frame', 3, 7), mesh('/Hidden', 'Lamp', 1, 99, false)] });`);
write('app/home/paint/mode.js', `const PARTS = [[/tire/, 'Tyres'], [/light/, 'Lamps']];\nfunction partWords(p) { for (const m of p.materials) for (const [k, w] of PARTS) if (k.test(m.toLowerCase())) return w; return p.materials[0]; }\n`);
let n = 0;
async function use(more = {}) { const said = [], out = path.join(base, 'out-' + n++); fs.mkdirSync(out); const code = await run({ inputs: { checkout, cars, only: '', show: 'mixed', by: 'picture', ...more }, out, log: (s) => said.push(s) }); return { code, said, text: fs.readFileSync(path.join(out, 'car-parts.txt'), 'utf8') }; }

test('every-car: a part that holds the steering wheel and a road wheel is mixed, whatever the case of the picture\'s name', async () => {
  const r = await use(); assert.equal(r.code, 1); assert.deepEqual(r.said, ['first: 2 parts, 1 mixed; 7 triangles with no part', 'other: 2 parts, 1 mixed; 7 triangles with no part', '2 cars, 2 mixed parts on 2 of them']);
  assert.match(r.text, /MIXED "Tyres" dark\.dds {2}\(Rubber, Tire\)\n +steering wheel: Grip 5\n +wheels: Tyre 9\n/); assert.doesNotMatch(r.text, /lamp\.dds/);
});
test('one-car-whole: every part of the one car is listed', async () => { const r = await use({ only: 'first', show: 'all' }); assert.equal(r.said.length, 2); assert.match(r.text, /"Lamps" lamp\.dds {2}\(Light\)\n +lamps: Bulb 4/); });
test('after-a-split: each kind by itself, and nothing is mixed', async () => { const r = await use({ only: 'first', by: 'piece' }); assert.equal(r.code, 0); assert.equal(r.said[0], 'first: 3 parts, 0 mixed; the same name: Tyres x1; 7 triangles with no part'.replace('; the same name: Tyres x1', '')); });
test('a piece is told by its place in the car before its name', () => { assert.equal(kindOf({ path: '/STEER_HR/Tyre', name: 'Tyre' }, 0), 'steering wheel'); assert.equal(kindOf({ path: '/a.fbx/Plate', name: 'Plate' }, 0), 'body'); });
test('a folder that is not there is refused', async () => { await assert.rejects(use({ cars: path.join(base, 'none') }), /no such folder/); });

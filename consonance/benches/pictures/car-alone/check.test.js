'use strict';
// What the bench reads and what it refuses, on a game folder made here: bench.js check runs this file. The pictures themselves are looked at by eye.
const { test } = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path');
const { run, viewsOf, carsOf } = require('./run.js'), ac = fs.mkdtempSync(path.join(os.tmpdir(), 'car-alone-'));
test.after(() => fs.rmSync(ac, { recursive: true, force: true }));
const put = (f, size = 1) => { const p = path.join(ac, 'content', 'cars', f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, Buffer.alloc(size)); };
put('a_car/collider.kn5', 90); put('a_car/a_car_lod.kn5', 50); put('a_car/a_car.kn5', 9); put('a_car/skins/blue/paint.dds'); put('a_car/skins/red/paint.dds'); put('a_car/skins/red/ui_skin.json');
put('another_car/collider.kn5', 90); put('another_car/small.kn5', 5); put('another_car/body.kn5', 40);
const refused = (f, say) => assert.throws(f, (e) => say.test(e.message));

test('three-quarter: one view and one car are read, with the first skin and the usual lens', () => {
  assert.deepStrictEqual(viewsOf('front:35,12'), [{ name: 'front', round: 35, up: 12, fov: 24, lean: 0 }]);
  const [c] = carsOf(ac, 'a_car'); assert.strictEqual(path.basename(c.file), 'a_car.kn5'); assert.strictEqual(c.skin, 'blue');
});
test('many-sides: every car keeps its own skin and every view its own lens and lean', () => {
  const [a, b] = carsOf(ac, 'a_car/red,another_car'); assert.strictEqual(a.skin, 'red'); assert.deepStrictEqual(a.files.map((f) => path.basename(f)), ['paint.dds']); assert.strictEqual(path.basename(b.file), 'body.kn5'); assert.deepStrictEqual(b.files, []);
  assert.deepStrictEqual(viewsOf('side:90,2;above:0,89,30,-8;').map((v) => [v.name, v.fov, v.lean]), [['side', 24, 0], ['above', 30, -8]]);
});
test('what cannot be drawn is refused by name', async () => {
  refused(() => carsOf(ac, 'no_car'), /no car no_car/); refused(() => carsOf(ac, '..'), /no car|no model/); refused(() => carsOf(ac, 'a_car/green'), /no skin green: blue, red/); refused(() => viewsOf('side'), /a view is/); refused(() => viewsOf('side:90,x'), /a view is/);
  const set = { checkout: ac, game: ac, cars: 'a_car', views: 'front:35,12', size: '2400', bright: '1', key: '1' }, out = path.join(ac, 'out');
  await assert.rejects(run({ inputs: { ...set, size: '9000' }, out, log() {} }), /size is a number/); await assert.rejects(run({ inputs: { ...set, light: '{' }, out, log() {} }), /light is JSON/); await assert.rejects(run({ inputs: { ...set, views: ' ' }, out, log() {} }), /no car, or no view/);
  assert.ok(!fs.existsSync(out));
});

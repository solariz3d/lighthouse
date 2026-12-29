'use strict';
// What one place needs of a map, and the meshes a map's script makes, which are in no file.
const { test } = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), scratch = require('../../../tools/scratch.js');
const { madeOf, reach, told, eyesOf, toldAt } = require('./needs.js');
const mesh = (x, from, to, bytes = 1e6) => ({ at: [x, 0, 0], from, to, bytes, drawn: true });

test('a piece is needed between its two distances, and a little earlier with metres to spare', () => { const m = [mesh(500, 0, 400)]; assert.strictEqual(reach(m, [0, 0, 0], 0), 0); assert.strictEqual(reach(m, [0, 0, 0], 150), 1e6); assert.strictEqual(reach([mesh(100, 400, Infinity)], [0, 0, 0], 0), 0); });
test('a small square and the wide one that stands for it are not both needed', () => { const gate = { at: [0, 0, 0], d: 300 }, m = [{ ...mesh(0, 0, 1e9), side: 1, gate }, { ...mesh(0, 0, 1e9), side: 2, gate }]; assert.strictEqual(reach(m, [100, 0, 0], 0), 1e6); assert.strictEqual(reach(m, [900, 0, 0], 0), 1e6); });
test('an eye of one\'s own is told what it needs and which file weighs most there; one without a height is refused', () => { const files = [['a.kn5', { meshes: [mesh(0, 0, 100, 2e6)] }], ['b.kn5', { meshes: [mesh(5000, 400, 9000, 5e6)] }]]; assert.match(toldAt(files, null, [0], eyesOf('hub: 0,0,0; far: 5000,0,0'))[0], /needed at hub, .* 7 MB; most of it b 5, a 2/); assert.match(toldAt(files, null, [0], eyesOf('far: 5000,0,0'))[0], / 0 MB/); assert.throws(() => eyesOf('hub: 1,2'), /name: x,y,z/); });
test('a map without roads has no place to ask from, and says so', () => assert.match(told([['land.kn5', { meshes: [mesh(0, 0, 10)] }]], null, [0])[0], /no file named road/));
test('the list a script reads is weighed as it lies there; one cut off is refused; a map without one has none', () => {
  const d = scratch.mkdtemp('needs-test-'), f = path.join(d, 'extension/shapes/shapes.list'); assert.strictEqual(madeOf(d), null); fs.mkdirSync(path.dirname(f), { recursive: true });
  const v = [1, 1, 1, 1, 0, 0, 0, 300, 0, 1, 5, 6, 7, 0, 1e9, 1, 1, 0, 1, 100, 300, 0, 0, ...new Array(14).fill(0)], b = Buffer.alloc(4 * v.length); v.forEach((x, i) => b.writeFloatLE(x, 4 * i)); fs.writeFileSync(f, b);
  const made = madeOf(d); assert.strictEqual(made.bytes, 100 * 44 + 300 * 2); assert.deepStrictEqual(made.meshes[0].at, [5, 6, 7]); assert.deepStrictEqual(made.meshes[0].gate, { at: [0, 0, 0], d: 300 }); fs.writeFileSync(f, b.subarray(0, 60)); assert.throws(() => madeOf(d), /not as long/);
});

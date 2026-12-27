'use strict';
// How the settings are read. No browser.
const { test } = require('node:test');
const assert = require('node:assert');
const { eyesOf, roadsOf } = require('./run.js');

test('a-place-whole: a camera a name, by day, and the road it stands on', () => {
  assert.deepStrictEqual(eyesOf('seat: 112,1.2,-94.6 to 55,2.4,-84; above: 150,34,-120 to 60,0,-30 fov 60'), [{ name: 'seat', at: [112, 1.2, -94.6], to: [55, 2.4, -84], fov: 50, light: 'day' }, { name: 'above', at: [150, 34, -120], to: [60, 0, -30], fov: 60, light: 'day' }]);
  assert.deepStrictEqual(roadsOf('-93,5.5; 7,6'), [[-93, 5.5], [7, 6]]); assert.deepStrictEqual(roadsOf(''), []);
});
test('one-thing-by-night: the same spot by day and by night', () => { const [a, b] = eyesOf('day: 0,1.7,9 to 0,2,0; night: 0,1.7,9 to 0,2,0 night'); assert.strictEqual(a.light, 'day'); assert.strictEqual(b.light, 'night'); assert.deepStrictEqual(a.at, b.at); });
test('a camera or a road that does not read is refused, not guessed', () => { for (const t of ['0,1,2 to 3,4,5', 'a: 0,1 to 3,4,5', 'a: 0,1,2', 'a: 0,,2 to 3,4,5', 'a: 0,1,2 to 3,4,5; a: 0,1,2 to 3,4,6']) assert.throws(() => eyesOf(t), t); assert.throws(() => roadsOf('5')); });

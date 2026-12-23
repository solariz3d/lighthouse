'use strict';
// The arithmetic of "the same picture", without a browser.
const { test } = require('node:test');
const assert = require('node:assert');
const zlib = require('zlib');
const { diff, judge, route, png, LINE, NOISE_PX, ROUND_PX } = require('./same.js');

const W = 200, H = 120;
// a bright post on a dark ground, `at` pixels from the left
const post = (at, wide = 20) => { const p = Buffer.alloc(W * H * 3, 30); for (let y = 10; y < 110; y++) for (let x = at; x < at + wide; x++) p.fill(200, (y * W + x) * 3, (y * W + x) * 3 + 3); return p; };
const dot = (p, x, y, v) => { const q = Buffer.from(p); q.fill(v, (y * W + x) * 3, (y * W + x) * 3 + 3); return q; };

test('a picture against itself: nothing differs', () => {
  const d = diff(post(50), post(50), W, H);
  assert.deepStrictEqual([d.differ, d.worst, d.at, judge(d)], [0, 0, null, 'same']);
});
test('one pixel in the open is a difference, and it is named with how far it is off', () => {
  const d = diff(post(50), dot(post(50), 150, 60, 90), W, H);
  assert.deepStrictEqual([d.differ, d.beyond, d.worst, d.at, judge(d)], [1, 1, 60, [150, 60], 'DIFFERENT']);
  assert.ok(Math.abs(d.share - 1 / (W * H)) < 1e-12);
});
test('a few pixels that an edge fallen one pixel over explains are edge noise, and are counted', () => {
  const d = diff(post(50), dot(dot(post(50), 49, 40, 200), 50, 70, 30), W, H);
  assert.deepStrictEqual([d.differ, d.beyond, d.worst, judge(d)], [2, 0, 170, 'edge noise']);
});
test('a thing moved by three pixels is a difference, and where is said', () => {
  const d = diff(post(50), post(53), W, H);
  assert.strictEqual(judge(d), 'DIFFERENT'); assert.ok(d.beyond > 0); assert.ok(d.most.at[0] >= 40 && d.most.at[0] <= 80, String(d.most.at));
});
test('a whole edge moved by one pixel is no noise, though each pixel alone could be', () => {
  const d = diff(post(50), post(51), W, H);
  assert.strictEqual(d.beyond, 0); assert.ok(d.differ > NOISE_PX, `${d.differ} px`); assert.strictEqual(judge(d), 'DIFFERENT');
});
test('rounding by a level or two passes in some pixels, and is a difference when it is the whole picture', () => {
  const some = post(50); for (let i = 0; i < 600; i++) some.fill(31, i * 6, i * 6 + 3);
  const few = diff(post(50), some, W, H), all = diff(post(50), post(50).map((v) => v + 1), W, H);
  assert.deepStrictEqual([few.differ, few.seen, few.worst, judge(few)], [600, 0, 1, 'edge noise']); assert.ok(all.differ > ROUND_PX); assert.strictEqual(judge(all), 'DIFFERENT');
});
test('pictures of two sizes are refused', () => { assert.throws(() => diff(post(50), Buffer.alloc(30), W, H), /not both/); });
test('the flight goes at one speed, through its first and last point', () => {
  const { places, length } = route(LINE, 200), far = places.slice(1).map((p, i) => Math.hypot(...p.map((v, k) => v - places[i][k])));
  assert.deepStrictEqual([places[0], places[199]], [LINE[0], LINE[LINE.length - 1]]);
  assert.ok(Math.max(...far) - Math.min(...far) < 0.02 * length / 199, `${Math.min(...far)} to ${Math.max(...far)}`);
});
test('the pictures written out are whole PNG files with the same pixels in them', () => {
  const px = dot(post(50), 3, 4, 77), f = png(px, W, H), at = f.indexOf('IDAT'), raw = zlib.inflateSync(f.subarray(at + 4, at + 4 + f.readUInt32BE(at - 4)));
  assert.strictEqual(raw.length, H * (W * 3 + 1)); assert.ok(raw.subarray(4 * (W * 3 + 1) + 1, 5 * (W * 3 + 1)).equals(px.subarray(4 * W * 3, 5 * W * 3)));
});

'use strict';
/* node --test consonance/benches/world/frame-times/tour.test.js : the arithmetic of tour.js, no browser */
const test = require('node:test');
const assert = require('node:assert');
const { figures, low, limitOf, beside } = require('./tour.js');

const rows = (ms) => ms.map((m, i) => [m, 0.5, 1.5, i]);

test('a low is the mean of the slowest share, and of one frame at the least', () => {
  assert.equal(low([1, 1, 1, 9, 3], 0.4), 6);
  assert.equal(low([1, 2, 5], 0.001), 5);
});

test('a spell with no frames says so and does not divide by nothing', () => {
  assert.deepEqual(figures([]), { frames: 0 });
});

test('rare long frames move the lows and leave the median', () => {
  const f = figures(rows(Array.from({ length: 1000 }, (_, i) => (i % 100 === 50 ? 20 : 4))));
  assert.equal(f.median, 4); assert.equal(f.low1, 20); assert.equal(f.over8, 10);
});

test('a spell that turned from one state to the other shows it in its halves', () => {
  assert.deepEqual(figures(rows([...Array(50).fill(3), ...Array(50).fill(7)])).halves, [3, 7]);
});

test('the limit is the longest lane, or two when they are level', () => {
  assert.equal(limitOf({ scriptOwn: 2, card: 4, mean: 4.2 }), 'card');
  assert.equal(limitOf({ scriptOwn: 4, card: 3.8, mean: 4.2 }), 'script and card, level');
  assert.equal(limitOf({ scriptOwn: 4, card: null, mean: 4.2 }), 'not read');
  assert.match(limitOf({ scriptOwn: 2, card: 1, mean: 4.2 }), /^the browser/);
});

test('a long frame under another program\'s burst is found, and a burst with none is not blamed', () => {
  const cpu = Array.from({ length: 600 }, (_, i) => [i * 10, i < 200 ? 0 : i < 400 ? 300 : 600]);   // two bursts, at 2 s and at 4 s
  const frames = []; for (let t = 4; t < 6000; t += 4) frames.push([t, 4]);
  const calm = beside(cpu, frames); assert.equal(calm.bursts, 2); assert.equal(calm.over8, 0);
  const hit = beside(cpu, frames.map(([t, m]) => (t === 2000 ? [t, 30] : [t, m]))); assert.equal(hit.over8, 1);
});

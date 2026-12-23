'use strict';
// The arithmetic of the running frames, by hand-made numbers: no browser.
const { test } = require('node:test');
const assert = require('node:assert');
const { lanesOf, besideOf, changeOf } = require('./lanes.js');

const spell = (ms, n = 10, more = {}) => ({ frames: n, wall: ms * n, gaps: Array(n).fill(ms), script: Array(n).fill(ms - 1), card: null, draws: 300, tris: 9, ...more });
const place = (card) => ({ id: 'hub', what: 'the hub', plant: 3, cal: { wall: 3 }, long: spell(9, 100, { card: 400 }), cpu: { gpu: 300, renderer: 900 }, hand: { script: [8, 8], card: [4, 4], whole: [15, 15] },
  plants: [1, 2, 3].map(() => ({ nothing: spell(9), script: spell(12), card: spell(card) })) });

test('lanes: a cost on the card that lengthens no running frame says the lanes work at once, with each lane a frame', () => {
  const r = lanesOf(place(9.1));
  assert.deepStrictEqual([r.frame, r.script, r.card, r.drawing, r.page, r.sum, r.busy], [9, 8, 4, 3, 9, 15, 1.33]);
  assert.deepStrictEqual([r.planted.control, r.planted.inScript, r.planted.fromCard, r.answer, r.between], [true, 3, 0.1, 'at once', 3]);
});
test('lanes: the same cost seen whole says one after the other, and seen by half says in part', () => {
  assert.strictEqual(lanesOf(place(12)).answer, 'one after the other'); assert.strictEqual(lanesOf(place(10.5)).answer, 'in part');
});
test('lanes: when the script\'s own planted cost does not show, or nothing was planted, there is no answer', () => {
  const dead = place(9); dead.plants.forEach((r) => { r.script = spell(9); }); assert.strictEqual(lanesOf(dead).answer, 'not read'); assert.strictEqual(lanesOf(dead).planted.control, false);
  const none = { ...place(9), plant: 0, cal: null, plants: [], cpu: null }, r = lanesOf(none); assert.deepStrictEqual([r.planted, r.answer, r.drawing, r.sum, r.busy], [null, 'not read', null, null, null]);
});
test('lanes: with the card the longest lane, its planted cost would show either way, and that is said', () => {
  const p = place(12); p.long = spell(9, 100, { card: 800 }); assert.match(lanesOf(p).answer, /^not told apart here/);
  const unseen = place(9.1); unseen.long = spell(9, 100, { card: 800 }); assert.strictEqual(lanesOf(unseen).answer, 'at once');   // not seen at all: at once, whichever is longest
});
test('beside: what the change adds is the middle of the differences, pair by pair and spell by spell', () => {
  const col = (x) => ({ script: [x, x + 1, x + 2], card: [1, 1, 1], whole: [x + 2, x + 3, x + 4], draws: x * 100, triangles: 5 });
  const r = besideOf({ id: 'map', what: 'over the map', same: null, hand: { a: col(4), b: col(6) }, running: { a: [spell(9), spell(10)], b: [spell(11), spell(12.5)] } });
  assert.deepStrictEqual([r.script.adds, r.card.adds, r.whole.adds, r.running.adds, r.running.shipped, r.running.changed, r.running.spread, r.draws], [2, 0, 2, 2.25, 9.5, 11.75, 1, { shipped: 400, changed: 600 }]);
});
test('beside: a change is green or cars with a number, none is none, and anything else is refused', () => {
  assert.strictEqual(changeOf(''), null); assert.strictEqual(changeOf('none'), null); assert.strictEqual(changeOf('cars:30').inputs['car-draws'], '30'); assert.ok(changeOf('green:110').patches[0].to.includes('FULL = 110,'));
  assert.deepStrictEqual([changeOf('checkout').second, changeOf('checkout').patches], [true, []]);
  for (const bad of ['green', 'cars:0', 'trees:4', 'green:1e3', 'checkout:2']) assert.throws(() => changeOf(bad), /beside is green/);
});

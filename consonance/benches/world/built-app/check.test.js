'use strict';
// What a recording says, on made-up frames, and what the settings refuse. No browser. bench.js check runs this file.
const { test } = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), scratch = require('../../../tools/scratch.js');
const { flight, steps, out, askers } = require('./judge.js'), { optionsOf } = require('./run.js');
const row = (t, ms, at = 'hub', making = '') => [t, ms, at, making];
test('used-folder: a flight is told from its click, and each frame over the line by name', () => {
  const f = flight([row(900, 40, 'out'), row(1000, 30), row(3000, 5, 'out'), row(3030, 30, 'out', 'dam'), row(3040, 10, 'out'), row(3050, 90, 'there')], 1000);
  assert.deepStrictEqual(f, { off: 2, already: false, took: 0, frames: 3, longest: 30, late: [{ at: 0, ms: 30, making: 'dam' }] }); });
test('used-folder: a frame of exactly 25 ms is not over 25', () => { assert.deepStrictEqual(flight([row(10, 25, 'out')], 0).late, []); });
test('one-flight: a camera that never set off is told as that, not as a flight without late frames', () => { assert.strictEqual(flight([row(10, 5), row(20, 5, 'there')], 0), null); assert.strictEqual(flight([], 0), null); });
test('one-place: the steps in its time come longest first, with the script that ran in them, and none from outside', () => {
  assert.deepStrictEqual(steps([row(100, 50), row(300, 20, 'hub', 'breakers'), row(400, 60, 'hub', 'breakers'), row(900, 70)], 200, 500, [[335, 62, 'kit.js bake 55']]).map((s) => [s.ms, s.what]), [[60, 'kit.js bake 55'], [20, '']]); });
test('used-folder: a place that is out is told with who asked, one that failed is not out', () => { assert.deepStrictEqual(out(['a', 'b', 'c', 'd'], { a: 1 }, { d: 'x' }, { b: 'the hub' }), [{ name: 'b', asked: 'the hub' }, { name: 'c', asked: null }]); });
test('used-folder: a click while the camera is still on its way is told as that', () => { assert.strictEqual(flight([row(5, 5, 'out'), row(12, 5, 'out')], 10).already, true); });
test('used-folder: a place in a shot that did not run is told apart from one that nothing shows', () => { const a = askers({ hub: ['h'], protos: ['p', 's'], shots: { one: ['r', 'h'], two: ['s'] } }, ['one']); assert.deepStrictEqual(a, { p: 'asked for only from the round place', s: 'asked for by a shot that did not run: two', r: 'ASKED FOR by a shot that ran: one', h: 'ASKED FOR by the hub' }); });
test('count-the-starts: both ways of opening are read by turns', () => { const d = scratch.mkdtemp('built-app-'), exe = path.join(d, 'a.exe'); fs.writeFileSync(exe, ''); try { const o = optionsOf({ exe, openings: '2', flights: '0', places: '', quiet: '5', most: '60', starts: '12', stores: 'large, small', until: 'card', wait: '30' }, d, { CONSONANCE_PUPPETEER: 'p' }); assert.deepStrictEqual([o.starts, o.stores, o.until], [12, ['large', 'small'], 'card']); } finally { fs.rmSync(d, { recursive: true, force: true }); } });
test('settings that cannot be run are refused before anything opens', () => {
  const d = scratch.mkdtemp('built-app-'), exe = path.join(d, 'a.exe'), base = { exe, openings: '2', flights: '0', places: 'breakers, cinema', quiet: '5', most: '60', starts: '0', stores: 'large, small', until: 'card', wait: '30' }; fs.writeFileSync(exe, '');
  try { assert.deepStrictEqual(optionsOf(base, d, { CONSONANCE_PUPPETEER: 'p' }).places, ['breakers', 'cinema']); for (const [k, v] of [['openings', '0'], ['flights', '-1'], ['quiet', 'x'], ['starts', '-1'], ['stores', 'big'], ['until', 'never'], ['exe', path.join(d, 'none.exe')]]) assert.throws(() => optionsOf({ ...base, [k]: v }, d, { CONSONANCE_PUPPETEER: 'p' })); assert.throws(() => optionsOf(base, d, {}), /CONSONANCE_PUPPETEER/); } finally { fs.rmSync(d, { recursive: true, force: true }); } });

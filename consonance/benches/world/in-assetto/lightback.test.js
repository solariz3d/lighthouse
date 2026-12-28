'use strict';
// A small file in a folder that is only looked at from outside (a setup) and is written over IN PLACE by the game: it comes back as it was, byte for byte and with its time.
const { test } = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), scratch = require('../../../tools/scratch.js'), { keep, putBack } = require('./keep.js');
test('a setup the game writes over in place comes back', () => {
  const top = scratch.mkdtemp('in-assetto-light-'), docs = path.join(top, 'docs'), f = path.join(docs, 'setups/a_car/generic/last.ini'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, 'his own numbers'); fs.utimesSync(f, 1772496603.662, 1772496603.662); const was = fs.statSync(f).mtimeMs;
  keep([{ name: 'documents', dir: docs, light: ['setups'] }], path.join(top, 'store')); const h = fs.openSync(f, 'r+'); fs.ftruncateSync(h, 0); fs.writeSync(h, 'the game\'s'); fs.closeSync(h);
  const r = putBack(path.join(top, 'store')); assert.deepStrictEqual([r.failed, r.bad], [[], []]); assert.strictEqual(fs.readFileSync(f, 'utf8'), 'his own numbers'); assert.ok(Math.abs(fs.statSync(f).mtimeMs - was) < 2);
});

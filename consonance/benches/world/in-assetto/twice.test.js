'use strict';
// A track that is opened twice in one visit: what the first opening left in the game is there for the second, and all is put back after both.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const { world, listOf, go, allBack } = require('./rehearsal.js');
const at = (m) => JSON.parse(fs.readFileSync(path.join(m.out, 'visit.json'), 'utf8'))[0], part = (more) => [{ name: 'a', track: 't180b_a', twice: 'yes', ...more }];
test('it is opened twice, the second finds what the first laid by, and every file is back', async () => {
  const m = world(), r = await go(m, 'whole', listOf(m, part())), p = at(m); assert.strictEqual(r.exit, 0, r.said); assert.strictEqual(p.state, 'gone through'); allBack(m);
  assert.strictEqual((r.said.match(/the game is open/g) || []).length, 2, r.said); assert.ok(p.first.load !== null && p.run.load !== null); assert.match(r.said, /opened twice; the first time: /); assert.match(r.said, /second opening found cache\/meshes\/n1\.bin/);
});
test('one that hangs the first time is not opened again', async () => { const m = world(), r = await go(m, 'hang', listOf(m, part({ 'load-limit': 2 }))); assert.strictEqual(r.exit, 1); assert.strictEqual((r.said.match(/the game is open/g) || []).length, 1); assert.strictEqual(at(m).state, 'hung'); allBack(m); });
test('the plan counts both loadings', async () => { const m = world(), r = await go(m, 'whole', { ...listOf(m, part()), open: 'plan' }); assert.match(r.said, /and the 2 loadings/); });

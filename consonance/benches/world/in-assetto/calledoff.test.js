'use strict';
// A file that says no: before the opening nothing opens, during it the game is closed and all put back; and one try is one.
const { test } = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { world, go, allBack, ours, listOf } = require('./rehearsal.js');

test('a file that is there already: nothing is opened', async () => { const m = world(), f = path.join(m.top, 'STOP'); fs.writeFileSync(f, ''); await assert.rejects(go(m, 'whole', { 'stop-file': f }), /called off/); allBack(m); });
test('a file that comes while it is open: closed, all put back, and the next folder is not opened', async () => {
  const m = world(), f = path.join(m.top, 'STOP'), seen = path.join(m.docs, 'logs/log.txt'), list = listOf(m, [{ name: 'a', track: 't180b_a' }, { name: 'b', track: 't180b_b', 'unless-opened': 'a' }]);
  const t = setInterval(() => { if (fs.existsSync(seen)) { clearInterval(t); setTimeout(() => fs.writeFileSync(f, ''), 700); } }, 50);
  const r = await go(m, 'hang', { ...list, 'stop-file': f }); assert.strictEqual(r.exit, 1); assert.match(r.said, /CALLED OFF/); assert.doesNotMatch(r.said, /=== b/); allBack(m); assert.deepStrictEqual(await ours(m), []);
});
test('tries 1: a game that ends at once is not opened again', async () => { const m = world(), r = await go(m, 'quick', { tries: '1' }); assert.strictEqual(r.exit, 1); assert.strictEqual((r.said.match(/the game is open/g) || []).length, 1); assert.doesNotMatch(r.said, /once more/); allBack(m); });

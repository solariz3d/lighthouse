'use strict';
// A whole visit of several folders, each of which does something else.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const { w, world, listOf, go, allBack } = require('./rehearsal.js');
const { BIG } = require('./keep.js');
test('one that hangs and one that crashes cost the others nothing, the stand-in is opened, each has its hour, and every file is back', async () => {
  const m = world(), list = listOf(m, [{ name: 'all', track: 't180b_all', 'load-limit': 3 }, { name: 'land', track: 't180b_land', 'unless-opened': 'all' }, { name: 'crash', track: 't180b_crash' }, { name: 'night', track: 't180b_land', hour: 22 }]);
  const r = await go(m, JSON.stringify({ t180b_all: 'hang', t180b_land: 'whole', t180b_crash: 'closed' }), list), at = (n) => JSON.parse(fs.readFileSync(path.join(m.out, 'visit.json'), 'utf8')).find((p) => p.name === n);
  assert.strictEqual(r.exit, 1, r.said); assert.deepStrictEqual(['all', 'land', 'crash', 'night'].map((n) => at(n).state), ['hung', 'gone through', 'crashed', 'gone through']); allBack(m);
  assert.strictEqual(at('land').run.tour.hour, 12); assert.strictEqual(at('night').run.tour.hour, 22); assert.ok(at('all').run.memory.rows.some((x) => x.game > 0), JSON.stringify(at('all').run.memory));
  const page = fs.readFileSync(path.join(m.out, 'sheet.html'), 'utf8'); for (const [, f] of page.matchAll(/<img[^>]* src="([^"]+)"/g)) assert.ok(fs.existsSync(path.join(m.out, f)), f); assert.match(page, /night\/pictures\/pad\.jpg/); assert.match(page, /something is missing/);
});
test('a big file of the cache that the game writes over in place comes back', async () => { const m = world(), f = path.join(m.game, 'cache/big.bin'); w(f, Buffer.alloc(BIG + 5, 7)); const r = await go(m, 'whole'); assert.strictEqual(r.exit, 0, r.said); assert.ok(fs.readFileSync(f).equals(Buffer.alloc(BIG + 5, 7))); });

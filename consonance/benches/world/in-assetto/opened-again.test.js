'use strict';
// A game that ends at once, and one that is not ours.
const { test } = require('node:test');
const assert = require('node:assert');
const { world, go, allBack, ours, hisGame } = require('./rehearsal.js');
test('a game that ends by itself at once is opened three times, no more', async () => { const m = world(), r = await go(m, 'quick'); assert.strictEqual(r.exit, 1); assert.match(r.said, /3 openings/); allBack(m); });
test('another game of the same name that opens later is never closed', async () => { const m = world(), his = hisGame(m); try { await go(m, 'hang', { 'load-limit': '2' }); assert.deepStrictEqual((await ours(m)).map((r) => r.pid), [his.pid]); } finally { his.kill(); } });

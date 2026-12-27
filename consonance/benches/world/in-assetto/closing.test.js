'use strict';
// How a visit ends when the game does not do as it should.
const { test } = require('node:test');
const assert = require('node:assert');
const { world, go, allBack, ours, hisGame } = require('./rehearsal.js');
test('a load that hangs is closed at the limit, said, and all is put back', async () => { const m = world(), r = await go(m, 'hang', { 'load-limit': '3' }); assert.strictEqual(r.exit, 1); assert.match(r.said, /IT HUNG/); assert.strictEqual((await ours(m)).length, 0); allBack(m); });
test('a game closed in the middle by hand is said, not tried again, and all is put back', async () => { const m = world(), r = await go(m, 'closed'); assert.strictEqual(r.exit, 1); assert.match(r.said, /THE GAME CLOSED/); assert.doesNotMatch(r.said, /openings/); allBack(m); });

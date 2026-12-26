'use strict';
// A file written where nothing was kept: it cannot be put back, so it must be said.
const { test } = require('node:test');
const assert = require('node:assert');
const { world, go } = require('./rehearsal.js');
test('a file the game writes over outside the kept folders is named, and the visit does not pass', async () => { const m = world(); process.env.PRETEND_STRAY = 'content/tracks/his_track/a.kn5'; const r = await go(m, 'whole'); assert.strictEqual(r.exit, 1); assert.match(r.said, /WRITTEN ELSEWHERE.*his_track.a\.kn5/); });

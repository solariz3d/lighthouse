'use strict';
// When a visit does not begin.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const { w, world, go, allBack, ours, hisGame } = require('./rehearsal.js');
test('a game that is open already stops it before anything is touched, and stays open', async () => { const m = world(); w(m.procs, '1|acs|1|\n'); const his = hisGame(m); try { await assert.rejects(go(m, 'whole'), /acs is open/); assert.deepStrictEqual(fs.readdirSync(m.visits), []); assert.strictEqual((await ours(m)).length, 1); allBack(m); } finally { his.kill(); } });
test('a folder of that name already in the game is refused and left alone', async () => { const m = world(); w(path.join(m.game, 'content/tracks/t180b_world/his.txt'), 'his'); await assert.rejects(go(m, 'whole'), /is there already/); assert.ok(fs.existsSync(path.join(m.game, 'content/tracks/t180b_world/his.txt'))); });
test('a track that is not whole is refused before anything is touched', async () => { const m = world(); fs.rmSync(path.join(m.top, 't180b_world/a.kn5')); await assert.rejects(go(m, 'whole'), /not whole: a.kn5/); allBack(m); });

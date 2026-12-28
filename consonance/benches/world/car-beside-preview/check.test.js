'use strict';
// What the bench looks at, for each variation the card lists. The hub itself is not opened here: that part has been run on real cars only.
const { test } = require('node:test'), assert = require('node:assert'), { wanted, run } = require('./run.js');
const car = (id, ...skins) => ({ id, active: null, skins: skins.map((s) => ({ id: s })) }), HUB = { cars: [{ ...car('one', 'a', 'b'), active: car('one_active', 'a') }, car('two', 'c')], protos: [car('old', 'red')], novices: [car('small', 'plain')] };
test('one-look: every car in its first skin, the ring first, an active version beside its own', () => { assert.deepStrictEqual(wanted(HUB, {}).map((x) => `${x.n} ${x.kind} ${x.car} ${x.skin}`), ['1 ring one a', '2 ring one_active a', '3 ring two c', '4 proto old red', '5 novice small plain']); });
test('into-paint: one car named, and all its skins if asked', () => { assert.deepStrictEqual(wanted(HUB, { only: 'one', skins: 'all' }).map((x) => `${x.car} ${x.skin}`), ['one a', 'one b', 'one_active a']); assert.deepStrictEqual(wanted(HUB, { only: 'nobody' }), []); });
test('unreadable: a folder without cars is refused before anything opens', async () => { await assert.rejects(run({ inputs: { px: '10x10', 'cars-from': __dirname, checkout: '.' }, out: __dirname, log() {} }), /no content\/cars/); });

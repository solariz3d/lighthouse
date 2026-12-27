'use strict';
// What ends a visit of several folders, and what does not.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const { world, listOf, go, allBack } = require('./rehearsal.js');
const { visit } = require('./visit.js'), { STAND_IN } = require('./pretend.js');
const states = (m) => JSON.parse(fs.readFileSync(path.join(m.out, 'visit.json'), 'utf8')).map((p) => p.state);
const two = [{ name: 'a', track: 't180b_a' }, { name: 'b', track: 't180b_b' }];
test('the person at the screen closes the game: the rest is not opened', async () => { const m = world(), r = await go(m, JSON.stringify({ t180b_a: 'byhand', t180b_b: 'whole' }), listOf(m, two)); assert.strictEqual(r.exit, 1); assert.deepStrictEqual(states(m), ['closed by hand', 'not opened']); allBack(m); });
test('a first part that fails ends the visit, and the others are not opened', async () => { for (const how of ['vanish', 'closed']) { const m = world(), r = await go(m, JSON.stringify({ t180b_a: how, t180b_b: 'whole' }), listOf(m, two)); assert.strictEqual(r.exit, 1); assert.deepStrictEqual(states(m), ['crashed', 'not opened']); assert.match(r.said, /the first part failed/); allBack(m); } });
test('a game that is gone without its last line was not closed by hand: a later one goes on after it', async () => { const m = world(), three = listOf(m, [{ name: 'z', track: 't180b_z', 'load-limit': 100, 'tour-limit': 100 }, ...two]); await go(m, JSON.stringify({ t180b_z: 'whole', t180b_a: 'vanish', t180b_b: 'whole' }), three); assert.deepStrictEqual(states(m), ['gone through', 'crashed', 'gone through']); allBack(m); });
test('a folder that is not whole is written down, and one that only stands in is not needed', async () => { const m = world(), l = listOf(m, [{ name: 'bad', track: 't180b_bad' }, ...two.slice(0, 1), { name: 'c', track: 't180b_b', 'unless-opened': 'a' }]); fs.rmSync(path.join(m.top, 't180b_bad/a.kn5')); const r = await go(m, 'whole', l); assert.deepStrictEqual(states(m), ['not opened', 'gone through', 'not needed']); assert.match(r.said, /bad: not opened: .*not whole: a\.kn5/); allBack(m); });
test('his own game opened between two parts: no more is opened, not even tried, for he may close it again', async () => { const m = world(); process.env.PRETEND_OPENS = m.procs; try { const r = await go(m, 'whole', listOf(m, [...two, { name: 'c', track: 't180b_c' }])); assert.deepStrictEqual(states(m), ['gone through', 'not opened', 'not opened']); assert.match(r.said, /acs is open/); assert.doesNotMatch(r.said, /=== c/); allBack(m); } finally { delete process.env.PRETEND_OPENS; } });
test('when the time of the whole visit is over the open game is closed, and all is put back', async () => {
  const m = world(); Object.assign(process.env, { PRETEND: 'hang', PRETEND_DOCS: m.docs, CONSONANCE_PROC_LIST: m.procs, NODE_OPTIONS: '--require ' + JSON.stringify(path.join(__dirname, 'pretend.js').replace(/\\/g, '/')) });
  const r = await visit({ track: path.join(m.top, 't180b_world'), stops: [{ name: 'pad' }], game: m.game, exe: STAND_IN, docs: m.docs, visits: m.visits, car: 'abarth500', skin: '0_white_scorpion', weather: '3_clear', far: 1000, settle: 1, watch: 1, loadLimit: 60, tourLimit: 60, steam: false, deadline: Date.now() + 4000, log() {} }); assert.strictEqual(r.runs[0].how, 'late'); assert.ok(r.back.ok); allBack(m);
});

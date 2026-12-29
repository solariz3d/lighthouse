'use strict';
// What is missing after a leap of the camera and on a photographed way: the app played in Lua over a made-up game, its pictures drawn with holes where the test puts them.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path'), scratch = require('../../../tools/scratch.js');
const { stopsOf } = require('./run.js'), { play, draw } = require('./play.js'), { look, leapOf, leapWords, seenWords } = require('./seen.js');
const FAR = [{ name: 'here', eye: [0, 10, 0], look: [0, 10, 50] }, { name: 'there', eye: [4000, 10, 0], look: [4000, 10, 50], jump: 4 }], WAY = [{ name: 'way', way: [[0, 10, 0], [1000, 10, 0]], speed: 100, ahead: 50, seen: 200 }];
async function gone(stops, holeOf) { const dir = scratch.mkdtemp('in-assetto-jump-'), r = await play({ stops, settle: 1, watch: 0.5 }); assert.strictEqual(r.tour.why, 'whole', JSON.stringify(r.tour)); assert.deepStrictEqual(r.tour.notes, []); draw(r.shots, dir, holeOf); await look(r.tour, dir); return { ...r, last: r.tour.stops.at(-1) }; }

test('a hole that closes after a leap is found, with its worst picture and the time all stood', async () => {
  const { last } = await gone(FAR, (s) => (s.leapt < 0.9 ? 0.3 * (1 - s.leapt / 0.9) : 0)), t = last.leap.told; assert.strictEqual(Math.round(last.leap.metres), 4000);
  assert.strictEqual(t.worst, 'there-jump-1'); assert.ok(t.share > 0.1 && t.before < 0.95 && t.stood > 0.7 && t.stood < 1.2, JSON.stringify(t)); assert.match(leapWords(last.leap), /after a leap of 4\.0 km all stood by/);
});
test('a leap with nothing missing says so, and one still open at its end does not pass for whole', async () => {
  assert.match(leapWords((await gone(FAR, () => 0)).last.leap), /nothing was seen missing/); const row = [0.3, 0.3, 0.2, 0.2, 0.1, 0].map((share, i) => ({ name: 'p' + i, after: i, share })); assert.strictEqual(leapOf(row).stood, null);
});
test('a hole one drives past is found at its place, for it is held against the same place stood at', async () => {
  const { last, shots } = await gone(WAY, (s) => (/-seen-3$/.test(s.name) ? 0.25 : 0)), at = (n) => shots.find((s) => s.name === n), t = last.seen.told; assert.strictEqual(t.pairs, 4);
  for (const k of [1, 2, 3, 4]) assert.ok(Math.abs(at('way-seen-' + k).x - at('way-still-' + k).x) < 0.01 && Math.abs(at('way-seen-' + k).x - 200 * k) < 0.01, 'the same place, ' + k);
  assert.deepStrictEqual([t.at, t.worst, t.over], [600, 'way-seen-3', ['way-seen-3']]); assert.match(seenWords(last.seen), /at 1 of 4 places clearly more was other, the worst 600 m along/);
});
test('pictures that are not there are said, not taken for whole', async () => { const tour = { stops: [{ name: 'a', picture: 'refused', leap: { metres: 10, row: [{ name: 'a-jump-1', after: 0, picture: 'refused' }] } }] }; await look(tour, scratch.mkdtemp('in-assetto-jump-')); assert.match(leapWords(tour.stops[0].leap), /NOTHING CAN BE SAID/); });
test('a leap without a place, or a photographed stop without a way, is refused', () => {
  const read = (s) => { const f = path.join(scratch.mkdtemp('in-assetto-jump-'), 's.json'); fs.writeFileSync(f, JSON.stringify([s].flat())); return () => stopsOf(f); };
  assert.throws(read({ name: 'a', jump: 5 }), /jump is seconds/); assert.throws(read({ ...FAR[1], jump: 60 }), /jump is seconds/); assert.throws(read({ ...FAR[0], seen: 100 }), /with a way/); assert.throws(read([FAR[1], { name: 'there-jump-2' }]), /name of one of its pictures/); assert.doesNotThrow(read(FAR));
});

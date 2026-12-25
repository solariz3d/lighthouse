'use strict';
/* node --test consonance/benches/world/frame-times/tour.test.js : the arithmetic of tour.js, no browser */
const test = require('node:test');
const assert = require('node:assert');
const { busyOf, figures, low, limitOf, beside, collections, stagesOf, auditOf, onOf, openingOf } = require('./tour.js');

const rows = (ms) => ms.map((m, i) => [m, 0.5, 1.5, i]);

test('a low is the mean of the slowest share, and of one frame at the least', () => {
  assert.equal(low([1, 1, 1, 9, 3], 0.4), 6);
  assert.equal(low([1, 2, 5], 0.001), 5);
});

test('a spell with no frames says so and does not divide by nothing', () => {
  assert.deepEqual(figures([]), { frames: 0 });
});

test('rare long frames move the lows and leave the median', () => {
  const f = figures(rows(Array.from({ length: 1000 }, (_, i) => (i % 100 === 50 ? 20 : 4))));
  assert.equal(f.median, 4); assert.equal(f.low1, 20); assert.equal(f.over8, 10);
});

test('a spell that turned from one state to the other shows it in its halves', () => {
  assert.deepEqual(figures(rows([...Array(50).fill(3), ...Array(50).fill(7)])).halves, [3, 7]);
});

test('the limit is the longest lane, or two when they are level', () => {
  assert.equal(limitOf({ scriptOwn: 2, card: 4, mean: 4.2 }), 'card');
  assert.equal(limitOf({ scriptOwn: 4, card: 3.8, mean: 4.2 }), 'script and card, level');
  assert.equal(limitOf({ scriptOwn: 4, card: null, mean: 4.2 }), 'not read');
  assert.match(limitOf({ scriptOwn: 2, card: 1, mean: 4.2 }), /^the browser/);
});

test('a long frame under another program\'s burst is found, and a burst with none is not blamed', () => {
  const cpu = Array.from({ length: 600 }, (_, i) => [i * 10, i < 200 ? 0 : i < 400 ? 300 : 600]);   // two bursts, at 2 s and at 4 s
  const frames = []; for (let t = 4; t < 6000; t += 4) frames.push([t, 4]);
  const calm = beside(cpu, frames); assert.equal(calm.bursts, 2); assert.equal(calm.over8, 0);
  const hit = beside(cpu, frames.map(([t, m]) => (t === 2000 ? [t, 30] : [t, m]))); assert.equal(hit.over8, 1);
});

test('a full collection in many pieces is one, small ones are counted apart, and a piece inside another is not counted twice', () => {
  const X = (name, ms, dur, tid = 1) => ({ ph: 'X', name, pid: 1, tid, ts: ms * 1000, dur: dur * 1000 });
  const c = collections([X('MinorGC', 100, 2), X('V8.GCScavenger', 100.2, 1.5), X('V8.GCIncrementalMarking', 5000, 7), X('V8.GCIncrementalMarking', 5010, 7), X('MajorGC', 5020, 20), X('V8.GCFinalizeMC', 5021, 12), X('V8.GCIncrementalMarking', 60000, 5), X('V8.GCIncrementalMarking', 30000, 0.3), X('V8.GC_BACKGROUND', 5000, 900, 2)], 0);
  assert.deepEqual(c.small, { n: 1, ms: 2, longest: 2 });
  assert.deepEqual(c.full, [{ from: 5, to: 5.02, ms: 34, longest: 20, pieces: 3, worst: ['MajorGC 20', 'V8.GCIncrementalMarking 7', 'V8.GCIncrementalMarking 7'] }, { from: 60, to: 60, ms: 5, longest: 5, pieces: 1, worst: ['V8.GCIncrementalMarking 5'] }]);
});

test('a trace with no collections says none', () => {
  assert.deepEqual(collections([], 0), { full: [], small: { n: 0, ms: 0, longest: 0 } });
});

test('a stage has the time of all it called, and one inside itself is counted once', () => {
  const n = (id, functionName, children = []) => ({ id, callFrame: { functionName }, children });
  const profile = { nodes: [n(1, '(root)', [2, 5]), n(2, 'render', [3]), n(3, 'render', [4]), n(4, 'draw'), n(5, 'tick')], samples: [2, 3, 4, 5], timeDeltas: [10, 20, 30, 40] };
  assert.deepEqual(stagesOf(profile, { drawing: ['render'], draw: ['draw'], hub: ['tick'] }), { drawing: 60, draw: 30, hub: 40 });
});

test('a check that let next to nothing be does not pass on its 0, and one that missed says so', () => {
  assert.match(auditOf({ missed: 0, let: 35, drawn: 6400 }), /^SAYS NOTHING/);
  assert.match(auditOf({ missed: 0, let: 5000, drawn: 6400 }), /^held/);
  assert.match(auditOf({ missed: 2, let: 5000, drawn: 6400 }), /^WRONG/);
});

test('the card is counted once for each moment it worked: passes that overlap are not added together', () => {
  assert.equal(busyOf([[0, 6, 1], [4, 10, 2]]), 5);       // two frames, 0 to 10
  assert.equal(busyOf([[0, 3, 1], [7, 10, 1]]), 6);       // one frame with a gap in it
  assert.equal(busyOf([[0, 10, 1], [2, 4, 1]]), 10);      // one inside another
  assert.equal(busyOf([]), null);
});

test('a drive on a named road starts where it is told and ends with the road', () => {
  const roads = [{ name: 'a rim', p: Array.from({ length: 101 }, (_, i) => [i * 10, 0]), y: Array.from({ length: 101 }, (_, i) => i) }];
  const l = onOf(roads, 'a rim', 200); assert.equal(l.from, 200); assert.equal(l.seconds, 10); assert.equal(l.line.y[0], 20);
  assert.throws(() => onOf(roads, 'a rim', 990), /nothing to drive/);
  assert.throws(() => onOf(roads, 'no such'), /no road/);
});

test('an opening counts its long frames, and one still loading says so', () => {
  const o = openingOf({ shown: 1000, settled: null, frames: [[1010, 10], [1040, 30], [1100, 60]] });
  assert.equal(o.over25, 2); assert.equal(o.over50, 1); assert.equal(o.longest, 60); assert.equal(o.settled, null);
});

test('an eye of one\'s own is read as map-stills reads it, and one that lacks a number is refused', () => {
  const { eyesOf } = require('./tour.js'), [a] = eyesOf('edge: 60,-70,8 to 0,0,30');
  assert.deepStrictEqual([a.id, a.eye.x, a.eye.z, a.eye.up, a.eye.tx, a.eye.tz, a.eye.tup], ['edge', 60, -70, 8, 0, 0, 30]); assert.deepStrictEqual(eyesOf(''), []);
  assert.throws(() => eyesOf('edge: 60,-70 to 0,0,30'), /an eye is like/);
});

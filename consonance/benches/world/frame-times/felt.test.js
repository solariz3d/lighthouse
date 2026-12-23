'use strict';
// felt.test.js: the arithmetic of felt.js, on frames made by hand. No browser.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const F = require('./felt.js');

const run = (...list) => { let t = 1000; return list.flatMap(([n, ms]) => Array.from({ length: n }, () => ({ end: (t += ms), ms }))); };
const ACTS = [{ name: 'looking round', kind: 'look', from: 1000 }, { name: 'change 1, round 1', kind: 'change', from: 3000 }];

test('a smooth run is not bad', () => { const f = F.figures(run([1000, 4])); assert.equal(F.isBad(f), false); assert.equal(f.slow, 0); assert.equal(f.median, 4); });
test('one stop over 100 ms makes a run bad', () => { const f = F.figures(run([500, 4], [1, 140], [500, 4])); assert.equal(f.stops, 1); assert.equal(F.isBad(f), true); assert.equal(f.held, 140); });
test('a second under 60 frames makes a run bad with no stop in it', () => { const f = F.figures(run([250, 4], [50, 20], [250, 4])); assert.equal(f.stops, 0); assert.equal(f.slow, 1); assert.equal(F.isBad(f), true); });
test('a frame longer than a second leaves every second it covers slow', () => { assert.deepEqual(F.slowSeconds(run([250, 4], [1, 2500], [375, 4])), [1, 2]); });
test('the last second, cut short, is not called slow', () => { assert.deepEqual(F.slowSeconds(run([260, 4])), []); });
test('no frames give no figures and no fault', () => { const f = F.figures([]); assert.equal(f.longest, null); assert.equal(F.isBad(f), false); assert.deepEqual(F.slowSeconds([]), []); });
test('a long frame is told by what was being done when it came', () => {
  const S = F.sheetOf({ frames: run([600, 4], [1, 120], [100, 4]), acts: ACTS }); assert.equal(S.worst[0].act, 'change 1, round 1'); assert.equal(S.worst[0].at, 2.4); assert.equal(S.kinds.find((k) => k.kind === 'look').stops, 0); assert.equal(S.kinds.find((k) => k.kind === 'change').stops, 1);
});
test('frames before the hand begins are left out', () => { const S = F.sheetOf({ frames: [{ end: 900, ms: 700 }, ...run([500, 4])], acts: ACTS }); assert.equal(S.longest, 4); });
test('script in a long frame is named by its file', () => { const d = F.doing({ end: 200, ms: 100 }, [{ from: 90, ms: 80, what: 'building', file: 'world.js', fn: 'goNow' }, { from: 170, ms: 30, idle: true }]); assert.match(d.text, /building 70 \(world\.js goNow\)/); assert.equal(d.parts['waiting for the card or the browser'], 30); });
test('a wait with a shader in flight is told from a plain wait', () => { const d = F.doing({ end: 200, ms: 100 }, [{ from: 100, ms: 100, idle: true }], [{ kind: 'pipeline', from: 50, to: null }]); assert.equal(d.parts['waiting, shaders with the driver'], 100); assert.equal(d.shaders, 1); });
test('a planted stall is found in its act and by its name, and nowhere else', () => {
  const frames = run([600, 4], [1, 160], [100, 4]), looks = [{ from: 3405, ms: 150, what: 'building', file: 'world.js', fn: 'goNow' }], S = F.sheetOf({ frames, acts: ACTS, looks }), plant = { ms: 150, at: 3405, act: 'change 1, round 1', fn: 'world.js goNow' };
  assert.equal(F.plantIn(S, plant).ok, true); assert.equal(F.plantIn(S, { ...plant, act: 'looking round' }).ok, false); assert.equal(F.plantIn(S, { ...plant, fn: 'world.js upload' }).ok, false); assert.equal(F.plantIn(S, { ...plant, at: 1200 }).ok, false);
  assert.equal(F.plantIn(S, { ...plant, at: 3396 }).ok, true, 'a few ms off the frame'); assert.equal(F.plantIn(S, { ...plant, at: 3370 }).ok, false, 'a quarter of it in another frame');
});
test('a function inside a long frame is counted there and not in a short one', () => {
  const fn = (functionName) => ({ functionName, url: 'http://x/app/a.js', lineNumber: 4 }), profile = { startTime: 0, nodes: [{ id: 1, callFrame: { functionName: '(root)', url: '', lineNumber: -1 }, children: [2] }, { id: 2, callFrame: fn('outer'), children: [3] }, { id: 3, callFrame: fn('inner') }], samples: [3, 2, 3], timeDeltas: [0, 60000, 40000] };
  const w = F.within(profile, 0, [{ end: 100, ms: 100 }]); assert.deepEqual(w.all, [['outer a.js:5', 100], ['inner a.js:5', 60]]); assert.deepEqual(w.self, [['inner a.js:5', 60], ['outer a.js:5', 40]]); assert.deepEqual(F.within(profile, 0, []), { all: [], self: [] });
});
test('what is taken away is said by name, and an unknown name is refused', () => { assert.deepEqual(F.wantOf('cars,load'), { cars: false, first: true, clock: true, load: false }); assert.deepEqual(F.wantOf(''), { cars: true, first: true, clock: true, load: true }); assert.throws(() => F.wantOf('window'), /not window/); });
test('nothing that is written down can carry a car\'s name', () => { const text = fs.readFileSync(path.join(__dirname, 'felt.js'), 'utf8'); assert.doesNotMatch(text, /state\.cars|\.kn5|car\.id/); });

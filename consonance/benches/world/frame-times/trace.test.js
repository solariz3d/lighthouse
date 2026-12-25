'use strict';
// The arithmetic of the trace's sheet, with no browser: made-up slices of threads in, busy time and names out.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const T = require('./trace.js');

const thread = (name, pid, slices) => T.order({ pid, tid: 1, name, ts: slices.map((s) => s[0]), dur: slices.map((s) => s[1]), cpu: slices.map((s) => (s[3] === undefined ? -1 : s[3])), id: slices.map((s) => s[2]) });
const NAMES = ['task', 'make a pipeline', 'compile', 'draw'];

test('a name has its own time only: what it called is taken out', () => {
  const t = thread('CrGpuMain', 2, [[0, 100000, 0, 90000], [10000, 80000, 1], [20000, 50000, 2]]), r = T.within(t, 0, 100000);
  assert.strictEqual(r.busy, 100000); assert.strictEqual(r.cpu, 90000); assert.deepStrictEqual([...r.own].sort(), [[0, 20000], [1, 30000], [2, 50000]]);
});
test('a window cuts the slices that cross its edges, and the processor\'s share with them', () => {
  const t = thread('CrGpuMain', 2, [[0, 100000, 0, 50000], [20000, 50000, 2]]), r = T.within(t, 40000, 60000);
  assert.strictEqual(r.busy, 20000); assert.strictEqual(r.cpu, 10000); assert.deepStrictEqual([...r.own], [[2, 20000]]);
});
test('a thread that was not busy in the window is not busy', () => {
  const t = thread('CrGpuMain', 2, [[0, 1000, 0], [900000, 1000, 0]]), r = T.within(t, 100000, 800000);
  assert.strictEqual(r.busy, 0); assert.strictEqual(r.own.size, 0);
});
test('a stop is put in the thread that was busy through it, with the work named', () => {
  const page = thread('CrRendererMain', 1, [[0, 5000, 3, 5000], [200000, 5000, 3, 5000]]), card = thread('CrGpuMain', 2, [[100000, 95000, 0, 94000], [101000, 90000, 2]]);
  const frames = [[100, 5], [200, 100], [205, 5]], S = T.sheetOf({ frames, shown: 0, end: 300, lanes: T.lanesOf(new Map([['a', page], ['b', card]])), names: NAMES, shift: 0, stops: 1 });
  assert.strictEqual(S.stops.length, 1); assert.strictEqual(S.stops[0].ms, 100); assert.strictEqual(S.stops[0].sat, "the drawing process's main thread");
  assert.deepStrictEqual(S.stops[0].lanes[0].names[0], ['compile', 90]);
});
test('a stop with no thread busy is said to sit in none of them', () => {
  const page = thread('CrRendererMain', 1, [[0, 5000, 3, 5000]]), card = thread('CrGpuMain', 2, [[0, 2000, 0, 2000]]);
  const S = T.sheetOf({ frames: [[100, 5], [200, 100]], shown: 0, end: 300, lanes: T.lanesOf(new Map([['a', page], ['b', card]])), names: NAMES, shift: 0, stops: 1 });
  assert.strictEqual(S.stops[0].sat, 'no thread of the browser');
});
test('a trace file is read event by event, braces inside a string and all, and a begin with its end is one slice', () => {
  const file = path.join(os.tmpdir(), `zz-trace-test-${process.pid}.json`);
  fs.writeFileSync(file, '{"traceEvents":[{"ph":"M","name":"thread_name","pid":2,"tid":1,"args":{"name":"CrGpuMain"}},\n{"ph":"X","name":"a } in \\"its\\" name {","pid":2,"tid":1,"ts":10,"dur":50,"tdur":40,"args":{"data":{"label":"wall"}}},{"ph":"B","name":"b","pid":2,"tid":1,"ts":100},{"ph":"E","pid":2,"tid":1,"ts":160}],"metadata":{"x":1}}');
  try { const R = T.read(file), t = R.threads.get('2 1');
    assert.strictEqual(R.events, 5); assert.strictEqual(t.name, 'CrGpuMain'); assert.deepStrictEqual(t.dur, [50, 60]); assert.deepStrictEqual(t.id.map((i) => R.names[i]), ['a } in "its" name { (wall)', 'b']);
  } finally { fs.rmSync(file, { force: true }); }
});

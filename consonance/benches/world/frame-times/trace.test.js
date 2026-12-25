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
test('the frames over the mark are counted by when, by the place coming in and by what the page was at', () => {
  // shown at 1000; three long frames: 40 ms ending 5040 (building in a.js), 30 ms ending 35030 (drawing), 60 ms ending 70060 (half building in b.js, half memory); one of 20 ms that is under the mark
  const frames = [[900, 90], [5040, 40], [6000, 20], [35030, 30], [70060, 60]], areas = [['dam', 20000], ['farms', 50000]];
  const looks = [{ from: 5000, ms: 40, what: 'building', file: 'a.js', fn: 'make' }, { from: 35000, ms: 30, what: 'drawing', file: 'world.js', fn: 'render' }, { from: 70000, ms: 30, what: 'building', file: 'b.js', fn: 'lay' }, { from: 70030, ms: 30, what: 'memory', file: '', fn: '' }];
  const G = T.longOf({ frames, shown: 1000, end: 91000, areas, looks }, 25, 30);
  assert.strictEqual(G.frames, 3); assert.strictEqual(G.ms, 130); assert.deepStrictEqual(G.spells, [[0, 1, 40], [30, 1, 30], [60, 1, 60]]);
  assert.deepStrictEqual(G.during, [['after the last place seen', 1, 60], ['dam coming in', 1, 40], ['farms coming in', 1, 30]]);
  assert.deepStrictEqual(G.parts, [['building', 2, 70], ['drawing', 1, 30], ['memory', 1, 30]]); assert.deepStrictEqual(G.files, [['building: a.js', 1, 40], ['drawing: world.js', 1, 30], ['building: b.js', 1, 30]]);
  assert.strictEqual(T.longOf({ frames, shown: 1000, end: 91000, areas }, 25, 30).read, false, 'a finished run read again has no looks, and says so');
  assert.ok(T.longLines(G).some((l) => /building: a\.js 40 \(in 1\)/.test(l)));
});
test('a trace file is read event by event, braces inside a string and all, and a begin with its end is one slice', () => {
  const file = path.join(os.tmpdir(), `zz-trace-test-${process.pid}.json`);
  fs.writeFileSync(file, '{"traceEvents":[{"ph":"M","name":"thread_name","pid":2,"tid":1,"args":{"name":"CrGpuMain"}},\n{"ph":"X","name":"a } in \\"its\\" name {","pid":2,"tid":1,"ts":10,"dur":50,"tdur":40,"args":{"data":{"label":"wall"}}},{"ph":"B","name":"b","pid":2,"tid":1,"ts":100},{"ph":"E","pid":2,"tid":1,"ts":160}],"metadata":{"x":1}}');
  try { const R = T.read(file), t = R.threads.get('2 1');
    assert.strictEqual(R.events, 5); assert.strictEqual(t.name, 'CrGpuMain'); assert.deepStrictEqual(t.dur, [50, 60]); assert.deepStrictEqual(t.id.map((i) => R.names[i]), ['a } in "its" name { (wall)', 'b']);
  } finally { fs.rmSync(file, { force: true }); }
});
test('the opening by the second sets the page beside the drawing process, by the second to the first picture and by ten after it', () => {
  // the page builds through its first second and waits for a shader through the next; the drawing process compiles from 1.0 to 1.8 s, on a clock 500 ms ahead of the page's
  const page = thread('CrRendererMain', 1, [[500000, 1000000, 3]]), card = thread('CrGpuMain', 2, [[1500000, 800000, 2, 700000]]), lanes = T.lanesOf(new Map([['a', page], ['b', card]]));
  const looks = [{ from: 0, ms: 1000, what: 'building', file: 'hub/a.js', fn: 'make', place: 'hub', under: [] }, { from: 1000, ms: 1000, idle: true }, { from: 2000, ms: 38000, idle: true }], spans = [{ kind: 'pipeline', name: 'renderPipeline_wall_7', from: 1000, to: 2000 }, { kind: 'step', name: 'compile', from: 1000, to: 2000 }];
  const G = T.secondsOf({ looks, spans, files: [], areas: [], frames: [[2100, 100], [2200, 100]], sends: [], buffers: [], made: { 7: 'wall' }, shown: 2000, end: 40000, lanes, names: NAMES, shift: -500 }), [a, b, c] = G.rows;
  assert.strictEqual(a.page.building, 1000); assert.strictEqual(a.card[0].busy, 0); assert.strictEqual(b.page.shaders, 1000); assert.strictEqual(b.during, 'compile'); assert.deepStrictEqual(b.card[0], { busy: 800, cpu: 700, names: [['compile', 800]] }); assert.strictEqual(b.making, 1);
  assert.strictEqual(c.frames, 2); assert.deepStrictEqual(G.rows.map((r) => r.from), [0, 1, 2, 3, 4, 5, 15, 25, 35]); assert.strictEqual(G.rows.reduce((s, r) => s + r.s, 0), 40); assert.strictEqual(G.rows.at(-1).s, 5);
  assert.ok(T.secondLines(G, 2000).some((l) => /waiting for wall 1000/.test(l) && /compile 800/.test(l)));
});

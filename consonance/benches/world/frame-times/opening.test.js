'use strict';
// The arithmetic of the opening's sheet, with no browser: made-up looks at the page's thread in, seconds and names out.
const { test } = require('node:test');
const assert = require('node:assert');
const O = require('./opening.js');

const idle = (from, ms) => ({ from, ms, idle: true }), work = (from, ms, what, file = '', fn = '', place = null) => ({ from, ms, what, file, fn, place, under: file ? [`${file} ${fn}`] : [] });
const rec = (o) => ({ looks: [], spans: [], files: [], frames: [], areas: [], sends: [], opened: 1000, end: 1000, ...o });
const sum = (ms) => Object.values(ms).reduce((a, b) => a + b, 0);

test('every second adds up to a second, and the seconds to the whole', () => {
  const S = O.sheetOf(rec({ end: 2500, looks: [idle(0, 700), work(700, 800, 'building', 'hub/sun.js', 'bake'), idle(1500, 1000)] }));
  assert.deepStrictEqual(S.seconds.map((r) => sum(r.ms)), [1000, 1000, 500]); assert.strictEqual(sum(S.total), 2500); assert.strictEqual(S.covered, 2500);
});
test('work that crosses into the next second is split between the two', () => {
  const S = O.sheetOf(rec({ end: 2000, looks: [work(700, 800, 'building', 'hub/sun.js', 'bake')] }));
  assert.deepStrictEqual(S.seconds.map((r) => r.ms.building), [300, 500]);
});
test('an idle page is waiting for what is in flight, by its name', () => {
  const S = O.sheetOf(rec({ looks: [idle(0, 100), idle(100, 100), idle(200, 100)], files: [{ name: 'http://127.0.0.1:1/app/home/world/outside/land.bin', from: 100, to: 200, bytes: 9 }] }));
  assert.strictEqual(S.total.reading, 100); assert.strictEqual(S.total.pause, 200); assert.deepStrictEqual(S.waited, [{ name: 'file outside/land.bin', ms: 100 }]);
});
test('a shader being made outranks a file being read', () => {
  const S = O.sheetOf(rec({ looks: [idle(0, 100)], spans: [{ kind: 'pipeline', name: 'renderPipeline_wall_12', from: 0, to: 100 }], files: [{ name: '/app/home/world/a.bin', from: 0, to: 100, bytes: 1 }] }));
  assert.strictEqual(S.total.shaders, 100); assert.strictEqual(S.total.reading, 0); assert.strictEqual(S.waited[0].name, 'pipeline waiting for wall');
});
test('a shader is called by the thing that wears it, where the hub says what that is', () => {
  const S = O.sheetOf(rec({ looks: [idle(0, 100)], made: { 12: 'hub-roof' }, spans: [{ kind: 'pipeline', name: 'renderPipeline_MeshBasicNodeMaterial_12', from: 0, to: 100 }] })); assert.strictEqual(S.pipelines.slowest[0].name, 'hub-roof'); assert.strictEqual(S.waited[0].name, 'pipeline waiting for hub-roof');
});
test('a file is ready when its shapes are made or its picture is sent, and not said to be where neither was seen', () => {
  const W = '/app/home/world/', file = (n) => ({ name: 'http://h:1' + W + n, from: 100, to: 150, bytes: 5 });
  const S = O.sheetOf(rec({ files: [file('assets/dam/works.glb'), file('assets/kit/clay_c.dds'), file('outside/land.bin')], spans: [{ kind: 'shape', name: 'dam/works.glb', from: 160, to: 400 }], buffers: [{ name: 'http://h:1' + W + 'assets/kit/clay_c.dds', at: 150, sent: 700 }] }));
  assert.deepStrictEqual(S.files.map((f) => [f.ms, f.ready]), [[50, 300], [50, 600], [50, null]]);
});
test('a file read twice is told, and each reading is ready at its own upload', () => {
  const n = 'http://h:1/app/home/world/assets/kit/clay_c.dds', S = O.sheetOf(rec({ files: [{ name: n, from: 100, to: 150, bytes: 5 }, { name: n, from: 500, to: 550, bytes: 5 }], buffers: [{ name: n, at: 151, sent: 200 }, { name: n, at: 551, sent: 900 }] }));
  assert.deepStrictEqual(S.files.map((f) => f.ready), [100, 400]); assert.deepStrictEqual(S.again, [{ name: 'assets/kit/clay_c.dds', times: 2, bytes: 5 }]);
});
test('of several files in flight the one that ends last is the one waited for', () => {
  const S = O.sheetOf(rec({ looks: [idle(0, 100)], files: [{ name: '/a.bin', from: 0, to: 150, bytes: 1 }, { name: '/b.bin', from: 0, to: 300, bytes: 1 }] })); assert.strictEqual(S.waited[0].name, 'file /b.bin');
});
test('something never finished counts as in flight until the end', () => {
  const S = O.sheetOf(rec({ looks: [idle(0, 1000)], spans: [{ kind: 'card', name: '', from: 400, to: null }] })); assert.strictEqual(S.pipelines.made, 0); assert.ok(S.total.card + S.total.pause === 1000);
});
test('the hub\'s own steps name the seconds before it is open, the areas the ones after', () => {
  const S = O.sheetOf(rec({ end: 4000, areas: [['dam', 3000], ['farms', 4000]], spans: [{ kind: 'step', name: 'desert', from: 0, to: 1000 }], looks: [0, 1, 2, 3].map((s) => idle(s * 1000, 1000)) }));
  assert.deepStrictEqual(S.seconds.map((r) => r.during[0].name), ['desert', 'dam', 'dam', 'farms']); assert.deepStrictEqual(S.areas.map((a) => [a.name, a.ms]), [['dam', 2000], ['farms', 1000]]);
});
test('an area is held by the shader in flight, also while the page draws frames meanwhile, and overlapping shaders count once', () => {
  const S = O.sheetOf(rec({ end: 3000, areas: [['dam', 3000]], looks: [work(1000, 2000, 'drawing', 'world.js', 'render')], spans: [{ kind: 'pipeline', name: 'a', from: 1200, to: 2000 }, { kind: 'pipeline', name: 'b', from: 1500, to: 2500 }] }));
  assert.deepStrictEqual([S.areas[0].shaderInFlight, S.areas[0].made, S.areas[0].shaders, S.areas[0].drawing], [1300, 2, 0, 2000]);
});
test('the longest frame after the opening is shown with what the page did in it', () => {
  const S = O.sheetOf(rec({ end: 2000, frames: [[900, 400], [1300, 80], [1400, 30]], looks: [work(1220, 60, 'building', 'areas/farms/rows.js', 'offLine', 'farms')] }));
  assert.strictEqual(S.late.longest, 80); assert.strictEqual(S.late.over, 1); assert.deepStrictEqual(S.late.frames[0].held, [{ name: 'building areas/farms/rows.js offLine', ms: 60 }]);
});
test('an opening with nothing recorded gives an empty sheet and no fault', () => { const S = O.sheetOf(rec({ opened: 0, end: 0 })); assert.deepStrictEqual(S.seconds, []); assert.strictEqual(S.late.longest, 0); assert.ok(O.linesOf(S, 'x').length > 1); });

const W = '/app/home/world/', three = '/app/vendor/three/build/three.webgpu.js', f = (fn, file = '', cls = '') => ({ fn, file, cls });
for (const [name, frames, want] of [
  ['a native upload is sending, whoever asked', [f('writeTexture'), f('_copy', three, 'WebGPUTextureUtils'), f('put', W + 'kit/surface.js')], ['sending', 'kit/surface.js']],
  ['a node builder is writing shaders, also when it runs the hub\'s own node code', [f('mudAt', W + 'areas/dam/wall.js'), f('build', three, 'NodeBuilder'), f('_render', three, 'Renderer')], ['shaders', 'areas/dam/wall.js']],
  ['a compile is shaders and not drawing', [f('project', three, 'X'), f('compileAsync', three, 'Renderer'), f('step', W + 'world.js')], ['shaders', 'world.js']],
  ['a render is drawing', [f('draw', three, 'WebGPUBackend'), f('_renderScene', three, 'Renderer'), f('render', W + 'world.js')], ['drawing', 'world.js']],
  ['the hub\'s own script is building', [f('hand', W + 'areas/farms/leaves.js'), f('build', W + 'areas/farms/index.js')], ['building', 'areas/farms/leaves.js']],
  ['a file\'s bytes made into shapes is unpacking', [f('applyMatrix4', '/app/vendor/three/build/three.core.js', 'Matrix4'), f('readShapes', W + 'kit/place.js')], ['unpacking', 'kit/place.js']],
  ['a script of nobody\'s is the browser\'s', [f('x', '/__page.js')], ['browser', '']],
]) test(name, () => { const d = O.doing(frames); assert.deepStrictEqual([d.what, d.file], want); });
test('a file names its place, and a shared part names none', () => {
  assert.deepStrictEqual(['areas/farms/index.js', 'assets/dam/works.glb', 'hub/sun.js', 'outside/land.bin', 'kit/place.js', 'assets/kit/steel_c.dds'].map((x) => O.placeOf(W + x)), ['farms', 'dam', 'hub', 'land', null, null]);
});
test('the classes of a script are found by their lines', () => assert.deepStrictEqual(O.classesOf('const a = 1;\nclass A extends B {\n  m() {\n  }\n}\nexport class C {\n}\n'), [{ name: 'A', from: 1, to: 4 }, { name: 'C', from: 5, to: 6 }]));

const profile = { startTime: 5000000, nodes: [{ id: 1, callFrame: { functionName: '(root)', url: '', lineNumber: -1 }, children: [2, 3, 4] }, { id: 2, callFrame: { functionName: '(idle)', url: '', lineNumber: -1 } }, { id: 3, callFrame: { functionName: 'openingBeacon', url: '', lineNumber: 0 } }, { id: 4, callFrame: { functionName: 'bake', url: 'http://h:1/app/home/world/hub/sun.js', lineNumber: 3 } }], samples: [2, 3, 4, 2], timeDeltas: [0, 1000, 8000, 2000] };
test('the profile\'s clock is set to the page\'s by the beacon', () => { const s = O.shiftOf(profile, 20); assert.strictEqual(s, 20 - 5001); assert.deepStrictEqual(O.looksOf(profile, s).map((l) => [l.from, l.ms, l.idle ? 'idle' : l.what]), [[19, 1, 'idle'], [20, 8, 'browser'], [28, 2, 'building']]); });
test('a profile without the beacon is refused', () => assert.throws(() => O.shiftOf({ ...profile, samples: [2, 2, 2, 2] }, 20), /beacon/));

const day = (extra, at = 1200) => O.sheetOf(rec({ end: 4000, opened: 0, looks: [work(at, extra, 'building', 'areas/farms/index.js', 'build', 'farms')] }));
test('a planted stall is found by name, size and second', () => { const r = O.plantIn(day(705), { name: 'areas/farms/index.js', ms: 700, at: 1200 }, day(5)); assert.deepStrictEqual([r.shown, r.off, r.second, r.right, r.ok], [700, 0, 1, true, true]); });
test('a planted stall that shows a quarter too small is not found', () => assert.strictEqual(O.plantIn(day(525), { name: 'areas/farms/index.js', ms: 700, at: 1200 }).ok, false));
test('a planted stall that shows in another second is not found', () => assert.strictEqual(O.plantIn(day(700, 2100), { name: 'areas/farms/index.js', ms: 700, at: 1200 }).ok, false));
test('a planted stall that does not show at all is not found', () => assert.strictEqual(O.plantIn(O.sheetOf(rec({ looks: [idle(0, 1000)] })), { name: 'areas/farms/index.js', ms: 700, at: 200 }).ok, false));
test('a file held back is found in the file\'s own time and in the wait for it', () => {
  const S = O.sheetOf(rec({ looks: [idle(0, 1000)], files: [{ name: W + 'outside/land.bin', from: 50, to: 960, bytes: 1 }] })), r = O.plantIn(S, { name: 'outside/land.bin', ms: 900, at: 51 }); assert.deepStrictEqual([r.shown, r.ok], [910, true]);
});
test('the stall is put at the head of the first exported function, and words that are not a plant are refused', () => {
  assert.match(O.stalled('import a;\nexport async function build(ctx, place, kit) {\n  go();\n}\n', 700), /build\(ctx, place, kit\) \{ \{ const t = .* < 700\); \}\n {2}go/);
  assert.match(O.stalled('export function one(a) {\n}\nexport function build(b) {\n  go();\n}\n', 7), /one\(a\) \{\n\}\nexport function build\(b\) \{ \{ const t/);   // build is what the hub calls
  assert.throws(() => O.stalled('const a = 1;\n', 5), /no exported function/); assert.throws(() => O.plantOf('farms'), /planted delay/); assert.throws(() => O.plantOf('a.js:0'), /planted delay/); assert.strictEqual(O.plantOf(''), null);
});
test('the machine\'s load is the share of its processors not idle between two looks, and none where no time went by', () => {
  const c = (user, idle) => [{ times: { user, nice: 0, sys: 0, idle, irq: 0 } }, { times: { user, nice: 0, sys: 0, idle, irq: 0 } }]; assert.strictEqual(O.busy(c(100, 100), c(175, 125)), 75); assert.strictEqual(O.busy(c(1, 1), c(1, 1)), null);
});
test('what stands beside the areas is told from the picture on, and the first minute has its middle and its slow frames', () => {
  const S = O.sheetOf(rec({ end: 90000, stands: [['light copy 1', 5000], ['ring', 19000]], frames: [[500, 900], ...Array.from({ length: 100 }, (_, i) => [2000 + i, i < 90 ? 6 : 20]), [70000, 900]] }));
  assert.deepStrictEqual(S.stands, [{ name: 'light copy 1', after: 4000 }, { name: 'ring', after: 18000 }]); assert.deepStrictEqual(S.minute, { frames: 100, middle: 6, slow: 20 });
  assert.ok(O.linesOf(S).some((l) => l.includes('light copy 1 4.0 s'))); });
test('the recorder is a script the page can run', () => { new Function(O.RECORDER); });

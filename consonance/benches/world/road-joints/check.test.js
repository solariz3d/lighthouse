'use strict';
// One short example for each variation the card lists, on a made-up network: two closed rings, 1000 and 800 m out, and between them one spoke for each fault
// and one clean pair. Every spoke's ends lie on a ring but where the fault is that they do not. No checkout, no land. bench.js check runs this file.
const { test, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const scratch = require('../../../tools/scratch.js');
const bench = require('../../bench.js');

const base = scratch.mkdtemp('road-joints-'), repo = path.join(base, 'repo');
process.env.CONSONANCE_DATA = path.join(base, 'data'); fs.mkdirSync(process.env.CONSONANCE_DATA); delete process.env.CONSONANCE_HEAVY_RUN_TOKEN;   // its own data folder, so its own hold
after(() => fs.rmSync(base, { recursive: true, force: true }));

// a spoke's own frame: x metres out from the middle, z to one side; k its place round the rings
const at = (k, x, z = 0) => { const a = k * Math.PI / 6; return [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)]; };
const ring = (r) => Array.from({ length: 361 }, (_, i) => [r * Math.cos((i % 360) * Math.PI / 180), r * Math.sin((i % 360) * Math.PI / 180)]);
const onInner = (deg) => [800 * Math.cos(deg * Math.PI / 180), 800 * Math.sin(deg * Math.PI / 180)];
const road = (name, k, pts, { y = 5, w = 8, ...more } = {}) => ({ name, kind: 'paved', w, p: pts.map(([x, z]) => at(k, x, z)), ...(y === null ? {} : { y: pts.map(() => y) }), ...more });
// a hairpin of 19 m radius, its points 4.3 m apart, 12.9 degrees each
const hairpin = [[1000, 0], [980, 0], [960, 0], ...Array.from({ length: 15 }, (_, i) => [950 - 19 * Math.sin(i / 14 * Math.PI), 19 - 19 * Math.cos(i / 14 * Math.PI)]), [975, 38], [Math.sqrt(1e6 - 38 * 38), 38]];
// the same turn drawn with a corner every 30 degrees
const coarse = [[1000, 0], [970, 0], ...Array.from({ length: 7 }, (_, i) => [950 - 16.5 * Math.sin(i / 6 * Math.PI), 16.5 - 16.5 * Math.cos(i / 6 * Math.PI)]), [970, 33], [Math.sqrt(1e6 - 33 * 33), 33]];
const ROADS = [
  // a ring that leans, so its outer edge lies 0.2 m under its middle, and a road that comes to it at that edge's height
  { name: 'clean, banked', w: 8, closed: true, p: ring(600), y: ring(600).map(() => 5), lean: ring(600).map(() => 0.05) }, { ...road('clean, to the banked edge', 0, [[800, 0], [700, 0], [604, 0], [600, 0]]), y: [5, 5, 4.8, 4.8] },
  { name: 'outer ring', w: 8, closed: true, p: ring(1000), y: ring(1000).map(() => 5) }, { name: 'inner ring', w: 8, closed: true, p: ring(800), y: ring(800).map(() => 5) },
  road('clean, out', 0, [[1000, 0], [950, 0], [900, 0]]), road('clean, in', 0, [[900, 0], [850, 0], [800, 0]]),
  road('bent, out', 1, [[1000, 0], [900, 0]]), road('bent, in', 1, [[900, 0], onInner(1.9)]),
  road('stepped, out', 2, [[1000, 0], [900, 0]]), road('stepped, in', 2, [[900, 0], [800, 0]], { y: 5.5 }),
  road('wide', 3, [[1000, 0], [900, 0]], { w: 11 }), road('narrow', 3, [[900, 0], [800, 0]]),
  road('loose one', 4, [[1000, 0], [900, 0]]),
  road('short one', 5, [[1000, 0], [810, 0]]),
  road('slanted', 6, [[1000, 0], onInner(12)]),
  road('kinked', 7, [[1000, 0], [900, 15], [800, 0]]),
  road('hairpin', 8, hairpin), road('few points', 11, coarse),
  road('high on the side', 9, [[1000, 0], [900, 0]], { y: 9 }), road('plain, in', 9, [[900, 0], [800, 0]], { y: null }),
  road('goes on, dug', 10, [[1000, 0], [900, 0]], { runsOn: true }),
];
const put = (dir, text) => { const d = path.join(base, dir, 'app', 'home', 'world', 'outside'); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(base, dir, 'package.json'), '{ "type": "module" }\n'); fs.writeFileSync(path.join(d, 'network.js'), text); return path.join(base, dir); };
put('repo', 'export const ROADS = ' + JSON.stringify(ROADS) + ';\n');

let n = 0;
async function use(set) {
  const said = [], out = path.join(base, 'out-' + ++n), card = bench.readCards().find((c) => c.name === 'road-joints');
  const exit = await bench.use(card, { checkout: repo, ...set }, { seat: 'T', root: path.join(base, 'root'), out, log: (l) => said.push(l) });
  return { exit, said: said.join('\n'), ...JSON.parse(fs.readFileSync(path.join(out, 'joints.json'), 'utf8')), text: fs.readFileSync(path.join(out, 'joints.txt'), 'utf8') };
}
const brief = (rows) => rows.map((r) => [r.kind, r.fault, r.roads[0]]).sort((a, b) => (a + '').localeCompare(b + ''));

test('end-to-end: the angle, the step and the jump in width, each at its own joint and nowhere else', async () => {
  const r = await use({ only: 'angle,height,width' }); assert.strictEqual(r.exit, 0);
  assert.deepStrictEqual(brief(r.rows), [['angle', true, 'bent, out'], ['height', true, 'high on the side'], ['height', true, 'stepped, in'], ['height', true, 'stepped, out'], ['width', true, 'wide']]);
  const get = (kind, name) => r.rows.find((q) => q.kind === kind && q.roads[0] === name), bent = get('angle', 'bent, out');
  assert.ok(Math.abs(bent.deg - 14.8) < 0.2, 'told ' + bent.deg); assert.ok(Math.hypot(bent.x - at(1, 900)[0], bent.z - at(1, 900)[1]) < 0.01); assert.ok(Math.abs(bent.along - 100) < 1e-6);
  assert.ok(Math.abs(get('height', 'stepped, out').step - 0.5) < 1e-6); assert.ok(Math.abs(get('height', 'stepped, in').step - 0.5) < 1e-6, 'and where its other end lies on the ring\'s side');
  assert.ok(Math.abs(get('height', 'high on the side').step - 4) < 1e-6); assert.strictEqual(get('width', 'wide').jump, 3);
  assert.deepStrictEqual(r.noHeight.sort(), ['plain, in']); assert.match(r.said, /the ground was not read/); assert.match(r.said, /height not compared[^\n]*plain, in/);
});
test('square-ends: one that comes in at a slant is told with its angle, and a finer limit tells more', async () => {
  const r = await use({ only: 'slant' }); assert.deepStrictEqual(brief(r.rows), [['slant', true, 'slanted'], ['slant', true, 'slanted']]); assert.ok(r.rows.some((q) => Math.abs(q.deg - 40.5) < 1), JSON.stringify(r.rows.map((q) => q.deg)));
  const fine = await use({ only: 'slant', square: '3' }); assert.deepStrictEqual([...new Set(fine.rows.map((q) => q.roads[0]))].sort(), ['bent, in', 'kinked', 'slanted']);
});
test('stopped-short: a loose end, a stub beside the ring, and one whose own row says it runs on', async () => {
  const r = await use({ only: 'loose,beside' }); assert.deepStrictEqual(brief(r.rows), [['beside', true, 'short one'], ['loose', false, 'goes on, dug'], ['loose', true, 'loose one']]);
  assert.ok(Math.abs(r.rows.find((q) => q.kind === 'beside').gap - 6) < 0.05); assert.strictEqual(r.rows[0].kind, 'beside');
  assert.strictEqual((await use({ only: 'beside', beside: '5' })).rows.length, 0);
});
test('kink-or-bend: a point that turns alone is a kink; a hairpin of 19 m is fair, and a fault when the limit is wider', async () => {
  const r = await use({ only: 'sharp' }); assert.deepStrictEqual(brief(r.rows), [['sharp', false, 'hairpin'], ['sharp', true, 'few points'], ['sharp', true, 'kinked']]);
  const pin = r.rows.find((q) => q.roads[0] === 'hairpin'); assert.ok(Math.abs(pin.radius - 19) < 0.1, 'told ' + pin.radius); assert.ok(Math.abs(pin.deg - 12.86) < 0.05); const few = r.rows.find((q) => q.roads[0] === 'few points'); assert.ok(few.radius > 12 && Math.abs(few.off - 0.56) < 0.01, 'told ' + few.off);
  assert.ok((await use({ only: 'sharp', radius: '25' })).rows.every((q) => q.fault));
});
test('the whole network: the clean joint is in no row, and the last line counts by kind', async () => {
  const r = await use({}); assert.ok(!r.text.includes('clean')); assert.match(r.said, /21 roads; faults: sharp 2, angle 1, height 3, width 1, loose 1, beside 1, slant 2; fair: sharp 1, loose 1\nresults: /);
});
test('only some roads, only near a place, and only so many rows', async () => {
  assert.deepStrictEqual(brief((await use({ roads: 'Wide; loose one' })).rows), [['loose', true, 'loose one'], ['width', true, 'wide']]);
  assert.deepStrictEqual(brief((await use({ near: at(3, 900).map((v) => v.toFixed(1)).join(',') + ',20' })).rows), [['width', true, 'wide']]);
  assert.match((await use({ rows: '2' })).said, /and \d+ more, in joints\.txt/);
});
// a paint of its own for two ends of the made-up network: what the reader (paint.js) gives for a checkout that draws its roads
test('painted-lines: each change at a joint is told by its kind, an even one is not, and a checkout that draws no roads says so', async () => {
  const { breaksAt } = require('./paint.js'), set = { dash: 0.75, edge: 0.05 }, end = (more) => ({ middle: 1, dash: 0, every: 9, edge: 3.3, shows: true, ...more }), told = (a, b) => breaksAt(end(a), end(b), set).map((q) => q.what);
  assert.deepStrictEqual(told({}, {}), []); assert.deepStrictEqual(told({ dash: 4 }, { dash: 5 }), [], 'in step across the joint'); assert.deepStrictEqual(told({ dash: 4 }, { dash: 2 }), ['dash']); assert.deepStrictEqual(told({ middle: 2 }, {}), ['middle']); assert.deepStrictEqual(told({ middle: 2, dash: 3 }, { middle: 2 }), [], 'a double line has no dashes');
  assert.deepStrictEqual(told({ edge: 4 }, {}), ['edge']); assert.deepStrictEqual(told({ shows: false }, {}), ['gap']); const r = await use({ only: 'paint' }); assert.strictEqual(r.rows.length, 0); assert.match(r.said, /the paint was not read/);
});
test('what was given wrong is refused in a sentence', async () => {
  const no = (set, why) => assert.rejects(use(set), (e) => { assert.match(e.message, why); assert.ok(e.refused, e.stack); return true; });
  await no({ roads: 'loose two' }, /no road called "loose two"; there are: [^]*loose one/); await no({ only: 'kinks' }, /only takes sharp/); await no({ near: '5,5' }, /near is x,z,metres/); await no({ angle: 'x' }, /angle is a number/); await no({ checkout: base }, /has no road network/);
  await no({ checkout: put('broken', 'export const ROADS = [;\n') }, /does not load/); await no({ checkout: put('odd', 'export const ROADS = [{ name: "a", w: 5, p: [[0, 0], [9, 0]], y: [1] }];\n') }, /one height for each point/);
});

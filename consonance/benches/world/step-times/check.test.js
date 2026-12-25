'use strict';
// One short example for each variation the card lists, on made-up checkouts: two roads on flat land, one of them rough, and a maker that places a rail every
// 50 m. In `slow` the rough road's maker then works 25 ms without a yield; in `mended` it yields through that work and makes the same; in `other` it makes
// something else. No browser. bench.js check runs this file.
const { test, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const scratch = require('../../../tools/scratch.js');
const bench = require('../../bench.js');
const { firstDiff } = require('./run.js');
const { told } = require('./step.js');

const base = scratch.mkdtemp('step-times-');
process.env.CONSONANCE_DATA = path.join(base, 'data'); fs.mkdirSync(process.env.CONSONANCE_DATA); delete process.env.CONSONANCE_HEAVY_RUN_TOKEN;   // its own data folder, so its own hold
after(() => fs.rmSync(base, { recursive: true, force: true }));
const put = (name, v) => { const f = path.join(base, name); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, v); return f; };

const WAIT = 'const wait = (ms) => { const until = performance.now() + ms; let x = 0; while (performance.now() < until) for (let i = 0; i < 2000; i++) x += i % 7; return x; };\n';   // busy in its own code, so a profile finds it
function checkout(name, { rock, to = 50 }) {
  const W = name + '/app/home/world/', z = zlib.gzipSync(Buffer.from(new Float32Array([10, 10]).buffer)), cut = z.length >> 1;
  put(W + 'outside/land_1.bin', z.subarray(0, cut)); put(W + 'outside/land_2.bin', z.subarray(cut));
  put(W + 'outside/landfile.js', 'export const HALVES = [\'land_1.bin\', \'land_2.bin\'];\n');
  put(W + 'outside/land.js', 'export const parseLand = (buf) => { const h = new Float32Array(buf); return { at: () => h[0] }; };\n');
  put(W + 'outside/network.js', 'export const ROADS = [{ name: \'the flat road\', w: 8, p: [[0, 0], [100, 0]] }, { name: \'the rock road\', w: 8, rough: true, p: [[0, 50], [200, 50]] }];\nexport const BRIDGES = [], RIVER = null;\n');
  put(W + 'hub/roads_joins.js', 'export const JOINS = [];\n');
  put(W + 'roadside/lay.js', WAIT + 'export function* laying(road, world) { for (let i = 0; i < road.p.length; i++) yield \'a road\\\'s stations\'; if (road.rough) wait(12); yield \'the rock beside it\'; return { name: road.name, rough: !!road.rough, length: road.p[road.p.length - 1][0], ground: world.land.at(0, 0), at: () => 0 }; }\n'
    + 'export const whole = (steps) => { let s; do s = steps.next(); while (!s.done); return s.value; };\nexport const layLine = (road, world) => whole(laying(road, world));\n');
  put(W + 'roadside/place.js', WAIT + 'import { whole } from \'./lay.js\';\nexport function* placing(line) { const rails = []; for (let s = 0; s < line.length; s += 50) { rails.push({ side: 1, from: s, to: s + ' + to + ' }); yield \'where a road needs a rail\'; }\n'
    + '  if (line.rough) { ' + rock + ' } return { rails, ground: new Float32Array([line.ground]) }; }\nexport const places = (line) => whole(placing(line));\n');
  put(W + 'roadside/wall.js', WAIT + 'export function* rock(line, spots) { yield \'the rock over a wall\'; return { walls: spots.rails.length }; }\n'
    + 'export function* making(line, spots, tools) { yield \'a wall\\\'s rows\'; if (line.rough) wait(10); yield \'a wall\\\'s faces\'; return { strips: [], rails: spots.rails.length, rock: tools.rock.walls, land: tools.land.at(0, 0), plans: tools.plans.size }; }\n');
  put(W + 'slow.js', WAIT + 'export function* joining(n, ms) { const out = []; for (let i = 0; i < n; i++) { out.push(i * i); yield \'one more row\'; } wait(ms); yield \'the rows joined\'; return out; }\nexport const plain = () => 1;\n');
  return path.join(base, name);
}
const slow = checkout('slow', { rock: 'wait(25);' }), mended = checkout('mended', { rock: 'for (let i = 0; i < 25; i++) { wait(1); yield \'where the rock guards a road\'; }' }), other = checkout('other', { rock: 'wait(25);', to: 49 });
const setup = put('setup.mjs', 'export const inputs = ({ world, road }) => { if (world || road) throw new Error(\'given nothing, yet handed a world\'); return [4, 15]; };\n');

let n = 0;
async function use(set) {
  const said = [], out = path.join(base, 'out-' + ++n), card = bench.readCards().find((c) => c.name === 'step-times');
  const exit = await bench.use(card, set, { seat: 'T', root: path.join(base, 'root'), out, log: (l) => said.push(l) });
  return { exit, said: said.join('\n'), out, figures: () => JSON.parse(fs.readFileSync(path.join(out, 'figures.json'), 'utf8')) };
}

test('rough-roads: only the rough road is run, and its long stretch is named by how it ended', async () => {
  const r = await use({ checkouts: slow, maker: 'placing', roads: 'rough', times: '2' }), rows = r.figures().checkouts[0].rows;
  assert.strictEqual(r.exit, 0); assert.deepStrictEqual(rows.map((q) => q.road), ['the rock road']);
  assert.strictEqual(rows[0].runs[0].steps, 5, 'four rails and the end'); assert.strictEqual(rows[0].runs[0].by, 'its end'); assert.ok(rows[0].runs[0].long >= 25 && rows[0].runs[1].long >= 25, 'the 25 ms are one stretch');
  assert.match(r.said, /the longest stretch: \d+\.\d ms at best .*the rock road, ended by its end; \d+ stretches over 1 ms in all/);
  assert.match(r.said, /over 1 ms, by what ended them: its end 1 \(the longest \d+\.\d\)/); assert.strictEqual(rows[0].runs[0].overBy['its end'].n, 1);
});
test('before-and-after: the mended one is under the mark and makes the same; the slow one alone fails; another result is named', async () => {
  const good = await use({ checkouts: slow + ',' + mended, must: '4' });
  assert.strictEqual(good.exit, 0); assert.match(good.said, /WHAT WAS MADE: the same on mended as on slow, for 2 roads/); assert.match(good.said, /under the mark: the longest stretch on mended/);
  const late = await use({ checkouts: mended + ',' + slow, must: '4' });
  assert.strictEqual(late.exit, 1, 'the last checkout is the one that must hold'); assert.match(late.said, /OVER THE MARK: the longest stretch on slow is \d+\.\d ms at best/);
  const diff = await use({ checkouts: slow + ',' + other, keep: 'yes' });
  assert.match(diff.said, /WHAT WAS MADE DIFFERS on other from slow: the flat road \(rails\[0\]\.to: 50 on the first, 49 here\); the rock road \(/); assert.strictEqual(diff.figures().differs, 2);
  assert.ok(fs.existsSync(path.join(diff.out, 'other', 'the_rock_road.json')), 'keep yes leaves what was made');
  const blind = await use({ checkouts: slow + ',' + other });
  assert.match(blind.said, /DIFFERS on other from slow: the flat road; the rock road\. With keep yes the first place is named/);
});
test('a-roads-line: the maker of a line is handed the road and the world, every road', async () => {
  const r = await use({ checkouts: slow, maker: 'laying', times: '1' }), rows = r.figures().checkouts[0].rows;
  assert.deepStrictEqual(rows.map((q) => [q.road, q.runs[0].steps]), [['the flat road', 4], ['the rock road', 4]]);
  assert.strictEqual(rows[1].runs[0].by, 'the rock beside it'); assert.ok(rows[1].runs[0].long >= 12 && rows[0].runs[0].long < 12);
});
test('a-piece-beside-a-road: a piece\'s maker is handed the line, its places and the tools, as the hub hands them', async () => {
  const r = await use({ checkouts: slow, maker: 'roadside/wall.js:making', given: 'pieces', roads: 'rough', times: '1', keep: 'yes' }), row = r.figures().checkouts[0].rows[0];
  assert.deepStrictEqual([row.road, row.runs[0].steps, row.runs[0].by], ['the rock road', 3, 'a wall\'s faces']); assert.ok(row.runs[0].long >= 10);
  assert.deepStrictEqual(JSON.parse(fs.readFileSync(path.join(r.out, 'slow', 'the_rock_road.json'), 'utf8')), { strips: [], rails: 4, rock: 4, land: 10, plans: 0 });
});
test('a-maker-of-your-own: by file and export, handed what the setup returns; what is no maker in steps is refused', async () => {
  const r = await use({ checkouts: slow, maker: 'slow.js:joining', given: 'nothing', setup, times: '1' }), row = r.figures().checkouts[0].rows[0];
  assert.deepStrictEqual([row.road, row.runs[0].steps, row.runs[0].by], ['', 6, 'the rows joined']); assert.ok(row.runs[0].long >= 15);
  const p = await use({ checkouts: slow, maker: 'slow.js:joining', given: 'nothing', setup, times: '3', profile: 'yes' }), top = p.figures().checkouts[0].profile.own[0];
  assert.match(top.what, /^(wait|joining), app\/home\/world\/slow\.js line [12]$/, 'the waiting has the most time of its own (in wait, or in the maker when the engine has put wait inside it), not ' + top.what); assert.ok(p.figures().checkouts[0].profile.sampled >= 20, 'two runs of 15 ms were sampled, the first left out'); assert.match(p.said, /where the time went, each function by its own time/);
  await assert.rejects(use({ checkouts: slow, maker: 'slow.js:joining', given: 'nothing', setup, times: '1', profile: 'yes' }), (e) => e.refused && /needs times of 2 or more/.test(e.message));
  await assert.rejects(use({ checkouts: slow, maker: 'slow.js:plain', given: 'nothing' }), (e) => e.refused && /plain gave no steps/.test(e.message));
  await assert.rejects(use({ checkouts: slow, maker: 'slow.js:nobody', given: 'nothing' }), (e) => e.refused && /exports no nobody; it has joining, plain/.test(e.message));
  await assert.rejects(use({ checkouts: slow, roads: 'the lost road' }), (e) => e.refused && /no road called the lost road; there are: the flat road, the rock road/.test(e.message));
  await assert.rejects(use({ checkouts: base }), (e) => e.refused && /is no T-180 checkout/.test(e.message));
});
test('what was made is told the same whenever it is the same, and a difference is found where it is', () => {
  const a = { f: new Float32Array([1, 0.5]), m: new Map([['k', [1, -0]]]), at: () => 0, n: NaN }; a.self = a;
  assert.strictEqual(told(a), '{"f":[1,0.5],"m":{"k":[1,-0]},"at":"(a function)","n":"NaN","self":"(itself again)"}');
  assert.strictEqual(firstDiff({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] }, ''), null);
  assert.strictEqual(firstDiff({ a: [1, { b: 2 }] }, { a: [1, { b: 3 }] }, ''), 'a[1].b: 2 on the first, 3 here');
  assert.strictEqual(firstDiff({ a: [1] }, { a: [1, 4] }, ''), 'a[1]: nothing on the first, 4 here');
});

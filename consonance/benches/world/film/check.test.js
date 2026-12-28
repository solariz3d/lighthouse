'use strict';
// check.test.js: node --test consonance/benches/world/film/check.test.js
// What film refuses, before any browser opens.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), os = require('os'), path = require('path');
const { run } = require('./run.js');

const hub = fs.mkdtempSync(path.join(os.tmpdir(), 'film-')); fs.mkdirSync(path.join(hub, 'app/home/world'), { recursive: true }); fs.writeFileSync(path.join(hub, 'app/home/world/world.js'), ''); test.after(() => fs.rmSync(hub, { recursive: true, force: true }));
const given = { checkout: hub, eyes: '0,0,2 to 9,9,2', seconds: '1', fps: '20', speed: '1', clock: 'held', light: 'noon', areas: 'all', row: '8', size: '1280x720', scale: '1.2' };
const refuses = (more, say) => assert.rejects(run({ inputs: { ...given, ...more }, out: hub, log() {} }), say);

test('a folder that is no checkout is refused', () => refuses({ checkout: os.tmpdir() }, /T-180 checkout/));
test('a film of no length is refused', () => refuses({ seconds: '0' }, /seconds is a number above 0/));
test('a film of more than 3000 pictures is refused', () => refuses({ seconds: '600' }, /more than 3000/));
test('an odd size, which no player shows, is refused', () => refuses({ size: '1281x720' }, /two even numbers/));
test('two lights for one film are refused', () => refuses({ light: 'noon,night' }, /one light/));
test('a film with no camera is refused', () => refuses({ eyes: '' }, /where does the camera stand/));

// ---- one short example of each variation, in a real headless browser, on the stand-in hub: it paints its clock's hour as a flat colour ----
const { project } = require('../../lib/fixture.js');
const { HUB } = require('../../lib/standinhub.js');
process.env.CONSONANCE_HEAVY_RUN_TOKEN = 'check';   // a stand-in hub is no heavy run
// with a land whose light follows the clock only when it is worked out whole, as the hub's does while the clock runs fast; and the same with a land that cannot be told
const WORLD = 'app/home/world/world.js', LAND = 'app/home/world/outside/landdraw.js', land = (line) => ({ ...HUB, [LAND]: 'let lit = null;\nexport const hourOf = (clock, jump = lit === null, now = false) => {\n    ' + line + ' lit = new Date(clock).getHours(); }\n    return lit; };\n',
  [WORLD]: "import { hourOf } from './outside/landdraw.js';\n" + HUB[WORLD].replace('new Date(clock).getHours()', 'hourOf(clock)') });
const P = project(), OLD = project(); P.commit(land('if (jump || now) {'), 'hub'); OLD.commit(land('if (now || jump) {'), 'hub');
const film = async (dir, more) => { const out = path.join(hub, dir), said = []; fs.mkdirSync(out, { recursive: true }); const exit = await run({ inputs: { ...given, checkout: P.repo, eyes: 'edge: 0,0,2 to 9,9,2', seconds: '0.5', fps: '12', row: '4', size: '640x360', ...more }, out, log: (l) => said.push(l) }); return { exit, said: said.join('\n'), out }; };
const shots = (dir) => fs.readdirSync(dir).filter((f) => f.endsWith('.jpg')).map((f) => fs.readFileSync(path.join(dir, f)).toString('base64'));

test('one-swing: a film and its row are made, and with the clock held the light stands still', async () => {
  const r = await film('swing', {}), all = shots(path.join(r.out, 'frames_edge_noon'));
  assert.strictEqual(r.exit, 0, r.said); assert.strictEqual(all.length, 6); assert.strictEqual(new Set(all).size, 1);
  for (const f of ['edge_noon.mp4', 'row_edge_noon.jpg']) assert.ok(fs.statSync(path.join(r.out, f)).size > 500, f);
});
test('hours-in-seconds: the world\'s hour goes on with the film, and the light on its land with it', async () => {
  const r = await film('hours', { speed: '43200', clock: 'runs', light: '2026-12-21T09:00', row: '0' }), all = shots(path.join(r.out, 'frames_edge_2026-12-21-0900'));
  assert.strictEqual(r.exit, 0, r.said); assert.ok(new Set(all).size >= 5, `${new Set(all).size} different pictures of ${all.length}`);
});
test('a land that cannot be told to keep up with the clock is said, not filmed in silence', async () => {
  const r = await film('old', { checkout: OLD.repo, speed: '43200', clock: 'runs', light: '2026-12-21T09:00', row: '0' });
  assert.strictEqual(r.exit, 1); assert.match(r.said, /FAULT the land's shade could not be told/);
});
test('film-in-a-standing-world: a second film is taken in the world of the first', async () => {
  const W = require('../../lib/standing.js'); process.env.CONSONANCE_WORLDS = path.join(P.base, 'worlds'); process.env.CONSONANCE_PROC_LIST = path.join(P.base, 'processes.txt'); fs.writeFileSync(process.env.CONSONANCE_PROC_LIST, '1|idle|0|\n'); test.after(() => W.endWorld(P.repo));
  const a = await film('stands', { stand: 'yes' }), w = W.worlds()[0]; assert.strictEqual(a.exit, 0, a.said); assert.ok(w, a.said); const b = await film('stands2', { stand: 'yes', light: 'night' });
  assert.strictEqual(b.exit, 0, b.said); assert.match(b.said, /a world stands since/); assert.strictEqual(W.worlds()[0].pid, w.pid); assert.ok(fs.statSync(path.join(b.out, 'edge_night.mp4')).size > 500); assert.match(b.said, /made from T-180/);
});

// ---- a walk from eye to eye ----
const { along } = require('./run.js'), stops = [[0, 0, 0], [10, 0, 0], [10, 0, 10], [10, 5, 12]].map((pos, i) => ({ pos, dir: i < 2 ? [1, 0, 0] : [0, 0, 1], fov: 40 }));
test('a walk begins at the first eye and ends at the last', () => { assert.deepEqual(along(stops, 0).pos, [0, 0, 0]); along(stops, 1).pos.forEach((v, k) => assert.ok(Math.abs(v - [10, 5, 12][k]) < 1e-9)); });
test('a walk never leaps: no picture is more than twice an even step from the one before', () => { let was = along(stops, 0).pos, most = 0; for (let i = 1; i <= 400; i++) { const p = along(stops, i / 400).pos; most = Math.max(most, Math.hypot(...p.map((v, k) => v - was[k]))); was = p; } assert.ok(most < 2 * 25.4 / 400, String(most)); });
test('a walk of one eye is refused', () => refuses({ walk: 'yes' }, /two or more/));

// ---- the idle shots: what is counted in the pictures, and what is written down by name (the shots themselves need the real hub) ----
const I = require('./idle.js'), Ch = require('./changes.js');
test('idle-shots: a point that goes over and comes back is flicker, and one that goes over and stays has come in', () => {
  const w = 32, h = 16, pic = (points) => { const p = new Uint8Array(w * h).fill(100); for (const [x, y] of points) p[y * w + x] = 200; return p; }, there = [[20, 4], [21, 4]];
  const c = I.count([pic([]), pic([[3, 3]]), pic([]), pic([]), pic([]), pic(there), pic(there), pic(there)], w, h);
  assert.deepEqual([c.flickerAt, c.comes[0]], [{ x: 0, y: 0, most: 1 }, { at: 5, points: 2, most: 2, x: 16, y: 0 }]); });
test('what-pops: many pieces of a kind in one picture are one line, a step of the light is said with it, and what changes in most pictures is something that moves', () => {
  const tile = (n, size) => ({ what: 'comes', name: `land-${n}_-20-1`, size, far: 900 }), wheel = { what: 'another shape', name: 'wheel', size: 9, far: 50 };
  const rows = [{ t: 0, out: [wheel], steps: [] }, { t: 0.1, out: [wheel, tile(10, 4), tile(30, 40)], steps: ['the sun moves', 'a', 'a'] }, { t: 0.2, out: [wheel], steps: [] }, { t: 0.3, out: [], steps: [] }], { moves, pops } = Ch.split(Ch.lines(rows), rows.length);
  assert.deepEqual(moves, ['wheel']); assert.deepEqual(pops.map(Ch.text), ['0.10 s  comes: 2 x land-30_-20-1, the largest 40 of 540 points high, 900 m off', '0.10 s  the sun moves', '0.10 s  a (2 times)']); });

// ---- jumps.js: does a part of a finished film blink ----
test('a point that goes over and comes straight back is counted, one that goes over and stays is not', () => { const { jumps } = require('./jumps.js'), r = jumps([[100, 100], [200, 200], [100, 200], [100, 200]]); assert.equal(r.back, 1); assert.deepEqual([...r.at], [1, 0]); assert.deepEqual(r.line, [2, 1, 0]); });

// ---- acts.js ----
test('asked-of-the-world: the acts come in the order of their seconds, and one without a second is refused', () => { const { actsOf } = require('./acts.js'); assert.deepEqual(actsOf("8: el.fromProtos(); 1: el.toProto(1)").map((a) => [a.at, a.does]), [[1, 'el.toProto(1)'], [8, 'el.fromProtos()']]); assert.throws(() => actsOf('el.toProto(1)'), /an act is a second and what is done/); });

test('left-out: what a hidden change leaves out a picture late is told from the same moment with everything drawn', () => {
  const { apart, SWITCH } = require('./twice.js'), w = {}; new Function('window', SWITCH)(w); const s = w.__twice, pic = (car) => { const a = new Uint8ClampedArray(20 * 4).fill(100); if (car) a[28] = 180; return a; };
  const drawn = (pose, side) => { s.pose = pose; s.side = side; return s.pick('car', pose > 1, true); };
  drawn(1, 'late'); assert.equal(drawn(2, 'late'), false, 'one picture late the car is still left out'); s.side = 'off'; assert.equal(s.pick('car', true, true), true, 'with the change off it is drawn');
  assert.deepEqual(apart(pic(false), pic(true), 5), { any: 1, seen: 1, worst: 80, box: [2, 1, 2, 1] });
});

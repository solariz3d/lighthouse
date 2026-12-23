'use strict';
// One short example for each variation the card lists, in a real headless browser on the tiny stand-in hub. bench.js check runs this file.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { project } = require('../../lib/fixture.js');
const { HUB } = require('../../lib/standinhub.js');
const bench = require('../../bench.js');
const { sums } = require('./run.js');
const flight = require('./flight.js');

const P = project();
process.env.CONSONANCE_HEAVY_RUN_TOKEN = 'check';   // a stand-in hub is no heavy run
P.commit(HUB, 'hub');
let n = 0;
async function use(set) {
  const card = bench.readCards().find((c) => c.name === 'frame-times'), said = [], out = path.join(P.base, 'times-' + ++n);
  const exit = await bench.use(card, { checkouts: P.repo, quiet: 'no', rate: 'paced', window: '320x180', cars: '3', 'p95-bar': '0', 'idle-seconds': '3', ...set }, { seat: 'T', root: P.root, out, log: (l) => said.push(l) });
  const read = (f) => (fs.existsSync(path.join(out, f)) ? JSON.parse(fs.readFileSync(path.join(out, f), 'utf8')) : {});
  return { exit, out, said: said.join('\n'), rows: read('times.json').rows, sheet: read('sheet.json').table, opening: read('opening.json').rows, lanes: read('lanes.json').table };
}

test('one-checkout: the opening and every phase have their figures', async () => {
  const r = await use({}); assert.match(r.said, /open [\d.]+ s, 14 cars, stopped at 14 of 14, 12 idle shots/);
  for (const p of ['after', 'turn', 'idle']) assert.ok((r.rows[0].phases[p] || {}).frames > 0, p);   // the stand-in opens within a frame, so open may hold none
  assert.strictEqual(r.rows[0].phases.turn.triangles, 1200);
});
test('before-and-after: two checkouts, in turn and then backwards', async () => {
  const other = path.join(P.base, 'other'); fs.cpSync(P.repo, other, { recursive: true });
  const r = await use({ checkouts: P.repo + ',' + other, times: '2', phases: 'turn' });
  assert.deepStrictEqual(r.rows.map((x) => path.basename(x.checkout)), ['repo', 'other', 'other', 'repo']);
});
test('planted-stall: a stall of 400 ms is found in the turn and breaks the bar', async () => {
  const r = await use({ phases: 'turn', spike: '400' });
  assert.strictEqual(r.exit, 1); assert.ok(r.rows[0].phases.turn.longest > 300, String(r.rows[0].phases.turn.longest)); assert.match(r.said, /OVER THE BAR repo round 1 turn/);
});
test('free-flight: a stall of 400 ms planted in the second pass is found there, not in the first, and breaks the bar', async () => {
  const r = await use({ phases: 'flight', 'flight-speed': '9000', spike: '400', 'flight-bar': '0' }), [a, b] = r.rows[0].flight.passes;
  assert.strictEqual(r.exit, 1, r.said); assert.ok(b.longest > 300 && b.worst[0].at > 1, JSON.stringify(b.worst[0])); assert.ok(a.longest < 300, String(a.longest)); assert.match(r.said, /OVER THE BAR repo round 1 flight, second pass: \d+ frames over 50 ms/);
  assert.match(r.said, /NOT REACHED: dam/); assert.match(b.worst[0].doing, /\d{3} ms/); assert.ok(b.stops.length >= 1 && b.stops.every((q) => q.doing)); assert.strictEqual(r.rows[0].phases.turn, undefined);
});
test('the two passes are told apart: a place slow while it is built, a place slow every time, and one that is not', () => {
  const pass = (slow) => ['farms', 'dam', 'cave'].flatMap((by) => Array.from({ length: 100 }, (_, i) => ({ ms: slow.includes(by) && i < 10 ? 12 : 4, at: i, by, near: [], built: [] })));
  assert.strictEqual(flight.verdict(pass(['farms', 'dam']), pass(['dam'])), 'slow both times at dam; slow the first time only at farms'); assert.strictEqual(flight.verdict(pass([]), pass([])), 'slow in neither pass');
});
test('a stop is named by the script that held it, and one with next to no script as waiting', () => {
  const rec = [{ start: 1000, ms: 300, scripts: [{ file: 'home/world/areas/cave/index.js', fn: 'near', by: '', ms: 250 }, { file: '', fn: '', by: 'FrameRequestCallback', ms: 20 }] }, { start: 2000, ms: 210, scripts: [{ file: 'home/world/world.js', fn: 'draw', by: '', ms: 9 }] }];
  assert.strictEqual(flight.doing({ ms: 310, end: 1305 }, rec), 'home/world/areas/cave/index.js near 250 ms, FrameRequestCallback 20 ms');
  assert.strictEqual(flight.doing({ ms: 220, end: 2212 }, rec), 'home/world/world.js draw 9 ms; the other 211 ms waiting');
  assert.strictEqual(flight.doing({ ms: 90, end: 5000 }, rec), 'no script on record: waiting');
});
test('a stop in the first pass is told apart: building, shaders, sending, waiting, and the place it was for', () => {
  const look = (from, ms, o) => ({ from, ms, ...o }), looks = [look(1000, 120, { what: 'building', file: 'areas/cave/index.js', fn: 'near', place: 'cave' }), look(1120, 60, { what: 'shaders', file: '', fn: '', place: null }), look(1180, 20, { what: 'sending', file: '', fn: '', place: null }), look(1200, 100, { idle: true })];
  const d = flight.doneIn({ ms: 300, end: 1300 }, looks, [[900, 1250], [2000, 2100], [1150, 1151, 1]]);
  assert.deepStrictEqual([d.parts, d.places, d.hands, d.made], [{ building: 120, waiting: 100, shaders: 60, sending: 20 }, ['cave'], 1, 1]); assert.match(d.text, /^building 120 \(areas\/cave\/index\.js near\), waiting 100, shaders 60, sending 20; for cave; 1 shaders with the driver; 1 SHADERS MADE INSIDE THE FRAME$/);
  assert.strictEqual(flight.doneIn({ ms: 300, end: 9000 }, looks), null);
});
test('first-flight: two openings in one browser folder, and the folder is gone after', async () => {
  const r = await use({ phases: 'flight', 'flight-speed': '20000', times: '2', 'same-browser': 'yes', 'flight-bar': '0', clock: 'now' });
  assert.strictEqual(r.rows.length, 2); assert.ok(r.rows.every((x) => x.flight.passes.length === 2)); assert.deepStrictEqual(fs.readdirSync(r.out).filter((f) => /^browser/.test(f)), []);
});
test('the flight keeps clear of the ground, and rises before a wall', () => {
  const flat = flight.path([[0, 20, 0], [500, 20, 0], [1000, 20, 0]], 10), ground = flat.map(([x]) => (x > 480 && x < 520 ? 200 : 0)), up = flight.lifted(flat, ground);
  up.forEach((p, i) => assert.ok(p[1] >= ground[i] + 15, String(p))); assert.ok(up[flat.findIndex((p) => p[0] > 400)][1] > 60); assert.ok(Math.abs(up[0][1] - 20) < 1);
});
test('idle-loop: only the idle cameras are timed, and all twelve shots are seen', async () => {
  const r = await use({ phases: 'idle' }); assert.strictEqual(r.rows[0].shots, 12); assert.strictEqual(r.rows[0].phases.turn, undefined);
});
test('the idle loop of a director that picks its shots in no fixed order: twelve shown, from the ten rows it picked, and a director that gives up is said', async () => {
  const world = 'app/home/world/world.js', runs = 't0 ? { state: \'run\', shot: Math.floor(looks++ / 4) % 12 }';
  const made = (name, to) => { assert.ok(HUB[world].includes(runs)); const d = path.join(P.base, name); fs.cpSync(P.repo, d, { recursive: true }); fs.writeFileSync(path.join(d, world), HUB[world].replace(runs, to)); return d; };
  const picked = await use({ checkouts: made('picker', 't0 ? { state: \'run\', shot: Math.floor(looks / 4) % 12, index: [7, 2, 9, 2, 5, 0, 11, 4, 7, 3, 8, 1][Math.floor(looks++ / 4) % 12] }'), phases: 'idle' });
  assert.match(picked.said, /, 12 idle shots from 10 rows of the table$/m); assert.strictEqual(picked.rows[0].idleBack, undefined);
  const gaveUp = await use({ checkouts: made('gives-up', 't0 && looks < 20 ? { state: \'run\', shot: Math.floor(looks / 4) % 12, index: Math.floor(looks++ / 4) % 12 }'), phases: 'idle' });
  assert.match(gaveUp.said, /, 5 idle shots from 5 rows of the table, then the cameras went back to the hub by themselves$/m); assert.strictEqual(gaveUp.rows[0].idleBack, true);
});
test('real-cars: the cars of a game folder are listed, and a file that is not one of theirs is not given out', async () => {
  const cars = path.join(P.base, 'game', 'content', 'cars'), put = (f, t) => { const p = path.join(cars, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t); };
  put('x_t180/x.kn5', 'mesh'); put('x_t180/skins/red/a.dds', 'red'); put('van/van.kn5', 'van'); put('named/n.kn5', 'n'); put('named/ui/ui_car.json', '{"name":"My T-180"}');
  const { openHub } = require('../../lib/hubworld.js'), hub = await openHub({ root: P.repo, ac: path.join(P.base, 'game'), px: [320, 180] });
  try {
    const r = await hub.page.evaluate(async (dir) => { const j = async (u) => { const x = await fetch(u); return x.ok ? x.headers.get('content-type').includes('json') ? x.json() : x.text() : x.status; };
      const list = await j('/__real/cars'), car = await j('/__real/car?path=' + encodeURIComponent(list.cars.find((c) => /t180/.test(c.id)).path)), read = (p) => j('/__real/read?path=' + encodeURIComponent(p));
      return { ids: list.cars.map((c) => c.id), mesh: await read(car.kn5), skin: await read(car.skins.red[0]), van: await read(dir + '/van/van.kn5') }; }, cars);
    assert.deepStrictEqual(r, { ids: ['named', 'x_t180'], mesh: 'mesh', skin: 'red', van: 403 });
  } finally { await hub.close(); }
});
// the stand-in's things, shown: the garden 3 ms in script, the dam 6 ms on the card, the land 1 and 2; nothing else of the real hub is in it
test('cost-sheet: each thing costs what the stand-in makes it cost, in its own column, and what is not there is said, not zero', async () => {
  const r = await use({ sheet: 'yes', frames: '6', places: 'hub,map', 'settle-seconds': '10' }), [hub, map] = r.sheet.places, of = (p, id) => p.rows.find((x) => x.id === id), near = (x, y) => Math.abs(x - y) < 0.8;
  assert.strictEqual(r.exit, 0, r.said); assert.strictEqual(r.rows, undefined);
  for (const p of [hub, map]) { assert.ok(near(of(p, 'garden').script, 3) && near(of(p, 'garden').card, 0), JSON.stringify(of(p, 'garden'))); assert.ok(near(of(p, 'area-dam').script, 0) && near(of(p, 'area-dam').card, 6), JSON.stringify(of(p, 'area-dam'))); assert.ok(near(of(p, 'land').whole, 3)); }
  assert.deepStrictEqual([of(hub, 'area-dam').draws, of(hub, 'area-dam').triangles], [1, 200]);
  assert.deepStrictEqual(hub.missing.map((m) => m.id).sort(), ['field-off', 'mirror', 'reflections', 'rows-off', 'shade', 'shadows', 'smoothing', 'wild'], JSON.stringify(hub.missing));
  assert.ok(hub.noiseOpenings && hub.noiseOpenings.whole < 1, JSON.stringify(hub.noiseOpenings)); assert.match(r.said, /## over the map/);
});
test('planted-cost: 10 ms planted in script and 10 on the card each come out in their own column', async () => {
  const r = await use({ sheet: 'yes', plant: '10', frames: '6', places: 'hub', 'settle-seconds': '10' });
  assert.strictEqual(r.exit, 0, r.said); assert.match(r.said, /^THE PLANTED COSTS: held$/m);
  assert.deepStrictEqual(r.sheet.planted.rows.map((x) => [x.column, Math.round(x.found), Math.round(x.other), x.ok]), [['script', 10, 0, true], ['card', 10, 0, true]]);
});
test('opening-by-second: a first opening and a second, each a sheet whose seconds are covered', async () => {
  const r = await use({ opening: 'yes' });
  assert.strictEqual(r.exit, 0, r.said); assert.deepStrictEqual(r.opening.map((x) => x.which), ['first', 'second']); assert.match(r.said, /round 1, the first opening/); assert.strictEqual(r.rows, undefined);
  for (const x of r.opening) assert.ok(x.sheet.opened > 0 && Object.values(x.sheet.total).some((ms) => ms > 0), JSON.stringify([x.sheet.total, x.sheet.opened]));
});
test('planted-delay: 300 ms planted in one file of the stand-in shows in its second, by its name', async () => {
  const r = await use({ opening: 'yes', 'opening-plant': 'idlecam.js:300' }), p = r.opening.find((x) => x.which === 'planted').plant;
  assert.strictEqual(r.exit, 0, r.said); assert.strictEqual(p.ok, true, JSON.stringify(p)); assert.match(r.said, /planted 300 ms in idlecam\.js at second \d+: the sheet shows \d+ ms/);
});
// frames running on the stand-in: its script is the garden's 3 ms and the land's 1, and its card is only waited for by a frame taken by hand. Its frames
// are never shorter than one step of the screen, whatever the rate asked, so the planted cost is many steps long: a short one would hide under that floor
test('lanes: running frames show a cost planted in script, and one planted on the stand-in\'s card lengthens none', async () => {
  const r = await use({ lanes: 'yes', plant: '100', places: 'hub', rate: 'uncapped', 'settle-seconds': '10' }), [hub] = r.lanes.lanes;
  assert.strictEqual(r.exit, 0, r.said); assert.strictEqual(hub.planted.control, true, JSON.stringify(hub.planted));
  assert.ok(Math.abs(hub.planted.fromCard) < 4 && hub.answer === 'at once', JSON.stringify(hub)); assert.ok(hub.frame > 3 && hub.script > 3 && hub.frames > 20, JSON.stringify(hub));
  assert.match(r.said, /SCRIPT AND THE CARD WORK: at once/);
});
test('beside: two openings of the stand-in come out alike, each view with its two pictures, and a line that is not in the hub is said', async () => {
  const r = await use({ beside: 'cars:8', 'beside-places': 'ring,map', frames: '6', pictures: 'yes', rate: 'uncapped', 'settle-seconds': '10' }), v = r.lanes.beside.views;
  assert.strictEqual(r.exit, 0, r.said); assert.deepStrictEqual(v.map((x) => x.id), ['ring-0', 'ring-1', 'ring-2', 'ring-3', 'map']);
  for (const x of v) { assert.ok(Math.abs(x.whole.adds) < 1.5 && Math.abs(x.running.adds) < 1.5, JSON.stringify(x)); for (const s of ['shipped', 'changed']) assert.ok(fs.statSync(path.join(r.out, x.id + '_' + s + '.jpg')).size > 0); }
  const none = await use({ beside: 'green:110', frames: '6', rate: 'uncapped' });
  assert.strictEqual(none.exit, 1); assert.match(none.said, /not there: all green drawn up to 110 m: this hub has no such line to change/);
});
test('the page is handed over while still blank, and what is set up there sees the hub open', async () => {
  const { openHub } = require('../../lib/hubworld.js'), seen = { asked: [] };
  const hub = await openHub({ root: P.repo, px: [320, 180], before: async (page) => { seen.url = page.url(); page.on('request', (q) => seen.asked.push(new URL(q.url()).pathname)); await page.evaluateOnNewDocument('window.__early = performance.now();'); } });
  try {
    assert.strictEqual(seen.url, 'about:blank'); assert.strictEqual(seen.asked[0], '/__page.html');
    assert.ok(await hub.page.evaluate(() => window.__early < window.__openMs));
  } finally { await hub.close(); }
});
test('the figures: median, p95 and longest of a list, and an empty list has none', () => {
  assert.deepStrictEqual(sums([...Array(98).fill(5), 60, 70]), { frames: 100, median: 5, p95: 5, longest: 70, over: 2 });
  assert.deepStrictEqual(sums([]), { frames: 0, median: null, p95: null, longest: null, over: 0 });
});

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

const P = project();
process.env.CONSONANCE_HEAVY_RUN_TOKEN = 'check';   // a stand-in hub is no heavy run
P.commit(HUB, 'hub');
let n = 0;
async function use(set) {
  const card = bench.readCards().find((c) => c.name === 'frame-times'), said = [], out = path.join(P.base, 'times-' + ++n);
  const exit = await bench.use(card, { checkouts: P.repo, quiet: 'no', rate: 'paced', window: '320x180', cars: '3', 'p95-bar': '0', 'idle-seconds': '3', ...set }, { seat: 'T', root: P.root, out, log: (l) => said.push(l) });
  return { exit, said: said.join('\n'), rows: JSON.parse(fs.readFileSync(path.join(out, 'times.json'), 'utf8')).rows };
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
test('idle-loop: only the idle cameras are timed, and all twelve shots are seen', async () => {
  const r = await use({ phases: 'idle' }); assert.strictEqual(r.rows[0].shots, 12); assert.strictEqual(r.rows[0].phases.turn, undefined);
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

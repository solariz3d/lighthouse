'use strict';
// One short example for each variation the card lists, on pictures made here whose right answers are known (made.py): bench.js check runs this file.
const { test } = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const { run, areasOf, pointsOf, spotsOf, colourOf } = require('./run.js'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'measure-pictures-'));
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));
const made = spawnSync('python', ['-I', path.join(__dirname, 'made.py'), dir.replace(/\\/g, '/')], { encoding: 'utf8', windowsHide: true }); assert.strictEqual(made.status, 0, String(made.error || made.stderr));
const SPOTS = JSON.parse(made.stdout).spots, pic = (n) => path.join(dir, n + '.png');
let n = 0; async function ask(set) { const out = path.join(dir, 'out' + ++n), said = [], exit = await run({ inputs: set, out, log: (l) => said.push(l) }), name = path.join(out, set.way);
  return { exit, said: said.join('\n'), got: exit ? null : JSON.parse(fs.readFileSync(name + '.json', 'utf8')), files: fs.readdirSync(out).sort() }; }

test('light-by-area: the part that was made lighter is told first and as lighter, the other is not off', async () => {
  const r = await ask({ way: 'areas', first: pic('rough'), second: pic('rock_lighter'), areas: 'sand=0.5,0.6,0.3,0.3;rock=0.1,0.1,0.2,0.2' }), [rock, sand] = r.got.areas;
  assert.strictEqual(rock.name, 'rock'); assert.ok(rock.by[0] > 8 && rock.by[0] < 16, r.said); assert.strictEqual(sand.far, 0); assert.match(r.said, /rock: the second is [\d.]+ lighter/); assert.deepStrictEqual(r.files, ['areas.jpg', 'areas.json']);
});
test('light-by-area: with no names given the squares find the place by themselves', async () => {
  const r = await ask({ way: 'areas', first: pic('rough'), second: pic('rock_lighter') }), [x, y] = r.got.areas[0].at; assert.ok(x >= 0.08 && x < 0.3 && y < 0.3, r.said);
});
test('shape-against-photo: the same shape at another size and place, cut from a rough ground by its box, is the same; a roof too high is told and placed', async () => {
  const same = await ask({ way: 'outline', first: pic('photo'), 'first-box': '0.2,0.42,0.56,0.26', second: pic('model') }); assert.ok(same.got.shared > 0.96, same.said); assert.deepStrictEqual(same.got.places, [], same.said);
  const tall = await ask({ way: 'outline', first: pic('photo'), 'first-box': '0.2,0.42,0.56,0.26', second: pic('model_tall') }); assert.ok(tall.got.shared < 0.9, tall.said);
  const top = tall.got.places.find((p) => p['the second'] === 'sticks out'); assert.match(top.where, /^top/, tall.said);
});
test('drawing-over-build: the line that was never built is told, the built one and the other pen are not', async () => {
  const r = await ask({ way: 'lines', first: pic('drawing'), 'first-colour': '#ff0000', second: pic('built'), 'second-colour': '#ffffff' });
  assert.strictEqual(r.got.places.length, 1, r.said); const [x, y, w] = r.got.places[0].at; assert.ok(Math.abs(x + w / 2 - 200) < 8 && Math.abs(y - 292) < 12 && w > 290, r.said); assert.ok(Math.abs(r.got.lone - 37.5) < 2, r.said);
});
test('changed-but-the-camera-moved: a shifted view alone is no change, and the one thing put in is the one place told', async () => {
  const still = await ask({ way: 'changed', first: pic('before'), second: pic('only_shifted') }); assert.strictEqual(still.got.places.length, 0, still.said);
  const r = await ask({ way: 'changed', first: pic('before'), second: pic('shifted_and_changed') }); assert.strictEqual(r.got.places.length, 1, r.said);
  const [x, y, w, h] = r.got.places[0].at; assert.ok(Math.abs(x + w / 2 - 420) < 5 && Math.abs(y + h / 2 - 150) < 5, r.said);
  const raw = await ask({ way: 'changed', first: pic('before'), second: pic('only_shifted'), 'line-up': 'no' }); assert.ok(raw.got.share > 5 * r.got.share, 'not lined up, the shift itself is told: ' + raw.said);
});
test('camera-of-a-photo: the camera the spots were drawn with is found again, and a wrong pair is not passed over', async () => {
  const r = await ask({ way: 'camera', first: pic('view'), spots: SPOTS }); [9, 2.2, 7].forEach((v, i) => assert.ok(Math.abs(r.got.position[i] - v) < 0.1, r.said)); assert.ok(Math.abs(r.got.fov - 34) < 0.5, r.said); assert.ok(r.got.up[1] > 0.9); assert.ok(r.got.off < 0.5);
  const s = SPOTS.split(';'), uv = (k) => s[k].split('>')[1]; s[0] = s[0].split('>')[0] + '>' + uv(2); const bad = await ask({ way: 'camera', first: pic('view'), spots: s.join(';') }); assert.match(bad.said, /NOT TO BE TRUSTED|no camera sees/);
});
test('only a part: what changed outside it is not told', async () => {
  const r = await ask({ way: 'changed', first: pic('before'), second: pic('shifted_and_changed'), part: '0,0,0.5,1' }); assert.strictEqual(r.got.places.length, 0, r.said);
});
test('what cannot be measured is refused by name', async () => {
  await assert.rejects(ask({ way: 'guess', first: pic('rough') }), /way: areas/); await assert.rejects(ask({ way: 'areas', first: pic('rough') }), /second: a picture is needed/); await assert.rejects(ask({ way: 'areas', first: 'nowhere.png', second: pic('rough') }), /no such picture.*nowhere/);
  assert.throws(() => areasOf('rock=0.9,0,0.2,1'), /inside the picture/); assert.throws(() => pointsOf('0,0>0,0'), /four pairs/); assert.throws(() => spotsOf('1,2>3,4'), /spots/); assert.throws(() => colourOf('red', 'first-colour'), /six hex/);
  const r = await ask({ way: 'outline', first: pic('rough'), second: pic('model') }); assert.strictEqual(r.exit, 1); assert.match(r.said, /first-box/); fs.writeFileSync(pic('empty'), ''); const e = await ask({ way: 'areas', first: pic('empty'), second: pic('rough') }); assert.match(e.said, /not a picture/);
});

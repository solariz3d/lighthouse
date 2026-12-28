'use strict';
// One short example for each variation the card lists, on two small pages made here.
const { test } = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path');
const { run, stepsOf, sizesOf } = require('./run.js');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'app-page-'));
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));
const tree = (name, words) => {
  const d = path.join(dir, name); fs.mkdirSync(path.join(d, 'app/home'), { recursive: true });
  fs.writeFileSync(path.join(d, 'app/home/index.html'), `<!doctype html><title>x</title><h1>${words}</h1><button class="tab" onclick="location.replace('../index.html')">go</button>`);
  fs.writeFileSync(path.join(d, 'app/index.html'), `<!doctype html><title>x</title><div id="palette">there</div><input id="name"><p id="status"></p><button id="save">s</button><button id="open">o</button><script>
    const I = (c, a) => window.__TAURI__.core.invoke(c, a), S = document.getElementById('status');
    document.getElementById('save').onclick = () => I('save_track', { name: document.getElementById('name').value, text: 'road' }); document.getElementById('open').onclick = async () => { S.textContent = await I('open_track', { name: 'one' }); };</script>`);
  return d;
};
const now = tree('now', 'new words'), old = tree('old', 'old words'); let n = 0;
async function go(set) { const out = path.join(dir, 'out' + ++n), said = [], exit = await run({ inputs: { page: 'app/home/index.html', sizes: '400x300', steps: 'shot page', saves: 'no', checkout: now, ...set }, out, log: (l) => said.push(l) }); return { exit, said: said.join('\n'), files: fs.readdirSync(out).sort() }; }

test('as-it-opens: one picture for each window size', async () => { const r = await go({ sizes: '400x300,300x200' }); assert.equal(r.exit, 0, r.said); assert.deepEqual(r.files, ['page_300x200.png', 'page_400x300.png']); });
test('after-clicks: the click goes to the next page and the steps go on there', async () => { const r = await go({ steps: 'click .tab; until #palette has there; read #palette; shot there' }); assert.equal(r.exit, 0, r.said); assert.match(r.said, /#palette: there/); assert.deepEqual(r.files, ['there_400x300.png']); });
test('save-and-open: a track saved is there after the page is opened again', async () => { const r = await go({ page: 'app/index.html', saves: 'yes', steps: 'type #name = one; click #save; eval location.reload(); wait 500; click #open; until #status has road; read #status' }); assert.equal(r.exit, 0, r.said); assert.match(r.said, /#status: road/); });
test('by-hand: the mouse presses at the point and pulls from one point to the next', async () => { const r = await go({ steps: "eval (window.seen = [], ['mousedown', 'mouseup'].forEach((k) => addEventListener(k, (e) => seen.push(k + ' ' + e.clientX + ',' + e.clientY)))); press 200,150; drag 210,160 to 260,200; eval seen" }); assert.equal(r.exit, 0, r.said); assert.ok(r.said.includes('["mousedown 200,150","mouseup 200,150","mousedown 210,160","mouseup 260,200"]'), r.said); assert.throws(() => stepsOf('drag 1,2; shot a'), /drag/); });
test('keys-held: a key held comes again until its time is over, and is let go', async () => { const r = await go({ steps: "eval (window.seen = { down: 0, again: 0, up: [] }, addEventListener('keydown', (e) => seen[e.repeat ? 'again' : 'down']++), addEventListener('keyup', (e) => seen.up.push(e.code)), 1); hold Shift+w 400; eval [seen.down, seen.again > 3, seen.up.join()]" }); assert.equal(r.exit, 0, r.said); assert.ok(r.said.includes('[2,true,"ShiftLeft,KeyW"]'), r.said); assert.throws(() => stepsOf('hold w; shot a'), /milliseconds/); });
test('before-and-after: the older checkout is photographed too', async () => { const r = await go({ before: old, steps: 'read h1; shot page' }); assert.equal(r.exit, 0, r.said); assert.match(r.said, /h1: new words[\s\S]*h1: old words/); assert.deepEqual(r.files, ['before_page_400x300.png', 'page_400x300.png']); });
test('real-cars: the hub is given the game\'s cars and what the app may read of them, whole or in pieces, never his own; and a held button is held', async () => {
  const game = path.join(dir, 'game'), put = (f, b) => { const p = path.join(game, 'content/cars', f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, b); return p; };
  for (const id of ['t180_a', 't180_a_d1']) { put(id + '/a.kn5', 'model'); put(id + '/ui/ui_car.json', '{"name":"Car A"}'); put(id + '/data.acd', 'shut'); put(id + '/sfx/' + id + '.bank', '0123456789'); }
  const d = path.join(dir, 'hub'); fs.mkdirSync(path.join(d, 'app/home'), { recursive: true });
  fs.writeFileSync(path.join(d, 'app/home/index.html'), `<!doctype html><title>x</title><p id="s"></p><script>window.T180HomeDemo = () => ({ invoke: async () => ({ cars: [], tracks: [1] }) });</script><script>(async () => { const I = T180HomeDemo('ok').invoke, r = await I('home_scan', {}), c = r.cars[0], ask = (path, more) => I('world_read', { path, ...more }).then((b) => new TextDecoder().decode(b), () => 'refused');
    document.getElementById('s').textContent = [r.cars.length, r.tracks.length, c.name, await ask(c.path + '\\\\data.acd'), (await ask(c.path + '\\\\sfx\\\\t180_a.bank', { from: 3, len: 4 })).slice(-4), await ask(c.path + '_d1\\\\a.kn5'), 'done'].join('|'); })(); let n = 0; addEventListener('mousedown', () => n++); addEventListener('mouseup', () => n--);</script>`);
  const r = await go({ checkout: d, game, steps: 'until #s has done; read #s; down 20,20; eval n; up x; eval -n - 5' }); assert.equal(r.exit, 0, r.said); assert.ok(r.said.includes('#s: 1|1|Car A|refused|3456|refused|done'), r.said); assert.match(r.said, /eval|n: 1/); assert.match(r.said, /-5/);
  await assert.rejects(go({ checkout: d, game, cars: 'nothing-like-it' }), /no car/); });
test('real-content: the page is given the written answers and the pictures they name, never his own cars, and no other file', async () => {
  const d = path.join(dir, 'hub2'), under = path.join(dir, 'content/cars/a'), pic = path.join(under, 'named.png'), other = path.join(under, 'other.png'), file = path.join(dir, 'answers.json'); fs.mkdirSync(path.join(d, 'app/home'), { recursive: true }); fs.mkdirSync(under, { recursive: true }); fs.writeFileSync(pic, 'PIC'); fs.writeFileSync(other, 'x');
  const car = (id) => ({ id, skins: [{ preview: pic, livery: null }] }); fs.writeFileSync(file, JSON.stringify({ list: { cars: [{ id: 'a' }, { id: 'a_d1' }], tracks: [] }, cars: [car('a'), car('a_d1')], tracks: [{ id: 't', kind: 't180', layouts: [] }] }));
  fs.writeFileSync(path.join(d, 'app/home/index.html'), `<!doctype html><title>x</title><p id="s"></p><script>window.T180HomeDemo = () => ({ invoke: async (c) => { if (c === 'content_picture') throw new Error('no'); return { cars: [], tracks: [] }; } });</script><script>(async () => { const I = T180HomeDemo('ok').invoke, no = () => 'refused', pic = (path) => I('content_picture', { path }).then((b) => new TextDecoder().decode(b), no);
    document.getElementById('s').textContent = [(await I('content_list')).cars.length, (await I('content_car', { id: 'a' })).id, await I('content_car', { id: 'a_d1' }).catch(no), await pic(${JSON.stringify(pic)}), await pic(${JSON.stringify(other)}), (await I('home_scan')).tracks.length, 'done'].join('|'); })();</script>`);
  const r = await go({ checkout: d, content: file, steps: 'until #s has done; read #s' }); assert.ok(r.said.includes('#s: 1|a|refused|PIC|refused|1|done'), r.said); await assert.rejects(go({ checkout: d, content: other }), /not the app's answers/); });
test('opening-on-film: a silent film of the opening stands beside the pictures', async () => { const r = await go({ film: 'yes', steps: "eval setInterval(() => document.querySelector('h1').append('.'), 50); wait 600; shot hub" }); assert.equal(r.exit, 0, r.said); assert.deepEqual(r.files, ['film_400x300.mp4', 'hub_400x300.png']); });
test('a step that cannot be done is named and ends in 1; one that makes no sense is refused', async () => {
  const r = await go({ steps: 'click #nowhere; shot page' }); assert.equal(r.exit, 1); assert.match(r.said, /click #nowhere/); assert.deepEqual(r.files, []);
  assert.throws(() => stepsOf('jump high'), /no "jump"/); assert.throws(() => stepsOf('click a'), /nothing would come out/); assert.throws(() => sizesOf('big'), /sizes/);
});
test('a-skin-saved: only into a folder marked as a stand-in, never over a skin that is there, and it is kept to be opened again', () => {
  const { skinsOf } = require('./skins.js'), game = path.join(dir, 'stand'), car = path.join(game, 'content', 'cars', 'a'), old = path.join(car, 'skins', 'old'); fs.mkdirSync(old, { recursive: true }); fs.writeFileSync(path.join(old, 'glove.dds'), 'g');
  assert.throws(() => skinsOf(game), /not a stand-in/); fs.writeFileSync(path.join(game, 'STANDIN'), ''); const ask = skinsOf(game), j = (o) => Buffer.from(JSON.stringify(o));
  const save = (folder, dir = car, name = 'skin/body.dds') => { const h = j({ dir, folder, from: 'old', files: [{ path: name, len: 3 }, { path: 'kept/layers', len: 2 }] }), n = Buffer.alloc(4); n.writeUInt32LE(h.length); return ask('skin_save', Buffer.concat([n, h, Buffer.from('dxtLL')])); };
  save('mine'); assert.deepEqual(fs.readdirSync(path.join(car, 'skins', 'mine')).sort(), ['body.dds', 'glove.dds']); assert.equal(String(ask('skin_layers', j({ car, folder: 'mine' }))), 'LL'); assert.deepEqual(ask('skin_kept', j({ car })), [{ folder: 'mine', there: true }]);
  assert.throws(() => save('mine'), /already/); assert.throws(() => save('old'), /already/); assert.deepEqual(fs.readdirSync(old), ['glove.dds']);
  assert.throws(() => save('..')); const out = path.join(dir, 'elsewhere'); fs.mkdirSync(out); assert.throws(() => save('x', out), /not a car/); assert.deepEqual(fs.readdirSync(out), []);
});

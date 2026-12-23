'use strict';
// shelf.js: made-up folders and a stand-in for GitHub; nothing here reaches the network or a real shelf.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const scratch = require('../../tools/scratch.js');
const S = require('./shelf.js');
const B = require('../bench.js');

const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const CARD = `{
  "use_when": "You want to compare a folder with an earlier one, by name and by size.",
  "words": ["one", "two", "three"],
  "inputs": {
    "against": { "what": "the earlier folder" }
  },
  "out": "a list",
  "reset": "nothing is kept",
  "variations": [
    { "id": "plain", "what": "one", "set": { "against": "x" }, "job": "p-one" },
    { "id": "other", "what": "two", "set": { "against": "y" }, "job": "p-two" }
  ]
}
`;
/** A scratch root, a shelf, a card and a GitHub that keeps its release files in a folder. */
function room(t) {
  const base = scratch.mkdtemp('shelf-test-'), root = path.join(base, 'root'), dir = path.join(base, 'shelf'), cloud = path.join(base, 'cloud'), cardDir = path.join(base, 'cards', 'g', 'compare-it');
  t.after(() => scratch.rm(base));
  for (const d of [root, dir, cloud, cardDir]) fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(cardDir, 'bench.json'), CARD);
  fs.writeFileSync(path.join(cardDir, 'run.js'), "exports.run = async ({ inputs, log }) => { log('saw ' + inputs.against + ' | ' + require('fs').readdirSync(inputs.against).join()); if (process.env.SHELF_TEST_BOOM) throw new Error('boom'); return 0; };\n");
  const hub = { visibility: 'PRIVATE', calls: [] };
  const run = (a) => {
    hub.calls.push(a.slice(0, 2).join(' '));
    const ok = (stdout = '') => ({ status: 0, stdout, stderr: '' });
    if (hub.down) return { status: 1, stdout: '', stderr: 'no network' };
    if (a[0] === 'repo') return ok(hub.visibility + '\n');
    if (a[1] === 'view') return ok(JSON.stringify({ assets: fs.readdirSync(cloud).map((n) => { const b = fs.readFileSync(path.join(cloud, n)); return { name: n, size: b.length, digest: 'sha256:' + sha(b) }; }) }));
    if (a[1] === 'upload') { if (!hub.loses) fs.copyFileSync(a[3], path.join(cloud, path.basename(a[3]))); return ok(); }
    const n = a[a.indexOf('-p') + 1]; if (!fs.existsSync(path.join(cloud, n))) return { status: 1, stdout: '', stderr: 'no assets match' };
    fs.copyFileSync(path.join(cloud, n), path.join(a[a.indexOf('-D') + 1], n)); return ok();
  };
  const here = { root, where: { dir, repo: 'some/where' }, run }, away = { ...here, where: { dir: '', repo: 'some/where' } };
  const card = () => B.readCards(path.join(base, 'cards'))[0];
  const make = (files, name = 'pass') => { const d = path.join(root, name); for (const [f, b] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.writeFileSync(path.join(d, f), b); } return d; };
  const say = { name: 'last-pass', what: 'the pass before', ours: 'made by a test' };
  const inShelf = () => (fs.existsSync(S.baseOf(root)) ? fs.readdirSync(S.baseOf(root)) : []);
  return { base, root, dir, cloud, hub, here, away, card, make, say, inShelf, put: (files = { 'a.txt': 'one', 'sub/b.txt': 'two' }, over) => S.shelve(card(), make(files), { ...say, ...over }, here) };
}
const use = async (r, opts, given = { against: 'shelf:last-pass' }) => { const lines = []; await B.use(r.card(), given, { seat: 'T', root: r.root, log: (l) => lines.push(l), shelfOpts: opts }); return lines.join('\n'); };

test('shelving a folder names it in the card by name, size and sha256, and leaves the other lines as they were', (t) => {
  const r = room(t), { entry } = r.put(), at = path.join(r.card().dir, 'bench.json'), now = fs.readFileSync(at, 'utf8');
  const blob = fs.readFileSync(path.join(r.dir, entry.sha256));
  assert.deepStrictEqual([entry.file, entry.bytes, entry.sha256], ['last-pass.tar', blob.length, sha(blob)]);
  assert.deepStrictEqual(r.card().files, { 'last-pass': entry });
  assert.strictEqual(now.replace(/  "files": \{\n.*\n  \},\n/, ''), CARD);
});
test('a card is refused when a heavy file lacks its size or its sha256, or names a job', () => {
  const f = { file: 'x.tar', bytes: 3, sha256: 'a'.repeat(64), what: 'x' }, of = (o) => B.problems({ ...JSON.parse(CARD), files: { x: { ...f, ...o } } }).join('\n');
  assert.strictEqual(of({}), '');
  assert.match(of({ bytes: 0 }), /files\.x: bytes/); assert.match(of({ sha256: 'abc' }), /files\.x: sha256/); assert.match(of({ file: '../x' }), /files\.x: file/); assert.match(of({ what: 'for D764' }), /files\.x names a lap/);
});
test('shelving again under the same name points the card at the new file and keeps the old one', (t) => {
  const r = room(t), a = r.put().entry.sha256, b = r.put({ 'a.txt': 'changed' }).entry.sha256;
  assert.notStrictEqual(a, b); assert.strictEqual(r.card().files['last-pass'].sha256, b);
  assert.deepStrictEqual(fs.readdirSync(r.dir).sort(), [a, b].sort());
});

test('on a machine with a shelf a bench finds the file there, without asking GitHub', async (t) => {
  const r = room(t); r.put(); r.hub.calls.length = 0;
  assert.match(await use(r, r.here), /from the shelf[^]*saw .*last-pass \| a\.txt,sub/);
  assert.deepStrictEqual(r.hub.calls, []); assert.deepStrictEqual(r.inShelf(), []); assert.strictEqual(fs.readdirSync(r.dir).length, 1);
});
test('with the shelf\'s drive out, a bench refuses and names the file', async (t) => {
  const r = room(t); r.put(); fs.renameSync(r.dir, r.dir + '-out');
  await assert.rejects(use(r, r.here), (e) => e.refused && /last-pass\.tar.*cannot be had.*not there/.test(e.message));
});
test('a file the shelf has lost is refused by name', async (t) => {
  const r = room(t), { stored } = r.put(); fs.chmodSync(stored, 0o666); fs.unlinkSync(stored);
  await assert.rejects(use(r, r.here), /last-pass\.tar.*not on this machine's shelf/);
});

test('shelving sends the file to the release, once', (t) => {
  const r = room(t), a = r.put(); assert.strictEqual(a.sent, true);
  assert.strictEqual(sha(fs.readFileSync(path.join(r.cloud, a.entry.sha256))), a.entry.sha256);
  const again = path.join(r.root, 'again.tar'); fs.copyFileSync(a.stored, again);
  assert.strictEqual(S.shelve(r.card(), again, r.say, r.here).sent, false);
});
test('an upload that did not arrive whole leaves the card as it was', (t) => {
  const r = room(t); r.hub.loses = true;
  assert.throws(() => r.put(), /does not have the whole file/); assert.strictEqual(r.card().files, undefined);
});
test('a file at GitHub\'s limit is refused with the reason, before anything is sent', (t) => {
  const r = room(t), d = r.make({ 'a.txt': 'x'.repeat(5000) });
  assert.strictEqual(S.MAX, 2147483648);
  assert.throws(() => S.shelve(r.card(), d, r.say, { ...r.here, max: 4000 }), /GitHub takes release files under/);
  assert.throws(() => S.shelve(r.card(), path.join(d, 'a.txt'), r.say, { ...r.here, max: 5000 }), /GitHub takes release files under/);
  assert.deepStrictEqual([r.hub.calls, fs.readdirSync(r.dir)], [[], []]);
});

test('on a machine without a shelf a bench fetches the file, uses it, and drops it after', async (t) => {
  const r = room(t); r.put();
  assert.match(await use(r, r.away), /fetched in[^]*saw .*last-pass \| a\.txt,sub/); assert.deepStrictEqual(r.inShelf(), []);
});
test('a fetched file is dropped when the bench fails', async (t) => {
  const r = room(t); r.put(); process.env.SHELF_TEST_BOOM = '1'; t.after(() => { delete process.env.SHELF_TEST_BOOM; });
  await assert.rejects(use(r, r.away), /boom/); assert.deepStrictEqual(r.inShelf(), []);
});
test('a fetched file with a wrong hash is refused and removed, and the bench does not run', async (t) => {
  const r = room(t), { entry } = r.put(), f = path.join(r.cloud, entry.sha256), b = fs.readFileSync(f); b[b.length - 1] ^= 1; fs.chmodSync(f, 0o666); fs.writeFileSync(f, b);
  await assert.rejects(use(r, r.away), /not the file the card names/); assert.deepStrictEqual(r.inShelf(), []);
});
test('no network is a refusal that names the file', async (t) => {
  const r = room(t); r.put(); r.hub.down = true;
  await assert.rejects(use(r, r.away), /last-pass\.tar.*could not be fetched: no network/); assert.deepStrictEqual(r.inShelf(), []);
});
test('a single file is given to the bench under its own name', (t) => {
  const r = room(t), d = r.make({ 'table.txt': 'rows' });
  S.shelve(r.card(), path.join(d, 'table.txt'), { ...r.say, name: 'table' }, r.here);
  const h = S.open(r.card(), 'table', r.away); assert.strictEqual(path.basename(h.path), 'table.txt'); assert.strictEqual(fs.readFileSync(h.path, 'utf8'), 'rows'); assert.deepStrictEqual(h.drop(), []);
});

const KEY = 'sk-' + 'ant-' + 'a1B2c3D4e5F6g7H8i9J0';
for (const [what, file, body, why] of [
  ['a car model', 'body.kn5', 'x', /car or track/], ['a car model under another name', 'body.dat', 'sc6969\x05\0', /game model/], ['a track\'s own file', 'ui_track.json', '{}', /car or track/],
  ['a file from a game\'s content folder', 'content/tracks/x/map.png', 'x', /car or track/], ['a private folder', 'private/note.txt', 'x', /private kind/], ['a file of settings with secrets', '.env', 'A=1', /private kind/],
  ['a transcript', 'talk.jsonl', '{}', /private kind/], ['a credential', 'a.txt', 'k = ' + KEY, /credential/], ['a credential inside a picture', 'a.jpg', '\xff\xd8\0\0' + KEY, /credential/],
  ['a credential spelled in UTF-16', 'a.txt', Buffer.from('\ufeffk = ' + KEY, 'utf16le'), /credential/], ['a credential across two reads', 'a.txt', ' '.repeat((1 << 24) - 8) + KEY, /credential/],
  ['an email address', 'a.txt', 'to some.one@example.com', /email/], ['a packed file', 'a.zip', 'x', /packed/], ['a packed file under another name', 'a.dat', 'PK\x03\x04', /archive/],
]) test('refused before anything is sent: ' + what, (t) => {
  const r = room(t); let said = '';
  assert.throws(() => r.put({ 'ok.txt': 'fine', [file]: typeof body === 'string' ? Buffer.from(body, 'latin1') : body }), (e) => { said = e.message; return why.test(said); });
  assert.ok(!said.includes(KEY), 'the key is not shown'); assert.deepStrictEqual([r.hub.calls, fs.readdirSync(r.dir), r.inShelf()], [[], [], []]);
});
const CAR = 'x/content/cars/some_car/', TRACK = 'x/content/tracks/some_track/';
for (const [what, file, from] of [
  ['a skin folder from inside a car', CAR + 'skins/00_red/body.dds', CAR + 'skins/00_red'], ['a car\'s data folder', CAR + 'data/notes.txt', CAR + 'data'], ['one file inside a car', CAR + 'data/tyres.ini', CAR + 'data/tyres.ini'],
  ['a skin folder from inside a track', TRACK + 'skins/default/road.dds', TRACK + 'skins/default'], ['a track\'s data folder', TRACK + 'data/notes.txt', TRACK + 'data'], ['one file inside a track', TRACK + 'data/tyres.ini', TRACK + 'data/tyres.ini'],
  ['the folder of all cars', CAR + 'notes.txt', 'x/content/cars'],
]) test('refused wherever it is shelved from: ' + what, (t) => {
  const r = room(t); r.make({ [file]: 'made up' }, '.');
  for (const src of [from, 'x']) assert.throws(() => S.shelve(r.card(), path.join(r.root, src), r.say, r.here), /car or track/, 'from ' + src);
  assert.deepStrictEqual([r.hub.calls, fs.readdirSync(r.dir), r.inShelf()], [[], [], []]);
});
for (const [what, file, from] of [
  ['a file', 'pass/mail some.one@example.com.txt', 'pass'], ['a folder', 'pass/some.one@example.com/a.txt', 'pass'], ['a folder, with an underscore after it', 'pass/some.one@example.com_old/a.txt', 'pass'], ['the folder it stands in', 'some.one@example.com/pass/a.txt', 'some.one@example.com/pass'],
]) test('an email address in a name is refused: ' + what, (t) => {
  const r = room(t); r.make({ [file]: 'fine' }, '.');
  assert.throws(() => S.shelve(r.card(), path.join(r.root, from), r.say, r.here), /name holds an email/); assert.deepStrictEqual([r.hub.calls, fs.readdirSync(r.dir), r.inShelf()], [[], [], []]);
});
test('the name of an empty folder is judged too, since it goes up with the rest', (t) => {
  const r = room(t), d = r.make({ 'a.txt': 'fine' }); fs.mkdirSync(path.join(d, 'some.one@example.com'));
  assert.throws(() => S.shelve(r.card(), d, r.say, r.here), /name holds an email/); assert.deepStrictEqual([r.hub.calls, fs.readdirSync(r.dir)], [[], []]);
});
for (const file of ['power.lut', 'final.rto', 'tyres.ini', 'engine.ini', 'drivetrain.ini', 'suspensions.ini', 'AERO.INI']) test('a loose car file is refused by its name: ' + file, (t) => {
  const r = room(t); assert.throws(() => r.put({ [file]: 'made up' }), /car or track/);
  assert.throws(() => S.shelve(r.card(), path.join(r.root, 'pass', file), r.say, r.here), /car or track/); assert.deepStrictEqual([r.hub.calls, fs.readdirSync(r.dir)], [[], []]);
});
test('files of our own with names near a car\'s are still sent', (t) => {
  const r = room(t); assert.strictEqual(r.put({ 'settings.ini': 'a=1', 'cars/notes.txt': 'x', 'content/pages/a.txt': 'x', 'tyres.ini.txt': 'x', 'engine.ini/a.txt': 'x', 'salute.txt': 'x' }).sent, true);
});
for (const seen of ['PUBLIC', 'INTERNAL', '']) test('nothing is sent to a repository that is ' + (seen || 'silent about it'), (t) => {
  const r = room(t); r.hub.visibility = seen;
  assert.throws(() => r.put(), /not PRIVATE/); assert.deepStrictEqual([r.hub.calls, fs.readdirSync(r.dir)], [['repo view'], []]);
});
test('GitHub is asked again each time, so a repository made public later is refused', (t) => {
  const r = room(t); r.put(); r.hub.visibility = 'PUBLIC'; assert.throws(() => r.put({ 'a.txt': 'new' }), /not PRIVATE/); assert.strictEqual(fs.readdirSync(r.cloud).length, 1);
});
test('nothing is sent when GitHub does not answer, or from outside scratch, or without saying whose it is', (t) => {
  const r = room(t), out = path.join(r.base, 'home'); fs.mkdirSync(out); fs.writeFileSync(path.join(out, 'a.txt'), 'x');
  assert.throws(() => S.shelve(r.card(), out, r.say, r.here), /not in the scratch folder/);
  fs.symlinkSync(out, path.join(r.root, 'way'), 'junction');
  assert.throws(() => S.shelve(r.card(), path.join(r.root, 'way'), r.say, r.here), /not in the scratch folder/); assert.throws(() => S.shelve(r.card(), path.join(r.root, 'way', 'a.txt'), r.say, r.here), /not in the scratch folder/);
  assert.throws(() => r.put({ 'a.txt': 'x' }, { ours: '' }), /--ours/); assert.deepStrictEqual(r.hub.calls, []);
  r.hub.down = true; assert.throws(() => r.put(), /did not say whether/); assert.deepStrictEqual(fs.readdirSync(r.dir), []);
});

test('dropping leaves a file somebody else put in the fetched folder, and says so', (t) => {
  const r = room(t); r.put(); const h = S.open(r.card(), 'last-pass', r.away), mine = path.join(h.path, 'mine.txt'); fs.writeFileSync(mine, 'keep');
  const left = h.drop(); assert.strictEqual(fs.readFileSync(mine, 'utf8'), 'keep'); assert.ok(left.length); assert.ok(!fs.existsSync(path.join(h.path, 'a.txt')));
});
test('dropping never goes through a link', (t) => {
  const r = room(t); r.put(); const h = S.open(r.card(), 'last-pass', r.away), out = path.join(r.base, 'outside'); fs.mkdirSync(out); fs.writeFileSync(path.join(out, 'b.txt'), 'keep');
  fs.rmSync(path.join(h.path, 'sub'), { recursive: true }); fs.symlinkSync(out, path.join(h.path, 'sub'), 'junction');
  assert.ok(h.drop().length); assert.strictEqual(fs.readFileSync(path.join(out, 'b.txt'), 'utf8'), 'keep');
});
test('nothing is fetched when the shelf\'s own folder in scratch is a link', (t) => {
  const r = room(t); r.put(); const out = path.join(r.base, 'outside'); fs.mkdirSync(out); fs.rmSync(S.baseOf(r.root), { recursive: true }); fs.symlinkSync(out, S.baseOf(r.root), 'junction');
  assert.throws(() => S.open(r.card(), 'last-pass', r.away), /is a link/); assert.deepStrictEqual(fs.readdirSync(out), []);
});
test('what a killed run fetched is dropped by the next use, and a running one\'s is not', (t) => {
  const r = room(t); r.put(); const h = S.open(r.card(), 'last-pass', r.away);
  S.sweep(r.root, () => true); assert.ok(fs.existsSync(path.join(h.path, 'a.txt')));
  S.sweep(r.root, () => false); assert.deepStrictEqual(r.inShelf(), []);
});
test('settings come from the environment first, then the machine\'s file, and a broken file is refused', (t) => {
  const r = room(t), f = path.join(r.base, 'c.json'); fs.writeFileSync(f, '\ufeff{"bench_shelf_dir":"A","bench_shelf_repo":"o/n"}');
  assert.deepStrictEqual(S.settings({}, f), { dir: 'A', repo: 'o/n' }); assert.deepStrictEqual(S.settings({ CONSONANCE_BENCH_SHELF: 'B' }, f), { dir: 'B', repo: 'o/n' });
  assert.deepStrictEqual(S.settings({}, f + 'x'), { dir: '', repo: '' }); fs.writeFileSync(f, '{'); assert.throws(() => S.settings({}, f), /could not be read/);
});

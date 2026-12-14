// scratch.test.js - run with: node --test scratch.test.js
//
// D287 part 1: every harness deletes what it makes. Each row COUNTS the folders of one creator's prefix in a private scratch root before
// and after a run (delta 0), and again after a run that fails or throws. The root is CONSONANCE_SCRATCH, so these rows never look at the
// real %TEMP% or G: and cannot be fooled by another seat's folders.

const test = require('node:test');
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const scratch = require('./scratch.js');
const TOOLS = __dirname;
const drv = (letter) => letter + ':' + path.sep; // a drive root, built so this file carries no drive-letter constant

// The rows' own root is made with raw mkdtempSync (not scratch.js) and removed in a finally: the thing under test cannot clean up its own test.
function withRoot(fn) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'scratch-test-'));
  try { return fn(root); } finally { fs.rmSync(root, { recursive: true, force: true }); }
}
const count = (root, prefix) => fs.readdirSync(root).filter((n) => n.startsWith(prefix)).length;
// A private OS temp dir (TEMP/TMP) beside the scratch root: a creator that ignores the root and uses os.tmpdir() leaks INTO it, where it is counted.
// Without this a row could pass because the leak went somewhere it never looked.
function withTemps(fn) {
  return withRoot((root) => {
    const osTemp = path.join(root, 'os-temp'), sr = path.join(root, 'sr');
    fs.mkdirSync(osTemp);
    const env = { CONSONANCE_SCRATCH: sr, TEMP: osTemp, TMP: osTemp, TMPDIR: osTemp };
    const left = (prefix) => [osTemp, sr].reduce((n, d) => n + (fs.existsSync(d) ? count(d, prefix) : 0), 0);
    return fn({ root, osTemp, sr, env, left });
  });
}
const node = (args, env, cwd) => spawnSync(process.execPath, args, {
  cwd: cwd || TOOLS, env: { ...process.env, ...env }, encoding: 'utf8', timeout: 180000,
});

// AMENDED (D454): the rule changed by name (C's part 2): the root is CONSONANCE_SCRATCH, then scratch_dir in ~/.consonance.json, then the OS
// temp dir. A G: drive alone no longer decides (that was one machine's drive); the machine that wants G: says so in its config.
test('the root: CONSONANCE_SCRATCH wins, then scratch_dir in ~/.consonance.json, else the OS temp dir; a G: drive alone decides nothing', () => {
  const home = require('./scratch.js').mkdtemp('scr-home-'), cfgOf = (o) => fs.writeFileSync(path.join(home, '.consonance.json'), typeof o === 'string' ? o : JSON.stringify(o));
  const env = (extra = {}) => ({ USERPROFILE: home, HOME: home, ...extra });
  cfgOf({ scratch_dir: path.resolve('cfg-root') });
  assert.strictEqual(scratch.scratchRoot(env({ CONSONANCE_SCRATCH: path.resolve('x-root') }), 'win32', () => true), path.resolve('x-root'), 'the env wins over the config');
  assert.strictEqual(scratch.scratchRoot(env(), 'win32', () => true), path.resolve('cfg-root'), 'then the config');
  assert.strictEqual(scratch.scratchRoot(env(), 'linux', () => true), path.resolve('cfg-root'), 'on any platform');
  assert.strictEqual(scratch.scratchRoot(env({ CONSONANCE_SCRATCH: '   ' }), 'win32', () => true), path.resolve('cfg-root'), 'a blank override is no override');
  for (const c of [{}, { scratch_dir: '' }, { scratch_dir: '   ' }, { scratch_dir: 7 }, 'not json', '\uFEFF{}']) {
    cfgOf(c); assert.strictEqual(scratch.scratchRoot(env(), 'win32', (p) => p === drv('G')), os.tmpdir(), 'no scratch_dir, so a present G: decides nothing: ' + JSON.stringify(c));
  }
  cfgOf('\uFEFF' + JSON.stringify({ scratch_dir: path.resolve('bom-root') })); assert.strictEqual(scratch.scratchRoot(env(), 'win32', () => false), path.resolve('bom-root'), 'a BOM is tolerated');
  fs.rmSync(path.join(home, '.consonance.json')); assert.strictEqual(scratch.scratchRoot(env(), 'win32', () => true), os.tmpdir(), 'no config file at all');
});

test('withDir removes its folder on return AND on a throw', () => withRoot((root) => {
  scratch.withDir('wd-', (d) => { assert.ok(fs.existsSync(d)); }, root);
  assert.strictEqual(count(root, 'wd-'), 0, 'left behind after a normal return');
  assert.throws(() => scratch.withDir('wd-', () => { throw new Error('the body failed'); }, root), /the body failed/);
  assert.strictEqual(count(root, 'wd-'), 0, 'left behind after a throw');
}));

test('mkdtemp falls back to the OS temp dir when the root cannot be made, but an explicit root is not silently swapped', () => withRoot((root) => {
  const blocker = path.join(root, 'file-not-dir');
  fs.writeFileSync(blocker, 'x');
  assert.throws(() => scratch.mkdtemp('fb-', path.join(blocker, 'sub')), 'an explicit root that cannot be made must throw');
  const prev = process.env.CONSONANCE_SCRATCH;
  process.env.CONSONANCE_SCRATCH = path.join(blocker, 'sub');
  let d;
  try { d = scratch.mkdtemp('fb-'); assert.ok(d.startsWith(os.tmpdir()), 'the default root falls back to the OS temp dir: ' + d); }
  finally { if (prev === undefined) delete process.env.CONSONANCE_SCRATCH; else process.env.CONSONANCE_SCRATCH = prev; scratch.rm(d); }
}));

// A child process that makes a folder through scratch.mkdtemp and then ends in the stated way.
function ends(root, how) {
  const body = `const s = require(${JSON.stringify(path.join(TOOLS, 'scratch.js'))}); s.mkdtemp('ends-');`
    + { normal: '', throws: " throw new Error('uncaught');", exit: ' process.exit(3);' }[how];
  return node(['-e', body], { CONSONANCE_SCRATCH: root });
}
for (const how of ['normal', 'throws', 'exit']) {
  test('mkdtemp: the folder is gone when the process ends (' + how + ')', () => withRoot((root) => {
    ends(root, how);
    assert.strictEqual(count(root, 'ends-'), 0, 'a folder survived a process that ended by ' + how);
  }));
}

// ---- gen-consumer: the 21 GB creator
test('gen-consumer: a REFUSED real run (output already holds a history) leaves no staging folder', () => withTemps(({ root, env, left }) => {
  const out = path.join(root, 'out');
  fs.mkdirSync(path.join(out, '.git'), { recursive: true });
  assert.strictEqual(left('gen-consumer-'), 0);
  const r = node(['gen-consumer.js', '--out', out, '--allow-dirty'], env);
  assert.strictEqual(r.status, 1, 'expected the refusal this row depends on, got ' + r.status + ': ' + r.stdout.slice(-300) + r.stderr.slice(-300));
  assert.match(r.stdout, /already holds a git history/);
  assert.strictEqual(left('gen-consumer-'), 0, 'staging left behind after a refusal');
}));

test('gen-consumer --keep-staging keeps the folder on a refusal, and says where', () => withTemps(({ root, sr, env, left }) => {
  const out = path.join(root, 'out');
  fs.mkdirSync(path.join(out, '.git'), { recursive: true });
  const r = node(['gen-consumer.js', '--out', out, '--allow-dirty', '--keep-staging'], env);
  assert.strictEqual(r.status, 1);
  assert.strictEqual(left('gen-consumer-'), 1, 'the flag asked for the folder to be kept');
  assert.ok(r.stdout.includes(path.join(sr, fs.readdirSync(sr).find((n) => n.startsWith('gen-consumer-')))), 'the kept path was not printed');
}));

test('gen-consumer build(): a THROW after staging was made removes the staging folder', () => withTemps(({ env, left }) => {
  const keys = Object.keys(env), prev = keys.map((k) => process.env[k]);
  Object.assign(process.env, env);
  try {
    const { build } = require('./gen-consumer.js');
    const opts = { allowDirty: true, get dry() { throw new Error('thrown after staging'); } };
    assert.throws(() => build('', opts), /thrown after staging/);
    assert.strictEqual(left('gen-consumer-'), 0, 'staging left behind by a throw');
  } finally { keys.forEach((k, i) => { if (prev[i] === undefined) delete process.env[k]; else process.env[k] = prev[i]; }); }
}));

// ---- js-suite: gives each test file its own TEMP and removes it, so ONE move reaches every creator under it
function fixtureTree(root, files) {
  const dir = path.join(root, 'fixture');
  for (const [rel, body] of Object.entries(files)) {
    const p = path.join(dir, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, body);
  }
  return dir;
}
const MAKES = "const fs=require('fs'),os=require('os'),path=require('path');"
  + "const d=fs.mkdtempSync(path.join(os.tmpdir(),'leaky-'));fs.writeFileSync(path.join(d,'f'),'x');";
const PASS_LINE = "console.log('ok: 1 passed, 0 failed');";

test('js-suite: a passing test file that leaks its own os.tmpdir() folder leaves nothing behind', () => withTemps(({ root, env, left }) => {
  const dir = fixtureTree(root, { 'a.test.js': MAKES + PASS_LINE });
  const r = node(['js-suite.js'], { ...env, JS_SUITE_ROOT: dir });
  assert.strictEqual(r.status, 0, r.stdout + r.stderr);
  assert.strictEqual(left('leaky-'), 0, 'the test file own folder survived js-suite');
  assert.strictEqual(left('js-suite'), 0, 'js-suite own per-file scratch survived');
}));

test('js-suite: a FAILING test file (exit 1) and a THROWING one leave nothing behind either', () => withTemps(({ root, env, left }) => {
  const dir = fixtureTree(root, {
    'a.test.js': MAKES + "console.log('x: 0 passed, 1 failed');process.exit(1);",
    'b.test.js': MAKES + "throw new Error('the test threw');",
  });
  const r = node(['js-suite.js'], { ...env, JS_SUITE_ROOT: dir });
  assert.notStrictEqual(r.status, 0, 'the suite should be red for this fixture');
  assert.strictEqual(left('leaky-'), 0, 'a red file folder survived js-suite');
  assert.strictEqual(left('js-suite'), 0, 'js-suite own per-file scratch survived a red file');
}));

test('js-suite: the child sees TEMP inside the scratch root (the redirect is real, not a no-op)', () => withTemps(({ root, sr, env }) => {
  const dir = fixtureTree(root, { 'a.test.js': "const os=require('os');const p=require('path');"
    + "if(!os.tmpdir().startsWith(" + JSON.stringify(sr) + ")){console.log('x: 0 passed, 1 failed');process.exit(1);}" + PASS_LINE });
  const r = node(['js-suite.js'], { ...env, JS_SUITE_ROOT: dir });
  assert.strictEqual(r.status, 0, 'the child did not see a redirected TEMP: ' + r.stdout + r.stderr);
}));

test('js-suite: a test file KILLED by the timeout leaves nothing behind (its exit hook never runs, so the runner must)', () => withTemps(({ root, env, left }) => {
  const dir = fixtureTree(root, { 'a.test.js': "const s=require(" + JSON.stringify(path.join(TOOLS, 'scratch.js')) + ");s.mkdtemp('hung-');"
    + "require('fs').mkdtempSync(require('path').join(require('os').tmpdir(),'hung-os-'));setInterval(()=>{},1000);" });
  const r = node(['js-suite.js'], { ...env, JS_SUITE_ROOT: dir, JS_SUITE_TIMEOUT_MS: '2500' });
  assert.notStrictEqual(r.status, 0, 'a file killed by the timeout must turn the suite red');
  assert.strictEqual(left('hung-'), 0, 'a killed file folders survived js-suite');
  assert.strictEqual(left('hung-os-'), 0);
}));

// ---- L363 part C: a lap folder that knows what it is (exo_memory/third_place/plan_sealed_scratch_2026-12-13.md §3 C, §5, §6) ----
// A folder with a hold is skipped by every tool. These rows are the record of what LAP.json is and what counts as a hold. Real folders, no mocks.
const LAPNOW = Date.parse('2026-12-14T01:00:00Z');
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

test('lap(pane, lapId) makes <pane>-<lap> under the root and writes LAP.json: pane, lap, created, state open, runs, keep and hold', () => withRoot((root) => {
  const r = scratch.lap('O', 'l363', { root, now: LAPNOW });
  assert.strictEqual(r.dir, path.join(root, 'o-l363'));
  assert.strictEqual(r.file, path.join(root, 'o-l363', 'LAP.json'));
  const j = readJson(r.file);
  assert.deepStrictEqual(j, { schema: 1, pane: 'O', lap: 'l363', created: '2026-12-14T01:00:00.000Z', state: 'open', runs: [], keep: [], hold: [] });
  assert.deepStrictEqual(fs.readdirSync(r.dir), ['LAP.json'], 'no temporary file is left beside it');
}));

test('lap() again on the same lap keeps what is recorded (runs, keep, hold): it never resets a lap', () => withRoot((root) => {
  const { dir } = scratch.lap('O', 'l363', { root, now: LAPNOW });
  scratch.recordRun(dir, { command: 'node bench.cjs', seed: 7, exit: 0 }, { now: LAPNOW });
  scratch.keepPath(dir, 'shots/a.png');
  scratch.hold(dir, 'the restore read NOT THE SAME', { now: LAPNOW });
  const again = scratch.lap('O', 'l363', { root, now: LAPNOW + 1000 });
  const j = readJson(again.file);
  assert.strictEqual(j.created, '2026-12-14T01:00:00.000Z');
  assert.strictEqual(j.runs.length, 1); assert.deepStrictEqual(j.keep, ['shots/a.png']); assert.strictEqual(j.hold.length, 1);
}));

test('lap() refuses a pane or lap id that is not a plain name (empty, a path, ..), and makes nothing', () => withRoot((root) => {
  for (const [p, l] of [['', 'l1'], ['O', ''], ['O', '../x'], ['O/x', 'l1'], ['O', 'a\\b'], ['O', '..'], [null, 'l1'], ['O', 5]]) {
    assert.throws(() => scratch.lap(p, l, { root }), /^Error: scratch: the (pane|lap id) must be/, `${p} ${l}`);
  }
  assert.deepStrictEqual(fs.readdirSync(root), []);
}));

test('lap() refuses to overwrite a LAP.json it cannot read: the bad file is evidence, left as it was', () => withRoot((root) => {
  const dir = path.join(root, 'o-l363'); fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, 'LAP.json'), '{ not json');
  assert.throws(() => scratch.lap('O', 'l363', { root }), /LAP\.json/);
  assert.strictEqual(fs.readFileSync(path.join(dir, 'LAP.json'), 'utf8'), '{ not json');
}));

test('recordRun adds {command, seed, exit, at}; keepPath takes a relative path inside the lap and refuses one outside it', () => withRoot((root) => {
  const { dir, file } = scratch.lap('E', 'd713', { root, now: LAPNOW });
  scratch.recordRun(dir, { command: 'node runoc.cjs time oct1', seed: null, exit: 0 }, { now: LAPNOW });
  scratch.recordRun(dir, { command: 'node sim.js', seed: 'abc', exit: 3 }, { now: LAPNOW + 1 });
  assert.deepStrictEqual(readJson(file).runs, [
    { command: 'node runoc.cjs time oct1', seed: null, exit: 0, at: '2026-12-14T01:00:00.000Z' },
    { command: 'node sim.js', seed: 'abc', exit: 3, at: '2026-12-14T01:00:00.001Z' }]);
  for (const bad of [{ command: '', exit: 0 }, { command: 'x', exit: 'zero' }, { command: 'x', exit: 0, seed: {} }, null]) assert.throws(() => scratch.recordRun(dir, bad), /run/);
  scratch.keepPath(dir, 'p4\\run1\\before');
  assert.deepStrictEqual(readJson(file).keep, ['p4/run1/before']);
  for (const bad of ['', '../x', 'a/../../x', path.resolve(root, 'x')]) assert.throws(() => scratch.keepPath(dir, bad), /keep/, bad);
}));

test('recordRun from eight processes at once loses none of the eight runs (the lap file is locked and replaced whole)', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'scratch-test-'));
  try {
    const { dir, file } = scratch.lap('C', 'l363', { root });
    const one = (i) => new Promise((res) => {
      const c = require('child_process').spawn(process.execPath, ['-e', `require(${JSON.stringify(path.join(TOOLS, 'scratch.js'))}).recordRun(${JSON.stringify(dir)}, { command: 'run ${i}', seed: ${i}, exit: 0 })`]);
      c.on('exit', (code) => res(code));
    });
    const codes = await Promise.all([0, 1, 2, 3, 4, 5, 6, 7].map(one));
    assert.deepStrictEqual(codes, [0, 0, 0, 0, 0, 0, 0, 0]);
    assert.deepStrictEqual(readJson(file).runs.map((r) => r.seed).sort(), [0, 1, 2, 3, 4, 5, 6, 7]);
    assert.deepStrictEqual(fs.readdirSync(dir), ['LAP.json'], 'no lock or temporary file is left');
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('hold() needs a reason: with none (empty, blanks, missing) it throws and the lap file is unchanged', () => withRoot((root) => {
  const { dir, file } = scratch.lap('O', 'l363', { root, now: LAPNOW });
  const before = fs.readFileSync(file, 'utf8');
  for (const bad of [undefined, '', '   ', 5]) assert.throws(() => scratch.hold(dir, bad), /reason/);
  assert.strictEqual(fs.readFileSync(file, 'utf8'), before);
  const r = node(['scratch.js', 'hold', dir], {});
  assert.notStrictEqual(r.status, 0, 'the CLI with no reason must fail');
  assert.match(r.stderr, /reason/);
  assert.strictEqual(fs.readFileSync(file, 'utf8'), before);
}));

test('hold() on a folder with no LAP.json (an existing folder, made by hand) writes one carrying only the hold; nothing else in it changes', () => withRoot((root) => {
  const bak = path.join(root, 'e-d690', 'bak'); fs.mkdirSync(bak, { recursive: true }); fs.writeFileSync(path.join(bak, 'race.ini'), 'x');
  scratch.hold(bak, "his pre-run originals (p-d706-diskmove-O §7)", { now: LAPNOW });
  const j = readJson(path.join(bak, 'LAP.json'));
  assert.deepStrictEqual(j.hold, [{ reason: 'his pre-run originals (p-d706-diskmove-O §7)', date: '2026-12-14T01:00:00.000Z' }]);
  assert.strictEqual(j.pane, null); assert.strictEqual(j.lap, null); assert.strictEqual(j.state, 'open');
  assert.deepStrictEqual(fs.readdirSync(bak).sort(), ['LAP.json', 'race.ini']);
}));

test('holdOf: no LAP.json, or a lap with no hold, is not held; a hold on the folder itself is, with its reason and file', () => withRoot((root) => {
  const plain = path.join(root, 'old-folder'); fs.mkdirSync(plain);
  assert.strictEqual(scratch.holdOf(plain), null);
  const { dir, file } = scratch.lap('O', 'l363', { root });
  assert.strictEqual(scratch.holdOf(dir), null);
  scratch.hold(dir, 'evidence for D714');
  assert.deepStrictEqual(scratch.holdOf(dir), { why: 'evidence for D714', lap: file, where: 'here' });
}));

test('holdOf: anything BELOW a held folder is held (a file, a deep folder), by the hold above it', () => withRoot((root) => {
  const { dir, file } = scratch.lap('E', 'd693', { root });
  const deep = path.join(dir, 'p4', 'run1', 'before'); fs.mkdirSync(deep, { recursive: true }); fs.writeFileSync(path.join(deep, 'a.bin'), 'x');
  scratch.hold(dir, 'restore read NOT THE SAME');
  assert.deepStrictEqual(scratch.holdOf(deep), { why: 'restore read NOT THE SAME', lap: file, where: 'above' });
  assert.strictEqual(scratch.holdOf(path.join(deep, 'a.bin')).where, 'above');
}));

test('holdOf: a folder that CONTAINS a held folder, however deep, is held (the hold in a nested folder)', () => withRoot((root) => {
  const outer = path.join(root, 'e-d706'), nested = path.join(outer, 'p1', 'car19', 'before');
  fs.mkdirSync(nested, { recursive: true }); fs.mkdirSync(path.join(outer, 'p2'));
  scratch.hold(nested, 'the one kept snapshot');
  const h = scratch.holdOf(outer);
  assert.deepStrictEqual(h, { why: 'the one kept snapshot', lap: path.join(nested, 'LAP.json'), where: 'below' });
  assert.strictEqual(scratch.holdOf(path.join(outer, 'p2')), null, 'a sibling of the held folder is not held');
}));

test('holdOf fails closed: a LAP.json that is not valid, or a hand-written hold with no reason, holds the folder and says so', () => withRoot((root) => {
  const cases = { 'bad-json': '{ nope', 'not-object': '[1]', 'hold-not-list': JSON.stringify({ schema: 1, hold: 'yes' }), 'no-hold-key': JSON.stringify({ schema: 1, pane: 'O' }), 'entry-not-object': JSON.stringify({ schema: 1, hold: ['x'] }) };
  for (const [name, text] of Object.entries(cases)) {
    const d = path.join(root, name); fs.mkdirSync(d); fs.writeFileSync(path.join(d, 'LAP.json'), text);
    const h = scratch.holdOf(d);
    assert.ok(h, name); assert.match(h.why, /LAP\.json is not valid/, name);
  }
  const d = path.join(root, 'no-reason'); fs.mkdirSync(d);
  fs.writeFileSync(path.join(d, 'LAP.json'), JSON.stringify({ schema: 1, pane: 'O', lap: 'x', state: 'open', runs: [], keep: [], hold: [{ date: '2026-12-14' }] }));
  assert.match(scratch.holdOf(d).why, /a hold with no reason/);
}));

test('holdOf does not follow a link out of the folder: a held folder reached only through a junction does not hold the folder holding the link', () => withRoot((root) => {
  const held = path.join(root, 'held'); fs.mkdirSync(held); scratch.hold(held, 'kept');
  const outer = path.join(root, 'outer'); fs.mkdirSync(outer);
  try { fs.symlinkSync(held, path.join(outer, 'link'), 'junction'); } catch (e) { return; }   // no link rights: the janitor keeps link-holders anyway
  assert.strictEqual(scratch.holdOf(outer), null);
}));

test('holdOf past its walk limit is HELD by default (fail closed); with openOnLimit it is { unfinished } instead, never silently unheld', () => withRoot((root) => {
  const big = path.join(root, 'big'); for (let i = 0; i < 6; i++) fs.mkdirSync(path.join(big, 'd' + i), { recursive: true });
  assert.match(scratch.holdOf(big, { cap: 2 }).why, /too large to check for holds/);
  const u = scratch.holdOf(big, { cap: 2, openOnLimit: true });
  assert.strictEqual(u.unfinished, true); assert.match(u.why, /too large/);
  assert.strictEqual(scratch.holdOf(big), null);
}));

// ── L363 part A: one store for big inputs (plan_sealed_scratch_2026-12-13.md §3 A). Each row uses its own root as the scratch root. ──
const crypto = require('crypto');
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const ino = (p) => fs.statSync(p, { bigint: true }).ino;
const blobs = (root) => { const s = path.join(root, '.store'); if (!fs.existsSync(s)) return 0; return fs.readdirSync(s, { withFileTypes: true }).filter((e) => e.isDirectory()).reduce((n, e) => n + fs.readdirSync(path.join(s, e.name)).length, 0); };
const placeLedger = (root) => { const f = path.join(root, '.store', 'place.jsonl'); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse) : []; };
function srcFile(root, name, body) { const p = path.join(root, 'src', name); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, body); return p; }

test('place() stores a new file once under .store/<2 hex>/<sha256> and hard-links it into the lap, READ-ONLY, with one ledger row', () => withRoot((root) => {
  const body = 'a big input\n'.repeat(1000), h = sha(Buffer.from(body));
  const src = srcFile(root, 'in.csv', body), { dir } = scratch.lap('O', 'pa', { root }), dest = path.join(dir, 'inputs', 'in.csv');
  const r = scratch.place(src, dest, { root });
  const blob = path.join(root, '.store', h.slice(0, 2), h);
  assert.deepStrictEqual([r.how, r.sha256, r.bytes, r.blob], ['stored', h, Buffer.byteLength(body), blob]);
  assert.strictEqual(fs.readFileSync(dest, 'utf8'), body, 'a program sees an ordinary file');
  assert.strictEqual(ino(dest), ino(blob), 'the lap file IS the stored copy (a hard link), not a second copy');
  assert.throws(() => fs.writeFileSync(dest, 'changed'), 'a placed file is read-only: a run cannot change the store through it');
  assert.strictEqual(fs.readFileSync(blob, 'utf8'), body);
  const L = placeLedger(root);
  assert.strictEqual(L.length, 1);
  assert.deepStrictEqual([L[0].dest, L[0].sha256, L[0].bytes, L[0].how], [dest, h, Buffer.byteLength(body), 'stored']);
}));

test('place() of the same bytes from another file adds no blob: it links the one already stored', () => withRoot((root) => {
  const a = srcFile(root, 'a.bin', 'same bytes'), b = srcFile(root, 'b.bin', 'same bytes'), { dir } = scratch.lap('O', 'pb', { root });
  scratch.place(a, path.join(dir, 'a.bin'), { root });
  const r = scratch.place(b, path.join(dir, 'b.bin'), { root });
  assert.strictEqual(r.how, 'linked');
  assert.strictEqual(blobs(root), 1, 'one copy of each distinct file');
  assert.strictEqual(fs.statSync(r.blob).nlink, 3, 'the blob and its two links');
}));

test('place() of an EMPTY file works (the empty sha256), and the lap records each placed file: path, sha256, bytes', () => withRoot((root) => {
  const src = srcFile(root, 'empty.txt', ''), { dir } = scratch.lap('O', 'pe', { root });
  const r = scratch.place(src, path.join(dir, 'empty.txt'), { root });
  assert.strictEqual(r.sha256, 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
  assert.strictEqual(r.bytes, 0);
  assert.deepStrictEqual(readJson(path.join(dir, 'LAP.json')).placed, [{ path: 'empty.txt', sha256: r.sha256, bytes: 0 }]);
}));

test('place({ writable: true }) makes a PRIVATE copy: writable, not the stored file, no blob added, and listed as the run\'s own', () => withRoot((root) => {
  const src = srcFile(root, 'tune.ini', 'x=1\n'), { dir } = scratch.lap('O', 'pw', { root }), dest = path.join(dir, 'tune.ini');
  const r = scratch.place(src, dest, { root, writable: true });
  assert.strictEqual(r.how, 'copied');
  assert.strictEqual(blobs(root), 0, 'a private copy never enters the store');
  fs.writeFileSync(dest, 'x=2\n');
  assert.strictEqual(fs.readFileSync(src, 'utf8'), 'x=1\n', 'changing the copy does not change its source');
  const lap = readJson(path.join(dir, 'LAP.json'));
  assert.deepStrictEqual(lap.own, [{ path: 'tune.ini', sha256: sha(Buffer.from('x=1\n')), bytes: 4 }]);
  assert.strictEqual((lap.placed || []).length, 0);
}));

test('place({ dry: true }) hashes and says what it WOULD do, and writes nothing: no store, no file, no ledger, no lap change', () => withRoot((root) => {
  const src = srcFile(root, 'in.dat', 'dry'), { dir } = scratch.lap('O', 'pd', { root }), before = fs.readFileSync(path.join(dir, 'LAP.json'), 'utf8');
  const r = scratch.place(src, path.join(dir, 'in.dat'), { root, dry: true });
  assert.deepStrictEqual([r.how, r.dry], ['would store', true]);
  assert.ok(!fs.existsSync(path.join(root, '.store')) && !fs.existsSync(path.join(dir, 'in.dat')));
  assert.strictEqual(fs.readFileSync(path.join(dir, 'LAP.json'), 'utf8'), before);
}));

test('place() refuses, and writes nothing, when the destination exists, the source is not a plain file, or the destination is in a HELD folder', () => withRoot((root) => {
  const src = srcFile(root, 'in.txt', 'v'), { dir } = scratch.lap('O', 'pr', { root });
  fs.writeFileSync(path.join(dir, 'there.txt'), 'mine');
  assert.throws(() => scratch.place(src, path.join(dir, 'there.txt'), { root }), /exists/);
  assert.strictEqual(fs.readFileSync(path.join(dir, 'there.txt'), 'utf8'), 'mine', 'never overwritten');
  assert.throws(() => scratch.place(path.join(root, 'src', 'missing.txt'), path.join(dir, 'm.txt'), { root }), /not a file|ENOENT/);
  assert.throws(() => scratch.place(path.join(root, 'src'), path.join(dir, 'd'), { root }), /not a file/);
  const held = path.join(root, 'held'); fs.mkdirSync(path.join(held, 'deep'), { recursive: true }); scratch.hold(held, 'kept', { now: LAPNOW });
  assert.throws(() => scratch.place(src, path.join(held, 'deep', 'x.txt'), { root }), /held/);
  assert.ok(!fs.existsSync(path.join(held, 'deep', 'x.txt')));
  assert.strictEqual(blobs(root), 0, 'a refused place stores nothing');
  assert.strictEqual(placeLedger(root).length, 0);
}));

test('place() refuses to link a stored blob whose size is not the file\'s: a damaged store is said, never spread', () => withRoot((root) => {
  const body = 'twelve bytes', h = sha(Buffer.from(body)), src = srcFile(root, 'in.txt', body), { dir } = scratch.lap('O', 'ps', { root });
  const blob = path.join(root, '.store', h.slice(0, 2), h); fs.mkdirSync(path.dirname(blob), { recursive: true }); fs.writeFileSync(blob, 'short');
  assert.throws(() => scratch.place(src, path.join(dir, 'in.txt'), { root }), /store/);
  assert.ok(!fs.existsSync(path.join(dir, 'in.txt')));
}));

test('snapshot(src, dest) lists every file (path, bytes, sha256) in SNAPSHOT.json and links each; a second snapshot costs only what changed', () => withRoot((root) => {
  const s = path.join(root, 'his'); fs.mkdirSync(path.join(s, 'cfg'), { recursive: true });
  fs.writeFileSync(path.join(s, 'a.ini'), 'a'); fs.writeFileSync(path.join(s, 'cfg', 'b.ini'), 'bb'); fs.writeFileSync(path.join(s, 'cfg', 'c.bin'), 'ccc');
  const { dir } = scratch.lap('O', 'sn', { root });
  const one = scratch.snapshot(s, path.join(dir, 'before1'), { root });
  const man = readJson(path.join(dir, 'before1', 'SNAPSHOT.json'));
  assert.deepStrictEqual(man.files.map((f) => [f.path, f.bytes, f.sha256]), [['a.ini', 1, sha(Buffer.from('a'))], ['cfg/b.ini', 2, sha(Buffer.from('bb'))], ['cfg/c.bin', 3, sha(Buffer.from('ccc'))]]);
  assert.deepStrictEqual([man.count, man.bytes, one.newBlobs, one.newBytes], [3, 6, 3, 6]);
  assert.strictEqual(ino(path.join(dir, 'before1', 'cfg', 'c.bin')), ino(path.join(root, '.store', sha(Buffer.from('ccc')).slice(0, 2), sha(Buffer.from('ccc')))));
  const two = scratch.snapshot(s, path.join(dir, 'before2'), { root });
  assert.deepStrictEqual([two.newBlobs, two.newBytes], [0, 0], 'an unchanged folder costs nothing new');
  fs.writeFileSync(path.join(s, 'cfg', 'b.ini'), 'BBBB');
  const three = scratch.snapshot(s, path.join(dir, 'before3'), { root });
  assert.deepStrictEqual([three.newBlobs, three.newBytes], [1, 4], 'one changed file costs one blob');
  assert.strictEqual(blobs(root), 4);
  assert.strictEqual(placeLedger(root).length, 9, 'one ledger row per placed path');
}));

test('snapshot() refuses a source holding a link (it would copy outside the folder) and a destination that is not empty, writing nothing', () => withRoot((root) => {
  const s = path.join(root, 'his'), out = path.join(root, 'elsewhere'); fs.mkdirSync(s, { recursive: true }); fs.mkdirSync(out);
  fs.writeFileSync(path.join(s, 'a.ini'), 'a'); fs.symlinkSync(out, path.join(s, 'jl'), 'junction');
  const { dir } = scratch.lap('O', 'sl', { root });
  assert.throws(() => scratch.snapshot(s, path.join(dir, 'b'), { root }), /link/);
  assert.ok(!fs.existsSync(path.join(dir, 'b')) && blobs(root) === 0);
  fs.unlinkSync(path.join(s, 'jl'));
  fs.mkdirSync(path.join(dir, 'full')); fs.writeFileSync(path.join(dir, 'full', 'x'), 'x');
  assert.throws(() => scratch.snapshot(s, path.join(dir, 'full'), { root }), /not empty/);
  assert.strictEqual(blobs(root), 0);
}));

test('CLI place and snapshot are DRY by default (they print what they would do and write nothing); --apply acts', () => withRoot((root) => {
  const src = srcFile(root, 'in.txt', 'cli'), { dir } = scratch.lap('O', 'cl', { root }), env = { ...process.env, CONSONANCE_SCRATCH: root };
  const cli = (...a) => spawnSync(process.execPath, [path.join(TOOLS, 'scratch.js'), ...a], { encoding: 'utf8', env });
  let r = cli('place', src, path.join(dir, 'in.txt'));
  assert.strictEqual(r.status, 0, r.stderr); assert.match(r.stdout, /DRY.*would store/);
  assert.ok(!fs.existsSync(path.join(dir, 'in.txt')) && !fs.existsSync(path.join(root, '.store')));
  r = cli('place', src, path.join(dir, 'in.txt'), '--apply');
  assert.strictEqual(r.status, 0, r.stderr); assert.match(r.stdout, /stored/);
  assert.ok(fs.existsSync(path.join(dir, 'in.txt')));
  r = cli('snapshot', path.join(root, 'src'), path.join(dir, 'snap'));
  assert.strictEqual(r.status, 0, r.stderr); assert.match(r.stdout, /DRY.*1 file/);
  assert.ok(!fs.existsSync(path.join(dir, 'snap')));
  r = cli('snapshot', path.join(root, 'src'), path.join(dir, 'snap'), '--apply');
  assert.strictEqual(r.status, 0, r.stderr); assert.ok(fs.existsSync(path.join(dir, 'snap', 'SNAPSHOT.json')));
}));

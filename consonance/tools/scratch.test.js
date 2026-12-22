// JS-SUITE: LONG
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

// L369 (D715): the delete gate refused `git worktree remove` on a lighthouse worktree because a tracked picture-data file named lap.json (lower
// case, O's apron infographic) answered to the name LAP.json on Windows, then failed closed (handback/p-harmonia-core-A_2026-12-14.md:65-69).
// Only the exact name LAP.json is a lap file. On a case-sensitive disk these rows pass as they always did; on Windows they are the case.
const PICTURE = '{\n  "lead": "two moments from a drive on a banked test track",\n  "frames": []\n}\n';

test('L369: a file named lap.json in another case is not a LAP.json: it holds nothing (the folder, a file in it, the folder above it)', () => withRoot((root) => {
  const ev = path.join(root, 'checkout', 'handback', 'p-x_evidence'); fs.mkdirSync(ev, { recursive: true });
  fs.writeFileSync(path.join(ev, 'lap.json'), PICTURE); fs.writeFileSync(path.join(ev, 'shot.svg'), '<svg/>');
  const broken = path.join(root, 'checkout', 'handback', 'p-y_evidence'); fs.mkdirSync(broken, { recursive: true });
  fs.writeFileSync(path.join(broken, 'Lap.Json'), '{ not json');
  assert.strictEqual(scratch.readLap(ev).state, 'none');
  assert.strictEqual(scratch.readLap(broken).state, 'none');
  assert.strictEqual(scratch.holdOf(ev), null, 'the folder itself');
  assert.strictEqual(scratch.holdOf(path.join(ev, 'shot.svg')), null, 'a file in it (the walk above)');
  assert.strictEqual(scratch.holdOf(path.join(root, 'checkout')), null, 'the checkout holding it (the walk below)');
}));

test('L369: a real LAP.json with a bad hold still fails CLOSED, on the folder, below it and above it', () => withRoot((root) => {
  const d = path.join(root, 'outer', 'o-l369'); fs.mkdirSync(path.join(d, 'run'), { recursive: true });
  fs.writeFileSync(path.join(d, 'LAP.json'), JSON.stringify({ schema: 1, pane: 'O', lap: 'l369', state: 'open', runs: [], keep: [], hold: 'yes' }));
  for (const [p, where] of [[d, 'here'], [path.join(root, 'outer'), 'below'], [path.join(d, 'run'), 'above']]) {
    const h = scratch.holdOf(p);
    assert.ok(h, where); assert.strictEqual(h.where, where); assert.match(h.why, /LAP\.json is not valid \(hold is not a list\)/, where);
  }
}));

test('L369: hold() and lap() never write over a lap.json in another case: they refuse, and that file is left byte for byte', () => withRoot((root) => {
  const d = path.join(root, 'pictures'); fs.mkdirSync(d); fs.writeFileSync(path.join(d, 'lap.json'), PICTURE);
  assert.throws(() => scratch.hold(d, 'kept'), /lap\.json/);
  const l = path.join(root, 'o-l9'); fs.mkdirSync(l); fs.writeFileSync(path.join(l, 'lap.json'), PICTURE);
  assert.throws(() => scratch.lap('O', 'l9', { root }), /lap\.json/);
  for (const x of [d, l]) {
    assert.deepStrictEqual(fs.readdirSync(x), ['lap.json'], 'no LAP.json, no temporary file, no lock left');
    assert.strictEqual(fs.readFileSync(path.join(x, 'lap.json'), 'utf8'), PICTURE);
  }
}));

test('L369: when the name cannot be checked it fails CLOSED: a lap folder that cannot be listed, or a folder named LAP.json, holds', () => withRoot((root) => {
  const d = path.join(root, 'o-l1'); fs.mkdirSync(d);
  fs.writeFileSync(path.join(d, 'LAP.json'), JSON.stringify({ schema: 1, pane: 'O', lap: 'l1', state: 'open', runs: [], keep: [], hold: [] }));
  const real = fs.readdirSync;   // the file system is the boundary: one folder refuses to be listed
  fs.readdirSync = function (dir, ...rest) { if (path.resolve(String(dir)) === d) { const e = new Error('EACCES: listing refused'); e.code = 'EACCES'; throw e; } return real.call(this, dir, ...rest); };
  try {
    const h = scratch.holdOf(d);
    assert.ok(h, 'held'); assert.match(h.why, /cannot be listed \(EACCES\)/);
  } finally { fs.readdirSync = real; }
  const f = path.join(root, 'o-l2'); fs.mkdirSync(path.join(f, 'LAP.json'), { recursive: true });
  assert.match(scratch.holdOf(f).why, /LAP\.json is not valid \(cannot be read/);
  const g = path.join(root, 'o-l3'); fs.mkdirSync(path.join(g, 'lap.json'), { recursive: true });
  assert.strictEqual(scratch.holdOf(g), null, 'a folder named lap.json in another case is no lap file either');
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

// ── L363 part D: sealing a lap, and unsealing it (plan_sealed_scratch_2026-12-13.md §3 D, §5). Real git, a bare remote in the row's own root. ──
// Every row passes its own empty dataDir, so a real heavy-run hold on this machine cannot change a row's answer.
const zlib = require('zlib');
async function withRootAsync(fn) { const root = fs.mkdtempSync(path.join(os.tmpdir(), 'scratch-test-')); try { return await fn(root); } finally { fs.rmSync(root, { recursive: true, force: true }); } }
const git = (cwd, ...a) => { const r = spawnSync('git', a, { cwd, encoding: 'utf8' }); if (r.status !== 0) throw new Error('git ' + a.join(' ') + ': ' + r.stderr); return r.stdout.trim(); };
function sealFixture(root) {
  const { dir } = scratch.lap('O', 'sd', { root });
  const w = (rel, body) => { const p = path.join(dir, ...rel.split('/')); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, body); return p; };
  w('out/result.csv', 'lap,ms\n1,91234\n'.repeat(50));          // text, cited by the hand-back: kept whole
  w('out/trace.log', 'tick\n'.repeat(2000));                    // text, not cited: compressed
  w('out/model.bin', Buffer.from([0, 1, 2, 3, 255]));           // binary, not cited: kept whole (nothing unclassified is lost)
  w('keepme/notes.txt', 'keep this whole');                     // under keep: kept whole
  scratch.keepPath(dir, 'keepme');
  w('node_modules/pkg/index.js', 'module.exports=1');            // dropped: rebuilt by npm
  w('target/CACHEDIR.TAG', 'Signature: 8a477f597d28d172789f06886806bc55\n'); w('target/debug/app.exe', 'MZ...');   // dropped: a cargo target
  const big = srcFile(root, 'input.dat', 'big input bytes'); scratch.place(big, path.join(dir, 'in', 'input.dat'), { root });   // from the store
  const hb = path.join(root, 'handback.md'); fs.writeFileSync(hb, 'The figure is in `out/result.csv` (lap 1, 91234 ms).\n');
  const data = path.join(root, 'data'); fs.mkdirSync(data);
  return { dir, hb, data, seals: path.join(root, '.seals') };
}
const sealOpts = (root, f, x) => ({ root, sealRoot: f.seals, dataDir: f.data, handback: f.hb, ...(x || {}) });
const filesUnder = (d) => { const out = []; const st = [d]; while (st.length) { const x = st.pop(); for (const e of fs.readdirSync(x, { withFileTypes: true })) { const p = path.join(x, e.name); if (e.isDirectory()) st.push(p); else out.push(path.relative(d, p).split(path.sep).join('/')); } } return out.sort(); };

test('seal({ dry }) says what each file would become, by class, and writes nothing: the lap is untouched and no seal exists', async () => withRootAsync(async (root) => {
  const f = sealFixture(root), before = filesUnder(f.dir);
  const r = await scratch.seal(f.dir, sealOpts(root, f, { dry: true }));
  assert.strictEqual(r.dry, true);
  assert.deepStrictEqual([r.counts.kept, r.counts.gz, r.counts.store, r.dropped.length], [4, 1, 1, 2]);   // kept: result.csv, model.bin, notes.txt, LAP.json
  assert.deepStrictEqual(filesUnder(f.dir), before);
  assert.ok(!fs.existsSync(f.seals));
}));

test('seal() keeps cited and kept files whole, compresses text, writes a store file as one line, drops build output with its rebuild command, then removes the lap', async () => withRootAsync(async (root) => {
  const f = sealFixture(root);
  const r = await scratch.seal(f.dir, sealOpts(root, f));
  const S = readJson(path.join(r.dir, 'SEAL.json')), how = Object.fromEntries(S.files.map((x) => [x.path, x.how]));
  assert.deepStrictEqual(how, { 'LAP.json': 'kept', 'in/input.dat': 'store', 'keepme/notes.txt': 'kept', 'out/model.bin': 'kept', 'out/result.csv': 'kept', 'out/trace.log': 'gz' });
  assert.ok(S.files.every((x) => /^[0-9a-f]{64}$/.test(x.sha256) && Number.isInteger(x.bytes)), 'every file carries its sha256 and bytes');
  assert.deepStrictEqual(S.dropped.map((d) => [d.path, d.kind, d.rebuild]), [['node_modules', 'node_modules', 'npm ci'], ['target', 'cargo target', 'cargo build']]);
  assert.strictEqual(fs.readFileSync(path.join(r.dir, 'out', 'result.csv'), 'utf8'), 'lap,ms\n1,91234\n'.repeat(50), 'a cited file is whole');
  assert.strictEqual(zlib.gunzipSync(fs.readFileSync(path.join(r.dir, 'out', 'trace.log.gz'))).toString(), 'tick\n'.repeat(2000));
  assert.ok(!fs.existsSync(path.join(r.dir, 'in', 'input.dat')), 'a store file is a line, not a copy');
  assert.ok(!fs.existsSync(f.dir), 'the working folder is removed after the seal verified');
  const L = fs.readFileSync(path.join(f.seals, 'seal.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);
  assert.strictEqual(L.length, 8, 'one ledger row per path removed: six files and two dropped folders');
}));

test('unseal() rebuilds the working folder from the seal and the store: every file byte-identical, store files linked read-only', async () => withRootAsync(async (root) => {
  const f = sealFixture(root), want = {};
  for (const p of filesUnder(f.dir)) want[p] = sha(fs.readFileSync(path.join(f.dir, ...p.split('/'))));
  const r = await scratch.seal(f.dir, sealOpts(root, f));
  const back = path.join(root, 'back'), u = await scratch.unseal(r.dir, back, { root });
  for (const [p, h] of Object.entries(want)) {
    if (p.startsWith('node_modules/') || p.startsWith('target/')) continue;
    assert.strictEqual(sha(fs.readFileSync(path.join(back, ...p.split('/')))), h, p + ' is byte-identical');
  }
  assert.throws(() => fs.writeFileSync(path.join(back, 'in', 'input.dat'), 'x'), 'a store file comes back read-only');
  const line = readJson(path.join(r.dir, 'SEAL.json')).files.find((x) => x.how === 'store');
  assert.strictEqual(ino(path.join(back, 'in', 'input.dat')), ino(path.join(root, '.store', line.sha256.slice(0, 2), line.sha256)), 'a store file comes back as a link to its blob, not a copy');
  assert.deepStrictEqual(u.rebuild.map((x) => x.path), ['node_modules', 'target'], 'dropped build output is listed with its command, not rebuilt');
}));

test('seal() REFUSES, writing nothing and removing nothing: a held lap, a lap holding a link, a folder with no LAP.json, a folder outside the scratch root, and while heavy-run.hold exists', async () => withRootAsync(async (root) => {
  const f = sealFixture(root), before = filesUnder(f.dir);
  const refuse = async (dir, o, re) => { await assert.rejects(scratch.seal(dir, o), re); assert.ok(!fs.existsSync(f.seals) || !fs.readdirSync(f.seals).length, 'no seal written'); };
  fs.writeFileSync(path.join(f.data, 'heavy-run.hold'), '{}');
  await refuse(f.dir, sealOpts(root, f), /heavy-run\.hold|stand aside/i);
  fs.unlinkSync(path.join(f.data, 'heavy-run.hold'));
  scratch.hold(f.dir, 'kept for a test', { now: LAPNOW });
  await refuse(f.dir, sealOpts(root, f), /held/);
  assert.deepStrictEqual(filesUnder(f.dir), before, 'a refused seal removes nothing (the hold edits LAP.json, which was already there)');
  const bare = path.join(root, 'o-bare'); fs.mkdirSync(bare); fs.writeFileSync(path.join(bare, 'x.txt'), 'x');
  await refuse(bare, sealOpts(root, f), /LAP\.json/);
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'seal-outside-'));
  try { scratch.lap('O', 'out', { root: out }); await refuse(path.join(out, 'o-out'), sealOpts(root, f), /scratch root/); } finally { fs.rmSync(out, { recursive: true, force: true }); }
  const { dir: jl } = scratch.lap('O', 'jl', { root }); const tgt = path.join(root, 'elsewhere'); fs.mkdirSync(tgt); fs.writeFileSync(path.join(tgt, 'his.txt'), 'his');
  fs.symlinkSync(tgt, path.join(jl, 'link'), 'junction');
  await refuse(jl, sealOpts(root, f), /link/);
  assert.ok(fs.existsSync(path.join(tgt, 'his.txt')), 'the link\'s target is untouched');
}));

test('seal() records a PUSHED clean checkout (remote, branch, commit) and drops it; an ignored build folder inside is dropped, an ignored data file is kept whole', async () => withRootAsync(async (root) => {
  const f = sealFixture(root), remote = path.join(root, 'remote.git'); git(root, 'init', '-q', '--bare', remote);
  const co = path.join(f.dir, 'repo'); git(root, 'clone', '-q', remote, co);
  git(co, 'config', 'user.email', 't@t'); git(co, 'config', 'user.name', 't');
  fs.writeFileSync(path.join(co, '.gitignore'), 'reads/\ntarget/\n'); fs.writeFileSync(path.join(co, 'a.txt'), 'a');
  git(co, 'add', '.'); git(co, 'commit', '-q', '-m', 'one'); git(co, 'push', '-q', 'origin', 'HEAD');
  fs.mkdirSync(path.join(co, 'reads')); fs.writeFileSync(path.join(co, 'reads', 'local.json'), '{"local":1}');
  fs.mkdirSync(path.join(co, 'target')); fs.writeFileSync(path.join(co, 'target', 'CACHEDIR.TAG'), 'Signature: 8a477f597d28d172789f06886806bc55\n');
  const head = git(co, 'rev-parse', 'HEAD');
  const r = await scratch.seal(f.dir, sealOpts(root, f));
  const S = readJson(path.join(r.dir, 'SEAL.json'));
  assert.deepStrictEqual(S.checkouts.map((c) => [c.path, c.commit, c.remote]), [['repo', head, remote]]);
  assert.ok(S.files.some((x) => x.path === 'repo/reads/local.json'), 'an ignored file that is not build output is kept (it may be data nobody can rebuild)');
  assert.ok(S.dropped.some((d) => d.path === 'repo/target' && d.kind === 'cargo target'));
  assert.ok(!S.files.some((x) => x.path === 'repo/a.txt'), 'a tracked file is rebuilt from its commit, not copied');
}));

test('seal() REFUSES a checkout with an unpushed commit, or with an uncommitted file, and says which; nothing is written or removed', async () => withRootAsync(async (root) => {
  const f = sealFixture(root), remote = path.join(root, 'remote.git'); git(root, 'init', '-q', '--bare', remote);
  const co = path.join(f.dir, 'repo'); git(root, 'clone', '-q', remote, co);
  git(co, 'config', 'user.email', 't@t'); git(co, 'config', 'user.name', 't');
  fs.writeFileSync(path.join(co, 'a.txt'), 'a'); git(co, 'add', '.'); git(co, 'commit', '-q', '-m', 'one'); git(co, 'push', '-q', 'origin', 'HEAD');
  fs.writeFileSync(path.join(co, 'b.txt'), 'b'); git(co, 'add', '.'); git(co, 'commit', '-q', '-m', 'two, not pushed');
  await assert.rejects(scratch.seal(f.dir, sealOpts(root, f)), /unpushed/);
  assert.ok(fs.existsSync(path.join(co, 'b.txt')) && !fs.existsSync(f.seals));
  git(co, 'push', '-q', 'origin', 'HEAD'); fs.writeFileSync(path.join(co, 'c.txt'), 'not committed');
  await assert.rejects(scratch.seal(f.dir, sealOpts(root, f)), /uncommitted/);
  assert.ok(fs.existsSync(path.join(co, 'c.txt')) && !fs.existsSync(f.seals));
}));

test('seal() verifies the seal by count, bytes and sha256 BEFORE it removes: a copy that does not verify leaves the lap whole and no seal behind', async () => withRootAsync(async (root) => {
  const f = sealFixture(root), before = filesUnder(f.dir);
  // The one fault hook: it runs after the copies and before the check, as a disk error would land.
  const afterCopy = (dir) => fs.writeFileSync(path.join(dir, 'out', 'result.csv'), 'truncated');
  await assert.rejects(scratch.seal(f.dir, sealOpts(root, f, { afterCopy })), /verif/);
  assert.deepStrictEqual(filesUnder(f.dir), before, 'the working folder is untouched');
  assert.ok(!fs.existsSync(path.join(f.seals, 'o-sd')) && !fs.existsSync(path.join(f.seals, 'seal.jsonl')), 'no seal and no ledger row');
}));

test('unseal() refuses when a store file\'s blob is gone, naming how many, and writes nothing', async () => withRootAsync(async (root) => {
  const f = sealFixture(root), r = await scratch.seal(f.dir, sealOpts(root, f));
  const line = readJson(path.join(r.dir, 'SEAL.json')).files.find((x) => x.how === 'store'), blob = path.join(root, '.store', line.sha256.slice(0, 2), line.sha256);
  fs.chmodSync(blob, 0o666); fs.unlinkSync(blob);
  const back = path.join(root, 'back');
  await assert.rejects(scratch.unseal(r.dir, back, { root }), /1 store file/);
  assert.ok(!fs.existsSync(back));
}));

test('CLI seal is DRY by default (prints the classes and writes nothing); --apply seals', () => withRoot((root) => {
  const f = sealFixture(root), env = { ...process.env, CONSONANCE_SCRATCH: root, CONSONANCE_DATA: f.data };
  const cli = (...a) => spawnSync(process.execPath, [path.join(TOOLS, 'scratch.js'), ...a], { encoding: 'utf8', env });
  let r = cli('seal', 'o-sd', '--handback', f.hb, '--seal-root', f.seals);
  assert.strictEqual(r.status, 0, r.stderr); assert.match(r.stdout, /DRY.*kept 4.*gz 1.*store 1.*dropped 2/);
  assert.ok(fs.existsSync(f.dir) && !fs.existsSync(f.seals));
  r = cli('seal', f.dir, '--handback', f.hb, '--seal-root', f.seals, '--apply');
  assert.strictEqual(r.status, 0, r.stderr); assert.ok(!fs.existsSync(f.dir) && fs.existsSync(path.join(f.seals, 'o-sd', 'SEAL.json')));
}));

test('seal() REFUSES when the hand-back cites a path in this lap that does not exist, naming it; nothing is written or removed', async () => withRootAsync(async (root) => {
  const f = sealFixture(root), before = filesUnder(f.dir);
  fs.writeFileSync(f.hb, 'The figure is in `out/result.csv`; the trace was o-sd/out/gone.csv, and the run at ' + path.join(f.dir, 'out', 'result.csv') + '.\n');
  await assert.rejects(scratch.seal(f.dir, sealOpts(root, f)), /cites 1 path.*out\/gone\.csv/);
  assert.deepStrictEqual(filesUnder(f.dir), before);
  assert.ok(!fs.existsSync(f.seals));
}));

test('CLI seal takes a <pane>-<lap> name under the scratch root and seals into <archive_dir>\\laps; with no archive_dir and no --seal-root it refuses', () => withRoot((root) => {
  const f = sealFixture(root), arch = path.join(root, 'arch'), home = path.join(root, 'home'); fs.mkdirSync(home);
  const env = { ...process.env, CONSONANCE_SCRATCH: root, CONSONANCE_DATA: f.data, USERPROFILE: home, HOME: home }; delete env.CONSONANCE_ARCHIVE;
  const cli = (e, ...a) => spawnSync(process.execPath, [path.join(TOOLS, 'scratch.js'), ...a], { encoding: 'utf8', env: e });
  let r = cli(env, 'seal', 'o-sd', '--apply');
  assert.strictEqual(r.status, 1); assert.match(r.stderr, /no archive_dir/); assert.ok(fs.existsSync(f.dir));
  r = cli({ ...env, CONSONANCE_ARCHIVE: arch }, 'seal', 'o-sd', '--handback', f.hb, '--apply');
  assert.strictEqual(r.status, 0, r.stderr);
  assert.ok(fs.existsSync(path.join(arch, 'laps', 'o-sd', 'SEAL.json')) && !fs.existsSync(f.dir));
}));

// The case to reproduce (the chair 02:58Z): e-d693 run 1's restore read AC NOT THE SAME with one settings file rewritten at the same size and
// six with a new time only (handback/p-d693-p4-run1-E_2026-12-03.md, R3). Same shape here, in a folder of our own.
function sameFixture(root) {
  const live = path.join(root, 'live'), w = (rel, body) => { const p = path.join(live, ...rel.split('/')); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, body); return p; };
  w('cfg/race.ini', '[RACE]\nLAPS=3\n'); w('cfg/video.ini', '[VIDEO]\nFULLSCREEN=1\n'); w('apps/a/settings.json', '{"v":1}'); w('apps/b/sol.ini', 'x=1\n');
  const old = new Date('2026-12-02T20:11:00Z'); for (const p of filesUnder(live)) fs.utimesSync(path.join(live, ...p.split('/')), old, old);
  const snap = path.join(root, 'snap'); scratch.snapshot(live, snap, { root });
  return { live, snap, old };
}

test('same() reproduces e-d693: a file rewritten at the same size reads differ, a file with a new time only reads time only, and the folder is NOT THE SAME', () => withRoot((root) => {
  const { live, snap } = sameFixture(root);
  fs.writeFileSync(path.join(live, 'apps', 'a', 'settings.json'), '{"v":2}');                         // new bytes, same size
  const now = new Date('2026-12-03T19:41:54Z'); fs.utimesSync(path.join(live, 'apps', 'b', 'sol.ini'), now, now);   // a new time only
  const r = scratch.same(snap, live);
  assert.deepStrictEqual([r.total, r.equal, r.differ, r.timeOnly, r.missing, r.added, r.same], [4, 2, ['apps/a/settings.json'], ['apps/b/sol.ini'], [], [], false]);
  assert.match(scratch.sameReport(r), /4 files in the record; equal 2, differ 1, time only 1, missing 0, added 0; folders added 0, missing 0 -> NOT THE SAME\n  differ apps\/a\/settings\.json\n  time only apps\/b\/sol\.ini/);
}));

test('same() reads SAME on an untouched folder, and NOT THE SAME on a missing file, an added file, and an added or missing folder (each by path)', () => withRoot((root) => {
  const { live, snap } = sameFixture(root);
  assert.strictEqual(scratch.same(snap, live).same, true);
  assert.match(scratch.sameReport(scratch.same(snap)), /-> SAME$/, 'with no live folder it reads the record\'s own source');
  fs.unlinkSync(path.join(live, 'cfg', 'video.ini')); fs.writeFileSync(path.join(live, 'cfg', 'new.ini'), 'n');
  fs.mkdirSync(path.join(live, 'made')); fs.rmSync(path.join(live, 'apps', 'b'), { recursive: true });
  const r = scratch.same(snap, live);
  assert.deepStrictEqual([r.missing, r.added, r.dirsAdded, r.dirsMissing, r.same], [['apps/b/sol.ini', 'cfg/video.ini'].sort(), ['cfg/new.ini'], ['made'], ['apps/b'], false]);
}));

test('same() reads a SEAL.json against an unsealed folder: SAME after unseal (dropped build output not counted), NOT THE SAME once a cited file changes', async () => withRootAsync(async (root) => {
  const f = sealFixture(root), s = await scratch.seal(f.dir, sealOpts(root, f)), back = path.join(root, 'back');
  await scratch.unseal(s.dir, back, { root });
  fs.mkdirSync(path.join(back, 'node_modules', 'pkg'), { recursive: true }); fs.writeFileSync(path.join(back, 'node_modules', 'pkg', 'index.js'), 'rebuilt');
  assert.strictEqual(scratch.same(s.dir, back).same, true, scratch.sameReport(scratch.same(s.dir, back)));
  fs.writeFileSync(path.join(back, 'out', 'result.csv'), 'lap,ms\n1,91235\n'.repeat(50));
  assert.deepStrictEqual(scratch.same(s.dir, back).differ, ['out/result.csv']);
}));

test('CLI same exits 0 on SAME and 1 on NOT THE SAME, printing the per-path lines, and writes nothing', () => withRoot((root) => {
  const { live, snap } = sameFixture(root), before = filesUnder(live);
  const cli = (...a) => spawnSync(process.execPath, [path.join(TOOLS, 'scratch.js'), ...a], { encoding: 'utf8', env: { ...process.env, CONSONANCE_SCRATCH: root } });
  let r = cli('same', snap, live); assert.strictEqual(r.status, 0, r.stderr); assert.match(r.stdout, /-> SAME/);
  fs.writeFileSync(path.join(live, 'cfg', 'race.ini'), '[RACE]\nLAPS=9\n');
  r = cli('same', snap, live); assert.strictEqual(r.status, 1); assert.match(r.stdout, /NOT THE SAME\n  differ cfg\/race\.ini/);
  assert.deepStrictEqual(filesUnder(live), before);
}));

test('seal() REFUSES a lap folder that sits inside a git checkout (plan §5: never inside a git checkout); nothing is written or removed', async () => withRootAsync(async (root) => {
  const repo = path.join(root, 'repo'); fs.mkdirSync(repo); git(repo, 'init', '-q');
  const { dir } = scratch.lap('O', 'in', { root: repo }); fs.writeFileSync(path.join(dir, 'x.log'), 'x');
  const data = path.join(root, 'data'); fs.mkdirSync(data);
  await assert.rejects(scratch.seal(dir, { root, sealRoot: path.join(root, '.seals'), dataDir: data }), /inside a git checkout/);
  assert.ok(fs.existsSync(path.join(dir, 'x.log')) && !fs.existsSync(path.join(root, '.seals')));
}));

test('seal() verifies by sha256, not size alone: a copy damaged at the SAME size leaves the lap whole and no seal behind', async () => withRootAsync(async (root) => {
  const f = sealFixture(root), before = filesUnder(f.dir), csv = 'lap,ms\n1,91234\n'.repeat(50);
  const afterCopy = (dir) => fs.writeFileSync(path.join(dir, 'out', 'result.csv'), csv.replace('91234', '91235'));   // one digit, the same size
  await assert.rejects(scratch.seal(f.dir, sealOpts(root, f, { afterCopy })), /verif/);
  assert.deepStrictEqual(filesUnder(f.dir), before);
  assert.ok(!fs.existsSync(path.join(f.seals, 'o-sd')));
}));

// ── L363 B: the shared node tools, filled once by COPYING one of several identical node_modules (chair 03:43Z, item 3) ───────────────
/** Three identical fake node_modules under root\src<i>, and a scratch root; returns { srcs, scr }. */
function toolsFixture(root, n = 3) {
  const srcs = [];
  for (let i = 1; i <= n; i++) {
    const nm = path.join(root, 'src' + i, 'node_modules');
    const w = (rel, body) => { const p = path.join(nm, ...rel.split('/')); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, body); };
    w('three/package.json', '{"name":"three","version":"0.1.0"}');
    w('three/build/three.module.js', 'export const x = 1;\n'.repeat(300));
    w('puppeteer-core/lib/index.js', 'module.exports = {};\n');
    w('.package-lock.json', '{}\n');
    fs.mkdirSync(path.join(nm, 'empty-dir'), { recursive: true });
    srcs.push(nm);
  }
  const scr = path.join(root, 'scr'); fs.mkdirSync(scr);
  return { srcs, scr };
}
const toolsDest = (scr) => path.join(scr, '.tools', 'node_modules');

test('tools, dry: identical sources are compared byte for byte, the first is named as the one to copy, and nothing is written', () => withRoot((root) => {
  const { srcs, scr } = toolsFixture(root);
  const r = scratch.tools(srcs, { root: scr, dry: true });
  assert.deepStrictEqual([r.dry, r.same, r.compared, r.count, r.from, r.to], [true, true, 3, 4, srcs[0], toolsDest(scr)]);
  const sizes = ['three/package.json', 'three/build/three.module.js', 'puppeteer-core/lib/index.js', '.package-lock.json'].map((r) => fs.statSync(path.join(srcs[0], ...r.split('/'))).size);
  assert.strictEqual(r.bytes, sizes.reduce((x, y) => x + y, 0));
  assert.strictEqual(fs.existsSync(path.join(scr, '.tools')), false, 'a dry run writes nothing');
}));

test('tools, applied: the first source is COPIED (not moved, not linked), verified, and every file gets one ledger row', () => withRoot((root) => {
  const { srcs, scr } = toolsFixture(root);
  const r = scratch.tools(srcs, { root: scr });
  const dest = toolsDest(scr), rel = path.join('three', 'build', 'three.module.js');
  assert.strictEqual(fs.readFileSync(path.join(dest, rel), 'utf8'), fs.readFileSync(path.join(srcs[0], rel), 'utf8'));
  assert.ok(fs.statSync(path.join(dest, 'empty-dir')).isDirectory(), 'empty folders come too');
  for (const s of srcs) assert.ok(fs.existsSync(path.join(s, rel)), 'every source is still there: ' + s);
  assert.notStrictEqual(fs.statSync(path.join(dest, rel), { bigint: true }).ino, fs.statSync(path.join(srcs[0], rel), { bigint: true }).ino, 'a copy, not a hard link');
  assert.strictEqual(fs.statSync(path.join(dest, rel)).nlink, 1);
  const rows = fs.readFileSync(path.join(scr, '.tools', 'tools.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);
  assert.deepStrictEqual(rows.map((x) => x.path).sort(), ['.package-lock.json', 'puppeteer-core/lib/index.js', 'three/build/three.module.js', 'three/package.json']);
  assert.ok(rows.every((x) => x.from === srcs[0] && x.to === dest && /^[0-9a-f]{64}$/.test(x.sha256) && Number.isInteger(x.bytes)), JSON.stringify(rows[0]));
  assert.deepStrictEqual([r.dry, r.count], [false, 4]);
  assert.deepStrictEqual(fs.readdirSync(path.join(scr, '.tools')).sort(), ['node_modules', 'tools.jsonl'], 'no partial folder is left');
}));

test('tools refuses, writing nothing, when the sources differ: one byte of the same size, an extra file, or a missing folder', () => withRoot((root) => {
  const cases = [
    ['one byte', (s) => fs.writeFileSync(path.join(s[2], 'puppeteer-core', 'lib', 'index.js'), 'module.exports = {}!\n'), /puppeteer-core\/lib\/index\.js/],
    ['an extra file', (s) => fs.writeFileSync(path.join(s[1], 'extra.js'), ''), /extra\.js/],
    ['a missing folder', (s) => fs.rmdirSync(path.join(s[1], 'empty-dir')), /empty-dir/],
  ];
  for (const [name, spoil, says] of cases) {
    const sub = path.join(root, name.replace(/ /g, '-')); fs.mkdirSync(sub);
    const { srcs, scr } = toolsFixture(sub);
    spoil(srcs);
    assert.throws(() => scratch.tools(srcs, { root: scr }), (e) => /not the same/.test(e.message) && says.test(e.message), name);
    assert.strictEqual(fs.existsSync(path.join(scr, '.tools')), false, name + ': nothing written');
  }
}));

test('tools refuses: a link inside a source, a .tools/node_modules already there (never overwritten), a held .tools, and no source at all', () => withRoot((root) => {
  const a = path.join(root, 'a'); fs.mkdirSync(a);
  const one = toolsFixture(a);
  fs.symlinkSync(path.join(one.srcs[0], 'three'), path.join(one.srcs[0], 'three-link'), 'junction');
  assert.throws(() => scratch.tools(one.srcs, { root: one.scr }), /is a link/);
  const b = path.join(root, 'b'); fs.mkdirSync(b);
  const two = toolsFixture(b);
  fs.mkdirSync(toolsDest(two.scr), { recursive: true }); fs.writeFileSync(path.join(toolsDest(two.scr), 'mine.txt'), 'keep me');
  assert.throws(() => scratch.tools(two.srcs, { root: two.scr }), /already there/);
  assert.strictEqual(fs.readFileSync(path.join(toolsDest(two.scr), 'mine.txt'), 'utf8'), 'keep me');
  const c = path.join(root, 'c'); fs.mkdirSync(c);
  const three = toolsFixture(c);
  fs.mkdirSync(path.join(three.scr, '.tools')); scratch.hold(path.join(three.scr, '.tools'), 'kept for a repro');
  assert.throws(() => scratch.tools(three.srcs, { root: three.scr }), /held/);
  assert.strictEqual(fs.existsSync(toolsDest(three.scr)), false);
  assert.throws(() => scratch.tools([], { root: three.scr }), /at least one/);
}));

test('tools: a copy that does not verify is removed and nothing is left at .tools/node_modules', () => withRoot((root) => {
  const { srcs, scr } = toolsFixture(root);
  const spoil = (part) => fs.writeFileSync(path.join(part, 'three', 'package.json'), '{"name":"three","version":"9.9.9"}');   // same size, other bytes
  assert.throws(() => scratch.tools(srcs, { root: scr, afterCopy: spoil }), /does not verify/);
  assert.strictEqual(fs.existsSync(toolsDest(scr)), false);
  assert.deepStrictEqual(fs.readdirSync(path.join(scr, '.tools')).filter((n) => !n.endsWith('.jsonl')), [], 'the partial copy is gone');
  assert.strictEqual(fs.existsSync(path.join(scr, '.tools', 'tools.jsonl')), false, 'no ledger rows for a copy that was not kept');
}));

// ── LOOK AGAIN BEFORE REMOVING OR REPLACING. In each row something changes after the tool looked; the tool leaves it and says so. ──────────
/** Replace fs[name] for one row; `wrap(real, ...args)` stands in for it. Put back in a finally. */
function withFs(name, wrap, body) {
  const real = fs[name]; fs[name] = (...a) => wrap(real, ...a);
  const undo = () => { fs[name] = real; };
  let r; try { r = body(); } catch (e) { undo(); throw e; }
  if (r && typeof r.then === 'function') return r.finally(undo);
  undo(); return r;
}

test('seal() leaves a lap whole when a file is written into it after the copy: the late file is still there and no seal is left', async () => withRootAsync(async (root) => {
  const f = sealFixture(root), late = path.join(f.dir, 'out', 'late.csv');
  await assert.rejects(scratch.seal(f.dir, sealOpts(root, f, { afterCopy: () => fs.writeFileSync(late, 'the run ended just now\n') })), /out\/late\.csv/);
  assert.strictEqual(fs.readFileSync(late, 'utf8'), 'the run ended just now\n');
  assert.deepStrictEqual(fs.existsSync(f.seals) ? fs.readdirSync(f.seals) : [], [], 'no seal, whole or partial');
}));

test('seal() leaves a lap whole when a file it already copied grows: the added lines are still there', async () => withRootAsync(async (root) => {
  const f = sealFixture(root), before = filesUnder(f.dir), log = path.join(f.dir, 'out', 'trace.log');
  await assert.rejects(scratch.seal(f.dir, sealOpts(root, f, { afterCopy: () => fs.appendFileSync(log, 'last line\n') })), /out\/trace\.log/);
  assert.ok(fs.readFileSync(log, 'utf8').endsWith('last line\n'));
  assert.deepStrictEqual(filesUnder(f.dir), before, 'every other file is where it was');
}));

test('seal() leaves a lap that was held while it was being copied', async () => withRootAsync(async (root) => {
  const f = sealFixture(root);
  await assert.rejects(scratch.seal(f.dir, sealOpts(root, f, { afterCopy: () => scratch.hold(f.dir, 'the reader is still in it') })), /the reader is still in it/);
  assert.ok(fs.existsSync(path.join(f.dir, 'out', 'result.csv')));
}));

test('seal() leaves a lap whole while a program has a file in it open', { skip: process.platform !== 'win32' && 'only Windows refuses to move a folder in use' }, async () => withRootAsync(async (root) => {
  const f = sealFixture(root), before = filesUnder(f.dir); let fd = null;
  try {
    await assert.rejects(scratch.seal(f.dir, sealOpts(root, f, { afterCopy: () => { fd = fs.openSync(path.join(f.dir, 'out', 'trace.log'), 'a'); } })), /open in a program.*shell/);
    assert.deepStrictEqual(filesUnder(f.dir), before);
  } finally { if (fd !== null) fs.closeSync(fd); }
}));

test('a stale lap lock is taken over by one waiter only: a second one leaves the lock the first has just taken', () => withRoot((root) => {
  const { dir } = scratch.lap('B', 'lock', { root }), lock = path.join(dir, 'LAP.json.lock');
  fs.writeFileSync(lock, ''); const old = new Date(Date.now() - 3600e3); fs.utimesSync(lock, old, old);
  let looks = 0, otherWasThere = null;
  withFs('statSync', (real, p, ...rest) => {
    const st = real(p, ...rest);
    if (String(p) !== lock) return st;
    looks++;
    if (looks === 1) { fs.rmSync(lock); fs.writeFileSync(lock, 'the other waiter'); }              // it saw the same old lock, and was first
    else if (looks === 2) { otherWasThere = fs.readFileSync(lock, 'utf8'); fs.rmSync(lock); }       // and is done a moment later
    return st;
  }, () => scratch.hold(dir, 'after the other'));
  assert.strictEqual(otherWasThere, 'the other waiter', 'the other holder still had its lock at the second look');
  assert.strictEqual(scratch.readLap(dir).record.hold.length, 1);
}));

test('a writer that lost its lap lock does not remove the new holder\'s', () => withRoot((root) => {
  const { dir } = scratch.lap('B', 'lost', { root }), lock = path.join(dir, 'LAP.json.lock'); let taken = false;
  withFs('renameSync', (real, from, to) => {
    const r = real(from, to);
    if (!taken && String(to) === path.join(dir, 'LAP.json')) { taken = true; fs.writeFileSync(lock, 'the new holder'); }
    return r;
  }, () => scratch.hold(dir, 'x'));
  assert.strictEqual(fs.existsSync(lock) && fs.readFileSync(lock, 'utf8'), 'the new holder');
}));

test('a hold added to LAP.json by hand while a run is being recorded is kept, and so is the run', () => withRoot((root) => {
  const { dir, file } = scratch.lap('B', 'hand', { root }); let edited = false;
  withFs('writeFileSync', (real, p, ...rest) => {
    if (!edited && String(p).startsWith(file + '.') && String(p).endsWith('.tmp')) {
      edited = true; const j = readJson(file); j.hold.push({ reason: 'by hand', date: '2026-12-22' }); real(file, JSON.stringify(j));
    }
    return real(p, ...rest);
  }, () => scratch.recordRun(dir, { command: 'node x.js', exit: 0 }));
  const j = readJson(file);
  assert.deepStrictEqual([j.hold.map((h) => h.reason), j.runs.map((r) => r.command)], [['by hand'], ['node x.js']]);
}));

test('a temp folder that was given a hold is not removed by rm() or at exit, and that is said', () => withRoot((root) => {
  const r = node(['-e', `const s=require(${JSON.stringify(path.join(TOOLS, 'scratch.js'))});const a=s.mkdtemp('held-'),b=s.mkdtemp('held-'),c=s.mkdtemp('free-');s.hold(a,'read it first');s.hold(b,'read it first');s.rm(a);`], { CONSONANCE_SCRATCH: root });
  assert.strictEqual(r.status, 0, r.stderr);
  assert.deepStrictEqual([count(root, 'held-'), count(root, 'free-')], [2, 0]);
  assert.strictEqual((r.stderr.match(/is held/g) || []).length, 2, r.stderr);
}));

test('place({ writable }) leaves a destination another program changed right after the copy', () => withRoot((root) => {
  const src = srcFile(root, 'tune.ini', 'x=1\n'), { dir } = scratch.lap('B', 'pw', { root }), dest = path.join(dir, 'tune.ini');
  withFs('copyFileSync', (real, a, b, ...rest) => { real(a, b, ...rest); if (path.basename(String(b)).startsWith('tune.ini')) fs.writeFileSync(dest, 'x=his\n'); },
    () => assert.throws(() => scratch.place(src, dest, { root, writable: true }), /tune\.ini/));
  assert.strictEqual(fs.readFileSync(dest, 'utf8'), 'x=his\n');
}));

test('snapshot() refuses a folder that has a SNAPSHOT.json of its own before it writes anything', () => withRoot((root) => {
  const s = path.join(root, 'his'); fs.mkdirSync(s); fs.writeFileSync(path.join(s, 'a.ini'), 'a'); fs.writeFileSync(path.join(s, 'SNAPSHOT.json'), '{"files":[]}');
  const d = path.join(root, 'copy');
  assert.throws(() => scratch.snapshot(s, d, { root }), /SNAPSHOT\.json/);
  assert.deepStrictEqual([fs.existsSync(d), blobs(root)], [false, 0]);
}));

test('GUARD unseal() leaves a destination that appeared while it was rebuilding', async () => withRootAsync(async (root) => {
  const f = sealFixture(root), r = await scratch.seal(f.dir, sealOpts(root, f)), back = path.join(root, 'back');
  await withFs('renameSync', (real, from, to) => { if (String(to) === back) { fs.mkdirSync(back); fs.writeFileSync(path.join(back, 'his.txt'), 'his'); } return real(from, to); },
    () => assert.rejects(scratch.unseal(r.dir, back, { root })));
  assert.deepStrictEqual(fs.readdirSync(back), ['his.txt']);
}));

test('GUARD tools() leaves a shared node_modules that appeared while it was copying', () => withRoot((root) => {
  const src = path.join(root, 'nm'), scr = path.join(root, 'scr'), dest = path.join(scr, '.tools', 'node_modules'); fs.mkdirSync(path.join(src, 'x'), { recursive: true }); fs.writeFileSync(path.join(src, 'x', 'i.js'), '1');
  assert.throws(() => scratch.tools([src], { root: scr, afterCopy: () => { fs.mkdirSync(dest); fs.writeFileSync(path.join(dest, 'his.js'), 'his'); } }));
  assert.deepStrictEqual(fs.readdirSync(path.dirname(dest)), ['node_modules']); assert.deepStrictEqual(fs.readdirSync(dest), ['his.js']);
}));

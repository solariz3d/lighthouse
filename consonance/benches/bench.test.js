'use strict';
// bench.js: finding, making, refusing, claiming, resetting and counting. The two benches' own examples are in their check.test.js.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const scratch = require('../tools/scratch.js');
const B = require('./bench.js');
const { ownEnv } = require('./lib/tree.js');

const card = (over = {}) => ({
  use_when: 'You want to time how long a command takes, several times over, on a quiet machine.',
  words: ['how long does it take', 'measure speed', 'is it faster than before'],
  inputs: { command: { what: 'the command to time', required: true }, runs: { what: 'how many times', default: '5' }, warm: { what: 'run once first', values: ['yes', 'no'], default: 'yes' } },
  out: 'the times, and their middle', reset: 'nothing is kept',
  variations: [{ id: 'plain', what: 'one command', set: { command: 'x' }, job: 'p-one, the slots' }, { id: 'cold', what: 'without a warm run', set: { command: 'x', warm: 'no' }, job: 'p-two.md' }],
  ...over,
});
const RUN = "exports.run = async ({ inputs, station, log }) => { require('fs').writeFileSync(require('path').join(station, 'f.txt'), inputs.command); log('ran ' + inputs.command); if (inputs.command === 'boom') throw new Error('boom'); return 0; };\n";
/** A folder of cards and a scratch root, both throwaway, with one whole bench in it. */
function room(t, cards = { 'timing/time-it': card() }) {
  const base = scratch.mkdtemp('bench-test-'), dir = path.join(base, 'cards'), root = path.join(base, 'root');
  t.after(() => scratch.rm(base));
  const handbacks = path.join(base, 'handback');
  for (const d of [dir, root, handbacks]) fs.mkdirSync(d);
  for (const f of ['p-one.md', 'p-two.md']) fs.writeFileSync(path.join(handbacks, f), 'x');
  for (const [at, c] of Object.entries(cards)) {
    fs.mkdirSync(path.join(dir, at), { recursive: true });
    fs.writeFileSync(path.join(dir, at, 'bench.json'), JSON.stringify(c)); fs.writeFileSync(path.join(dir, at, 'run.js'), RUN);
    fs.writeFileSync(path.join(dir, at, 'check.test.js'), "const { test } = require('node:test');\n" + c.variations.map((v) => `test('${v.id}: works', () => {});\n`).join(''));
  }
  const file = (o) => { const p = path.join(base, 'card.json'); fs.writeFileSync(p, JSON.stringify(o)); return p; };
  return { base, dir, root, handbacks, file, station: path.join(root, 'benches', 'time-it', 'T') };
}
const quiet = { log: () => {} };

test('every tracked bench is whole', () => {
  const cards = B.readCards();
  assert.ok(cards.length >= 2);
  for (const c of cards) assert.deepStrictEqual(B.problems(c, c.dir), [], c.name);
});

// What past jobs were for, in the words their folder lists use, and the bench that does each.
for (const [words, name] of [
  ['mutation run on the graph tests', 'break-code'], ['faults planted in the code to see if the tests notice', 'break-code'], ['broken versions of the fresh-start change', 'break-code'],
  ['checked gates by breaking the code on purpose and watching the tests', 'break-code'], ['compare failing tests by name with the base', 'compare-versions'],
  ['was this test already failing on main before my change', 'compare-versions'], ['try the merge of four branches and run the tests', 'compare-versions'], ['probe rows appended to the tests of a branch', 'compare-versions'],
]) test('find answers "' + words + '"', () => assert.strictEqual(B.rank(B.readCards(), words)[0]?.card.name, name));

test('find says plainly when nothing fits', () => {
  for (const q of ['write a letter to the keeper', 'draw a chart of lap times', 'install the release']) assert.match(B.find(B.readCards(), q), /^No bench fits/, q);
});
test('find still puts the right bench first among a hundred others', () => {
  const verbs = ['copy', 'draw', 'sort', 'pack', 'send', 'count', 'fold', 'trim', 'weigh', 'paint'], things = ['pictures', 'logs', 'letters', 'roads', 'sounds', 'tables', 'tests', 'pages', 'branches', 'rows'];
  const crowd = verbs.flatMap((v) => things.map((n) => ({ ...card({ use_when: `You want to ${v} the ${n} of a project.`, words: [`${v} ${n}`] }), group: v + '-work', name: v + '-' + n })));
  const all = [...crowd, ...B.readCards()];
  assert.strictEqual(B.rank(all, 'break the code and see whether the tests notice')[0].card.name, 'break-code');
  assert.strictEqual(B.rank(all, 'run the same tests on the base and on the branch')[0].card.name, 'compare-versions');
  assert.ok(B.find(all, '').split('\n').length < 20, 'a hundred benches are shown as groups, not as a hundred lines');
});

test('a card is refused until every question is answered', () => {
  const all = B.problems({}).join('\n');
  for (const q of ['use_when', 'words', 'inputs', 'out', 'reset', 'variations']) assert.match(all, new RegExp('^' + q, 'm'));
  assert.deepStrictEqual(B.problems(card()), []);
});
test('a card with one variation, or one without its past job, is refused', () => {
  assert.match(B.problems(card({ variations: card().variations.slice(0, 1) })).join(), /at least two/);
  assert.match(B.problems(card({ variations: [card().variations[0], { ...card().variations[1], job: '' }] })).join(), /cold\): the past job/);
});
for (const [what, words] of [['a lap', 'for D762'], ['a branch', 'on o-d762-bench'], ['a branch on the server', 'on origin/main'], ['a file', 'in src/graph.rs'], ['a page', 'for hub.html'], ['a folder on one machine', 'in C:/work'], ['a commit', 'at 420e8304967a']])
  test('a card that names ' + what + ' is refused', () => assert.match(B.problems(card({ use_when: 'You want to time a command ' + words })).join(), /make it a setting/));
test('a past job may name its lap, because it is a record', () => assert.deepStrictEqual(B.problems(card({ variations: card().variations.map((v) => ({ ...v, job: 'p-d762-bench-O, at C:/x/y.rs' })) })), []));
test('a script that names a lap or a machine folder is refused', (t) => {
  const r = room(t), at = path.join(r.dir, 'timing/time-it');
  fs.writeFileSync(path.join(at, 'run.js'), "const wt = 'C:/work/x-d762';\n");
  assert.match(B.problems(card(), at).join(), /run\.js names a lap folder.*run\.js names a path/);
});

test('new without a card writes the form and makes nothing', (t) => {
  const r = room(t), m = B.make('timing/other', null, r);
  assert.strictEqual(m.made, false);
  assert.ok(fs.existsSync(path.join(r.root, 'benches', 'new-other.json')));
  assert.ok(!fs.existsSync(path.join(r.dir, 'timing/other')));
});
test('new shows a near-twin and stops, until the maker says how it differs', (t) => {
  const r = room(t), twin = card({ use_when: 'You want to know how long a command takes.' });
  assert.throws(() => B.make('timing/clock', r.file(twin), r), /close to\n {2}time-it/);
  assert.ok(!fs.existsSync(path.join(r.dir, 'timing/clock')));
  assert.strictEqual(B.make('timing/clock', r.file({ ...twin, different_because: 'it times a page' }), r).made, true);
});
test('new refuses a past job that names no file among the hand-backs, and says which', (t) => {
  const r = room(t, {}), [one, two] = card().variations;
  for (const job of ['x', 'p-nine.md', '..', 'handback']) assert.throws(() => B.make('timing/time-it', r.file(card({ variations: [one, { ...two, job }] })), r), /\(cold\): its past job names no file/, job);
  assert.ok(!fs.existsSync(path.join(r.dir, 'timing')));
});
test('a new bench is not whole until its script and examples are written, and its making is recorded', (t) => {
  const r = room(t, {});
  B.make('timing/time-it', r.file(card()), r);
  const c = B.readCards(r.dir)[0];
  assert.strictEqual(B.check(c).ok, false);
  assert.match(fs.readFileSync(path.join(r.root, 'benches', 'uses.jsonl'), 'utf8'), /"what":"new","bench":"time-it"/);
  fs.writeFileSync(path.join(c.dir, 'check.test.js'), "const { test } = require('node:test');\ntest('plain: a', () => {});\ntest('cold: b', () => {});\n");
  assert.strictEqual(B.check(c).ok, true);
});
test('check fails when a variation example is skipped', (t) => {
  const r = room(t), c = B.readCards(r.dir)[0];
  fs.writeFileSync(path.join(c.dir, 'check.test.js'), "const { test } = require('node:test');\ntest('plain: a', () => {});\ntest('cold: b', { skip: true }, () => {});\n");
  assert.match(B.check(c).text, /NOT passing: cold/);
});

test('use refuses an unknown setting, a missing one and a wrong value, before it takes the station', async (t) => {
  const r = room(t), c = B.readCards(r.dir)[0];
  for (const [given, re] of [[{ command: 'x', lap: '1' }, /no setting --lap/], [{}, /--command is needed/], [{ command: 'x', warm: 'maybe' }, /takes yes or no/]]) await assert.rejects(B.use(c, given, { seat: 'T', root: r.root, ...quiet }), re);
  assert.ok(!fs.existsSync(r.station));
});
test('a use is written down with its bench, seat and exit', async (t) => {
  const r = room(t);
  await B.use(B.readCards(r.dir)[0], { command: 'x' }, { seat: 'T', root: r.root, ...quiet });
  const row = JSON.parse(fs.readFileSync(path.join(r.root, 'benches', 'uses.jsonl'), 'utf8'));
  assert.deepStrictEqual([row.what, row.bench, row.seat, row.exit, row.set], ['use', 'time-it', 'T', 0, ['command']]);
});
test('a station in use is refused to a second run, and one whose holder is gone is not clean', async (t) => {
  const r = room(t), c = B.readCards(r.dir)[0], go = () => B.use(c, { command: 'x' }, { seat: 'T', root: r.root, ...quiet });
  fs.mkdirSync(r.station, { recursive: true });
  fs.writeFileSync(path.join(r.station, 'station.json'), JSON.stringify({ state: 'running', pid: process.pid, at: 'now' }));
  await assert.rejects(go(), /in use/);
  const gone = spawnSync(process.execPath, ['-e', '']).pid;
  fs.writeFileSync(path.join(r.station, 'station.json'), JSON.stringify({ state: 'running', pid: gone, at: 'then' }));
  await assert.rejects(go(), /stopped before it cleaned up/);
  B.reset('time-it', 'T', r);
  assert.strictEqual(await go(), 0);
});
test('a run that throws leaves the station marked not clean', async (t) => {
  const r = room(t), c = B.readCards(r.dir)[0];
  await assert.rejects(B.use(c, { command: 'boom' }, { seat: 'T', root: r.root, ...quiet }), /boom/);
  await assert.rejects(B.use(c, { command: 'x' }, { seat: 'T', root: r.root, ...quiet }), /reset time-it/);
});
test('a script asked what is left decides, whatever the record says', async (t) => {
  const r = room(t), at = path.join(r.dir, 'timing/time-it'), go = () => B.use(B.readCards(r.dir)[0], { command: 'x' }, { seat: 'T', root: r.root, ...quiet });
  fs.writeFileSync(path.join(at, 'run.js'), "const fs = require('fs'), path = require('path');\nexports.run = async () => 0;\nexports.leftIn = (s) => fs.existsSync(path.join(s, 'fault')) ? ['fault'] : [];\n");
  assert.strictEqual(await go(), 0);
  fs.writeFileSync(path.join(r.station, 'fault'), '');
  await assert.rejects(go(), /not clean.*fault/);
});

/** A station of time-it with something in it, a neighbour's station, and a folder outside that a link points at. */
function filled(t) {
  const r = room(t), outside = path.join(r.base, 'outside'), neighbour = path.join(r.root, 'benches', 'time-it', 'U');
  for (const d of [outside, neighbour, path.join(r.station, 'deep')]) { fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'keep.txt'), 'k'); }
  return { ...r, outside, neighbour };
}
test('reset clears this seat\'s station only, and never through a link', (t) => {
  const r = filled(t);
  fs.symlinkSync(r.outside, path.join(r.station, 'deep', 'link'), 'junction');
  B.reset('time-it', 'T', r);
  assert.ok(!fs.existsSync(r.station));
  assert.ok(fs.existsSync(path.join(r.outside, 'keep.txt')), 'what the link points at');
  assert.ok(fs.existsSync(path.join(r.neighbour, 'keep.txt')), 'the neighbour');
});
test('a station that is itself a link is refused, by use and by reset', async (t) => {
  const r = filled(t);
  fs.rmSync(r.station, { recursive: true }); fs.symlinkSync(r.outside, r.station, 'junction');
  assert.throws(() => B.reset('time-it', 'T', r), /is a link/);
  await assert.rejects(B.use(B.readCards(r.dir)[0], { command: 'x' }, { seat: 'T', root: r.root, ...quiet }), /is a link/);
  assert.deepStrictEqual(fs.readdirSync(r.outside), ['keep.txt']);
});
test('reset leaves a held station, and one in use, as they are', (t) => {
  const r = filled(t);
  scratch.hold(path.join(r.station, 'deep'), 'a reading is cited from here');
  assert.throws(() => B.reset('time-it', 'T', r), /held: a reading is cited/);
  fs.unlinkSync(path.join(r.station, 'deep', scratch.LAP_FILE));
  fs.writeFileSync(path.join(r.station, 'station.json'), JSON.stringify({ state: 'running', pid: process.pid }));
  assert.throws(() => B.reset('time-it', 'T', r), /in use/);
  assert.ok(fs.existsSync(path.join(r.station, 'deep', 'keep.txt')));
});
test('reset takes its own checkout off git\'s list and leaves the others on it', (t) => {
  const r = filled(t), repo = path.join(r.base, 'repo'), git = (...a) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@localhost', ...a], { encoding: 'utf8', env: ownEnv(), stdio: ['ignore', 'pipe', 'pipe'] });
  fs.mkdirSync(repo); git('init', '-q'); git('commit', '-q', '--allow-empty', '-m', 'x');
  git('worktree', 'add', '-q', '--detach', path.join(r.station, 'tree-1')); git('worktree', 'add', '-q', '--detach', path.join(r.base, 'away'));
  fs.renameSync(path.join(r.base, 'away'), path.join(r.base, 'on-a-drive-not-plugged-in'));
  B.reset('time-it', 'T', r);
  const left = git('worktree', 'list');
  assert.doesNotMatch(left, /tree-1/);
  assert.match(left, /away/);
});

test('show names the two settings every bench takes', () => {
  for (const c of B.readCards()) { const s = B.show(c); assert.match(s, /^ {2}--out .*results/m); assert.match(s, /^ {2}--seat .*letter/m); }
});
test('check and report ask about their own project when git\'s variables name another', (t) => {
  const r = room(t), other = path.join(r.base, 'other'), was = process.env.GIT_DIR;
  execFileSync('git', ['init', '-q', other], { env: ownEnv() });
  fs.writeFileSync(path.join(r.dir, 'timing/time-it/check.test.js'), "const { test } = require('node:test');\nfor (const id of ['plain:', 'cold:']) test(id + ' no GIT_DIR', () => require('assert').ok(!process.env.GIT_DIR));\n// 'plain: 'cold:\n");
  process.env.GIT_DIR = path.join(other, '.git');
  try {
    assert.strictEqual(B.check(B.readCards(r.dir)[0]).ok, true);
    assert.ok(B.report({ dir: r.dir, root: r.root }).table.some(([, , jobs]) => jobs > 0), 'an empty project has no jobs, and no log either');
  } finally { if (was === undefined) delete process.env.GIT_DIR; else process.env.GIT_DIR = was; }
});
test('the seat is read from the build folder the app gives it, and never guessed', () => {
  assert.strictEqual(B.seatLetter({ CARGO_TARGET_DIR: path.join('/s', '.build', 'q') }), 'Q');
  assert.strictEqual(B.seatLetter({}, 'b'), 'B');
  assert.throws(() => B.seatLetter({ CARGO_TARGET_DIR: '/s/elsewhere/q' }), /which seat/);
  assert.throws(() => B.seatLetter({}, '../x'), /letters or digits/);
});
test('report counts new benches, jobs and uses by week, and names a bench unused for four weeks', (t) => {
  const r = room(t), repo = path.join(r.base, 'repo'), dir = path.join(repo, 'consonance/benches');
  const git = (at, ...a) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@localhost', ...a], { env: { ...ownEnv(), GIT_COMMITTER_DATE: at, GIT_AUTHOR_DATE: at }, stdio: ['ignore', 'pipe', 'pipe'] });
  fs.mkdirSync(path.join(repo, 'exo_memory/handback'), { recursive: true }); git('2026-01-05T12:00:00Z', 'init', '-q');
  const add = (at, files) => { for (const f of files) { const p = path.join(repo, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(card())); } git(at, 'add', '-A'); git(at, 'commit', '-q', '-m', 'x'); };
  add('2026-01-06T12:00:00Z', ['consonance/benches/g/old-one/bench.json', 'exo_memory/handback/a.md', 'exo_memory/handback/b.md']);
  add('2026-02-03T12:00:00Z', ['consonance/benches/g/busy-one/bench.json', 'consonance/benches/g/busy-one/run.js', 'exo_memory/handback/c.md', 'exo_memory/handback/c_evidence/x.md']);
  fs.mkdirSync(path.join(r.root, 'benches'), { recursive: true });
  fs.writeFileSync(path.join(r.root, 'benches/uses.jsonl'), JSON.stringify({ at: '2026-02-04T00:00:00Z', what: 'use', bench: 'busy-one' }) + '\n' + JSON.stringify({ at: '2026-02-04T00:00:00Z', what: 'new', bench: 'busy-one' }) + '\n');
  const got = B.report({ repo, dir, root: r.root, now: Date.parse('2026-02-06T00:00:00Z') }), week = (w) => got.table.find(([x]) => x === w).slice(1);
  assert.deepStrictEqual(week('2026-01-05'), [1, 2, 0]);
  assert.deepStrictEqual(week('2026-02-02'), [1, 1, 1]);
  assert.deepStrictEqual(got.cards.map((c) => [c.name, c.uses, c.putAway]), [['busy-one', 1, false], ['old-one', 0, true]]);
});
test('a setting given twice, or with no value, is refused', () => {
  assert.throws(() => B.flags(['--node', 'a', '--node', 'b']), /given twice/);
  assert.throws(() => B.flags(['--node']), /needs a value/);
  assert.deepStrictEqual(B.flags(['x', '--cargo', 'test -- a']), { o: { cargo: 'test -- a' }, words: ['x'] });
});

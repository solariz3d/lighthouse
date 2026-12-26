'use strict';
// standing.test.js: node --test consonance/benches/lib/standing.test.js
// What decides that a standing world is old, and what ends it. The looks themselves: world/map-stills/check.test.js and world/film/check.test.js, world-stays-open.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), os = require('os'), path = require('path');
const { changedSince, whyEnd, refOf, lacks, shaOf, wordsIn } = require('./standing.js');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'standing-')); test.after(() => fs.rmSync(root, { recursive: true, force: true }));
const put = (f, t) => { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), t); return shaOf(t); };
const given = (more) => ({ files: { 'a/one.js': put('a/one.js', 'one'), 'two.js': put('two.js', 'two') }, missing: [], twice: [], ...more });

test('a world is not old while every file reads as it was given, whatever its date', () => { const g = given(); fs.utimesSync(path.join(root, 'two.js'), 1, 1); assert.deepStrictEqual(changedSince(root, g), []); });
test('a changed file makes it old, by name', () => { const g = given(); put('a/one.js', 'one!'); assert.deepStrictEqual(changedSince(root, g), [{ file: 'a/one.js', why: 'has changed' }]); });
test('a file that is gone makes it old', () => { const g = given(); fs.unlinkSync(path.join(root, 'two.js')); assert.deepStrictEqual(changedSince(root, g), [{ file: 'two.js', why: 'is gone' }]); });
test('a file the page asked for in vain, there now, makes it old', () => { const g = given({ missing: ['late.js'] }); assert.deepStrictEqual(changedSince(root, g), []); put('late.js', ''); assert.deepStrictEqual(changedSince(root, g).map((c) => c.file), ['late.js']); });
test('a file given in two versions leaves it old for good, though the disk agrees with the last', () => { assert.deepStrictEqual(changedSince(root, given({ twice: ['two.js'] })).map((c) => c.file), ['two.js']); });

const quiet = { now: 1e6, last: 1e6, idleMs: 60000, ref0: 'mine', ref: 'mine' };
test('nothing ends a world that was just looked at', () => assert.strictEqual(whyEnd(quiet), ''));
for (const [what, more, say] of [['an exclusive hold', { hold: true }, /hold/], ['a timing session', { timing: true }, /timing/], ['a game', { games: ['acs'] }, /acs is open/], ['another branch', { ref: 'other' }, /from mine to other/], ['a checkout that is gone', { ref: '' }, /gone/], ['being asked', { asked: 'asked' }, /asked/], ['idle minutes', { now: 1e6 + 60001 }, /nobody looked/], ['a list of processes that cannot be read', { unread: 3 }, /could not be read/]])
  test(what + ' ends it', () => assert.match(whyEnd({ ...quiet, ...more }), say));
test('a look that is going on keeps it from ending idle, and from nothing else', () => { assert.strictEqual(whyEnd({ ...quiet, busy: true, now: 1e9 }), ''); assert.match(whyEnd({ ...quiet, busy: true, hold: true }), /hold/); assert.match(whyEnd({ ...quiet, busy: true, games: ['acs'] }), /acs/); });

test('the branch is read through a worktree\'s own .git file, and a commit does not change it', () => { const g = path.join(root, 'main/.git/worktrees/w'); fs.mkdirSync(g, { recursive: true }); put('w/.git', 'gitdir: ' + g + '\n'); fs.writeFileSync(path.join(g, 'HEAD'), 'ref: refs/heads/o/mine\n'); assert.strictEqual(refOf(path.join(root, 'w')), 'o/mine'); fs.writeFileSync(path.join(g, 'HEAD'), 'a'.repeat(40)); assert.strictEqual(refOf(path.join(root, 'w')), 'detached'); assert.strictEqual(refOf(path.join(root, 'nowhere')), ''); });
test('a world answers a look at less than what stands, and not one at more', () => { const has = { cars: 14, scale: 1.2, body: 'car', out: ['dam'] }; assert.strictEqual(lacks(has, { ...has, out: ['dam', 'cave'] }), ''); assert.match(lacks(has, { ...has, out: [] }), /without dam/); assert.match(lacks(has, { ...has, cars: 3 }), /cars 14/); assert.strictEqual(lacks(has, { out: ['dam'] }), ''); });
test('the words put into a jpeg stand right after its beginning and leave the rest as it was', () => { const j = Buffer.from([0xFF, 0xD8, 0xFF, 0xDB, 1, 2]), w = wordsIn(j, 'made from x'); assert.strictEqual(w.subarray(0, 4).toString('hex'), 'ffd8fffe'); assert.strictEqual(w.readUInt16BE(4), 13); assert.strictEqual(w.subarray(6, 17).toString(), 'made from x'); assert.deepStrictEqual(w.subarray(17), j.subarray(2)); });

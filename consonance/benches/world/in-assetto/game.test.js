'use strict';
// Which game is ours, and when none may be opened. Made-up lists.
const { test } = require('node:test');
const assert = require('node:assert');
const { ownOf, whyNot } = require('./game.js');
const { tellingLines, linesOf } = require('./sheet.js');
const { stopsOf } = require('./run.js'), { script, lua } = require('./app.js');
const fs = require('fs'), path = require('path'), scratch = require('../../../tools/scratch.js');
const { gamesIn } = require('../../../tools/heavy-run.js');
const row = (name, more = {}) => ({ pid: 7, name, win: true, path: '', ...more }), calm = [row('steam'), row('explorer')];

test('only the game that was started here is ours: the same number and the same birth', () => { const his = { pid: 5, parent: 1, born: 900 }, ours = { pid: 9, parent: 2, born: 1000 }; assert.deepStrictEqual(ownOf([his, ours], { pid: 9, born: 1000 }), [ours]); });
test('a number used again by another program is not ours', () => assert.deepStrictEqual(ownOf([{ pid: 9, parent: 1, born: 5000 }], { pid: 9, born: 1000 }), []));
test('a game that ours started in its place is ours', () => { const r = { pid: 12, parent: 9, born: 1500 }; assert.deepStrictEqual(ownOf([r], { pid: 9, born: 1000 }), [r]); });
test('with none started, none is ours', () => assert.deepStrictEqual(ownOf([{ pid: 9, parent: 1, born: 1 }], null), []));
test('a quiet machine with Steam is clear', () => assert.deepStrictEqual(whyNot(calm), []));
for (const [name, re] of [['acs', /acs is open/], ['StarCitizen', /StarCitizen is open/], ['Content Manager', /Content Manager is open/], ['AssettoCorsa', /AssettoCorsa is open/], ['t180-track-builder', /builder is open/], ['LogonUI', /locked/]]) test(name + ' stops it', () => assert.match(whyNot([...calm, row(name)]).join(), re));
test('no Steam stops it', () => assert.match(whyNot([row('explorer')]).join(), /Steam is not running/));
test('a list that could not be read is not a clear one', () => assert.strictEqual(whyNot(null).length, 1));
test('the log is worn down to what went wrong and what names the track, alike lines once', () => assert.deepStrictEqual(tellingLines('fine\nERROR 1 here\nERROR 2 here\nloading t180b_x', 't180b_x'), ['ERROR 1 here   (2 alike)', 'loading t180b_x']));
test('a load that hung is said in words, and no time is made up', () => { const t = linesOf({ track: 't180b_x', bytes: 1, runs: [{ how: 'hang', load: null, tour: null }], back: { ok: true, files: 1, read: 1, restored: [], moved: [] } }).join('\n'); assert.match(t, /IT HUNG/); assert.match(t, /never done/); });
test('files that are not back are the last thing said', () => assert.match(linesOf({ track: 't', bytes: 1, runs: [], back: { ok: false, why: ['a is changed'] } }).pop(), /NOT ALL IS BACK: a is changed/));
test('stops are refused when a name comes twice, a point is short or the list is empty', () => { const f = path.join(scratch.mkdtemp('in-assetto-stops-'), 's.json'), as = (v) => { fs.writeFileSync(f, JSON.stringify(v)); return () => stopsOf(f); }; assert.throws(as([]), /empty/); assert.throws(as([{ name: 'a' }, { name: 'a' }]), /own name/); assert.throws(as([{ name: 'a', eye: [1, 2], look: [0, 0, 0] }]), /three numbers/); assert.strictEqual(as([{ name: 'a', eye: [1, 2, 3], look: [0, 0, 0] }])().length, 1); });
test('a name with a quote cannot leave its string in the app', () => assert.strictEqual(lua({ a: 'x"\n]' }), '{["a"] = "x\\"\\010]"}'));
test('a number that is none is refused before the game is opened', () => assert.throws(() => script({ stops: [{ name: 'a', eye: [NaN, 0, 0] }] }), /none/));
test('a stand-in that is open stops it as the game does', () => assert.match(whyNot([...calm, row('zz-stand-in')], { exe: 'zz-stand-in.exe' }).join(), /zz-stand-in is open/));
test('no test starts a program with a name the room takes for a game', () => assert.deepStrictEqual(gamesIn([row(require('./pretend.js').STAND_IN)]), []));

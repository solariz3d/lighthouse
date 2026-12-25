'use strict';
// twice.test.js: node --test consonance/benches/world/film/twice.test.js
// What `twice` counts, what its switch answers, and what it refuses; no browser.
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('fs'), os = require('os'), path = require('path');
const { apart, changeOf, wayOf, SWITCH } = require('./twice.js');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'twice-')); test.after(() => fs.rmSync(dir, { recursive: true, force: true }));
const put = (v) => { const f = path.join(dir, 'x.json'); fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v)); return f; };
const pic = (w, h, dots = []) => { const a = new Uint8ClampedArray(w * h * 4).fill(100); for (const [x, y, v] of dots) a[(y * w + x) * 4] = v; return a; };
const on = () => { const w = {}; new Function('window', SWITCH)(w); return w.__twice; };

test('two pictures alike differ by nothing', () => assert.deepEqual(apart(pic(5, 4), pic(5, 4), 5), { any: 0, seen: 0, worst: 0, box: null }));
test('a point a little off is counted, and only one well off is seen, with the box round it', () => assert.deepEqual(apart(pic(5, 4), pic(5, 4, [[0, 0, 103], [3, 2, 140], [4, 1, 90]]), 5), { any: 3, seen: 2, worst: 40, box: [3, 1, 4, 2] }));
test('the switch answers as shipped, off, or a pose late', () => { const s = on(); s.pose = 1; assert.equal(s.pick('a', true, false), true); s.side = 'off'; assert.equal(s.pick('a', true, false), false); s.pose = 2; s.side = 'late'; assert.equal(s.pick('a', false, false), true); assert.equal(s.pick('a', false, false), true); s.pose = 3; assert.equal(s.pick('a', true, false), false); });
test('the first pose has none before it, so late is off there', () => { const s = on(); s.pose = 1; s.side = 'late'; assert.equal(s.pick('a', true, false), false); });
test('a change that never asks the switch is refused', () => assert.throws(() => changeOf(put({ file: '/a.js', from: 'x', to: 'y' })), /never asks/));
test('a way with no poses, or with one that is no pose, is refused', () => { for (const w of [[], [{ name: 'a', poses: [] }], [{ name: 'a', poses: [{ pos: [0, null, 0], dir: [1, 0, 0], fov: 40 }] }]]) assert.throws(() => wayOf(put(w)), /is a list of/); });
test('a file that is not there, or not json, is refused by name', () => { assert.throws(() => wayOf(path.join(dir, 'none.json')), /could not be read/); assert.throws(() => changeOf(put('{')), /could not be read/); });

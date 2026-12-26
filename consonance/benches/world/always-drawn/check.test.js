'use strict';
// Which things are told as missing, on made-up frames. No browser.
const { test } = require('node:test');
const assert = require('node:assert');
const { watch } = require('./gaps.js');
const S = (...l) => new Set(l), told = (frames) => { const w = watch(); for (const [d, k] of frames) w.frame(d, k || S()); return w.end().missing; };
test('as-built: what is drawn in every frame, or stands in the held picture, is not missing', () => { assert.deepStrictEqual(told([[S('wall', 'jet')], [S('wall', 'jet'), S('wall')], [S('jet')], [S('jet')]]), []); });
test('fault-back: a thing in neither is told, with its frames and the longest run of them', () => { assert.deepStrictEqual(told([[S('jet')], [S()], [S()], [S('jet')], [S()]]), [{ o: 'jet', gone: 3, most: 2 }]); });
test('one-thing: a thing drawn in every second frame is told, its runs one frame long', () => { assert.deepStrictEqual(told([[S('jet')], [S()], [S('jet')], [S()]]), [{ o: 'jet', gone: 2, most: 1 }]); });
test('a thing that comes in late is not missing before it came', () => { assert.deepStrictEqual(told([[S('wall')], [S('wall', 'late')]]), []); });
test('a rest without a frame tells of nothing', () => { assert.deepStrictEqual(told([]), []); });

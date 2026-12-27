'use strict';
// A visit with another picture filter: it is chosen for the visit alone, and his own is back after every end.
const { test } = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { sleep } = require('./game.js'), { ownSettings } = require('./visit.js'), { world, go, allBack } = require('./rehearsal.js');
const video = (m) => path.join(m.docs, 'cfg/video.ini'), HIS = '[VIDEO]\r\nWIDTH=9\r\n\r\n[POST_PROCESS]\r\nENABLED=1\r\nFILTER=his\r\nGLARE=5\r\n';
const has = (m, name) => { const f = path.join(m.game, 'system/cfg/ppfilters', name + '.ini'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, '[COLOR]\r\n'); };

test('the filter alone is changed in his picture settings, every other byte left', () => {
  const m = world(); fs.writeFileSync(video(m), HIS); ownSettings(m.docs, { track: 't', car: 'c', skin: 's', weather: 'w', filter: 'default' }); assert.strictEqual(fs.readFileSync(video(m), 'latin1'), HIS.replace('FILTER=his', 'FILTER=default'));
});
test('without a filter his picture settings are not touched', () => { const m = world(); fs.writeFileSync(video(m), HIS); ownSettings(m.docs, { track: 't', car: 'c', skin: 's', weather: 'w', filter: null }); assert.strictEqual(fs.readFileSync(video(m), 'latin1'), HIS); });
test('after a visit with a filter, and after one that crashed, his own is back', async () => {
  for (const how of ['whole', 'closed']) { const m = world(); fs.writeFileSync(video(m), HIS); has(m, 'default'); await go(m, how, { filter: 'default' }).catch(() => {}); assert.strictEqual(fs.readFileSync(video(m), 'latin1'), HIS, how); }
});
test('a filter the game has not, or a path, is refused before anything is touched', async () => { const m = world(); await assert.rejects(go(m, 'whole', { filter: 'nowhere' }), /the game has no/); await assert.rejects(go(m, 'whole', { filter: '../../x' }), /no name of a picture filter/); allBack(m); });

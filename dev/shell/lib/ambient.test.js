// ambient.test.js - what the ambient block says with and without a location. Run: node --test dev/shell/lib/ambient.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const { spawnSync } = require('child_process');

const LIB = path.join(__dirname, 'ambient.js');
/** The block as a session in a made-up home gets it, with this config and this machine clock. */
function block(config, TZ = 'America/Chicago') {
  const home = require('../../../consonance/tools/scratch.js').mkdtemp('ambient-');
  try {
    if (config) fs.writeFileSync(path.join(home, '.consonance.json'), JSON.stringify(config));
    const env = { ...process.env, USERPROFILE: home, HOME: home, TZ };
    for (const k of Object.keys(env)) if (/^AMBIENT_/.test(k)) delete env[k];
    const r = spawnSync(process.execPath, ['-e', `const a = require(${JSON.stringify(LIB)}); process.stdout.write(a.renderTextBlock(a.snapshot(new Date('2026-12-22T09:48:00Z'))));`], { encoding: 'utf8', env });
    assert.strictEqual(r.status, 0, r.stderr);
    return r.stdout;
  } finally { fs.rmSync(home, { recursive: true, force: true }); }
}

test('no location set: the time and the moon, and no sun, because nobody said where', () => {
  for (const config of [null, { ambient_lat: '', ambient_lon: '' }, { ambient_lat: '12.3456' }]) {
    const b = block(config);
    assert.doesNotMatch(b, /Sun:|Sunrise/, `${JSON.stringify(config)}: another place's sun on this machine's clock:\n${b}`);
    assert.match(b, /no location set/);
    assert.doesNotMatch(b, /Greenwich/, 'the time below is this machine\'s, not that place\'s');
    assert.match(b, /- Now: 12\/22\/2026, 3:48:00 AM \(Tuesday\)/);
    assert.match(b, /- Moon: /);
  }
});

test('a place name without coordinates names the place and still claims no sun', () => {
  const b = block({ ambient_label: 'Exampletown' });
  assert.match(b, /^## Ambient context \(Exampletown\)/);
  assert.doesNotMatch(b, /Sun:|Sunrise/);
});

test('with a location the block is whole, on the equator and the prime meridian too', () => {
  for (const config of [{ ambient_lat: '12.3456', ambient_lon: '-65.4321' }, { ambient_lat: 0, ambient_lon: 0 }]) {
    const b = block(config);
    for (const must of [/- Now: /, /- Sun: /, /- Sunrise .*, sunset /, /- Moon: /]) assert.match(b, must, JSON.stringify(config));
  }
});

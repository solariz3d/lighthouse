// sessionstart-ambient.test.js - the hook finds its library where the installer puts it. Run: node --test dev/shell/hooks/sessionstart-ambient.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const { spawnSync } = require('child_process');

const HOOK = path.join(__dirname, 'sessionstart-ambient.js'), LIBS = path.join(__dirname, '..', 'lib');
const CONFIG = { ambient_lat: '12.3456', ambient_lon: '-65.4321', ambient_label: 'Exampletown' };

/** A made-up home with the hook in ~/.claude/shell and each [source, place under ~/.claude/shell] copied; what a start there is told. */
function start(files, config = CONFIG) {
  const home = require('../../../consonance/tools/scratch.js').mkdtemp('ss-ambient-'), shell = path.join(home, '.claude', 'shell');
  try {
    for (const [from, to] of [[HOOK, 'sessionstart-ambient.js'], ...files]) { const f = path.join(shell, to); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.copyFileSync(from, f); }
    if (config) fs.writeFileSync(path.join(home, '.consonance.json'), JSON.stringify(typeof config === 'function' ? config(shell) : config));
    const env = { ...process.env, USERPROFILE: home, HOME: home };
    for (const k of Object.keys(env)) if (/^(AMBIENT_|CONSONANCE_)/.test(k)) delete env[k];
    const r = spawnSync(process.execPath, [path.join(shell, 'sessionstart-ambient.js')], { input: '{"source":"startup"}', encoding: 'utf8', env, cwd: home });
    assert.strictEqual(r.status, 0, r.stderr);
    const out = JSON.parse(r.stdout);
    return out.hookSpecificOutput ? out.hookSpecificOutput.additionalContext : '';
  } finally { fs.rmSync(home, { recursive: true, force: true }); }
}
const ambient = path.join(LIBS, 'ambient.js'), here = path.join(LIBS, 'here.js');

test('installed as the installer lays it out (the library in lib/ beside the hook), the start gets its sky', () => {
  assert.match(start([[ambient, 'lib/ambient.js'], [here, 'here.js'], [here, 'lib/here.js']]), /^## Ambient context \(Exampletown\)/);
});

test('the shared settings file is not needed for the sky: without it the start still gets one', () => {
  assert.match(start([[ambient, 'lib/ambient.js']]), /^## Ambient context \(Exampletown\)/);
});

test('shell_lib in the settings names the library when none is installed, wherever the shared file sits', () => {
  for (const at of ['here.js', 'lib/here.js']) assert.match(start([[ambient, 'elsewhere/sky.js'], [here, at]], (shell) => ({ ...CONFIG, shell_lib: path.join(shell, 'elsewhere', 'sky.js') })), /Exampletown/, at);
});

test('no library anywhere: an empty answer, exit 0', () => { assert.strictEqual(start([]), ''); });

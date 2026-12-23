// settings-save.test.js - every way of changing a setting saves it the same way, and says what came of it (D774).
// It runs app.js's own settings code, from `persist` to the first `load()`, against a page of plain objects.
'use strict';
const { test } = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');

const app = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8').replace(/\r\n/g, '\n');
const from = app.indexOf('async function persist()'), to = app.indexOf('\nload();\n', from);

/** The page: `save` answers save_config, `pick` is what the folder picker returns. */
function page({ save = async () => {}, pick = null } = {}) {
  const els = {}, saved = [], said = [];
  for (const id of ['roompath', 'instancesdir', 'datadir', 'browseroom', 'browseinstances', 'browsedata', 'savesettings']) {
    els['#' + id] = { value: '', on: {}, addEventListener(type, f) { this.on[type] = f; } };
  }
  const invoke = async (cmd, { cfg }) => { assert.strictEqual(cmd, 'save_config'); saved.push({ ...cfg }); return save(); };
  vm.runInNewContext(app.slice(from, to), {
    $: (s) => els[s] || null, $$: () => [], state: {}, invoke, status: (t) => said.push(t),
    window: { __TAURI__: { dialog: { open: async () => pick } } },
  });
  return { els, saved, said };
}
const settle = () => new Promise((r) => setImmediate(r));
const refuse = async () => { throw 'the disk is full'; };
/** The three ways: type in a box, pick with Browse, press the button. */
const WAYS = {
  'a typed setting': (p) => { p.els['#datadir'].value = 'rooms/typed'; p.els['#datadir'].on.change({}); },
  'a picked folder': (p) => p.els['#browsedata'].onclick({}),
  'the button': (p) => p.els['#savesettings'].onclick({}),
};

test('the settings code was found in app.js', () => assert.ok(from > 0 && to > from));

for (const [name, act] of Object.entries(WAYS)) {
  test(`${name}, refused on save, is said with the reason`, async () => {
    const p = page({ save: refuse, pick: 'rooms/picked' });
    act(p); await settle();
    assert.deepStrictEqual(p.said, ['could not save settings: the disk is full']);
  });
  test(`${name}, saved, is said`, async () => {
    const p = page({ pick: 'rooms/picked' });
    act(p); await settle();
    assert.strictEqual(p.saved.length, 1);
    assert.match(p.said.join('|'), /^settings saved/);
  });
}

test('a picked folder is saved with its new value', async () => {
  const p = page({ pick: 'rooms/picked' });
  WAYS['a picked folder'](p); await settle();
  assert.strictEqual(p.saved[0].data_dir, 'rooms/picked');
});

test('a picker closed with nothing picked saves nothing and changes nothing', async () => {
  const p = page({ pick: null });
  p.els['#datadir'].value = 'rooms/old';
  WAYS['a picked folder'](p); await settle();
  assert.deepStrictEqual([p.saved, p.said, p.els['#datadir'].value], [[], [], 'rooms/old']);
});

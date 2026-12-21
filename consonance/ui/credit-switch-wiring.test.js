// credit-switch-wiring.test.js — run with: node --test consonance/ui/credit-switch-wiring.test.js
//
// L397, THE API CREDIT SWITCH. The setting lives in ~/.consonance.json as `api_credit_helpers` (main.rs Config). A JSON true is ON;
// absent, false or any other type is OFF, the same rule as `usb_mode`. Like usb-mode-wiring.test.js beside it, the setting is wired
// in three places (the checkbox in index.html, load() reading it, persist() writing it back) and each is checked here: the text for
// the checkbox, and the two app.js lines run against a fake checkbox for the behaviour.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');

const lineOf = (re) => { const m = app.split('\n').find((l) => re.test(l)); if (!m) throw new Error(`no line matching ${re}`); return m; };
function run(line, state, checked) {
  const box = { checked };
  const ctx = { state, $: (sel) => (sel === '#apicredithelpers' ? box : null) };
  vm.createContext(ctx); vm.runInContext(line, ctx);
  return { state: ctx.state, box };
}

test('the Settings tab has the checkbox with its label', () => {
  assert.match(html, /<input type="checkbox" id="apicredithelpers"[^>]*\/> Use my monthly API credit for helper jobs<\/label>/);
});

test('its note says it is off by default, what on and off mean, and that it needs the API key', () => {
  const i = html.indexOf('id="apicredithelpers"');
  const note = html.slice(i, html.indexOf('</div>', i));
  for (const re of [/Off unless you turn it on\./, /Off means everything uses your Claude usage/, /On sends the helper jobs/, /API key/]) assert.match(note, re);
});

test('the checkbox sits right after the USB checkbox', () => {
  const usb = html.indexOf('id="usbmode"'), credit = html.indexOf('id="apicredithelpers"');
  assert.ok(usb > 0 && credit > usb, 'credit switch after the USB one');
  assert.strictEqual((html.slice(usb, credit).match(/<div class="field">/g) || []).length, 1, 'no other field between them');
});

test('load(): a JSON true ticks the box', () => {
  const line = lineOf(/\$\('#apicredithelpers'\)\.checked = state\.api_credit_helpers/);
  assert.strictEqual(run(line, { api_credit_helpers: true }, false).box.checked, true);
});

test('load(): absent, false, a string, a number or null leave the box unticked', () => {
  const line = lineOf(/\$\('#apicredithelpers'\)\.checked = state\.api_credit_helpers/);
  for (const s of [{}, { api_credit_helpers: false }, { api_credit_helpers: 'true' }, { api_credit_helpers: 1 }, { api_credit_helpers: null }]) {
    assert.strictEqual(run(line, s, true).box.checked, false, JSON.stringify(s));
  }
});

test('persist(): the box is written back as a boolean (ticked true, unticked false)', () => {
  const line = lineOf(/state\.api_credit_helpers = !!\$\('#apicredithelpers'\)\.checked/);
  assert.strictEqual(run(line, { data_dir: 'x' }, true).state.api_credit_helpers, true);
  assert.strictEqual(run(line, { api_credit_helpers: true }, false).state.api_credit_helpers, false);
});

test('persist(): the setting is written before save_config, inside persist()', () => {
  const start = app.indexOf('async function persist()');
  const save = app.indexOf("await invoke('save_config', { cfg: state });", start);
  const write = app.indexOf('state.api_credit_helpers = ', start);
  assert.ok(start >= 0 && save > start, 'persist() and its save_config');
  assert.ok(write > start && write < save, 'the setting is not written before the save');
});

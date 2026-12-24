'use strict';
// node consonance/ui/unsent-alarm.test.js
// The alarm for a message of the app's that stands unsent in a pane's input box: its words, its button, its wiring.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const UA = require(path.join(__dirname, 'unsent-alarm.js'));

const work = [];
const test = (name, fn) => work.push([name, fn]);
const row = (o) => Object.assign({ pane: '11111111-1111-4111-8111-111111111111', label: 'A', seconds: 240, alone: true }, o);
const el = (tag) => ({ tag, hidden: false, textContent: '', style: {}, kids: [], appendChild(k) { this.kids.push(k); }, setAttribute() {} });
const doc = { createElement: el };
const drawn = (list, send) => { const bar = el('div'); UA.draw(doc, bar, list, send || (() => Promise.resolve())); return bar; };

test('a message standing alone is named, with a button', () => {
  assert.deepStrictEqual(UA.lines([row()]), [{ pane: row().pane, text: 'A never got its message: it stands unsent in the input box (4 min)', button: 'Send it' }]);
});
test('with something of his in the box there is no button', () => {
  const [l] = UA.lines([row({ alone: false })]);
  assert.strictEqual(l.button, '');
  assert.ok(l.text.includes('something else typed there'), l.text);
  assert.strictEqual(drawn([l]).kids[0].kids.length, 1, 'only the words');
  assert.strictEqual(UA.lines([row({ alone: undefined })])[0].button, '', 'not known is not alone');
});
test('nothing standing: no bar; anything malformed is dropped', () => {
  for (const none of [[], null, 'x', [null, {}, { pane: 5 }]]) assert.deepStrictEqual(UA.lines(none), []);
  assert.strictEqual(drawn([]).hidden, true);
});
test('a click sends that pane once, and the button is off while it does', async () => {
  const sent = [];
  const b = drawn(UA.lines([row({ pane: 'p1', seconds: 5 }), row({ pane: 'p2', seconds: 50 })]), (p) => { sent.push(p); return Promise.resolve(); }).kids[0].kids[1];
  const going = b.onclick();
  assert.strictEqual(b.disabled, true);
  await going;
  assert.deepStrictEqual(sent, ['p2'], 'the longest stands first');
  assert.strictEqual(b.hidden, true);
});
test('a refusal is said on the line, and he can try again', async () => {
  const r = drawn(UA.lines([row()]), () => Promise.reject('the box changed')).kids[0];
  await r.kids[1].onclick();
  assert.ok(r.kids[0].textContent.endsWith('Not sent: the box changed'), r.kids[0].textContent);
  assert.strictEqual(r.kids[1].disabled, false);
});
test('the page loads it and the app has its two commands', () => {
  const read = (...p) => fs.readFileSync(path.join(__dirname, ...p), 'utf8').replace(/\r\n/g, '\n');
  assert.strictEqual(read('index.html').split('<script src="unsent-alarm.js"></script>').length, 2);
  const js = read('unsent-alarm.js'), rust = read('..', 'src-tauri', 'src', 'unsent.rs'), main = read('..', 'src-tauri', 'src', 'main.rs');
  for (const c of ['messages_unsent', 'enter_unsent']) {
    assert.ok(js.includes(`invoke('${c}'`) && new RegExp(`#\\[tauri::command[^\\]]*\\]\\npub\\(super\\) fn ${c}\\(`).test(rust) && main.includes(`unsent::${c},`), c);
  }
  const fields = [...rust.slice(rust.indexOf('struct UnsentRow {')).split('\n}\n')[0].matchAll(/^    (\w+): /gm)].map((m) => m[1]).sort();
  assert.deepStrictEqual(fields, ['alone', 'label', 'pane', 'seconds']);
});

(async () => {
  let fail = 0;
  for (const [name, fn] of work) {
    try { await fn(); console.log(`  ok   ${name}`); } catch (e) { fail++; console.log(`  FAIL ${name}\n       ${e.message}`); }
  }
  console.log(`\n${work.length - fail} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();

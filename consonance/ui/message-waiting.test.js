// message-waiting.test.js — run with: node message-waiting.test.js
//
// The chip that shows a message is waiting for a pane, and for what. R1: what it says for each kind of wait. R2: what it
// writes onto the page, and where it puts itself. R3: the wiring, read from the page and from the app's own source, so a
// renamed command or a changed word turns this red instead of leaving the chip silently blank.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

let pass = 0, fail = 0;
function test(name, fn) {
  try { fn(); console.log(`  ok   ${name}`); pass++; }
  catch (e) { console.log(`  FAIL ${name}\n       ${e.message}`); fail++; }
}

const MW = require(path.join(__dirname, 'message-waiting.js'));
const row = (o) => Object.assign({ pane: '11111111-1111-4111-8111-111111111111', label: 'B', count: 1, seconds: 30, on: 'pane' }, o);

console.log('R1 · what the chip says');
test('nothing waiting: not shown, and no text left behind', () => {
  assert.deepStrictEqual(MW.view([]), { shown: false, text: '', title: '', attention: false });
});
test('text in the box: shown, named, and his to end', () => {
  const v = MW.view([row({ label: 'Main', on: 'text', seconds: 800 })]);
  assert.strictEqual(v.shown, true);
  assert.strictEqual(v.text, '✉ 1 waiting · Main: text in its box');
  assert.strictEqual(v.attention, true);
  assert.ok(/^Main: 1 message, waiting 13 min; its input box holds text\./.test(v.title), v.title);
  assert.ok(v.title.includes('send or clear what is in it'), 'the title says how the wait ends');
  assert.ok(v.title.includes('reading it wrong'), 'and what it means when the box looks empty');
});
test('an open dialog: shown and his to end', () => {
  const v = MW.view([row({ on: 'dialog' })]);
  assert.strictEqual(v.text, '✉ 1 waiting · B: a dialog is open');
  assert.strictEqual(v.attention, true);
});
test('a busy pane: shown, muted, and no reason crowding the chip', () => {
  const v = MW.view([row({ count: 2 })]);
  assert.strictEqual(v.text, '✉ 2 waiting · B ×2');
  assert.strictEqual(v.attention, false);
  assert.ok(v.title.includes('2 messages') && v.title.includes('not ready to take a message yet'), v.title);
});
test('several panes: the total, the waits he can end first, then the longest wait', () => {
  const v = MW.view([
    row({ pane: 'p1', label: 'B', on: 'pane', seconds: 900 }),
    row({ pane: 'p2', label: 'E', on: 'pane', seconds: 20, count: 3 }),
    row({ pane: 'p3', label: 'Main', on: 'text', seconds: 5 }),
    row({ pane: 'p4', label: 'C', on: 'dialog', seconds: 400 }),
  ]);
  assert.strictEqual(v.text, '✉ 6 waiting · Main: text in its box, C: a dialog is open, B, E ×3');
  assert.strictEqual(v.title.split('\n').length, 4, 'a line a pane');
  assert.strictEqual(v.attention, true);
});
test('boundaries: not a list, a row with no pane, a count of zero, a word it does not know, a missing label', () => {
  assert.strictEqual(MW.view(null).shown, false);
  assert.strictEqual(MW.view('nonsense').shown, false);
  assert.strictEqual(MW.view([null, { count: 2 }, row({ count: 0 })]).shown, false);
  assert.strictEqual(MW.view([row({ on: 'something new' })]).text, '✉ 1 waiting · B', 'an unknown wait reads as the pane not being ready');
  assert.strictEqual(MW.view([row({ label: '' })]).text, '✉ 1 waiting · 11111111', 'no label: the short id');
});
test('how long: seconds, minutes, hours', () => {
  assert.deepStrictEqual([0, 59, 60, 3599, 3600, 7500, -5, 'x'].map(MW.howLong), ['0 s', '59 s', '1 min', '59 min', '1 h 0 min', '2 h 5 min', '0 s', '0 s']);
});
test('a list that could not be read is said, never shown as nothing waiting', () => {
  const v = MW.unreadView('boom');
  assert.strictEqual(v.shown, true);
  assert.strictEqual(v.text, '✉ ?');
  assert.ok(v.title.includes('could not be read') && v.title.includes('boom'));
});

console.log('R2 · what it writes on the page');
function el() { return { hidden: false, textContent: '', title: '', style: {}, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } }; }
test('apply: shown in amber when the wait is his to end', () => {
  const e = el();
  MW.apply(MW.view([row({ on: 'text' })]), e);
  assert.strictEqual(e.hidden, false);
  assert.strictEqual(e.textContent, '✉ 1 waiting · B: text in its box');
  assert.strictEqual(e.style.color, 'var(--amber)');
});
test('apply: muted for a busy pane, and hidden again when the list empties', () => {
  const e = el();
  MW.apply(MW.view([row()]), e);
  assert.strictEqual(e.style.color, 'var(--muted)');
  MW.apply(MW.view([]), e);
  assert.strictEqual(e.hidden, true);
  assert.strictEqual(e.textContent, '');
});
function doc(cluster) {
  const made = [];
  const d = {
    byId: {}, appended: [],
    getElementById(id) { return this.byId[id] || null; },
    createElement() { const e = el(); e.style = { cssText: '' }; made.push(e); return e; },
    querySelector(sel) { return sel === '#streambar .statuscluster' ? cluster : null; },
    body: { appendChild(e) { d.appended.push(e); } },
  };
  d.made = made;
  return d;
}
test('the chip puts itself first in the bottom bar\'s status cluster, hidden, and never opens the drawer', () => {
  const cluster = { firstChild: 'chainchip', inserted: null, insertBefore(e, before) { this.inserted = [e, before]; } };
  const d = doc(cluster);
  const e = MW.chip(d);
  assert.deepStrictEqual(cluster.inserted, [e, 'chainchip']);
  assert.strictEqual(e.id, MW.CHIP_ID);
  assert.strictEqual(e.hidden, true, 'nothing is drawn until something waits');
  assert.ok('data-nodrawer' in e.attrs, 'a click on it must not open the tap drawer');
  assert.strictEqual(d.appended.length, 0);
});
test('on a page with no status cluster it sits fixed in the corner', () => {
  const d = doc(null);
  const e = MW.chip(d);
  assert.deepStrictEqual(d.appended, [e]);
  assert.ok(e.style.cssText.includes('position:fixed'));
});
test('the chip is made once', () => {
  const d = doc(null);
  const existing = el();
  d.byId[MW.CHIP_ID] = existing;
  assert.strictEqual(MW.chip(d), existing);
  assert.strictEqual(d.made.length, 0);
});

console.log('R3 · the wiring');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const js = fs.readFileSync(path.join(__dirname, 'message-waiting.js'), 'utf8');
const rust = require(path.join(__dirname, '..', 'tools', 'app-src.js')).readAppSrc().replace(/\r\n/g, '\n');
test('index.html loads it, after term.js', () => {
  const srcs = [...html.matchAll(/<script\s+src="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(srcs.includes('message-waiting.js'), 'no script line for message-waiting.js');
  assert.ok(srcs.indexOf('message-waiting.js') > srcs.indexOf('term.js'), 'it must load after term.js');
  assert.strictEqual(srcs.filter((s) => s === 'message-waiting.js').length, 1, 'loaded once');
});
test('it defines no top-level binding the other scripts could collide with', () => {
  const top = js.split('\n').filter((l) => /^(let|const|var|function|class)\s/.test(l));
  assert.deepStrictEqual(top, []);
});
test('the command it calls is a command of the app, and is in the handler list', () => {
  assert.ok(js.includes("invoke('messages_waiting')"));
  assert.ok(/#\[tauri::command\]\nfn messages_waiting\(/.test(rust), 'no #[tauri::command] fn messages_waiting');
  const list = rust.slice(rust.lastIndexOf('tauri::generate_handler!['));
  assert.ok(/\bmessages_waiting,/.test(list.slice(0, list.indexOf('])'))), 'messages_waiting is not in the handler list');
});
test('the words for what a message waits on are the app\'s own', () => {
  const body = rust.slice(rust.indexOf('impl WaitsOn {'));
  const words = [...body.slice(0, body.indexOf('\n}\n')).matchAll(/WaitsOn::\w+ => "(\w+)"/g)].map((m) => m[1]).sort();
  assert.deepStrictEqual(words, ['dialog', 'pane', 'text'], 'the app\'s words changed');
  for (const w of words) assert.ok(new RegExp('\\b' + w + ': \\{').test(js), `message-waiting.js has no wording for "${w}"`);
});
test('the row\'s fields are the ones the app sends', () => {
  const at = rust.indexOf('struct WaitingRow {');
  const fields = [...rust.slice(at, rust.indexOf('\n}\n', at)).matchAll(/^    (\w+): /gm)].map((m) => m[1]).sort();
  assert.deepStrictEqual(fields, ['count', 'label', 'on', 'pane', 'seconds']);
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

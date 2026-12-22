// leave.test.js — run with: node leave.test.js
//
// The close window (P-LEAVE, pane E), run for real: the actual leave.js in a vm, against a stub DOM, a stub `inv` and a
// stub event bus that delivers the payloads Rust emits. It pins what the keeper sees: nothing on an ordinary close (the
// stick's save screen, its result and its Close button are removed, D758); the D133 publish outcome, kept for the
// keeper's word; and, D317 part 2, the question the window's X asks when seats are working (`close-confirm`), in the same panel.

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

let pass = 0, fail = 0;
const pending = [];
function test(name, fn) {
  pending.push(Promise.resolve().then(fn).then(
    () => { console.log(`  ok   ${name}`); pass++; },
    (e) => { console.log(`  FAIL ${name}\n       ${e.message}`); fail++; },
  ));
}

const SRC = fs.readFileSync(path.join(__dirname, 'leave.js'), 'utf8');
const term = fs.readFileSync(path.join(__dirname, 'term.js'), 'utf8');
const escapeSrc = term.match(/function escapeHtml\(s\) \{[^\n]*\}/)[0];

function load(answers) {
  const calls = [];
  const handlers = {};
  const els = new Map();
  const body = {
    _html: '',
    set innerHTML(v) { this._html = v; els.clear(); },
    get innerHTML() { return this._html; },
    querySelector(sel) {
      const id = sel.startsWith('#') ? sel.slice(1) : null;
      if (!id || !new RegExp(`id="${id}"`).test(this._html)) return null;
      if (!els.has(sel)) els.set(sel, { onclick: null, innerHTML: '', disabled: false, focused: false, focus() { this.focused = true; } });
      return els.get(sel);
    },
  };
  const root = { hidden: true, querySelector: () => body };
  const keys = new Set();   // the document's keydown listeners, as the browser holds them
  const ctx = {
    document: {
      getElementById: (id) => (id === 'leave' ? root : null),
      addEventListener: (t, fn) => { if (t === 'keydown') keys.add(fn); },
      removeEventListener: (t, fn) => { if (t === 'keydown') keys.delete(fn); },
    },
    window: { __TAURI__: { event: { listen: (name, fn) => { handlers[name] = fn; } } } },
  };
  ctx.inv = async (cmd, args) => {
    calls.push({ cmd, args });
    const a = (answers || {})[cmd];
    if (a instanceof Error) throw a.message;
    return a;
  };
  vm.createContext(ctx);
  vm.runInContext(escapeSrc, ctx);
  vm.runInContext(SRC, ctx);
  const emit = (payload) => handlers.leave({ payload });
  const ask = (payload) => handlers['close-confirm']({ payload });
  const key = (k) => { const ev = { key: k, prevented: false, preventDefault() { this.prevented = true; } }; [...keys].forEach((fn) => fn(ev)); return ev; };
  const text = () => body.innerHTML + [...els.values()].map((e) => e.innerHTML).join('');
  return { root, body, calls, emit, ask, key, keys, els, text, listening: () => typeof handlers.leave === 'function', asking: () => typeof handlers['close-confirm'] === 'function' };
}

console.log('ui/leave');

test('nothing shows until the close has something to say', () => {
  const r = load();
  assert.ok(r.listening(), 'leave.js does not listen for the leave event');
  assert.strictEqual(r.root.hidden, true);
});

test('a second close with no panel up shows nothing: an ordinary close has no screen', () => {
  const r = load();
  r.emit({ phase: 'busy' });
  assert.strictEqual(r.root.hidden, true);
});

// D758: the stick half is removed. An older build's stick phases show nothing, and no result offers a Close button
// (its command, leave_exit, is gone from Rust).
test("the stick's save screen and its result are gone: 'saving' and 'use-button' show nothing, and a result has no Close button", () => {
  const r = load();
  r.emit({ phase: 'saving', folder: 'the-stick-folder' });
  r.emit({ phase: 'use-button' });
  assert.deepStrictEqual([r.root.hidden, r.body.innerHTML], [true, '']);
  r.emit({ phase: 'result', result: { outcome: 'DONE', stick: 'the-stick-folder' }, can_exit: true });
  assert.deepStrictEqual([r.body.querySelector('#leave-close'), /unplug|the-stick-folder/.test(r.text())], [null, false], r.text());
});

test('a second close after [Close] in the question says Consonance is already closing', async () => {
  const r = load();
  r.ask({ working: [{ label: 'pane E', gate: 'Working' }] });
  await r.body.querySelector('#closeconfirm-close').onclick();
  r.emit({ phase: 'busy' });
  assert.ok(/already closing/.test(r.text()) && !/save/i.test(r.text()), r.text());
});

// ── D134 (pane E): THE PUBLISH OUTCOME, beside the stick result. The contract is A's `publish_outcome` in main.rs (D133):
// { outcome: PUBLISHED {branch, from, to} | UNCHANGED {at} | CLOSED | REFUSED {code} | TIMED_OUT | FAILED, text }, or null
// on the unattended path. REFUSED's text is close.js's output verbatim, so a divergence refusal is recognised by its
// words; the file and row count are named only when the text carries them (see the hand-back §2 for why it may not).
const PUB_REFUSED_TEXT = "consonance close · D · <data> -> <state>\n\nNOT CLOSED — the state set was not prepared: REFUSED_DIVERGED\n  state-sync exited 1\n  Nothing was published.";
const DIVERGED_WITH_FILES = PUB_REFUSED_TEXT + "\nDIVERGED — 1 travelling append-only file(s) in the state tree hold rows this machine's copy lacks.\n  lap.jsonl  37 row(s) only in the state copy (the first at its line 1204)";
const publishedAt = (publish) => { const r = load(); r.emit({ phase: 'result', publish }); return r.text(); };

test('PUBLISHED: the CLOSED line names the branch and the sha moved from → to', () => {
  const t = publishedAt({ outcome: 'PUBLISHED', branch: 'main', from: '9486b30', to: '1a2b3c4', text: 'published: main 1a2b3c4 -> origin (was 9486b30)' });
  assert.ok(/CLOSED/.test(t) && !/NOT CLOSED/.test(t) && /9486b30[\s\S]*→[\s\S]*1a2b3c4/.test(t) && t.includes('main'), t);
});

test('REFUSED: NOT CLOSED, with close.js\'s own words shown', () => {
  const t = publishedAt({ outcome: 'REFUSED', code: 1, text: 'NOT CLOSED — the destination is not confirmed private: x reads unknown' });
  assert.ok(/NOT CLOSED/.test(t) && t.includes('not confirmed private'), t);
});

// The three below read the WINDOW'S OWN words, outside the verbatim <pre>: close.js's text carries "NOT CLOSED", the file
// and the count itself, so a test reading the whole screen passes even when the window says none of it (D134 mutants).
const own = (t) => t.replace(/<pre[\s\S]*?<\/pre>/g, '');

test('REFUSED_DIVERGED: says in plain words this machine lacks rows the saved state has, and to union first', () => {
  const t = own(publishedAt({ outcome: 'REFUSED', code: 1, text: PUB_REFUSED_TEXT }));
  assert.ok(/NOT CLOSED/.test(t) && /lacks rows/.test(t) && /Union those rows into this machine first/.test(t), t);
});

test('REFUSED_DIVERGED: names the file and the row count when the outcome carries them', () => {
  const t = own(publishedAt({ outcome: 'REFUSED', code: 1, text: DIVERGED_WITH_FILES }));
  assert.ok(/lap\.jsonl[^<]*<\/code>: 37 row\(s\) this machine does not have/.test(t), t);
});

test('REFUSED: the window itself says NOT CLOSED, even when close.js\'s text does not', () => {
  const t = own(publishedAt({ outcome: 'REFUSED', code: 1, text: 'the push failed, so this machine\'s state is not on the remote' }));
  assert.ok(/NOT CLOSED/.test(t) && !/state is published/.test(t), t);
});

test('REFUSED_DIVERGED without files in the text: says where the list is, and invents no count', () => {
  const t = publishedAt({ outcome: 'REFUSED', code: 1, text: PUB_REFUSED_TEXT });
  assert.ok(/state-sync\.push\.json/.test(t) && !/\d+ row\(s\)/.test(t), t);
});

test('an ordinary refusal is not described as a divergence', () => {
  const t = publishedAt({ outcome: 'REFUSED', code: 1, text: 'NOT CLOSED — the push failed, so this machine\'s state is not on the remote' });
  assert.ok(!/lacks rows/.test(t) && !/union/i.test(t), t);
});

for (const [outcome, word] of [['TIMED_OUT', /did not finish/], ['FAILED', /could not run/]]) {
  test(`${outcome}: NOT CLOSED, never a success line`, () => {
    const t = publishedAt({ outcome, text: 'close.js said something' });
    assert.ok(/NOT CLOSED/.test(t) && word.test(t) && !/state published/.test(t), t);
  });
}

test('UNCHANGED: says nothing new was published and names the sha the remote already holds', () => {
  const t = publishedAt({ outcome: 'UNCHANGED', at: '79e3c01', text: 'nothing to publish: the remote is already at 79e3c01' });
  assert.ok(/nothing new/.test(t) && t.includes('79e3c01') && !/NOT CLOSED/.test(t), t);
});

test('an outcome the window does not know is shown as unknown, never as success', () => {
  const t = publishedAt({ outcome: 'SOMETHING_NEW', text: 'x' });
  assert.ok(/SOMETHING_NEW/.test(t) && !/state published/.test(t) && !/^[\s\S]*<h3>CLOSED/.test(t), t);
});

test('publish null (the unattended path) renders nothing new', () => {
  assert.strictEqual(publishedAt(null), publishedAt(undefined));
  assert.ok(!/CLOSED|publish/i.test(publishedAt(null)), publishedAt(null));
});

test('the publish field ABSENT renders exactly what the window rendered before D134', () => {
  const r = load();
  r.emit({ phase: 'result' });
  assert.ok(!/CLOSED|publish/i.test(r.text()), r.text());
});

// D758: was 'while publishing: the stick result stays, …'. The stick result is removed, so that clause is dropped; the rest stands.
test('while publishing: the publish is said to be running, and there is no Close button', () => {
  const r = load();
  r.emit({ phase: 'publishing' });
  const t = r.text();
  assert.deepStrictEqual([/[Pp]ublishing/.test(t), r.body.querySelector('#leave-close')], [true, null]);
});

test('publish text is escaped, never markup', () => {
  const t = publishedAt({ outcome: 'REFUSED', code: 1, text: '<img src=x onerror=alert(1)>' });
  assert.ok(!/<img/.test(t), t);
});

// ---- D317 part 2: the window's X asks before ending working seats (plan: exo_memory/loop/plan_close_confirm_2026-10-13.md) ----
// Contract: event `close-confirm` { working: [{ label, gate }] }; command `leave_confirmed` (B's Rust). [Keep working] is the
// default and what Escape does: it hides the question and invokes nothing.
const WORKING = { working: [{ label: 'pane E', gate: 'Working' }, { label: 'the librarian', gate: 'Unstamped' }] };

test('the X question is listened for', () => {
  assert.ok(load().asking(), 'leave.js does not listen for close-confirm');
});

test('the question shows, counts the working seats and names each one', () => {
  const r = load();
  r.ask(WORKING);
  const t = r.text();
  assert.deepStrictEqual([r.root.hidden, /2 seats are working/.test(t), t.includes('pane E'), t.includes('the librarian'), /Close Consonance and end them\?/.test(t)],
    [false, true, true, true, true], t);
});

test('one working seat reads as one seat', () => {
  const r = load();
  r.ask({ working: [{ label: 'pane B', gate: 'Working' }] });
  assert.ok(/1 seat is working: pane B/.test(r.text()), r.text());
});

test('[Keep working] is focused when the question shows', () => {
  const r = load();
  r.ask(WORKING);
  assert.strictEqual(r.body.querySelector('#closeconfirm-keep').focused, true);
});

test('[Keep working] hides the question and invokes nothing', async () => {
  const r = load();
  r.ask(WORKING);
  await r.body.querySelector('#closeconfirm-keep').onclick();
  assert.deepStrictEqual([r.root.hidden, r.calls, r.keys.size], [true, [], 0]);
});

test('Escape hides the question and invokes nothing', () => {
  const r = load();
  r.ask(WORKING);
  const ev = r.key('Escape');
  assert.deepStrictEqual([r.root.hidden, r.calls, ev.prevented, r.keys.size], [true, [], true, 0]);
});

test('any other key does nothing to the question', () => {
  const r = load();
  r.ask(WORKING);
  r.key('Enter');
  assert.deepStrictEqual([r.root.hidden, r.calls], [false, []]);
});

test('[Close] invokes leave_confirmed exactly once', async () => {
  const r = load();
  r.ask(WORKING);
  await r.body.querySelector('#closeconfirm-close').onclick();
  assert.deepStrictEqual(r.calls, [{ cmd: 'leave_confirmed', args: undefined }]);
});

test('a double-click on [Close] invokes leave_confirmed once', async () => {
  const r = load();
  r.ask(WORKING);
  const b = r.body.querySelector('#closeconfirm-close');
  await Promise.all([b.onclick(), b.onclick()]);
  assert.deepStrictEqual(r.calls.map((c) => c.cmd), ['leave_confirmed']);
});

test('after [Close], Escape no longer hides anything: the Leave has started', async () => {
  const r = load();
  r.ask(WORKING);
  await r.body.querySelector('#closeconfirm-close').onclick();
  r.key('Escape');
  assert.deepStrictEqual([r.root.hidden, r.keys.size], [false, 0]);
});

test('a refused leave_confirmed says why and lets [Close] be pressed again', async () => {
  const r = load({ leave_confirmed: new Error('the leave is already running') });
  r.ask(WORKING);
  const b = r.body.querySelector('#closeconfirm-close');
  await b.onclick();
  await b.onclick();
  assert.deepStrictEqual([/already running/.test(r.text()), r.calls.length], [true, 2], r.text());
});

// D758: this row and the two below used the stick's save screen as "a Leave screen"; it is removed, so they use the
// publish screen, the one Leave screen left. Their rule is unchanged.
test('the Leave screens take over the panel from the question', async () => {
  const r = load();
  r.ask(WORKING);
  await r.body.querySelector('#closeconfirm-close').onclick();
  r.emit({ phase: 'publishing' });
  assert.ok(/Publishing this machine/.test(r.text()) && !/seats are working/.test(r.body.innerHTML), r.body.innerHTML);
});

test('a Leave screen that arrives while the question is up cannot be taken away by Escape', () => {
  const r = load();
  r.ask(WORKING);
  r.emit({ phase: 'publishing' });
  r.key('Escape');
  assert.deepStrictEqual([r.root.hidden, /Publishing this machine/.test(r.text()), r.keys.size], [false, true, 0]);
});

test('a question while a Leave screen shows is ignored', () => {
  const r = load();
  r.emit({ phase: 'publishing' });
  r.ask(WORKING);
  assert.ok(/Publishing this machine/.test(r.text()) && !/seats are working/.test(r.text()), r.text());
});

// D317 amendment (the chair, 14:21; B's hand-back :33-41): the contract has no dismiss signal, so B's guard holds a repeat X
// for 2 s only and a later X sends close-confirm again. Was: a second question was ignored, and its list could go stale.
// Now it refreshes the one question in place. (This test replaces 'a second question while the first is up shows one
// question, with one Escape listener', whose rule changed.)
test('a second question while the first is up refreshes it in place: the second list, one question, one Escape listener', () => {
  const r = load();
  r.ask(WORKING);
  r.ask({ working: [{ label: 'pane B', gate: 'Working' }] });
  const t = r.text();
  assert.deepStrictEqual([/1 seat is working: pane B/.test(t), t.includes('pane E'), t.includes('the librarian'), (t.match(/working:/g) || []).length, r.keys.size],
    [true, false, false, 1, 1], t);
  const ev = r.key('Escape');
  assert.deepStrictEqual([r.root.hidden, r.calls, ev.prevented, r.keys.size], [true, [], true, 0]);
});

test('a refresh keeps the focus on [Keep working]', () => {
  const r = load();
  r.ask(WORKING);
  const keep = r.body.querySelector('#closeconfirm-keep');
  keep.focused = false;
  r.ask({ working: [{ label: 'pane B', gate: 'Working' }] });
  assert.strictEqual(r.body.querySelector('#closeconfirm-keep').focused, true);
});

test('a refresh does not reset a [Close] already in flight', () => {
  const r = load({ leave_confirmed: new Promise(() => {}) });   // the Leave is starting and has not answered yet
  r.ask(WORKING);
  r.body.querySelector('#closeconfirm-close').onclick();
  r.ask({ working: [{ label: 'pane B', gate: 'Working' }] });
  r.body.querySelector('#closeconfirm-close').onclick();
  assert.deepStrictEqual([r.calls.map((c) => c.cmd), /Ending the seats/.test(r.text())], [['leave_confirmed'], true], r.text());
});

test('an empty or malformed list still asks, and never closes by itself', () => {
  for (const p of [{ working: [] }, {}, null, { working: 'x' }]) {
    const r = load();
    r.ask(p);
    assert.deepStrictEqual([r.root.hidden, /Close Consonance/.test(r.text()), r.calls], [false, true, []], JSON.stringify(p));
  }
});

test('seat labels are escaped, never markup', () => {
  const r = load();
  r.ask({ working: [{ label: '<img src=x onerror=alert(1)>', gate: '<b>x</b>' }] });
  assert.ok(!/<img|<b>x/.test(r.text()), r.text());   // r.text(): the question is written into its own elements (the refresh)
});

// L221 R2 (B): a "Compact warm seats" run with seats to go asks first, even with no seat working, and [Close] is today's Leave.
test('a compaction run with seats to go asks "Compacting is still running (3 seats to go). Close anyway?"', () => {
  const r = load();
  r.ask({ working: [], compacting: 3 });
  assert.ok(r.text().includes('Compacting is still running (3 seats to go). Close anyway?'), r.text());
});

test('one seat to go is said in the singular, and the working seats are still listed', () => {
  const r = load();
  r.ask({ working: [{ label: 'chair', gate: 'working' }], compacting: 1 });
  assert.deepStrictEqual([r.text().includes('(1 seat to go)'), r.text().includes('chair: working')], [true, true], r.text());
});

test('[Close] during a compaction run invokes leave_confirmed once, and [Keep working] invokes nothing', async () => {
  const r = load();
  r.ask({ working: [], compacting: 2 });
  r.els.get('#closeconfirm-keep').onclick();
  assert.deepStrictEqual([r.root.hidden, r.calls], [true, []]);
  r.ask({ working: [], compacting: 2 });
  await r.els.get('#closeconfirm-close').onclick();
  assert.deepStrictEqual(r.calls.map((c) => c.cmd), ['leave_confirmed']);
});

// A's read of L221, line (b), ruled 13:28Z: a run in flight whose seats to go could not be read (Rust sends null) still asks, and says so.
test('a run in flight whose count could not be read asks, and says the count is unknown', () => {
  const r = load();
  r.ask({ working: [], compacting: null });
  assert.ok(r.text().includes('Compacting is still running (how many seats are left could not be read). Close anyway?'), r.text());
});

test('waiting messages alone ask, by seat and by count', () => {
  const r = load();
  r.ask({ working: [], compacting: 0, waiting: [{ label: 'C', count: 2 }, { label: 'Main', count: 1 }] });
  const t = r.text();
  assert.ok(t.includes('3 messages are waiting: 2 for C, 1 for Main. Close Consonance anyway?') && !/seats may be working/.test(t), t);
});

test('one waiting message reads as one message', () => {
  const r = load();
  r.ask({ working: [], compacting: 0, waiting: [{ label: 'C', count: 1 }] });
  assert.ok(r.text().includes('1 message is waiting: 1 for C.'), r.text());
});

test('with a seat working too, the seat is the question and the messages are in its list', () => {
  const r = load();
  r.ask({ working: [{ label: 'pane B', gate: 'working' }], compacting: 0, waiting: [{ label: 'C', count: 2 }] });
  const list = r.body.querySelector('#closeconfirm-list').innerHTML;
  assert.deepStrictEqual([/1 seat is working: pane B/.test(r.text()), list.includes('<li>C: 2 messages waiting</li>')], [true, true], r.text());
});

test('messages that could not be read are said to be unread', () => {
  const alone = load();
  alone.ask({ working: [], compacting: 0, waiting: null });
  const beside = load();
  beside.ask({ working: [{ label: 'pane B', gate: 'working' }], compacting: 0, waiting: null });
  for (const r of [alone, beside]) assert.ok(/[Ww]hether messages are waiting could not be read/.test(r.text()), r.text());
});

test('a waiting seat name is shown as text, never as markup', () => {
  const r = load();
  r.ask({ working: [], compacting: 0, waiting: [{ label: '<img src=x>', count: 1 }] });
  assert.ok(!r.text().includes('<img') && r.text().includes('&lt;img'), r.text());
});

test('the page tells the app which question it shows, once it is on screen', () => {
  const r = load();
  r.ask({ ...WORKING, ask: 4 });
  r.ask({ ...WORKING, ask: 5 });
  assert.deepStrictEqual(r.calls.map((c) => [c.cmd, c.args && c.args.ask]), [['close_confirm_shown', 4], ['close_confirm_shown', 5]]);
});

test('a question that is not drawn is not reported as shown', () => {
  const r = load();
  r.emit({ phase: 'publishing' });
  r.ask({ ...WORKING, ask: 4 });
  assert.deepStrictEqual(r.calls, []);
});

test('a refused report leaves the question up and usable', async () => {
  const r = load({ close_confirm_shown: new Error('no such command') });
  r.ask({ ...WORKING, ask: 4 });
  await new Promise((done) => setTimeout(done, 0));
  await r.body.querySelector('#closeconfirm-keep').onclick();
  assert.strictEqual(r.root.hidden, true);
});

Promise.all(pending).then(() => {
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
});

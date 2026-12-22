// pane-buttons.test.js — run with: node pane-buttons.test.js (the js-suite finds it by name).
//
// Four controls on the panes do what they say: the role chip, ✕ with the wake button after it, Convene, and a page reload (F5).
// This loads the REAL term.js, whole, over a small page and a made-up app. The app outlives the page, as the real one does: a
// reload throws the page away and loads term.js again over the same seats. It refuses what main.rs refuses, in its words.
'use strict';
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const TERM = fs.readFileSync(path.join(__dirname, 'term.js'), 'utf8');
let pass = 0, fail = 0;
const queue = [];
const t = (name, fn) => queue.push([name, fn]);

/** An element: classes, text, children, and enough of innerHTML that a class written there can be found again. */
class El {
  constructor(cls = '') { this.names = new Set(cls.split(' ').filter(Boolean)); this.kids = []; this.dataset = {}; this.style = {}; this.on = {}; this.textContent = ''; this.value = ''; this.disabled = false; }
  get className() { return [...this.names].join(' '); }
  set className(v) { this.names = new Set(String(v).split(' ').filter(Boolean)); }
  get classList() { const n = this.names; return { add: (c) => n.add(c), remove: (c) => n.delete(c), contains: (c) => n.has(c), toggle: (c, on = !n.has(c)) => { on ? n.add(c) : n.delete(c); } }; }
  set innerHTML(h) { this.kids = [...String(h).matchAll(/<\w+ class="([^"]*)"(?: title="([^"]*)")?[^>]*>([^<]*)/g)].map((m) => Object.assign(new El(m[1]), { title: m[2] || '', textContent: m[3], parent: this })); }
  get childNodes() { return this.kids; }
  get firstChild() { return this.kids[0]; }
  appendChild(k) { k.parent = this; this.kids.push(k); return k; }
  insertBefore(k) { return this.appendChild(k); }
  removeChild(k) { this.kids = this.kids.filter((x) => x !== k); }
  remove() { if (this.parent) this.parent.removeChild(this); }
  querySelector(sel) { const c = sel.replace(/^\./, ''); for (const k of this.kids) { if (k.names.has(c)) return k; const d = k.querySelector(sel); if (d) return d; } return null; }
  querySelectorAll() { return []; }
  addEventListener(type, f) { (this.on[type] ||= []).push(f); }
  getAttribute() { return null; } setAttribute() {} focus() {} closest() { return null; }
}

const SEATS = {
  main: { spawn: 'spawn_main', pane: 'main-0000', cwd: 'C:/i/main', words: 'the Main instance is already awake', button: 'wakemain', box: 'mainpane' },
  librarian: { spawn: 'spawn_librarian', pane: 'lib-00000', cwd: 'C:/i/librarian', words: 'the Librarian is already awake', button: 'wakelibrarian', box: 'librarianpane' },
  harmonia: { spawn: 'spawn_harmonia', pane: 'harm-0000', cwd: 'C:/i/harmonia', words: 'Harmonia is already awake', button: 'wakeharmonia', box: 'harmoniapane' },
  third_place: { spawn: 'spawn_third_place', pane: 'third-000', cwd: 'C:/i/third', words: 'the Third Place is already open', button: 'wakethirdplace', box: 'thirdplacepane' },
};
const CLOSABLE = ['librarian', 'harmonia', 'third_place'];

/** The app: what runs behind the page. */
function makeApp({ kept = [] } = {}) {
  const app = { unread: new Set(), running: new Set(), readers: {}, roles: {}, calls: [], kept: [...kept], history: {} };
  const reads = (pane) => { app.readers[pane] = (app.readers[pane] || 0) + 1; };   // one per spawn; it outlives the pane while the transcript is on disk
  app.invoke = async (cmd, a = {}) => {
    app.calls.push([cmd, a]);
    const seat = Object.entries(SEATS).find(([, s]) => s.spawn === cmd);
    if (seat) {
      const [role, s] = seat;
      if (app.running.has(s.pane)) throw s.words;
      app.running.add(s.pane); reads(s.pane); app.roles[s.pane] = role;
      return { pane: s.pane, cwd: s.cwd, role };
    }
    switch (cmd) {
      case 'list_kept_panes': return app.kept.map((k) => ({ ...k }));
      case 'resume_pane': if (app.running.has(a.pane)) throw 'pane already running'; app.running.add(a.pane); reads(a.pane); return { pane: a.pane, cwd: a.cwd, role: a.cwd.includes('sibling') ? 'committee' : 'human' };
      case 'pty_kill': app.running.delete(a.pane); if (app.unread.has(a.pane)) { app.readers[a.pane] = 0; app.unread.delete(a.pane); } return null;
      case 'pty_reopen': app.running.add(a.pane); return true;
      case 'set_pane_kept': app.kept = app.kept.filter((k) => k.pane !== a.pane); return null;
      case 'set_pane_role': app.roles[a.pane] = a.role; return null;
      case 'pane_letters': return {};
      case 'pane_scrollback': if (app.slowHistory) for (let i = 0; i < 6; i++) await new Promise((r) => setImmediate(r)); return app.history[a.pane] || '';
      case 'pty_resize': if (app.redraws) app.emit('pty-output', { pane: a.pane, data: Buffer.from(app.redraws) }); return null;
      case 'wake_all_at_launch': return !!app.wakeAll;
      case 'get_board': return [];
      default: return null;
    }
  };
  app.of = (cmd) => app.calls.filter(([c]) => c === cmd).map(([, a]) => a);
  return app;
}

const settle = async () => { for (let i = 0; i < 40; i++) await new Promise((r) => setImmediate(r)); };

/** One page load over `app`. `store` is the tab's sessionStorage; `type` is how the browser says the page came. */
async function load(app, { store = new Map(), type = 'navigate', noStore = false, ready = settle } = {}) {
  const ids = {}, listeners = {}, win = {}, asked = [], held = [];
  app.emit = (event, payload) => listeners[event] && listeners[event]({ payload });
  const byId = (id) => (ids[id] ||= new El());
  class Terminal {
    constructor(options) { this.options = options; this.rows = 24; this.cols = 80; this.text = ''; this.buffer = { active: { length: 0, baseY: 0, getLine: () => null } }; }
    write(d, cb) { this.text += typeof d === 'string' ? d : Buffer.from(d).toString(); if (cb) cb(); }
    loadAddon() {} open() {} onKey() {} onData() {} onSelectionChange() {} attachCustomKeyEventHandler() {} focus() {} dispose() {} hasSelection() { return false; } getSelection() { return ''; } scrollToLine() {} scrollToBottom() {} reset() { this.text = ''; }
  }
  const document = { getElementById: byId, querySelector: () => null, querySelectorAll: () => [], createElement: () => new El(), addEventListener() {} };
  const window = { innerHeight: 700, addEventListener: (k, f) => { (win[k] ||= []).push(f); },
    __TAURI__: { core: { invoke: app.invoke }, event: { listen: (k, f) => { listeners[k] = f; } }, dialog: { ask: async (words) => { asked.push(words); return true; } } } };
  const ctx = { window, document, Terminal, FitAddon: { FitAddon: class { fit() {} } }, console, Uint8Array,
    setTimeout: (f, ms) => (ms >= 60000 ? held.push(f) : setImmediate(f)), clearTimeout() {},   // a wait of minutes ends when the test says so
    performance: { getEntriesByType: (k) => (k === 'navigation' ? [{ type }] : []) },
    sessionStorage: noStore ? { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); }, removeItem() { throw new Error('denied'); } }
      : { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) } };
  vm.createContext(ctx);
  vm.runInContext(TERM, ctx, { filename: 'term.js' });
  await ready();
  const panes = vm.runInContext('panes', ctx);
  const page = {
    panes, asked, listeners, ctx,
    label: (role) => byId(SEATS[role].button).textContent,
    status: () => byId('status').textContent,
    click: async (id) => { const b = byId(id); assert.ok(!b.disabled, `${id} is disabled ("${b.textContent}")`); b.onclick({}); await settle(); },
    wake: (role) => page.click(SEATS[role].button),
    press: async (pane, cls) => { const e = panes.get(pane).el.querySelector(cls); if (e.onclick) e.onclick(); await settle(); },
    chip: (pane) => panes.get(pane).el.querySelector('.prole'),
    /** F5: the page goes away and is loaded again; the app behind it does not notice. */
    reload: async (o = {}) => { for (const f of win.pagehide || []) f({}); const calls = app.calls.length; const next = await load(app, { store, type: 'reload', noStore, ...o }); next.calls = app.calls.slice(calls); return next; },
    inBox: (id) => byId(id).kids.length,
    takeHeld: () => held.splice(0),
    minutesPass: async () => { for (const f of held.splice(0)) f(); await settle(); },
  };
  return page;
}
const KEPT = [{ pane: 'pane-a', cwd: 'C:/i/sibling-a', label: 'a' }, { pane: 'pane-b', cwd: 'C:/i/sibling-b', label: 'b' }, { pane: 'pane-r', cwd: 'C:/rooms/r', label: 'room' }];

// ── the role chip ──
for (const role of Object.keys(SEATS)) {
  t(`the role chip leaves ${role} as it is, on the screen and in the app`, async () => {
    const app = makeApp(), page = await load(app), { pane } = SEATS[role];
    await page.wake(role);
    await page.press(pane, '.prole');
    page.ctx.toggleRole(pane);   // anything can call it, not only the chip
    await settle();
    assert.deepStrictEqual(app.of('set_pane_role'), []);
    assert.strictEqual(page.panes.get(pane).role, role);
    assert.strictEqual(page.chip(pane).textContent, role);
    assert.doesNotMatch(page.chip(pane).title, /click/, 'the chip offers a click that does nothing');
  });
}
t('POSITIVE CONTROL: the chip still turns a builder into human and back', async () => {
  const app = makeApp({ kept: KEPT }), page = await load(app);
  await page.press('pane-a', '.prole');
  await page.press('pane-a', '.prole');
  assert.deepStrictEqual(app.of('set_pane_role').map((a) => a.role), ['human', 'committee']);
});

// ── ✕, then the wake button ──
for (const role of CLOSABLE) {
  t(`✕ on ${role}, then its wake button: the seat is open again, with one transcript reader`, async () => {
    const app = makeApp(), page = await load(app), s = SEATS[role];
    await page.wake(role);
    await page.press(s.pane, '.pclose');
    assert.ok(!app.running.has(s.pane) && !page.panes.has(s.pane), 'the ✕ did not close it');
    await page.wake(role);
    assert.ok(app.running.has(s.pane), 'the app did not start it again');
    assert.strictEqual(page.inBox(s.box), 1, 'no pane in its tab');
    assert.strictEqual(page.panes.get(s.pane).role, role);
    // a second reader would post and count every turn of the seat twice
    assert.strictEqual(app.readers[s.pane], 1, app.readers[s.pane] + ' transcript readers');
  });
}
t('✕ and wake work a second time too', async () => {
  const app = makeApp(), page = await load(app), s = SEATS.librarian;
  await page.wake('librarian');
  for (let i = 0; i < 2; i++) { await page.press(s.pane, '.pclose'); await page.wake('librarian'); }
  assert.ok(app.running.has(s.pane) && page.panes.has(s.pane));
  assert.strictEqual(app.readers[s.pane], 1);
});
for (const f5 of [false, true]) {
  t(`a seat that went fresh and has said nothing since has lost its reader when it is closed: its wake button starts one${f5 ? ', also after F5' : ''}`, async () => {
    const app = makeApp(), s = SEATS.harmonia;
    let page = await load(app);
    await page.wake('harmonia');
    app.unread.add(s.pane);   // its transcript was set aside a while ago: main.rs ends the reader once the pane is closed too
    page.listeners['pane-reopened']({ payload: { pane: s.pane, resume: false } });
    if (f5) page = await page.reload();
    await page.press(s.pane, '.pclose');
    await page.wake('harmonia');
    assert.ok(app.running.has(s.pane) && page.panes.has(s.pane));
    assert.strictEqual(app.readers[s.pane], 1);
  });
}
t('a seat that went fresh and has spoken since keeps its reader: its wake button starts no second one', async () => {
  const app = makeApp(), page = await load(app), s = SEATS.harmonia;
  await page.wake('harmonia');
  page.listeners['pane-reopened']({ payload: { pane: s.pane, resume: false } });
  page.listeners.turn({ payload: { pane: s.pane, role: 'assistant', text: 'hello' } });
  await page.press(s.pane, '.pclose');
  await page.wake('harmonia');
  assert.strictEqual(app.readers[s.pane], 1);
});
t('a seat that cannot be opened again leaves its button ready for another try', async () => {
  const app = makeApp(), page = await load(app), s = SEATS.harmonia, real = app.invoke;
  await page.wake('harmonia');
  await page.press(s.pane, '.pclose');
  page.ctx.window.__TAURI__.core.invoke = async (cmd, a) => { if (cmd === 'pty_reopen') throw 'no pty'; return real(cmd, a); };
  await page.wake('harmonia');
  assert.match(page.status(), /no pty/);
  page.ctx.window.__TAURI__.core.invoke = real;
  await page.wake('harmonia');
  assert.ok(app.running.has(s.pane) && page.panes.has(s.pane));
  assert.strictEqual(app.readers[s.pane], 1, 'the second try went through the spawn command');
});
t('the question before ✕ on a seat does not say its log is dropped: the app keeps it', async () => {
  const app = makeApp({ kept: KEPT }), page = await load(app);
  await page.wake('librarian');
  await page.press(SEATS.librarian.pane, '.pclose');
  await page.press('pane-a', '.pclose');
  assert.doesNotMatch(page.asked[0], /dropped/);
  assert.match(page.asked[1], /dropped/, 'a builder\'s question changed');
});

// ── Convene ──
const pasted = (app) => [...new Set(app.of('pty_write').map((a) => a.pane))].sort();
async function everyone() {
  const app = makeApp({ kept: KEPT }), page = await load(app);
  for (const role of Object.keys(SEATS)) await page.wake(role);
  return { app, page };
}
t('Convene writes to the builders and to nobody else', async () => {
  const { app, page } = await everyone();
  page.ctx.setFocus('main-0000');
  await page.click('convene');
  page.ctx.document.getElementById('convtext').value = 'a question';
  await page.click('convsend');
  assert.deepStrictEqual(pasted(app), ['pane-a', 'pane-b']);
});
t('a builder in focus is not written to; the other one is', async () => {
  const { app, page } = await everyone();
  page.ctx.setFocus('pane-a');
  page.ctx.document.getElementById('convtext').value = 'a question';
  await page.click('convsend');
  assert.deepStrictEqual(pasted(app), ['pane-b']);
});
t('Convene is off when there is no builder to ask, and on again once there is one', async () => {
  const app = makeApp({ kept: KEPT.slice(0, 1) }), page = await load(app), button = page.ctx.document.getElementById('convene');
  await page.wake('main'); await page.wake('librarian');
  page.ctx.setFocus('pane-a');
  assert.strictEqual(button.disabled, true, 'only seats are left to ask');
  page.ctx.setFocus('main-0000');
  assert.strictEqual(button.disabled, false);
  await page.press('pane-a', '.prole');           // the builder becomes human
  assert.strictEqual(button.disabled, true, 'the button did not follow the role');
});

// ── a convene that is running ──
const THREE = ['a', 'b', 'c'].map((x) => ({ pane: 'pane-' + x, cwd: 'C:/i/sibling-' + x, label: x }));
/** A pane's screen with `typed` in its input box ('' is an empty box). */
function box(page, pane, typed = '') {
  const rows = ['─'.repeat(40), '❯ ' + typed, '─'.repeat(40)];
  const { term } = page.panes.get(pane);
  term.rows = rows.length;
  term.buffer.active = { length: rows.length, baseY: 0, getLine: (y) => rows[y] && { length: rows[y].length, getCell: (x) => ({ getWidth: () => 1, getChars: () => rows[y][x], isFgDefault: () => true }) } };
}
async function convening(builders, { occupied, send = true } = {}) {
  const app = makeApp({ kept: THREE.slice(0, builders) }), page = await load(app);
  await page.wake('main');
  for (const { pane } of app.kept) box(page, pane, pane === occupied ? 'his own words' : '');
  page.ctx.setFocus('main-0000');
  page.ctx.document.getElementById('convtext').value = 'a question';
  if (send) await page.click('convsend');
  const turn = async (pane, role, text) => { page.listeners.turn({ payload: { pane, role, text } }); await settle(); };
  /** The question comes up in the builder's transcript, as it does when the builder gets to it. */
  const reaches = (pane) => turn(pane, 'user', app.of('pty_write').filter((a) => a.pane === pane).map((a) => a.data).find((d) => d.includes('FOCUS THREAD')).replace(/\x1b\[20[01]~/g, ''));
  const says = async (pane) => { await reaches(pane); await turn(pane, 'assistant', pane + ' says'); };
  const ends = async (pane) => { page.listeners['pty-exit']({ payload: pane }); await settle(); };
  const formed = () => app.of('committee_form').map((a) => Array.from(a.contributions, (c) => c.who));
  const glows = (pane) => page.panes.get(pane).el.classList.contains('convening');
  return { app, page, turn, reaches, says, ends, formed, glows };
}
t('a convene finishes with the answers it has when the last builder still answering is closed', async () => {
  const { page, says, formed } = await convening(2);
  await says('pane-a');
  await page.press('pane-b', '.pclose');
  assert.deepStrictEqual(formed(), [['pane-a']]);
});
t('a convene finishes with the answers it has when the last builder still answering ends', async () => {
  const { says, ends, formed, glows } = await convening(2);
  await says('pane-a');
  await ends('pane-b');
  assert.deepStrictEqual(formed(), [['pane-a']]);
  assert.strictEqual(glows('pane-b'), false);
});
t('a convene nobody is left to answer ends, and the status says so', async () => {
  const { page, ends, formed } = await convening(2);
  await ends('pane-a');
  await page.press('pane-b', '.pclose');
  assert.match(page.status(), /nobody left to convene/);
  assert.deepStrictEqual(formed(), []);
});
t('an answer counts after its builder closes, and that close does not end the convene while another still answers', async () => {
  const { page, says, ends, formed } = await convening(3);
  await says('pane-a');
  await page.press('pane-a', '.pclose');
  await ends('pane-c');
  assert.deepStrictEqual(formed(), [], 'it finished while pane-b was still answering');
  assert.match(page.status(), /1\/2/);
  await says('pane-b');
  assert.deepStrictEqual(formed(), [['pane-a', 'pane-b']]);
});
t('a builder that ended and was reopened is not waited for again', async () => {
  const { page, says, ends, formed } = await convening(2);
  await ends('pane-b');
  page.listeners['pane-reopened']({ payload: { pane: 'pane-b', resume: true } });
  await says('pane-a');
  assert.deepStrictEqual(formed(), [['pane-a']]);
});
for (const [event, payload] of [['pane-reopened', { pane: 'pane-b', resume: false }], ['pane-exit', { pane: 'pane-b', action: 'reopen_failed' }]]) {
  t(`a builder the app starts again, with no pty-exit told, is not waited for (${event})`, async () => {
    const { page, says, formed } = await convening(2);
    await says('pane-a');
    page.listeners['pane-respawning']({ payload: { pane: 'pane-b' } });
    page.listeners[event]({ payload });
    await settle();
    assert.deepStrictEqual(formed(), [['pane-a']]);
  });
}
t('a builder closed while the question is still being sent is not waited for, and the status does not go back to it', async () => {
  const { page, says, formed } = await convening(2, { send: false });
  page.ctx.broadcast();
  page.ctx.closePane('pane-b');
  await settle();
  assert.match(page.status(), /0\/1/);
  await says('pane-a');
  assert.deepStrictEqual(formed(), [['pane-a']]);
});
t('a builder whose input box had text in it is not waited for, and the status says how many are left', async () => {
  const { page, says, formed, glows } = await convening(2, { occupied: 'pane-b' });
  assert.match(page.status(), /NOT DELIVERED.*0\/1/);
  assert.strictEqual(glows('pane-b'), false);
  await says('pane-a');
  assert.deepStrictEqual(formed(), [['pane-a']]);
});
t('a builder whose program had already ended is not asked', async () => {
  const { app, page, ends } = await convening(2, { send: false });
  await ends('pane-b');
  await page.click('convsend');
  assert.deepStrictEqual(pasted(app), ['pane-a']);
});
t('what a builder says about the job it was already on is not taken as its answer to the convene', async () => {
  const { app, turn, says, formed } = await convening(1);
  await turn('pane-a', 'assistant', 'the old job: 12 tests pass');   // it was mid-job, so the question waits in its queue
  assert.deepStrictEqual(formed(), [], 'the old job\'s words were taken as its answer');
  await says('pane-a');
  assert.deepStrictEqual(app.of('committee_form').map((a) => a.contributions[0].text), ['pane-a says']);
});
t('another message reaching a builder first does not open its answer to the convene', async () => {
  const { turn, says, formed } = await convening(1);
  await turn('pane-a', 'user', 'something else you typed');
  await turn('pane-a', 'assistant', 'an answer to that');
  assert.deepStrictEqual(formed(), []);
  await says('pane-a');
  assert.deepStrictEqual(formed(), [['pane-a']]);
});
t('the question is known when the transcript holds it wrapped and laid out differently', async () => {
  const { app, turn, formed } = await convening(1);
  const sent = app.of('pty_write').map((a) => a.data).find((d) => d.includes('FOCUS THREAD')).replace(/\x1b\[20[01]~/g, '');
  await turn('pane-a', 'user', '<pasted_content id="1">\n' + sent.replace(/\n/g, '\r\n ') + '\n</pasted_content id="1">');
  await turn('pane-a', 'assistant', 'my view');
  assert.deepStrictEqual(formed(), [['pane-a']]);
});
t('a builder that never gets to the question is let go after a while, and the convene ends with the others\' answers', async () => {
  const { page, says, turn, formed, glows } = await convening(2);
  await says('pane-a');
  await turn('pane-b', 'assistant', 'still on the old job');
  assert.deepStrictEqual(formed(), []);
  await page.minutesPass();
  assert.deepStrictEqual([formed(), glows('pane-b')], [[['pane-a']], false]);
});
t('a builder that has the question and is still working on it is waited for, however long', async () => {
  const { page, reaches, turn, formed } = await convening(1);
  await reaches('pane-a');
  await page.minutesPass();
  await turn('pane-a', 'assistant', 'done thinking');
  assert.deepStrictEqual(formed(), [['pane-a']]);
});
t('the wait of an earlier convene does not let a builder go from a later one', async () => {
  const { page, says, formed } = await convening(1);
  await page.ctx.stopWaitingFor('pane-a', 'gone');
  const first = page.takeHeld();
  page.ctx.document.getElementById('convtext').value = 'a question';
  await page.click('convsend');
  for (const f of first) f();
  await says('pane-a');
  assert.deepStrictEqual(formed(), [['pane-a']]);
});
t('the Convene button\'s tooltip says it asks the other builders', () => {
  const tip = /<button id="convene"[^>]*title="([^"]*)"/.exec(fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8'))[1];
  assert.match(tip, /the other builders/);
  assert.doesNotMatch(tip, /other live panes/);
});

// ── the gauges in the header ──
t('the context and groundedness gauges are cleared when a seat starts a new session, and kept when it resumes the same one', async () => {
  const app = makeApp(), page = await load(app), { pane } = SEATS.librarian;
  await page.wake('librarian');
  page.listeners.context({ payload: { pane, ctx: 900000, limit: 1000000 } });
  page.listeners.tether({ payload: { pane, referents: 4, novelty: 0.5 } });
  const gauges = () => ['.pctx', '.ptether'].map((c) => page.panes.get(pane).el.querySelector(c).textContent);
  page.listeners['pane-reopened']({ payload: { pane, resume: true } });
  assert.deepStrictEqual(gauges(), ['ctx 90% · 900k', 'ref 4 · nov 0.50']);
  const ctx = page.panes.get(pane).el.querySelector('.pctx');
  page.listeners['pane-reopened']({ payload: { pane, resume: false } });
  assert.deepStrictEqual(gauges(), ['', '']);
  assert.strictEqual(ctx.className, 'pctx', 'the warning colour stayed');
});

// ── F5 ──
async function reloaded(opts) {
  const { app, page } = await everyone();
  app.history = { 'pane-a': 'what a said\nbefore' };
  if (opts && opts.before) await opts.before(app, page);
  const running = [...app.running].sort();
  return { app, was: page, page: await page.reload(), running };
}
t('F5 brings back every pane, in its tab, under its role and label', async () => {
  const { was, page } = await reloaded();
  const look = (p) => [...p.panes].map(([id, x]) => [id, x.role, x.label, x.cwd, x.kept]).sort();
  assert.strictEqual(page.panes.size, 7);
  assert.deepStrictEqual(look(page), look(was));
  assert.deepStrictEqual(Object.values(SEATS).map((s) => page.inBox(s.box)), [1, 1, 1, 1]);
  assert.strictEqual(page.inBox('panes'), 3);
});
t('F5 starts nothing, stops nothing, and adds no transcript reader', async () => {
  const { app, page, running } = await reloaded();
  assert.deepStrictEqual([...app.running].sort(), running);
  assert.deepStrictEqual(page.calls.filter(([c]) => /^(spawn_|pty_kill|pty_reopen|set_pane_role|set_pane_kept)/.test(c)), []);
  assert.ok(Object.values(app.readers).every((n) => n === 1), JSON.stringify(app.readers));
});
t('F5: each seat\'s button says it is awake, and stays off', async () => {
  const { page } = await reloaded();
  assert.deepStrictEqual(Object.keys(SEATS).map((r) => page.label(r)), ['Main is awake', 'the librarian is awake', 'Harmonia is awake', 'the third place is open']);
});
t('F5: what the seat writes next is on the pane, under what it said before, and nothing calls it a new session', async () => {
  const { page } = await reloaded();
  page.listeners['pty-output']({ payload: { pane: 'pane-a', data: Buffer.from('and after') } });
  const text = page.panes.get('pane-a').term.text;
  assert.match(text, /what a said\r\nbefore[\s\S]*and after$/);
  assert.doesNotMatch(text, /restart|session below is new/);
});
t('F5: the live screen is drawn again, under the history, also when it arrives before the history does', async () => {
  // the console draws its whole screen again on any size it is sent, the same one included
  const { page } = await reloaded({ before: (app) => { app.redraws = 'LIVE SCREEN'; app.slowHistory = true; } });
  const text = page.panes.get('pane-a').term.text;
  assert.strictEqual(text.split('LIVE SCREEN').length - 1, 1, 'drawn ' + (text.split('LIVE SCREEN').length - 1) + ' times');
  assert.ok(text.indexOf('before') >= 0 && text.indexOf('before') < text.indexOf('LIVE SCREEN'), JSON.stringify(text.replace(/(\r\n)+/g, ' ')));
  // a redraw starts at the top of the visible screen: the history's last lines must be above it by then, also in a pane that is fitted
  // to the whole window only later (700 px here, 40 rows)
  const between = text.slice(text.lastIndexOf('──', text.indexOf('LIVE SCREEN')), text.indexOf('LIVE SCREEN'));
  assert.ok(between.split('\r\n').length > 40, 'the redraw would cover the end of the history');
});
t('F5: a pane whose process had ended comes back ended, with its ↻, and its seat\'s button says so', async () => {
  const { page } = await reloaded({ before: async (app, p) => {
    app.history['lib-00000'] = 'what it said';
    p.listeners['pty-exit']({ payload: 'lib-00000' }); p.listeners['pane-exit']({ payload: { pane: 'lib-00000', action: 'exited_again' } });
  } });
  const { el } = page.panes.get('lib-00000');
  assert.ok(el.classList.contains('dead') && el.querySelector('.preopen'), 'it looks alive');
  assert.match(page.label('librarian'), /EXITED/);
  assert.ok(!page.panes.get('pane-a').el.classList.contains('dead'));
  assert.doesNotMatch(page.panes.get('lib-00000').term.text, /goes on below/, 'nothing goes on below an ended session');
});
t('F5 after ✕ on a seat: it stays closed, and its wake button still adds no second reader', async () => {
  const { app, page } = await reloaded({ before: (a, p) => p.press('lib-00000', '.pclose') });
  assert.ok(!page.panes.has('lib-00000'));
  await page.wake('librarian');
  assert.ok(app.running.has('lib-00000') && page.panes.has('lib-00000'));
  assert.strictEqual(app.readers['lib-00000'], 1);
});
t('F5 on an app that wakes every seat at launch wakes none again', async () => {
  const { page } = await reloaded({ before: async (app, p) => { app.wakeAll = true; await p.press('lib-00000', '.pclose'); } });
  assert.deepStrictEqual(page.calls.filter(([c]) => /^spawn_|restart_line/.test(c)), []);
});
t('F5 twice works as once', async () => {
  const { page } = await reloaded();
  assert.strictEqual((await page.reload()).panes.size, 7);
});
for (const [when, stuck, answered] of [['before the first pane is back', 'pane_letters', 0], ['half way through', 'pane_scrollback', 2]]) {
  t(`F5 again while the page is still putting panes back (${when}): none is lost, and a closed seat is still known as closed`, async () => {
    const { app, page } = await everyone(), real = app.invoke;
    await page.press('lib-00000', '.pclose');
    // the first reload never gets past this command
    let left = answered;
    app.invoke = (cmd, a) => (cmd === stuck && left-- <= 0 ? new Promise(() => {}) : real(cmd, a));
    const half = await page.reload();
    assert.ok(half.panes.size < 6, 'precondition: it is not finished, ' + half.panes.size);
    app.invoke = real;
    const last = await half.reload();
    assert.deepStrictEqual([...last.panes.keys()].sort(), ['harm-0000', 'main-0000', 'pane-a', 'pane-b', 'pane-r', 'third-000']);
    await last.wake('librarian');
    assert.strictEqual(app.readers['lib-00000'], 1, 'the closed seat was forgotten');
  });
}
t('F5 with no notes from the page before: the kept panes still come back', async () => {
  const app = makeApp({ kept: KEPT }), page = await load(app, { noStore: true });
  assert.strictEqual(page.panes.size, 3, 'precondition');
  assert.deepStrictEqual([...(await page.reload()).panes.keys()].sort(), ['pane-a', 'pane-b', 'pane-r']);
});
t('F5 while the launch was still resuming: the panes it had not reached are resumed', async () => {
  const app = makeApp({ kept: KEPT.slice(0, 1) }), page = await load(app);
  app.kept = KEPT;
  assert.deepStrictEqual([...(await page.reload()).panes].map(([id, p]) => [id, p.role]).sort(), [['pane-a', 'committee'], ['pane-b', 'committee'], ['pane-r', 'human']]);
});
t('a new launch never puts back panes from notes: nothing runs behind them', async () => {
  const app = makeApp(), store = new Map(), page = await load(app, { store });
  await page.wake('librarian');
  await page.reload();
  const next = await load(makeApp(), { store, type: 'navigate' });
  assert.strictEqual(next.panes.size, 0);
  assert.notStrictEqual(next.label('librarian'), 'the librarian is awake');
});
for (const bad of ['{', 'null', '{"panes":7}', '[]']) {
  t(`notes that cannot be read (${bad}) are no notes, and the page still loads`, async () => {
    const app = makeApp({ kept: KEPT }), store = new Map(), page = await load(app, { store });
    page.ctx.sessionStorage.setItem = (k) => store.set(k, bad);
    assert.strictEqual((await page.reload()).panes.size, 3);
  });
}

(async () => {
  console.log('ui/pane-buttons');
  for (const [name, fn] of queue) {
    try { await fn(); console.log(`  ok   ${name}`); pass++; }
    catch (e) { console.log(`  FAIL ${name}\n       ${String(e.message).split('\n').slice(0, 12).join('\n       ')}`); fail++; }
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();

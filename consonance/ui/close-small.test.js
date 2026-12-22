// close-small.test.js — run with: node close-small.test.js
//
// The Compact panel while a run is thought to be going: its button asks the app again, and the panel can always be hidden.
// This runs the REAL close-small.js, whole, over a small page and a made-up app.
'use strict';
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SRC = fs.readFileSync(path.join(__dirname, 'close-small.js'), 'utf8');
let pass = 0, fail = 0;
const queue = [];
const t = (name, fn) => queue.push([name, fn]);
const settle = async () => { for (let i = 0; i < 10; i++) await new Promise((r) => setImmediate(r)); };

/** An element: its HTML, and the elements with an id inside it. */
class El {
  constructor() { this.kids = {}; this.own = ''; this.hidden = false; this.disabled = false; this.on = {}; }
  set innerHTML(h) { this.own = String(h); this.kids = {}; for (const m of this.own.matchAll(/<\w+[^>]*\bid="([^"]+)"[^>]*>([^<]*)/g)) this.kids[m[1]] = Object.assign(new El(), { own: m[2] }); }
  get innerHTML() { return this.own; }
  set textContent(s) { this.innerHTML = String(s); }
  get textContent() { return this.own; }
  querySelector(sel) { const id = sel.slice(1); if (this.kids[id]) return this.kids[id]; for (const k of Object.values(this.kids)) { const d = k.querySelector(sel); if (d) return d; } return null; }
  /** Everything on it, the filled-in elements included. */
  words() { return [this.own, ...Object.values(this.kids).map((k) => k.words())].join(' '); }
  addEventListener(k, f) { this.on[k] = f; }
}

const PLAN = { token: 't', big: 300000, warmMin: 50, seats: [{ name: 'B', pane: 'b', action: 'cut', context: 400000, ageMin: 3, reason: 'warm and large' }] };
const run = (click, finished, state = finished ? 'done' : 'compacting') => ({ click, finished, summary: finished ? 'Done: 1 cut' : '0 done, 1 to go', seats: [{ name: 'B', state, detail: '', since: '' }] });

function load() {
  const root = new El(), body = new El(), btn = new El(), listeners = {}, keys = {};
  root.hidden = true;
  root.querySelector = (sel) => (sel === '.stick-body' ? body : body.querySelector(sel));
  const app = { close_small_plan: async () => PLAN, close_small_confirm: async () => 'cutting 1 seat', close_small_progress: async () => null, asked: [] };
  const ctx = {
    document: { getElementById: (id) => ({ 'close-small': root, closesmall: btn }[id]), addEventListener: (k, f) => { keys[k] = f; } },
    window: { __TAURI__: { event: { listen: (k, f) => { listeners[k] = f; } } } },
    inv: (cmd, a) => { app.asked.push(cmd); return app[cmd](a); },
    escapeHtml: (s) => s, setInterval: () => 1, clearInterval() {}, console,
  };
  vm.createContext(ctx);
  vm.runInContext(SRC, ctx, { filename: 'close-small.js' });
  return {
    app, root, body,
    press: async () => { btn.on.click(); await settle(); },
    click: async (id) => { const b = body.querySelector('#' + id); assert.ok(b && !b.disabled, `no #${id} to press`); b.onclick(); await settle(); },
    has: (id) => !!body.querySelector('#' + id),
    event: (payload) => listeners['close-small']({ payload }),
    escape: () => keys.keydown({ key: 'Escape' }),
  };
}
/** A page with a run just started. */
async function started(o = {}) {
  const p = load();
  Object.assign(p.app, o);
  await p.press();
  await p.click('cs-go');
  return p;
}
const noRead = { close_small_progress: async () => { throw new Error('unreadable'); } };

t('pressing the button while a run is thought to be going asks again and shows the end that was missed', async () => {
  const p = await started({ close_small_progress: async () => null });
  p.event(run('r1', false));
  p.app.close_small_progress = async () => run('r1', true);
  await p.press();
  assert.match(p.body.words(), /Done: 1 cut/);
  await p.click('cs-close');
  await p.press();
  assert.ok(p.has('cs-go'), 'the next press does not make a new list');
});
t('a run whose progress never could be read can be hidden with its button', async () => {
  const p = await started(noRead);
  await p.click('cs-hide');
  assert.strictEqual(p.root.hidden, true);
});
t('Escape hides the panel while a run is going', async () => {
  const p = await started();
  p.escape();
  assert.strictEqual(p.root.hidden, true);
});
t('the panel can be hidden while the click is still being answered', async () => {
  const p = await started({ close_small_confirm: () => new Promise(() => {}) });
  await p.click('cs-cancel');
  assert.strictEqual(p.root.hidden, true);
});
t('pressing the button when the progress cannot be read says so, and keeps the last lines', async () => {
  const p = await started(noRead);
  p.event(run('r1', false));
  await p.press();
  assert.match(p.body.words(), /could not be read/);
  assert.match(p.body.words(), /0 done, 1 to go/);
});
t('the run before this one is not shown as the end of this one', async () => {
  const p = await started({ close_small_progress: async () => run('r0', true) });
  assert.doesNotMatch(p.body.words(), /Done: 1 cut/);
  await p.press();
  assert.doesNotMatch(p.body.words(), /Done: 1 cut/);
});
t('lines that came before the click was answered stay when the progress cannot be read', async () => {
  let answer;
  const p = await started({ ...noRead, close_small_confirm: () => new Promise((r) => { answer = r; }) });
  p.event(run('r1', false));
  answer('cutting 1 seat');
  await settle();
  assert.match(p.body.words(), /0 done, 1 to go/);
});
t('a refused click shows the panel again if it was hidden meanwhile, with the reason', async () => {
  let refuse;
  const p = await started({ close_small_confirm: () => new Promise((_, r) => { refuse = r; }) });
  p.escape();
  assert.strictEqual(p.root.hidden, true, 'precondition');
  refuse('the list is too old');
  await settle();
  assert.strictEqual(p.root.hidden, false);
  assert.match(p.body.words(), /the list is too old/);
});

(async () => {
  console.log('ui/close-small');
  for (const [name, fn] of queue) {
    try { await fn(); console.log(`  ok   ${name}`); pass++; }
    catch (e) { console.log(`  FAIL ${name}\n       ${String(e.message).split('\n').slice(0, 8).join('\n       ')}`); fail++; }
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();

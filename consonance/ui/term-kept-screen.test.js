// term-kept-screen.test.js — run with: node term-kept-screen.test.js (the js-suite finds it by name).
//
// A seat that goes fresh after its hand-off keeps its last reply readable above the divider. The backend's order for that fresh
// start (main.rs `fixed_seat_respawn_fresh`): the dim notice saying why is written onto the old screen, the pane is told it is being
// started again (`pane-respawning`), the new child starts and writes, and only then is the pane told it went fresh
// (`pane-reopened`). Two gaps used to let the new child's first bytes, which clear the visible screen, land on the old screen before
// the pane kept it: the word arriving more than the start wait after those bytes, and a start that does not begin with the
// win32-input-mode bytes the pane watches for. These drive the REAL term.js functions over the vendored xterm (headless), so a clear
// acts on a real buffer, as it does in the app.
'use strict';
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { Terminal } = require('./vendor/xterm.js');

const term = fs.readFileSync(path.join(__dirname, 'term.js'), 'utf8');

let pass = 0, fail = 0;
const queue = [];
const t = (name, fn) => queue.push([name, fn]);

function region(start, end) {
  const i = term.indexOf(start), j = term.indexOf(end, i);
  assert.ok(i >= 0 && j > i, `term.js: "${start}" … "${end}" not found — this test is pointed at nothing`);
  return term.slice(i, j);
}

/** A pane shaped like term.js's panes Map entry, over a real headless xterm; `written` records every write to it. */
function realPane(role, rows = 10, cols = 60) {
  const head = { children: [], querySelector: () => null, insertBefore: (el) => head.children.push(el) };
  const classes = new Set();
  const el = {
    classList: { add: (c) => classes.add(c), remove: (c) => classes.delete(c), contains: (c) => classes.has(c) },
    querySelector: (sel) => (sel === '.phead' ? head : null),
  };
  const x = new Terminal({ rows, cols, scrollback: 8000, allowProposedApi: true });
  const written = [];
  const write = x.write.bind(x);
  x.write = (s, cb) => { written.push(String(s)); return write(s, cb); };
  return { classes, written, p: { role, cwd: 'C:/seat', el, sentRows: rows, sentCols: cols, term: x, fit: { fit: () => {} } } };
}

/** term.js's own functions, bound to one pane; timers are collected in `timers` and run only when a row says the wait has passed. */
function load(pane, id) {
  const panes = new Map([[id, pane.p]]);
  const timers = [];
  const document = { createElement: () => ({ className: '', title: '', textContent: '', onclick: null }) };
  const src = region('function fitPane(', 'function fitAll(') + '\n' + region('function markDead(', 'function renderResonance(');
  // eslint-disable-next-line no-new-func
  const fns = new Function('panes', 'inv', 'setStatus', 'setSeatWake', 'setTimeout', 'document',
    src + '\nreturn { onPaneExit, onPaneReopened, paneOutput, onPaneRespawning: typeof onPaneRespawning === "function" ? onPaneRespawning : null };')(
    panes, async () => {}, () => {}, () => {}, (f) => timers.push(f), document);
  // An event with no handler goes nowhere, as an unlistened Tauri event does.
  const respawning = (payload) => { if (fns.onPaneRespawning) fns.onPaneRespawning(payload); };
  const waitPasses = () => { while (timers.length) timers.shift()(); };
  return { ...fns, respawning, waitPasses };
}

const parsed = (x) => new Promise((r) => x.write('', r));
// The buffer as lines, a line the terminal wrapped joined back to the one it continues (as keptScreen reads it), so a long line
// such as the notice is found whole.
function bufferText(x) {
  const b = x.buffer.normal, out = [];
  for (let i = 0; i < b.length; i++) {
    const line = b.getLine(i);
    if (line.isWrapped && out.length) out[out.length - 1] += line.translateToString(true);
    else out.push(line.translateToString(true));
  }
  return out.join('\n');
}
// Every new process on the Windows pty begins this way: win32-input-mode on, then a clear of the visible screen and a blank row
// down every row (the raw capture's first chunk after each spawn seam).
const conptyStart = (rows) => '\x1b[?9001h\x1b[?1004h\x1b[?25l\x1b[2J\x1b[m\x1b[H' + '\x1b[K\r\n'.repeat(rows - 1) + '\x1b[K\x1b[H';
// A start the pane cannot recognise as a new process: the same clear, without the win32-input-mode bytes in front.
const bareStart = (rows) => '\x1b[2J\x1b[m\x1b[H' + '\x1b[K\r\n'.repeat(rows - 1) + '\x1b[K\x1b[H';
const oldSession = Array.from({ length: 24 }, (_, i) => 'earlier line ' + i).join('\r\n') + '\r\nthe last reply: D739 fresh handed on\r\n';
// fresh_start.rs `fresh_notice`'s shape: a dim line of its own.
const notice = '\r\n\x1b[2m— the app started this seat fresh: it went fresh (hand-off: D739 dispatched). Its whole thread is kept in the attic: C:/attic —\x1b[0m\r\n';

/** The backend's fresh start after a hand-off, in its order, with the new child's first bytes `start`. */
async function freshAfterHandOff(pane, app, id, start, { lateWord = false } = {}) {
  app.paneOutput(pane.p, oldSession);
  await parsed(pane.p.term);
  app.paneOutput(pane.p, notice);                    // onto the old screen, before the new child exists
  app.respawning({ pane: id });                      // the pane is told it is being started again
  app.paneOutput(pane.p, start + 'the new session');  // the new child's first bytes
  await parsed(pane.p.term);
  if (lateWord) app.waitPasses();                    // pane-reopened comes later than the pane's start wait
  app.onPaneReopened({ pane: id, resume: false });
  await parsed(pane.p.term);
  return bufferText(pane.p.term);
}

/** The last reply, the divider and the new session, each found once and in that order. */
function assertKeptInOrder(text) {
  const reply = text.indexOf('the last reply: D739'), divider = text.indexOf('── above: the earlier session'), now = text.indexOf('the new session');
  assert.ok(reply >= 0, 'the last reply of the session before the hand-off is gone from the pane');
  assert.strictEqual(text.split('the last reply: D739').length - 1, 1, 'the last reply is kept more than once');
  assert.ok(divider > reply, 'the divider is gone, or above the reply it marks');
  assert.ok(now > divider, 'the new session is not below the divider');
}

t('a seat gone fresh after its hand-off keeps its last reply above the divider', async () => {
  const pane = realPane('main');
  const app = load(pane, 'M');
  assertKeptInOrder(await freshAfterHandOff(pane, app, 'M', conptyStart(10)));
});

t('the last reply is kept when the word that it went fresh comes after the start wait', async () => {
  const pane = realPane('librarian');
  const app = load(pane, 'LIB');
  assertKeptInOrder(await freshAfterHandOff(pane, app, 'LIB', conptyStart(10), { lateWord: true }));
});

t('the last reply is kept when the new child does not begin with the bytes the pane watches for', async () => {
  const pane = realPane('librarian');
  const app = load(pane, 'LIB');
  assertKeptInOrder(await freshAfterHandOff(pane, app, 'LIB', bareStart(10)));
});

t('the note saying why it went fresh is kept above the divider, under the last reply', async () => {
  const pane = realPane('main');
  const app = load(pane, 'M');
  const text = await freshAfterHandOff(pane, app, 'M', conptyStart(10), { lateWord: true });
  const reply = text.indexOf('the last reply: D739'), why = text.indexOf('went fresh (hand-off: D739 dispatched)'), divider = text.indexOf('── above: the earlier session');
  assert.ok(why >= 0, 'the note is gone from the pane');
  assert.ok(reply < why && why < divider, 'the note is not between the last reply and the divider');
});

t('a fresh start after a hand-off is not announced as an exit and automatic reopen', async () => {
  const pane = realPane('main');
  const app = load(pane, 'M');
  await freshAfterHandOff(pane, app, 'M', conptyStart(10));
  assert.ok(!pane.written.some((s) => s.includes('reopened once')), 'a hand-off fresh start was told on the pane as an exit and reopen');
});

t('a fresh start whose spawn failed leaves the old screen and lets nothing stay held', async () => {
  const pane = realPane('main');
  const app = load(pane, 'M');
  app.paneOutput(pane.p, oldSession);
  app.paneOutput(pane.p, notice);
  app.respawning({ pane: 'M' });
  app.onPaneExit({ pane: 'M', action: 'reopen_failed' });   // the backend's word for a spawn that failed
  app.paneOutput(pane.p, 'after the failure\r\n');
  await parsed(pane.p.term);
  const text = bufferText(pane.p.term);
  assert.ok(text.includes('the last reply: D739'), 'the old screen was lost on a failed spawn');
  assert.ok(text.includes('after the failure'), 'output after a failed spawn is still held');
  assert.ok(pane.classes.has('dead'), 'the pane does not show it needs ↻');
});

/** The one automatic reopen after an exit; true when the pane announced it. */
async function automaticReopenAnnounced(pane, app, id) {
  const before = pane.written.length;
  app.onPaneExit({ pane: id, action: 'reopening' });
  app.paneOutput(pane.p, conptyStart(10) + 'the reopened session');
  app.onPaneReopened({ pane: id, resume: true });
  await parsed(pane.p.term);
  return pane.written.slice(before).some((s) => s.includes('reopened once'));
}

t('after a fresh start has landed, a later automatic reopen is still announced', async () => {
  const pane = realPane('main');
  const app = load(pane, 'M');
  await freshAfterHandOff(pane, app, 'M', conptyStart(10));
  assert.ok(await automaticReopenAnnounced(pane, app, 'M'), 'a respawn long over still hides the next exit and reopen');
});

t('after a fresh start whose spawn failed, a later automatic reopen is still announced', async () => {
  const pane = realPane('main');
  const app = load(pane, 'M');
  app.paneOutput(pane.p, oldSession);
  app.respawning({ pane: 'M' });
  app.onPaneExit({ pane: 'M', action: 'reopen_failed' });
  assert.ok(await automaticReopenAnnounced(pane, app, 'M'), 'a failed respawn still hides the next exit and reopen');
});

t('a seat gone fresh after work a delivery began keeps the reply that answered it readable above the divider', async () => {
  // The librarian's turn: the landing delivered into its composer, its reply ending in the ring to the chair, then the fresh start
  // at the worst of both gaps (a start without the watched bytes, the word late).
  const pane = realPane('librarian');
  const app = load(pane, 'LIB');
  app.paneOutput(pane.p, '> [harmonia:HAR] the landing hand-back\r\n' + oldSession.replace('the last reply: D739 fresh handed on', 'the last reply: D739 scanned, rang the chair'));
  await parsed(pane.p.term);
  app.paneOutput(pane.p, notice.replace('hand-off: D739 dispatched', 'hand-off: its ring to the chair'));
  app.respawning({ pane: 'LIB' });
  app.paneOutput(pane.p, bareStart(10) + 'the new session');
  await parsed(pane.p.term);
  app.waitPasses();
  app.onPaneReopened({ pane: 'LIB', resume: false });
  await parsed(pane.p.term);
  const text = bufferText(pane.p.term);
  const reply = text.indexOf('the last reply: D739 scanned, rang the chair'), why = text.indexOf('its ring to the chair). Its whole thread');
  const divider = text.indexOf('── above: the earlier session'), now = text.indexOf('the new session');
  assert.ok(reply >= 0, 'the reply that answered the delivery is gone');
  assert.ok(reply < why && why < divider && divider < now, 'not reply, note, divider, new session in that order');
});

t('a builder gone fresh keeps its last reply above the divider, with no note before the new child', async () => {
  const pane = realPane('builder');
  const app = load(pane, 'B');
  app.paneOutput(pane.p, oldSession);
  await parsed(pane.p.term);
  app.respawning({ pane: 'B' });                     // the builder's fresh start sends no note, only the word
  app.paneOutput(pane.p, bareStart(10) + 'the new session');
  await parsed(pane.p.term);
  app.waitPasses();
  app.onPaneReopened({ pane: 'B', resume: false });
  await parsed(pane.p.term);
  assertKeptInOrder(bufferText(pane.p.term));
  assert.ok(!pane.written.some((s) => s.includes('reopened once')), 'told as an exit and reopen');
});

t('the pane listens for the backend telling it a seat is being started again', () => {
  assert.ok(/listen\('pane-respawning', \(e\) => onPaneRespawning\(e\.payload\)\);/.test(term), 'no listener for pane-respawning');
});

(async () => {
  for (const [name, fn] of queue) {
    try { await fn(); console.log('  ok   ' + name); pass++; }
    catch (e) { console.log('  FAIL ' + name); console.log('       ' + e.message); fail++; }
  }
  console.log('');
  console.log(pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();

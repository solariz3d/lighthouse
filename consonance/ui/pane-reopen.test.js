// pane-reopen.test.js — run with: node pane-reopen.test.js (the js-suite finds it by name).
//
// D143 (pane A, 2026-09-25). After the keeper's ↻ on a crashed Main, the pane rendered GARBLED: the new claude drew
// over the dead one's screen at the wrong width. Two causes in term.js: nothing reset the xterm, and fitPane sends
// pty_resize only when the fitted size differs from the last one SENT — which after a reopen it does not, so the new
// PTY (born at 34x120) never learned its size. This lifts the REAL functions out of term.js and drives them with stubs:
// both reopen paths — ↻ (reopenPane) and the backend's one automatic reopen (onPaneExit 'reopening' then
// onPaneReopened) — must reset the terminal and send the size even when the size did not change.
'use strict';
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const term = fs.readFileSync(path.join(__dirname, 'term.js'), 'utf8');

let pass = 0, fail = 0;
const queue = [];
const t = (name, fn) => queue.push([name, fn]);

function region(start, end) {
  const i = term.indexOf(start), j = term.indexOf(end, i);
  assert.ok(i >= 0 && j > i, `term.js: "${start}" … "${end}" not found — this test is pointed at nothing`);
  return term.slice(i, j);
}

/** A pane shaped like term.js's panes Map entry, with a terminal that records what was done to it. */
function makePane(role, rows = 40, cols = 200) {
  const calls = [];
  const classes = new Set();
  const head = { children: [], querySelector: (sel) => (sel === '.preopen' ? head.children.find((c) => c.className === 'preopen') || null : null),
    insertBefore: (el) => { head.children.push(el); } };
  const el = {
    classList: { add: (c) => classes.add(c), remove: (c) => classes.delete(c), contains: (c) => classes.has(c) },
    querySelector: (sel) => (sel === '.phead' ? head : sel === '.preopen' ? head.querySelector('.preopen') : null),
  };
  // a removed ↻ leaves the header
  const origQ = head.querySelector;
  head.querySelector = (sel) => { const b = origQ(sel); if (b && !b.remove) b.remove = () => { head.children = head.children.filter((c) => c !== b); }; return b; };
  return {
    calls, classes, head,
    p: {
      role, cwd: 'C:/seat', el, sentRows: rows, sentCols: cols,
      term: { rows, cols, reset: () => calls.push('reset'), write: (s) => calls.push('write:' + s), focus: () => {} },
      fit: { fit: () => {} },
    },
  };
}

function load(pane, id, { reopenFails = false } = {}) {
  const log = [];
  const panes = new Map([[id, pane.p]]);
  const inv = async (cmd, args) => {
    log.push(cmd === 'pty_resize' ? `pty_resize ${args.rows}x${args.cols}` : cmd);
    if (cmd === 'pty_reopen') { pane.calls.push('pty_reopen'); if (reopenFails) throw new Error('refused'); }
  };
  const wakes = [];
  const document = { createElement: () => ({ className: '', title: '', textContent: '', onclick: null }) };
  const src = region('function fitPane(', 'function fitAll(') + '\n' + region('function markDead(', 'function renderResonance(');
  // eslint-disable-next-line no-new-func
  const fns = new Function('panes', 'inv', 'setStatus', 'setSeatWake', 'setTimeout', 'document',
    src + '\nreturn { reopenPane, onPaneExit, onPaneReopened, fitPane };')(
    panes, inv, () => {}, (role, state) => wakes.push(state), (f) => f(), document);
  return { ...fns, log, wakes };
}

t('↻ with UNCHANGED dims still sends the new PTY its size — the garble\'s second cause', async () => {
  const pane = makePane('main');
  const app = load(pane, 'M');
  await app.reopenPane('M');
  assert.deepStrictEqual(app.log, ['pty_reopen', 'pty_resize 40x200'], 'the reopened PTY was never told its size: ' + app.log.join(', '));
});

t('↻ resets the terminal BEFORE the new process can write — the garble\'s first cause', async () => {
  const pane = makePane('main');
  const app = load(pane, 'M');
  await app.reopenPane('M');
  const r = pane.calls.indexOf('reset'), o = pane.calls.indexOf('pty_reopen');
  assert.ok(r >= 0, 'the xterm was never reset');
  assert.ok(r < o, 'the reset came after the new process was started: ' + pane.calls.join(', '));
});

t('the AUTOMATIC reopen does the same: reset on "reopening", the size sent on "reopened"', () => {
  const pane = makePane('librarian');
  const app = load(pane, 'LIB');
  app.onPaneExit({ pane: 'LIB', action: 'reopening' });
  assert.ok(pane.calls.includes('reset'), 'the automatic reopen did not reset the terminal');
  app.onPaneReopened('LIB');
  assert.deepStrictEqual(app.log, ['pty_resize 40x200'], 'the automatically reopened PTY was never told its size');
});

t('a seat never reads "awake" over an exited child; only a landed reopen makes it awake', () => {
  for (const action of ['prompt', 'exited_again', 'reopen_failed']) {
    const app = load(makePane('main'), 'M');
    app.onPaneExit({ pane: 'M', action });
    assert.deepStrictEqual(app.wakes, ['exited'], `${action} set ${app.wakes}`);
  }
  const app = load(makePane('main'), 'M');
  app.onPaneExit({ pane: 'M', action: 'reopening' });
  assert.deepStrictEqual(app.wakes, ['reopening']);
  app.onPaneReopened('M');
  assert.deepStrictEqual(app.wakes, ['reopening', 'awake']);
});

t('a failed automatic reopen puts the pane back to dead, with its ↻', () => {
  const pane = makePane('main');
  const app = load(pane, 'M');
  app.onPaneExit({ pane: 'M', action: 'reopening' });
  assert.ok(!pane.classes.has('dead'));
  app.onPaneExit({ pane: 'M', action: 'reopen_failed' });
  assert.ok(pane.classes.has('dead'), 'not marked dead');
  assert.ok(pane.head.children.some((c) => c.className === 'preopen'), 'no ↻ to retry with');
});

t('a failed ↻ also leaves the pane dead with its ↻, not looking alive', async () => {
  const pane = makePane('committee');
  const app = load(pane, 'P', { reopenFails: true });
  await app.reopenPane('P');
  assert.ok(pane.classes.has('dead') && pane.head.children.some((c) => c.className === 'preopen'));
  assert.ok(!app.wakes.includes('awake'), 'a failed reopen set a seat awake');
});

t('a respawn that lands after the pane was dimmed undims it and takes its ↻ away', () => {
  const pane = makePane('librarian');
  const app = load(pane, 'LIB');
  app.onPaneExit({ pane: 'LIB', action: 'reopen_failed' });   // the old child's exit dimmed it
  assert.ok(pane.classes.has('dead'));
  app.onPaneReopened('LIB');                                   // the new session is in
  assert.ok(!pane.classes.has('dead'), 'the live pane stays dimmed');
  assert.ok(!pane.head.children.some((c) => c.className === 'preopen'), 'the ↻ stays on a live pane');
});

t("a respawn with no exit before it (a lap close starting the seat fresh) clears the old screen and sends the size", () => {
  const pane = makePane("committee");
  const app = load(pane, "B");
  app.onPaneReopened("B");                                     // the old child was killed by the hub: no pane-exit came
  assert.ok(pane.calls.includes("reset"), "the new session draws over the old screen");
  assert.deepStrictEqual(app.log, ["pty_resize 40x200"], "the new PTY was never told its size: " + app.log.join(", "));
});

// A seat started fresh came back to a blank pane: the reset wiped the old screen, so the user lost sight of where it had been.
// The old screen is now written back above a divider, for the user's eyes only (the new session never reads the terminal).
/** An xterm normal buffer holding these lines; a line given as { text, wrapped: true } continues the one before it. */
function withScreen(pane, lines) {
  const rows = lines.map((l) => (typeof l === 'string' ? { text: l, wrapped: false } : l));
  pane.p.term.buffer = { normal: { length: rows.length,
    getLine: (i) => (rows[i] ? { isWrapped: rows[i].wrapped, translateToString: () => rows[i].text } : undefined) } };
  return pane;
}
const writesAfterReset = (pane) => pane.calls.slice(pane.calls.indexOf('reset') + 1).filter((c) => c.startsWith('write:')).join('');

t('a fresh start keeps the old screen above a divider instead of going blank', () => {
  const pane = withScreen(makePane('librarian'), ['where we were', 'the last answer', '', '']);
  load(pane, 'LIB').onPaneReopened('LIB');
  const after = writesAfterReset(pane);
  assert.ok(after.includes('where we were\r\nthe last answer'), 'the old screen did not come back: ' + JSON.stringify(after));
  assert.ok(after.includes('the session below is new'), 'no divider between the kept screen and the new session');
});

t('a blank old screen writes nothing back', () => {
  const pane = withScreen(makePane('librarian'), ['', '   ', '']);
  load(pane, 'LIB').onPaneReopened('LIB');
  assert.strictEqual(writesAfterReset(pane), '', 'a divider was drawn over nothing');
});

t('a line the old terminal wrapped comes back whole, not broken at the old width', () => {
  const pane = withScreen(makePane('librarian'), ['a long line that ', { text: 'wrapped once', wrapped: true }]);
  load(pane, 'LIB').onPaneReopened('LIB');
  assert.ok(writesAfterReset(pane).includes('a long line that wrapped once'), 'the wrapped line came back in two pieces');
});

// The kept screen holds one segment: the session before this gap. Before, every reset copied the whole buffer, which
// already held the last kept block and its divider, so each fresh start nested all the ones before it.
/** A terminal whose writes land in its buffer and whose reset clears it, as an xterm's normal buffer does (colours dropped). */
function liveScreen(pane, lines) {
  let rows = lines.slice();
  const t = pane.p.term;
  t.reset = () => { pane.calls.push('reset'); rows = ['']; };
  t.write = (s) => {
    pane.calls.push('write:' + s);
    const parts = s.replace(/\x1b\[[0-9;]*m/g, '').split('\r\n');
    if (!rows.length) rows = [''];
    rows[rows.length - 1] += parts[0];
    for (const x of parts.slice(1)) rows.push(x);
  };
  t.buffer = { normal: { get length() { return rows.length; },
    getLine: (i) => (i < rows.length ? { isWrapped: false, translateToString: () => rows[i] } : undefined) } };
  return { pane, text: () => rows.join('\n'), dividers: () => rows.filter((r) => r.includes('── above: the earlier session')).length };
}

t('two fresh starts in a row leave one divider and only the session before the second gap', () => {
  const s = liveScreen(makePane('main'), ['the first session']);
  const app = load(s.pane, 'M');
  app.onPaneReopened('M');                       // the first fresh start
  s.pane.p.term.write('the second session\r\n');  // the new session talks
  app.onPaneReopened('M');                       // the second fresh start
  assert.strictEqual(s.dividers(), 1, 'dividers stacked: ' + JSON.stringify(s.text()));
  assert.ok(s.text().includes('the second session'), 'the session before this gap is gone');
  assert.ok(!s.text().includes('the first session'), 'a session from an earlier gap is still kept: ' + JSON.stringify(s.text()));
});

t('one automatic reopen ("reopening", then "reopened") writes one divider and keeps the old screen once', () => {
  const s = liveScreen(makePane('librarian'), ['the old session']);
  const app = load(s.pane, 'LIB');
  app.onPaneExit({ pane: 'LIB', action: 'reopening' });
  app.onPaneReopened('LIB');
  assert.strictEqual(s.dividers(), 1, 'one reopen drew two dividers: ' + JSON.stringify(s.text()));
  assert.strictEqual(s.text().split('the old session').length - 1, 1, 'the old screen was kept twice');
});

t('after an automatic reopen has landed, the next fresh start keeps the session the reopen began', () => {
  const s = liveScreen(makePane('librarian'), ['the old session']);
  const app = load(s.pane, 'LIB');
  app.onPaneExit({ pane: 'LIB', action: 'reopening' });
  app.onPaneReopened('LIB');
  s.pane.p.term.write('after the reopen\r\n');
  app.onPaneReopened('LIB');                     // a later fresh start
  assert.strictEqual(s.dividers(), 1, JSON.stringify(s.text()));
  assert.ok(s.text().includes('after the reopen'), 'the reopened session was not kept at the next gap');
  assert.ok(!s.text().includes('the old session'), 'a session from the gap before is still kept');
});

t('a ↻ after a failed reopen does not draw a second divider over the first', async () => {
  const s = liveScreen(makePane('main'), ['the old session']);
  const app = load(s.pane, 'M');
  app.onPaneExit({ pane: 'M', action: 'reopening' });
  app.onPaneExit({ pane: 'M', action: 'reopen_failed' });
  await app.reopenPane('M');
  assert.strictEqual(s.dividers(), 1, JSON.stringify(s.text()));
  assert.ok(s.text().includes('the old session'), 'the kept screen was lost while no new session had started');
});

// OWED: "a resume writes no kept block". When the new process resumes the same session, Claude Code prints the old
// chat itself, so a kept block shows it twice. The pane cannot tell a resume from a fresh start: pane-reopened carries
// only the pane id and pty_reopen returns nothing. The test is written when the backend sends whether it resumed.

(async () => {
  for (const [name, fn] of queue) {
    try { await fn(); console.log('  ok   ' + name); pass++; }
    catch (e) { console.log('  FAIL ' + name); console.log('       ' + e.message); fail++; }
  }
  console.log('');
  console.log(pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();

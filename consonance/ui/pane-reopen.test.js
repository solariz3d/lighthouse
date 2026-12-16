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

function load(pane, id, { reopenFails = false, resume, duringReopen, later } = {}) {
  const log = [];
  const panes = new Map([[id, pane.p]]);
  let app;
  const inv = async (cmd, args) => {
    log.push(cmd === 'pty_resize' ? `pty_resize ${args.rows}x${args.cols}` : cmd);
    if (cmd === 'pty_reopen') {
      pane.calls.push('pty_reopen');
      if (duringReopen) duringReopen(app);   // the new process writes before the answer reaches the pane
      if (reopenFails) throw new Error('refused');
      return resume;
    }
  };
  const wakes = [];
  const document = { createElement: () => ({ className: '', title: '', textContent: '', onclick: null }) };
  const src = region('function fitPane(', 'function fitAll(') + '\n' + region('function markDead(', 'function renderResonance(');
  // eslint-disable-next-line no-new-func
  const fns = new Function('panes', 'inv', 'setStatus', 'setSeatWake', 'setTimeout', 'document',
    src + '\nreturn { reopenPane, onPaneExit, onPaneReopened, fitPane, paneOutput, bandRows, settleBand, backToInput, readHand };')(
    panes, inv, () => {}, (role, state) => wakes.push(state), later ? (f) => later.push(f) : (f) => f(), document);
  app = { ...fns, log, wakes };
  return app;
}

t('↻ with UNCHANGED dims still sends the new PTY its size — the garble\'s second cause', async () => {
  const pane = makePane('main');
  const app = load(pane, 'M');
  await app.reopenPane('M');
  assert.deepStrictEqual(app.log, ['pty_reopen', 'pty_resize 40x200'], 'the reopened PTY was never told its size: ' + app.log.join(', '));
});

// Amended (the rule changed): the reset waits for pty_reopen's answer (resume or fresh), so it now comes after the call;
// what it guards is unchanged, and is what this checks: the new process's output is written only after the reset.
t('↻ resets the terminal BEFORE the new process\'s output is written — the garble\'s first cause', async () => {
  const pane = makePane('main');
  const app = load(pane, 'M', { duringReopen: (a) => a.paneOutput(pane.p, 'NEW') });
  await app.reopenPane('M');
  const r = pane.calls.indexOf('reset'), n = pane.calls.indexOf('write:NEW');
  assert.ok(r >= 0, 'the xterm was never reset');
  assert.ok(n >= 0, 'the new process\'s output was lost');
  assert.ok(r < n, 'the new process wrote before the reset: ' + pane.calls.filter((c) => c.length < 20).join(', '));
});

// Amended (the rule changed): the reset moved from "reopening" to "reopened", where the backend has said resume or fresh;
// output that arrives between the two is held, so the new process still never writes before the reset.
t('the AUTOMATIC reopen does the same: output before "reopened" lands after the reset, and the size is sent', () => {
  const pane = makePane('librarian');
  const app = load(pane, 'LIB');
  app.onPaneExit({ pane: 'LIB', action: 'reopening' });
  app.paneOutput(pane.p, 'NEW');                 // the new process writes before pane-reopened arrives
  assert.ok(!pane.calls.includes('write:NEW'), 'the new process wrote over the old screen before the reset');
  app.onPaneReopened({ pane: 'LIB', resume: true });
  const r = pane.calls.indexOf('reset'), n = pane.calls.indexOf('write:NEW');
  assert.ok(r >= 0 && n > r, 'the held output was not written after the reset: ' + pane.calls.filter((c) => c.length < 20).join(', '));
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

// Amended (the rule changed): a reset now writes the blank floor under the new session (see the band rows below), so
// "nothing" means nothing but blank rows.
t('a blank old screen writes nothing back', () => {
  const pane = withScreen(makePane('librarian'), ['', '   ', '']);
  load(pane, 'LIB').onPaneReopened('LIB');
  assert.strictEqual(writesAfterReset(pane).replace(/write:|\r|\n/g, ''), '', 'a divider was drawn over nothing');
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

// Resume or fresh. When the new process resumes the same session, Claude Code prints the old chat itself, so a kept block
// would show it twice. pane-reopened carries { pane, resume } and pty_reopen returns the same bool.
t('a resume (pane-reopened says resume) keeps no block and draws no divider', () => {
  const s = liveScreen(makePane('main'), ['the old session']);
  load(s.pane, 'M').onPaneReopened({ pane: 'M', resume: true });
  assert.strictEqual(s.dividers(), 0, 'a divider was drawn over a resume: ' + JSON.stringify(s.text().trim()));
  assert.ok(!s.text().includes('the old session'), 'the resumed chat would show twice: the old screen was kept');
});

t('a fresh start (pane-reopened says not resumed) keeps one block above one divider', () => {
  const s = liveScreen(makePane('main'), ['the old session']);
  load(s.pane, 'M').onPaneReopened({ pane: 'M', resume: false });
  assert.strictEqual(s.dividers(), 1, JSON.stringify(s.text().trim()));
  assert.strictEqual(s.text().split('the old session').length - 1, 1, 'the old screen was not kept once');
});

t('↻ that resumes (pty_reopen answers true) keeps no block; ↻ that starts fresh keeps one', async () => {
  const a = liveScreen(makePane('main'), ['the old session']);
  await load(a.pane, 'M', { resume: true }).reopenPane('M');
  assert.strictEqual(a.dividers(), 0, 'a resumed ↻ drew a divider');
  assert.ok(!a.text().includes('the old session'), 'a resumed ↻ kept the old screen');
  const b = liveScreen(makePane('main'), ['the old session']);
  await load(b.pane, 'M', { resume: false }).reopenPane('M');
  assert.strictEqual(b.dividers(), 1, 'a fresh ↻ drew no divider');
  assert.ok(b.text().includes('the old session'), 'a fresh ↻ lost the old screen');
});

t('the automatic reopen says "resuming" only once the backend has said so', () => {
  const a = liveScreen(makePane('librarian'), ['the old session']);
  const appA = load(a.pane, 'LIB');
  appA.onPaneExit({ pane: 'LIB', action: 'reopening' });
  assert.ok(!a.text().includes('resuming'), 'resuming was said before the backend decided');
  appA.onPaneReopened({ pane: 'LIB', resume: true });
  assert.ok(a.text().includes('resuming the same session'), 'a resumed reopen did not say so');
  assert.strictEqual(a.dividers(), 0, 'a resumed reopen drew a divider');
  const b = liveScreen(makePane('librarian'), ['the old session']);
  const appB = load(b.pane, 'LIB');
  appB.onPaneExit({ pane: 'LIB', action: 'reopening' });
  appB.onPaneReopened({ pane: 'LIB', resume: false });
  assert.ok(!b.text().includes('resuming'), 'a fresh reopen said it was resuming');
  assert.strictEqual(b.dividers(), 1, 'a fresh reopen kept no block');
});

t('a failed automatic reopen leaves the old screen as it was, and lets held output through', () => {
  const s = liveScreen(makePane('main'), ['the old session']);
  const app = load(s.pane, 'M');
  app.onPaneExit({ pane: 'M', action: 'reopening' });
  app.paneOutput(s.pane.p, 'late\r\n');
  app.onPaneExit({ pane: 'M', action: 'reopen_failed' });
  assert.ok(!s.pane.calls.includes('reset'), 'a reopen that never started reset the screen');
  assert.ok(s.text().includes('the old session') && s.text().includes('late'), JSON.stringify(s.text().trim()));
});

// The blank band under the input. bandRows counts the blank rows under the last row with text (the cursor's row counts
// as content), at most baseY.
t('the band is the blank rows under the last text, at most the scrollback', () => {
  const app = load(makePane('main'), 'M');
  const screen = (last) => Array.from({ length: 40 }, (_, i) => (i <= last && i % 3 === 0 ? 'text' : (i === last ? '╰──╯' : '')));
  assert.strictEqual(app.bandRows(screen(35), 33, 32), 4);
  assert.strictEqual(app.bandRows(screen(35), 33, 2), 2, 'the view was moved above the top of the scrollback');
  assert.strictEqual(app.bandRows(screen(35), 33, 0), 0, 'with no scrollback the view cannot move');
  assert.strictEqual(app.bandRows(screen(30), 33, 32), 6, 'a blank cursor row under the text was not counted as content');
  assert.strictEqual(app.bandRows(screen(39), 33, 32), 0, 'a full screen has no band');
});

/** A terminal with a normal buffer: `rows` on screen, `baseY` rows of scrollback, a view that scrollLines moves. */
function bandTerm(pane, { rows = 10, baseY = 20, lastText = 9, cursorY = 9 } = {}) {
  const t = pane.p.term;
  const b = { type: 'normal', baseY, viewportY: baseY, cursorY, lastText };
  b.getLine = (y) => ({ translateToString: () => (y - b.baseY <= b.lastText ? 'row ' + y : '') });
  t.rows = rows;
  t.buffer = { active: b, normal: { length: 0, getLine: () => undefined } };
  t.scrollLines = (n) => { b.viewportY = Math.max(0, Math.min(b.baseY, b.viewportY + n)); };
  t.write = (s, cb) => { pane.calls.push('write:' + s); if (cb) cb(); };
  return b;
}
const lastShown = (b, rows) => b.viewportY + rows - 1;
const lastContent = (b) => b.baseY + Math.max(b.lastText, b.cursorY);

t('when the content shrinks, the input ends on the pane\'s last row once the output settles', () => {
  const pane = makePane('main');
  const b = bandTerm(pane);
  const app = load(pane, 'M');       // this loader's setTimeout runs at once: the settle is the quiet one
  b.lastText = 5; b.cursorY = 4;      // the live block went away: 4 blank rows under the input
  app.paneOutput(pane.p, 'repaint');
  assert.strictEqual(lastShown(b, 10), lastContent(b), `a blank band shows: view ends at ${lastShown(b, 10)}, input at ${lastContent(b)}`);
});

t('a band that appears mid-repaint moves nothing until the output has gone quiet', () => {
  const pane = makePane('main');
  const b = bandTerm(pane);
  const later = [];
  const app = load(pane, 'M', { later });   // timers wait until run by hand
  const before = b.viewportY;
  b.lastText = 2; b.cursorY = 2;            // the repaint is half drawn: a tall blank state for a moment
  app.paneOutput(pane.p, 'half');
  assert.strictEqual(b.viewportY, before, 'the view jumped on a half-drawn repaint');
  b.lastText = 5; b.cursorY = 4;            // the repaint finishes
  app.paneOutput(pane.p, 'rest');
  while (later.length) later.shift()();     // the output goes quiet
  assert.strictEqual(lastShown(b, 10), lastContent(b), 'the band did not settle once the output was quiet');
});

t('when the content grows again, nothing is hidden under the pane\'s edge', () => {
  const pane = makePane('main');
  const b = bandTerm(pane, { lastText: 5, cursorY: 4 });
  const app = load(pane, 'M');
  app.paneOutput(pane.p, 'short');
  b.lastText = 8; b.cursorY = 7;      // the spinner and tip are back
  app.paneOutput(pane.p, 'tall');
  assert.strictEqual(lastShown(b, 10), lastContent(b), 'the bottom rows are under the pane\'s edge');
});

t('while the user has scrolled up, output does not move the view; a key brings it back to the input', () => {
  const pane = makePane('main');
  const b = bandTerm(pane, { lastText: 5, cursorY: 4 });
  const app = load(pane, 'M');
  app.paneOutput(pane.p, 'first');
  b.viewportY -= 7; pane.p.byHand = true;   // the user scrolls up 7 rows
  const held = b.viewportY;
  b.baseY += 3;                             // output scrolls the buffer under them
  app.paneOutput(pane.p, 'more');
  assert.strictEqual(b.viewportY, held, 'the view was yanked while the user was reading back');
  app.backToInput(pane.p);
  assert.strictEqual(lastShown(b, 10), lastContent(b), 'a key did not bring the view back to the input');
});

t('a view left up that the user did not put there comes back at the next output', () => {
  const pane = makePane('main');
  const b = bandTerm(pane, { lastText: 5, cursorY: 4 });
  const app = load(pane, 'M');
  b.viewportY = 3;                          // displaced, not by the user's hand
  app.paneOutput(pane.p, 'tick');
  assert.strictEqual(lastShown(b, 10), lastContent(b), 'the input box is off the pane');
});

t('scrolling back down to the bottom by hand returns the view to the input, not to the blank band', () => {
  const pane = makePane('main');
  const b = bandTerm(pane, { lastText: 5, cursorY: 4 });
  const app = load(pane, 'M');
  pane.p.byHand = true;
  b.viewportY = b.baseY;                    // the wheel reached the bottom of the buffer
  app.readHand(pane.p);
  assert.strictEqual(pane.p.byHand, false, 'the user is still read as scrolled up');
  assert.strictEqual(lastShown(b, 10), lastContent(b), 'the blank band shows after scrolling down');
});

t('a session shorter than the pane still has its input at the bottom: every new session is written over a blank floor', () => {
  const pane = withScreen(makePane('main'), ['the old session']);
  load(pane, 'M').onPaneReopened({ pane: 'M', resume: true });
  const floor = writesAfterReset(pane).replace(/write:/g, '');
  const rowsOfFloor = floor.split('\r\n').length - 1;
  assert.ok(rowsOfFloor >= 2 * 100, `the floor is ${rowsOfFloor} rows: a tall pane's short session has no room to move the view into`);
  assert.strictEqual(floor.replace(/\r|\n/g, ''), '', 'the floor is not blank');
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

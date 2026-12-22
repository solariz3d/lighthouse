// board-digest.js — the blind gate's OUTPUT behaviour, end to end.
//
// blind.test.js proves the state machine (blind.js) resolves the four cases correctly. This file
// proves board-digest.js ACTS on that resolution correctly — specifically the expired case, which
// had a bug the state machine could not catch: emit() exits the process, so a separate emit() for
// the "window expired" notice returned before the [panes] body ever ran. A stale lock therefore
// muted the room on the turn it expired and every turn after — the exact "must not silently mute
// the room forever" failure blind.js decision #4 exists to prevent — while blindState() itself was
// behaving perfectly. The bug lived in the two-emit sequence, so only a test that reads the emitted
// output can see it.
//
//   node consonance/hooks/board-digest.test.js
'use strict';

const assert = require('assert');
const test = require('node:test');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const HOOK = path.join(__dirname, 'board-digest.js');
const SIBLING = 'aaaaaaaa-1111-4000-8000-000000000001';
const READER = '0c0c0c0a-0000-4000-8000-0000000000ff'; // any pane that is not the sibling

/** A minimal but real bed: one sibling pane with a prompt and a reply from today, so the digest
 *  has a non-empty [panes] body to either show or (wrongly) suppress. */
function bed() {
  const instances = require('../tools/scratch.js').mkdtemp('bd-inst-');
  const data = require('../tools/scratch.js').mkdtemp('bd-data-');
  const cwd = path.join(instances, 'a-pane');
  fs.mkdirSync(cwd, { recursive: true });
  const now = Date.now();
  fs.writeFileSync(
    path.join(data, 'board.jsonl'),
    [
      { pane: SIBLING, role: 'user', text: 'a prompt from another pane', ts: now - 60_000 },
      { pane: SIBLING, role: 'assistant', text: 'a reply long enough to read as a report rather than tool narration, from a pane that is not the reader', ts: now - 30_000 },
    ].map((o) => JSON.stringify(o)).join('\n') + '\n'
  );
  return { instances, data, cwd };
}

function run(b) {
  const out = execFileSync(process.execPath, [HOOK], {
    input: JSON.stringify({ cwd: b.cwd, session_id: READER, source: 'user' }),
    encoding: 'utf8',
    env: { ...process.env, CONSONANCE_INSTANCES: b.instances, CONSONANCE_DATA: b.data },
  }).trim();
  if (!out) return '';
  return JSON.parse(out).hookSpecificOutput.additionalContext;
}

test('no lock: the [panes] digest is delivered, with no blind line', () => {
  const b = bed();
  const line = run(b);
  assert.match(line, /\[panes\]/, 'the digest must reach the reader');
  assert.doesNotMatch(line, /\[blind\]/, 'no lock means no blind line');
});

test('active lock: the digest is WITHHELD and the mute declares itself', () => {
  const b = bed();
  fs.writeFileSync(path.join(b.data, 'blind.lock'),
    JSON.stringify({ until: new Date(Date.now() + 60_000).toISOString(), why: 'arm A' }));
  const line = run(b);
  assert.match(line, /withheld until/, 'an active window mutes the broadcast and says so');
  assert.doesNotMatch(line, /\[panes\]/, 'the pane bodies must not leak during a blind window');
  assert.ok(fs.existsSync(path.join(b.data, 'blind.lock')), 'an active lock is left in place');
});

test('EXPIRED lock: fails OPEN — the notice AND the digest both go out in one turn', () => {
  // The regression guard. Before the fix, emit() for the expiry notice exited the process before
  // the [panes] body ran, so this same run produced the notice with no digest — and every later
  // turn too, because nothing cleared the stale lock.
  const b = bed();
  fs.writeFileSync(path.join(b.data, 'blind.lock'),
    JSON.stringify({ until: new Date(Date.now() - 60_000).toISOString() }));
  const line = run(b);
  assert.match(line, /\[blind\] window expired/, 'the expiry must be declared, not silently inferred');
  assert.match(line, /\[panes\]/, 'the digest must resume in the SAME turn the window is found stale');
});

test('EXPIRED lock is cleared, so the notice fires once rather than every turn forever', () => {
  const b = bed();
  const lock = path.join(b.data, 'blind.lock');
  fs.writeFileSync(lock, JSON.stringify({ until: new Date(Date.now() - 60_000).toISOString() }));
  const first = run(b);
  assert.match(first, /\[blind\] window expired/);
  assert.ok(!fs.existsSync(lock), 'the stale lock must be removed once its expiry has been announced');
  const second = run(b);
  assert.match(second, /\[panes\]/, 'the next turn resumes clean');
  assert.doesNotMatch(second, /\[blind\]/, 'and does not re-announce an already-cleared window');
});

// ── THE ROSTER (L096, stall fix 4, `loop/stall_trace_2026-09-23.md`). The digest listed only panes
// that had exchanged today, and a live seat that was never dispatched was invisible: B sat on L for
// an hour while the chair read the digest as the roster. Every pane in <data>/panes.json now gets a
// row; a silent one reads "0 exch · idle since launch". No roster, or an unreadable one, prints what
// the digest printed before.
const ROSTER = [
  'aaaaaaaa-2222-4000-8000-00000000000a',
  'bbbbbbbb-2222-4000-8000-00000000000b',
  'cccccccc-2222-4000-8000-00000000000c',
  'dddddddd-2222-4000-8000-00000000000d', // silent
];

/** Three roster panes talked today, the fourth never did. Letters are registered for all four, the
 *  way the backend's letters.json names them. `roster` is what panes.json holds (undefined = no file). */
function rosterBed(roster, { raw } = {}) {
  const b = bed();
  const now = Date.now();
  const rows = ROSTER.slice(0, 3).map((pane, i) => ({ pane, role: 'user', text: `task ${i}`, ts: now - (i + 1) * 60_000 }));
  fs.writeFileSync(path.join(b.data, 'board.jsonl'), rows.map((o) => JSON.stringify(o)).join('\n') + '\n');
  fs.writeFileSync(path.join(b.data, 'letters.json'),
    JSON.stringify({ [ROSTER[0]]: 'A', [ROSTER[1]]: 'B', [ROSTER[2]]: 'C', [ROSTER[3]]: 'D' }));
  if (raw !== undefined) fs.writeFileSync(path.join(b.data, 'panes.json'), raw);
  else if (roster !== undefined) fs.writeFileSync(path.join(b.data, 'panes.json'), JSON.stringify(roster));
  return b;
}

/** The pane rows of a digest: the callsign that heads each row, in order. */
function paneRows(digest) {
  return digest.split('\n')
    .map((l) => /^(?:\[panes\] |\s+)([A-Z][A-Z0-9-]*)\s+≥?\d+ exch/.exec(l))
    .filter(Boolean).map((m) => m[1]);
}

const rosterOf = (ids) => ids.map((pane) => ({ pane, cwd: path.join(os.tmpdir(), 'roster-cwd'), label: 'brief', home: 'L' }));

test('ROSTER of 4, exchanges from 3: four rows, the silent seat included', () => {
  const rows = paneRows(run(rosterBed(rosterOf(ROSTER))));
  assert.deepStrictEqual([...rows].sort(), ['ALPHA', 'BRAVO', 'CHARLIE', 'DELTA']);
});

test('ROSTER: the silent seat reads "0 exch · idle since launch"', () => {
  const out = run(rosterBed(rosterOf(ROSTER)));
  assert.match(out, /DELTA\s+0 exch · idle since launch/);
});

test('ROSTER: a silent seat carries no asked/said/hands lines', () => {
  const lines = run(rosterBed(rosterOf(ROSTER))).split('\n');
  const i = lines.findIndex((l) => /DELTA\s+0 exch/.test(l));
  assert.ok(i >= 0);
  assert.ok(i >= 0 && !/↳/.test(lines[i + 1] || ''), 'a silent seat has no asked, said or hands line under it');
});

test('ROSTER: the reader is never listed to itself, even when it is on the roster', () => {
  const b = rosterBed(rosterOf([...ROSTER, READER]));
  fs.writeFileSync(path.join(b.data, 'letters.json'),
    JSON.stringify({ [ROSTER[0]]: 'A', [ROSTER[1]]: 'B', [ROSTER[2]]: 'C', [ROSTER[3]]: 'D', [READER]: 'E' }));
  assert.deepStrictEqual([...paneRows(run(b))].sort(), ['ALPHA', 'BRAVO', 'CHARLIE', 'DELTA']);
});

test('ROSTER: talking seats are listed before silent ones', () => {
  const rows = paneRows(run(rosterBed(rosterOf(ROSTER))));
  assert.strictEqual(rows[rows.length - 1], 'DELTA');
});

test('ROSTER: a roster entry that is not a pane uuid is ignored', () => {
  const rows = paneRows(run(rosterBed([...rosterOf(ROSTER), { pane: 'main' }, { cwd: 'no pane' }, 'junk'])));
  assert.deepStrictEqual([...rows].sort(), ['ALPHA', 'BRAVO', 'CHARLIE', 'DELTA']);
});

test('ROSTER: a seat on the roster twice gets one row', () => {
  const rows = paneRows(run(rosterBed(rosterOf([...ROSTER, ROSTER[3]]))));
  assert.strictEqual(rows.filter((r) => r === 'DELTA').length, 1);
});

test('ROSTER, nobody talked today: the roster alone is still shown', () => {
  const b = rosterBed(rosterOf(ROSTER));
  fs.writeFileSync(path.join(b.data, 'board.jsonl'), '');
  const rows = paneRows(run(b));
  assert.deepStrictEqual([...rows].sort(), ['ALPHA', 'BRAVO', 'CHARLIE', 'DELTA']);
});

for (const [label, opts] of [
  ['MISSING panes.json', [undefined, {}]],
  ['EMPTY roster []', [[], {}]],
  ['UNREADABLE panes.json', [undefined, { raw: '{not json' }]],
  ['NON-ARRAY panes.json', [undefined, { raw: '{"pane":"x"}' }]],
]) {
  test(`${label}: prints exactly what it printed before — the three talkers, no silent row`, () => {
    const out = run(rosterBed(...opts));
    assert.deepStrictEqual([...paneRows(out)].sort(), ['ALPHA', 'BRAVO', 'CHARLIE']);
    assert.doesNotMatch(out, /idle since launch/);
  });
}

test('MISSING roster and nobody talked today: still silent, as before', () => {
  const b = rosterBed(undefined);
  fs.writeFileSync(path.join(b.data, 'board.jsonl'), '');
  assert.strictEqual(run(b), '');
});

test('ROSTER: the columns stay aligned when the silent seat has the longest callsign', () => {
  const b = rosterBed(rosterOf(ROSTER));
  fs.writeFileSync(path.join(b.data, 'letters.json'),
    JSON.stringify({ [ROSTER[0]]: 'A', [ROSTER[1]]: 'B', [ROSTER[2]]: 'C', [ROSTER[3]]: 'N' })); // NOVEMBER, 8 > 7
  const cols = run(b).split('\n').map((l) => l.replace(/^\[panes\] /, '        '))
    .filter((l) => /\d+ exch/.test(l)).map((l) => l.search(/\d+ exch/));
  assert.strictEqual(cols.length, 4);
  assert.strictEqual(new Set(cols).size, 1, `the exch column must line up across every row, got ${cols}`);
});

// ── THE SEALED WINDOW (D130, E). Two sealed reads leaked through this digest on 2026-09-23: B's
// L113 context received C's "0 of 20" line in the UserPromptSubmit context of the very packet that
// dispatched the read (`handback/p-d130-blind-E_2026-09-24.md` §1). Nothing set a window. These run
// the real hook, end to end, with the packet as the prompt — the way the leak arrived.
const LIB = '0c0c0c0b-0000-4000-8000-00000000115b';
const MAIN = '0c0c0c0a-0000-4000-8000-000000000a01';
// The L113 packet's own head, verbatim from the board (2026-09-23T12:52:34Z).
const SEALED_PACKET = '\n\n<pasted_content id="465e">\n[chair:MAIN] B — L113, on L: you are one of TWO SEALED READERS again. '
  + 'The other reader works at the same time, and neither of you sees the other\'s answers.\n</pasted_content>';
const KEEPWARM = '[keep-warm, from the chair — not the keeper] Reply with exactly: ok';

function runAs(b, sid, prompt) {
  const out = execFileSync(process.execPath, [HOOK], {
    input: JSON.stringify({ cwd: b.cwd, session_id: sid, source: 'user', prompt }),
    encoding: 'utf8',
    env: { ...process.env, CONSONANCE_INSTANCES: b.instances, CONSONANCE_DATA: b.data },
  }).trim();
  return out ? JSON.parse(out).hookSpecificOutput.additionalContext : '';
}
/** The bed, with the reader registered as letter R, the way letters.json names panes. */
function sealedBed() {
  const b = bed();
  fs.writeFileSync(path.join(b.data, 'letters.json'), JSON.stringify({ [READER]: 'R', [SIBLING]: 'S' }));
  return b;
}
const SIB_TEXT = /from a pane that is not the reader/;
const ring = (b, letter, { ts = Date.now() + 1000, text } = {}) => fs.appendFileSync(path.join(b.data, 'board.jsonl'),
  JSON.stringify({ pane: LIB, role: 'user', text: text || `<pasted_content id="d7d4">\n[pane:${letter}] hand-back: exo_memory/handback/x.md`, ts }) + '\n');
const sealedFile = (b) => path.join(b.data, 'sealed.json');
const ownFile = (b, sid = READER) => path.join(b.data, `sealed-${sid}.json`); // what a seat writes; sealed.json is only read
const noSealed = (b) => !fs.readdirSync(b.data).some((f) => f.startsWith('sealed'));
const boardRows = (b) => fs.readFileSync(path.join(b.data, 'board.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));

test('SEALED: the dispatching prompt itself is muted, declared, and carries no sibling text', () => {
  const b = sealedBed();
  const out = runAs(b, READER, SEALED_PACKET);
  assert.match(out, /\[blind\] pane activity withheld — this prompt is a sealed read/);
  assert.doesNotMatch(out, /\[panes\]/);
  assert.doesNotMatch(out, SIB_TEXT);
});

test('SEALED: the window is recorded on disk and on the board', () => {
  const b = sealedBed();
  runAs(b, READER, SEALED_PACKET);
  const w = JSON.parse(fs.readFileSync(ownFile(b), 'utf8')).windows[READER];
  assert.strictEqual(w.letter, 'R');
  assert.ok(boardRows(b).some((r) => /^sealed window OPEN — for R/.test(r.text)), 'the OPEN must reach the board');
});

test('SEALED: a later ordinary prompt in the same window is still muted', () => {
  const b = sealedBed();
  runAs(b, READER, SEALED_PACKET);
  const out = runAs(b, READER, KEEPWARM);
  assert.match(out, /a sealed window is open for R/);
  assert.doesNotMatch(out, SIB_TEXT);
});

test('SEALED CRASH: a window left by a process that died is still declared on the next turn', () => {
  const b = sealedBed();
  const now = Date.now();
  fs.writeFileSync(sealedFile(b), JSON.stringify({ windows: { [READER]: { letter: 'R', opened: now - 600e3, until: now + 3600e3, why: 'crashed mid-read' } } }));
  const out = runAs(b, READER, KEEPWARM);
  assert.match(out, /a sealed window is open for R .*crashed mid-read/);
  assert.doesNotMatch(out, SIB_TEXT);
});

test('SEALED END: the reader\'s own ring ends the window — the digest resumes, and says why', () => {
  const b = sealedBed();
  runAs(b, READER, SEALED_PACKET);
  ring(b, 'R');
  const out = runAs(b, READER, KEEPWARM);
  assert.match(out, /\[blind\] sealed window for R ended — its hand-back rang at/);
  assert.match(out, /\[panes\]/);
});

test('SEALED END: the ended window is removed and CLOSED on the board', () => {
  const b = sealedBed();
  runAs(b, READER, SEALED_PACKET);
  ring(b, 'R');
  runAs(b, READER, KEEPWARM);
  assert.deepStrictEqual(JSON.parse(fs.readFileSync(ownFile(b), 'utf8')).windows, {});
  assert.ok(boardRows(b).some((r) => /^sealed window CLOSED — for R — its hand-back rang/.test(r.text)));
});

test('SEALED: ANOTHER seat\'s ring does not end this reader\'s window', () => {
  const b = sealedBed();
  runAs(b, READER, SEALED_PACKET);
  ring(b, 'S');
  assert.match(runAs(b, READER, KEEPWARM), /a sealed window is open for R/);
});

test('SEALED: another seat\'s ring that MENTIONS this reader\'s tag does not end the window', () => {
  // Found by the D130 mutants: with only the plain case above, "any [pane:X] at the head ends every
  // window" survived, because the row prefilter hid it. A ring citing another seat is ordinary.
  const b = sealedBed();
  runAs(b, READER, SEALED_PACKET);
  ring(b, 'S', { text: '[pane:S] hand-back: exo_memory/handback/x.md — [pane:R] is still reading' });
  assert.match(runAs(b, READER, KEEPWARM), /a sealed window is open for R/);
});

test('SEALED: a REFUSED ring does not end the window', () => {
  const b = sealedBed();
  runAs(b, READER, SEALED_PACKET);
  ring(b, 'R', { text: 'call_librarian REFUSED from R: [pane:R] hand-back: exo_memory/handback/x.md' });
  assert.match(runAs(b, READER, KEEPWARM), /a sealed window is open for R/);
});

test('SEALED: a ring from BEFORE the window opened does not end it', () => {
  const b = sealedBed();
  ring(b, 'R', { ts: Date.now() - 5000 });
  runAs(b, READER, SEALED_PACKET);
  assert.match(runAs(b, READER, KEEPWARM), /a sealed window is open for R/);
});

test('SEALED: a seat NOT in the read keeps its digest while the reader is muted', () => {
  const b = sealedBed();
  runAs(b, READER, SEALED_PACKET);
  const other = 'eeeeeeee-3333-4000-8000-00000000000e';
  assert.match(runAs(b, other, KEEPWARM), /\[panes\]/);
});

for (const [who, sid] of [['the chair', MAIN], ['the librarian', LIB]]) {
  test(`SEALED: ${who} is never muted, even by a sealed-looking prompt`, () => {
    const b = sealedBed();
    const out = runAs(b, sid, SEALED_PACKET);
    assert.match(out, /\[panes\]/);
    assert.ok(noSealed(b), `${who} must never get a window`);
  });
}

test('SEALED DAMAGE: an unreadable sealed file mutes a pane, fails CLOSED, and says how to clear it', () => {
  const b = sealedBed();
  fs.writeFileSync(sealedFile(b), '{"windows": {"torn');
  const out = runAs(b, 'eeeeeeee-3333-4000-8000-00000000000e', KEEPWARM);
  assert.match(out, /sealed-read file is present but unreadable, so this failed CLOSED/);
  assert.match(out, /Fix or remove/);
  assert.doesNotMatch(out, SIB_TEXT);
});

test('SEALED DAMAGE: a seat\'s own unreadable file mutes that seat, names the file, and leaves the others alone', () => {
  const b = sealedBed();
  fs.writeFileSync(ownFile(b), '{"windows": {"torn');
  const out = runAs(b, READER, KEEPWARM);
  assert.match(out, /sealed-read file is present but unreadable, so this failed CLOSED for this seat/);
  assert.ok(out.includes(ownFile(b)));
  assert.doesNotMatch(out, SIB_TEXT);
  assert.match(runAs(b, 'eeeeeeee-3333-4000-8000-00000000000e', KEEPWARM), /\[panes\]/);
});

test('SEALED DAMAGE: the chair keeps its view even when the sealed file is unreadable', () => {
  const b = sealedBed();
  fs.writeFileSync(sealedFile(b), 'not json');
  assert.match(runAs(b, MAIN, KEEPWARM), /\[panes\]/);
});

test('SEALED EXPIRY: a window past its backstop resumes the digest and declares the expiry', () => {
  const b = sealedBed();
  const now = Date.now();
  fs.writeFileSync(sealedFile(b), JSON.stringify({ windows: { [READER]: { letter: 'R', opened: now - 13 * 3600e3, until: now - 3600e3 } } }));
  const out = runAs(b, READER, KEEPWARM);
  assert.match(out, /sealed window for R EXPIRED at .* with no hand-back rung/);
  assert.match(out, /\[panes\]/);
});

test('SEALED: a prompt that only QUOTES a sealed read but is not a chair dispatch opens nothing', () => {
  const b = sealedBed();
  const out = runAs(b, READER, 'This session is being continued from a previous conversation. [chair:MAIN] B — L113: you are one of TWO SEALED READERS');
  assert.match(out, /\[panes\]/);
  assert.ok(noSealed(b));
});

// D309 (seat A): a hand-back ring that ends on the app's send line still ends the reader's own sealed window.
test('SEALED END: the reader\'s own ring ends the window when it carries the send line, and another seat\'s ring with it still does not (D309)', () => {
  const SENT = '\n[sent 2026-10-12T07:25:51Z · Oct 12, 1:25 AM local · HELD 312 s · delivered 2026-10-12T07:31:03Z · Oct 12, 1:31 AM local]';
  const b = sealedBed();
  runAs(b, READER, SEALED_PACKET);
  ring(b, 'S', { text: '<pasted_content id="d7d4">\n[pane:S] hand-back: exo_memory/handback/x.md' + SENT });
  assert.match(runAs(b, READER, KEEPWARM), /a sealed window is open for R/);
  ring(b, 'R', { text: '<pasted_content id="d7d4">\n[pane:R] hand-back: exo_memory/handback/x.md' + SENT });
  assert.match(runAs(b, READER, KEEPWARM), /sealed window for R ended — its hand-back rang at/);
});

// L198 (B), fix 2c of loop/stall_trace_403_packets_eaten_2026-11-13.md: between 09:46:56Z and 09:50:16Z the API answered 403 to
// three panes, seven packets were stamped DELIVERED into them, none was acted on, and no seat was told. The digest now says so in
// ONE line at the top: every pane whose newest line is an API error ("Please run /login" or "API Error"), by name.
const API_C = 'cccccccc-2222-4000-8000-000000000003';
const API_A = 'aaaaaaaa-3333-4000-8000-000000000001';
const CLEAN = 'eeeeeeee-4444-4000-8000-000000000005';
const ERR_403 = 'Please run /login · API Error: 403 Attention Required! | Cloudflare';
function apiBed(extra = [], now = Date.now()) {
  const instances = require('../tools/scratch.js').mkdtemp('bd-inst-');
  const data = require('../tools/scratch.js').mkdtemp('bd-data-');
  const cwd = path.join(instances, 'a-pane');
  fs.mkdirSync(cwd, { recursive: true });
  const rows = [
    { pane: API_C, role: 'user', text: '[chair:MAIN] C: a packet delivered into the pane', ts: now - 300_000 },
    { pane: API_C, role: 'assistant', text: ERR_403, ts: now - 290_000 },
    { pane: API_A, role: 'assistant', text: 'a long and substantive report from A, written before the error, about its own work', ts: now - 400_000 },
    { pane: API_A, role: 'user', text: '<task-notification> a task result delivered into the pane', ts: now - 330_000 },
    { pane: API_A, role: 'assistant', text: 'API Error: 529 Overloaded', ts: now - 320_000 },
    { pane: CLEAN, role: 'user', text: 'a prompt for the clean pane', ts: now - 60_000 },
    { pane: CLEAN, role: 'assistant', text: 'a reply long enough to read as a report rather than tool narration, from a pane that is well', ts: now - 30_000 },
    ...extra.map((r) => ({ ...r, ts: now + r.ts })),
  ];
  fs.writeFileSync(path.join(data, 'board.jsonl'), rows.map((o) => JSON.stringify(o)).join('\n') + '\n');
  fs.writeFileSync(path.join(data, 'letters.json'), JSON.stringify({ [API_C]: 'C', [API_A]: 'A', [CLEAN]: 'E' }));
  return { instances, data, cwd };
}

test('L198 2c: every pane whose last line is an API error is named in ONE line at the top of [panes]', () => {
  const out = run(apiBed());
  const top = out.split('\n')[0];
  assert.match(top, /^\[panes\] API ERROR/, 'the first line of the digest is the API-error line');
  assert.match(top, /CHARLIE/, 'the pane whose last line is the 403 text is named');
  assert.match(top, /ALPHA/, '"API Error" without "/login" is named too');
  assert.doesNotMatch(top, /ECHO/, 'a pane whose last line is clean is not named');
  assert.match(out, /ECHO\s+\d+ exch today/, 'the usual rows still follow');
});

test('L198 2c: one clean line from the pane clears it', () => {
  const out = run(apiBed([{ pane: API_C, role: 'assistant', text: 'back: logged in, reading the packet now', ts: -1_000 }]));
  const top = out.split('\n')[0];
  assert.doesNotMatch(top, /CHARLIE/, 'C replied cleanly after the error, so it is not named');
  assert.match(top, /^\[panes\] API ERROR.*ALPHA/, 'A still is');
  const none = run(apiBed([
    { pane: API_C, role: 'assistant', text: 'ok', ts: -2_000 },
    { pane: API_A, role: 'assistant', text: 'ok', ts: -1_000 },
  ]));
  assert.doesNotMatch(none, /API ERROR/, 'with no pane on an error, no API-error line at all');
});

// D677 (pane P, 2026-11-23): THE CLOCK JUST AFTER LOCAL MIDNIGHT. A js-suite run that began at 00:04 local had the row above red once
// ("doesNotMatch /CHARLIE/"); alone and under load it passed 6 of 6. The digest drops every board row from before local midnight
// (`dayStart`), and the API bed's rows are dated up to 300 s before now. These rows run the digest with its clock 30 s after local
// midnight (a preload that replaces Date in the digest's process only), the bed dated from that same clock.
const CLOCK = path.join(require('../tools/scratch.js').mkdtemp('bd-clock-'), 'clock.js');
fs.writeFileSync(CLOCK, [
  "'use strict';",
  'const RealDate = Date, offset = Number(process.env.BD_FAKE_NOW) - RealDate.now();',
  'class FakeDate extends RealDate {',
  '  constructor(...a) { if (a.length) super(...a); else super(RealDate.now() + offset); }',
  '  static now() { return RealDate.now() + offset; }',
  '}',
  'globalThis.Date = FakeDate;',
].join('\n') + '\n');
function runAt(b, at) {
  const out = execFileSync(process.execPath, [HOOK], {
    input: JSON.stringify({ cwd: b.cwd, session_id: READER, source: 'user' }),
    encoding: 'utf8',
    env: { ...process.env, CONSONANCE_INSTANCES: b.instances, CONSONANCE_DATA: b.data, NODE_OPTIONS: `--require "${CLOCK.replace(/\\/g, '/')}"`, BD_FAKE_NOW: String(at) },
  }).trim();
  if (!out) return '';
  return JSON.parse(out).hookSpecificOutput.additionalContext;
}
const justAfterMidnight = () => { const d = new Date(); d.setHours(0, 0, 30, 0); return d.getTime(); };

test('the clock 30 s after local midnight: a pane whose last line, minutes before midnight, is an API error is still named', () => {
  const at = justAfterMidnight();
  const top = runAt(apiBed([], at), at).split('\n')[0];
  assert.match(top, /^\[panes\] API ERROR/, 'the pane is still down at 00:00:30; midnight did not make it reply: ' + top);
  assert.match(top, /CHARLIE/, 'the pane whose 403 came at 23:55 is named');
  assert.match(top, /ALPHA/, 'and the one whose 529 came at 23:54');
});

test('the clock 30 s after local midnight: one clean line from the pane clears it', () => {
  const at = justAfterMidnight();
  const top = runAt(apiBed([{ pane: API_C, role: 'assistant', text: 'back: logged in, reading the packet now', ts: -1_000 }], at), at).split('\n')[0];
  assert.doesNotMatch(top, /CHARLIE/, 'C replied cleanly after the error, so it is not named: ' + top);
  assert.match(top, /^\[panes\] API ERROR.*ALPHA/, 'A still is: ' + top);
});

// THE READY STAMP. "idle" here is the time since a pane's newest board text row, and a turn that sits inside one long tool call
// writes no text, so a pane at work read "idle". The pane's own hooks keep a stamp, <data>/ready/<pane>.json: a prompt writes
// ready:false and only a Stop writes ready:true. When that stamp says the turn is still open, the row says "working, no text"
// in place of "idle". A stamp that is missing or unreadable keeps the row as it was (the app's own reading of such a stamp is
// "absent", never "working"). The clock is fixed at local noon so the rows never cross midnight.
function staleBed(at, stamp) {
  const b = bed();
  fs.writeFileSync(path.join(b.data, 'board.jsonl'), [
    { pane: SIBLING, role: 'user', text: 'a prompt from another pane', ts: at - 11 * 60_000 },
    { pane: SIBLING, role: 'assistant', text: 'a reply long enough to read as a report rather than tool narration, from a pane that is not the reader', ts: at - 10 * 60_000 },
  ].map((o) => JSON.stringify(o)).join('\n') + '\n');
  if (stamp !== undefined) {
    fs.mkdirSync(path.join(b.data, 'ready'), { recursive: true });
    fs.writeFileSync(path.join(b.data, 'ready', `${SIBLING}.json`), typeof stamp === 'string' ? stamp : JSON.stringify(stamp));
  }
  return b;
}
const localNoon = () => { const d = new Date(); d.setHours(12, 0, 0, 0); return d.getTime(); };
const stampAt = (at, ready) => ({ ready, at: new Date(at - 11 * 60_000).toISOString(), event: ready ? 'stop' : 'prompt', pane: SIBLING });

test('ready stamp: a pane whose turn is open and whose last text is 10 minutes old reads "working, no text 10m", not "idle"', () => {
  const at = localNoon();
  const out = runAt(staleBed(at, stampAt(at, false)), at);
  assert.match(out, /exch today · working, no text 10m/, out);
  assert.doesNotMatch(out, /idle 10m/, out);
});

test('ready stamp: a pane whose turn has ended still reads "idle 10m"', () => {
  const at = localNoon();
  const out = runAt(staleBed(at, stampAt(at, true)), at);
  assert.match(out, /exch today · idle 10m/, out);
  assert.doesNotMatch(out, /working, no text/, out);
});

test('ready stamp: with no stamp the row is as before, "idle 10m"', () => {
  const at = localNoon();
  const out = runAt(staleBed(at), at);
  assert.match(out, /exch today · idle 10m/, out);
  assert.doesNotMatch(out, /working, no text/, out);
});

test('ready stamp: an unreadable stamp is read as no stamp, "idle 10m"', () => {
  const at = localNoon();
  const out = runAt(staleBed(at, '{"ready":fal'), at);
  assert.match(out, /exch today · idle 10m/, out);
  assert.doesNotMatch(out, /working, no text/, out);
});

test('ready stamp: a recent pane keeps "last", whatever its stamp says', () => {
  const at = localNoon();
  const b = staleBed(at, stampAt(at, false));
  fs.writeFileSync(path.join(b.data, 'board.jsonl'), JSON.stringify({ pane: SIBLING, role: 'assistant', text: 'a reply long enough to read as a report rather than tool narration, from a pane that is not the reader', ts: at - 60_000 }) + '\n');
  const out = runAt(b, at);
  assert.match(out, /exch today · last 1m/, out);
  assert.doesNotMatch(out, /working, no text/, out);
});

// ── A SEALED READ SENT THROUGH A LAP GRAPH, end to end: the order names the packet file, and the hand-back is the app's hand_on row.
test('SEALED, by a graph order: the packet file opens the window, a refused hand_on keeps it, an accepted one ends it', () => {
  const b = sealedBed();
  const packet = path.join(b.data, 'packet.md');
  fs.writeFileSync(packet, 'Pane R: you are the sealed reader.\n');
  const first = runAs(b, READER, `[graph:T9 →n1] Your packet: ${packet}. Yours is a first step of this lap's graph. When you finish, write your hand-back to h.md and call hand_on.`);
  assert.match(first, /\[blind\] pane activity withheld — this prompt is a sealed read/);
  assert.doesNotMatch(first, SIB_TEXT);
  const chair = (text) => fs.appendFileSync(path.join(b.data, 'board.jsonl'), JSON.stringify({ pane: 'chair', role: 'committee', text, ts: Date.now() + 1000 }) + '\n');
  chair('hand_on R REFUSED — refused: h.md is not a file');
  assert.match(runAs(b, READER, KEEPWARM), /a sealed window is open for R/);
  chair('hand_on R: lap T9 n1→n2 accepted; gates running');
  const out = runAs(b, READER, KEEPWARM);
  assert.match(out, /sealed window for R ended/);
  assert.match(out, /\[panes\]/);
});

// ── A PANE WITH NO ROW SINCE LOCAL MIDNIGHT. The digest counts today's rows only, so just after midnight a pane that spoke at 23:50
// was listed as "idle since launch", and a reader took a seat inside a long tool call as free. The clock is 30 s after midnight.
const MIN = 60_000;
/** One roster pane, S. `rows` and `stamp.at` and `launch` are minutes before the digest's clock. */
function silentRow({ rows = [], stamp, launch } = {}) {
  const at = justAfterMidnight(), b = bed();
  const iso = (m) => new Date(at - m * MIN).toISOString();
  fs.writeFileSync(path.join(b.data, 'board.jsonl'), rows.map(([m, role]) => JSON.stringify({ pane: SIBLING, role, text: 'a line on the board', ts: at - m * MIN })).join('\n') + '\n');
  fs.writeFileSync(path.join(b.data, 'letters.json'), JSON.stringify({ [SIBLING]: 'S' }));
  fs.writeFileSync(path.join(b.data, 'panes.json'), JSON.stringify([{ pane: SIBLING }]));
  if (stamp) {
    fs.mkdirSync(path.join(b.data, 'ready'));
    fs.writeFileSync(path.join(b.data, 'ready', `${SIBLING}.json`), JSON.stringify({ ready: stamp.ready, at: iso(stamp.at) }));
  }
  if (launch !== undefined) fs.writeFileSync(path.join(b.data, 'app-started.json'), JSON.stringify({ at: iso(launch), pid: 1 }));
  return runAt(b, at);
}
const SPOKE = [[12, 'user'], [11, 'assistant']];

test('just after midnight: a pane inside a turn that began before it reads "working", not "idle since launch"', () => {
  assert.match(silentRow({ rows: SPOKE, stamp: { ready: false, at: 12 }, launch: 600 }), /SIERRA\s+0 exch today · working, no text 11m$/);
});

test('just after midnight: a pane whose turn ended before it reads when it last spoke', () => {
  assert.match(silentRow({ rows: SPOKE, stamp: { ready: true, at: 11 }, launch: 600 }), /SIERRA\s+0 exch today · idle 11m$/);
  assert.match(silentRow({ rows: SPOKE }), /SIERRA\s+0 exch today · idle 11m$/, 'with no stamp too');
  assert.match(silentRow({ rows: [[2, 'assistant']] }), /SIERRA\s+0 exch today · last 2m$/, 'a recent one reads "last", as the other rows do');
});

test('a silent pane with no row in reach is described by its stamp', () => {
  assert.match(silentRow({ stamp: { ready: false, at: 12 }, launch: 600 }), /SIERRA\s+0 exch today · working 12m$/);
  assert.match(silentRow({ stamp: { ready: true, at: 200 }, launch: 600 }), /SIERRA\s+0 exch today · idle 3h 20m$/);
});

test('a pane that has not spoken since launch still says so, and a stamp from before the launch does not make it "working"', () => {
  assert.match(silentRow({ launch: 60 }), /SIERRA\s+0 exch · idle since launch$/);
  assert.match(silentRow({ stamp: { ready: false, at: 300 }, launch: 60 }), /SIERRA\s+0 exch · idle since launch$/);
  assert.match(silentRow({ rows: [[300, 'assistant']], stamp: { ready: false, at: 301 }, launch: 60 }), /SIERRA\s+0 exch · idle since launch, last spoke 5h 0m ago$/);
});

test('a silent pane\'s replayed history is not read as when it last spoke', () => {
  assert.match(silentRow({ rows: Array.from({ length: 30 }, () => [11, 'assistant']) }), /SIERRA\s+0 exch · idle since launch$/);
});

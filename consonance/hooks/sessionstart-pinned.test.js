/* Tests for sessionstart-pinned.js (D689, exo_memory/loop/packet_room_pinned_carry_2026-12-02.md): a seat's own pinned file, injected word for word
 * after a compaction and at a resume, cut with a line over 2,000 bytes, and nothing (never a blocked start) when the file is missing or unreadable.
 * The fixed seats (main, librarian, harmonia) are served at a startup too, under a cap of 9,500 bytes (the hook cap less 500). A builder (a sibling-<id> folder) is
 * served at a startup too, under 2,000 bytes, and its file is named by its LETTER, never its folder: the app's letters.json (pane id -> letter)
 * looked up by the pane id the app puts in CONSONANCE_PANE, and only when the session is the pane's own (payload session_id == that id).
 *
 * Every row runs the hook as Claude Code does: a SessionStart payload on stdin, the output read from stdout. The seat is the pane's own folder
 * directly under the instances folder (~/.consonance.json instances_dir), the room is ~/.consonance.json room_path two levels up.
 *
 * Run: node --test consonance/hooks/sessionstart-pinned.test.js
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const HOOK = path.join(__dirname, 'sessionstart-pinned.js');
const { FIXED_CAP } = require('./sessionstart-pinned.js');   // 9,500 bytes: the hook cap less room for the header and the cut line
const tmp = (p) => require('../tools/scratch.js').mkdtemp(p);
const CLEAN = (env) => { const e = { ...process.env }; for (const k of Object.keys(e)) if (/^(CONSONANCE_|CLAUDE_OVERSEER)/.test(k)) delete e[k]; return { ...e, ...env }; };

/** A room (exo_memory/BOOT.md, exo_memory/pinned/), an instances folder with the seat's own folder, a data folder, and a home whose
 * ~/.consonance.json names all three. `pinned` is the content (a Buffer or string) of exo_memory/pinned/<name>.md, or null for no file;
 * `name` is the seat by default. `letters` is the app's pane id -> letter record, written to <data>/letters.json (a string is written as is),
 * or null for none. */
function world({ seat = 'librarian', pinned = null, name = seat, letters = null } = {}) {
  const root = tmp('pinned-');
  const repo = path.join(root, 'repo'), inst = path.join(root, 'instances'), data = path.join(root, 'data'), home = path.join(root, 'home');
  for (const d of [path.join(repo, 'exo_memory', 'pinned'), path.join(inst, seat), data, home]) fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(repo, 'exo_memory', 'BOOT.md'), 'room\n');
  fs.writeFileSync(path.join(home, '.consonance.json'), JSON.stringify({ room_path: path.join(repo, 'exo_memory', 'BOOT.md'), instances_dir: inst, data_dir: data }));
  const file = path.join(repo, 'exo_memory', 'pinned', `${name}.md`);
  if (pinned !== null) fs.writeFileSync(file, pinned);
  if (letters !== null) fs.writeFileSync(path.join(data, 'letters.json'), typeof letters === 'string' ? letters : JSON.stringify(letters));
  return { root, repo, inst, data, home, file, cwd: path.join(inst, seat) };
}
function run(w, payload, env = {}) {
  const r = spawnSync(process.execPath, [HOOK], { input: typeof payload === 'string' ? payload : JSON.stringify(payload), encoding: 'utf8', timeout: 15000, windowsHide: true,
    env: CLEAN({ USERPROFILE: w.home, HOME: w.home, ...env }) });
  const ctx = r.stdout ? JSON.parse(r.stdout).hookSpecificOutput.additionalContext : null;
  return { status: r.status, stdout: r.stdout, ctx };
}
const ledger = (w) => { try { return fs.readFileSync(path.join(w.data, 'sessionstart-pinned.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l)); } catch (_) { return []; } };

// A seat's carry as the librarian's will be: several lines, a non-ASCII character, CRLF line ends, no newline at the end.
const CARRY = '# pinned: librarian\r\n- the falsifier: **If it is again an inventory or an audit, this letter did nothing as text.**\r\n- TIER: prove it (a gate) — seen at once: no\r\n- today: exo_memory/librarian/2026-12-02.md';

test('after a compact start, the seat file\'s exact bytes are in the injected context', () => {
  const w = world({ pinned: CARRY });
  const r = run(w, { hook_event_name: 'SessionStart', source: 'compact', cwd: w.cwd, session_id: 's1' });
  assert.strictEqual(r.status, 0);
  assert.ok(r.ctx, 'something was injected');
  assert.ok(r.ctx.includes(CARRY), 'the whole file, byte for byte, CRLF and the dash included');
  assert.ok(Buffer.from(r.ctx, 'utf8').includes(fs.readFileSync(w.file)), 'the file\'s bytes appear unchanged in the context\'s bytes');
  assert.ok(!/cut/i.test(r.ctx.replace(CARRY, '')), 'a file under the cap carries no cut line');
  assert.ok(r.ctx.includes('exo_memory/pinned/librarian.md'), 'the injection names the file it carries');
});

// A builder's seat: its folder is sibling-<id>, its file is named by its letter, its cap is 2,000 bytes (the fixed seats' rows are at the end).
// The folder name and the pane id differ on purpose: the app mints the folder's id apart from the pane's.
const BUILDER = 'sibling-0845a868';
const PANE = '6fe15f0a-1111-4222-8333-444455556666', LETTER = 'C';
const builderWorld = (pinned, { letters = { [PANE]: LETTER }, name = LETTER } = {}) => world({ seat: BUILDER, pinned, name, letters });
/** Run the hook as the builder pane PANE: the app's env id and a payload whose session id is the same pane. */
const runAsPane = (w, source, { pane = PANE, session = pane } = {}) => run(w, { source, cwd: w.cwd, session_id: session }, pane === null ? {} : { CONSONANCE_PANE: pane });

test('a builder is served its letter\'s carry at a startup, a resume and a compaction', () => {
  const w = builderWorld(CARRY);
  for (const source of ['startup', 'resume', 'compact']) {
    const r = runAsPane(w, source);
    assert.strictEqual(r.status, 0, source);
    assert.ok(r.ctx && r.ctx.includes(CARRY), `${source}: the carry, word for word`);
    assert.ok(r.ctx.includes(`exo_memory/pinned/${LETTER}.md`), `${source}: the injection names the letter's file`);
  }
  assert.deepStrictEqual(ledger(w).filter((x) => x.event === 'emitted').map((x) => [x.source, x.seat, x.letter]),
    [['startup', BUILDER, LETTER], ['resume', BUILDER, LETTER], ['compact', BUILDER, LETTER]], 'the ledger names the folder and the letter');
});

test('a builder with no carry file gets nothing, no error, and the start goes on', () => {
  const w = builderWorld(null);
  const r = runAsPane(w, 'startup');
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '', 'nothing on stdout');
  assert.deepStrictEqual(ledger(w).map((x) => [x.event, x.letter, x.code]), [['none', LETTER, 'ENOENT']], 'one row: no file, not an error');
});

test('a builder is never served a file named by its folder', () => {
  const w = builderWorld('the folder\'s carry', { name: BUILDER });   // pinned/sibling-0845a868.md exists; pinned/C.md does not
  for (const source of ['startup', 'compact']) assert.strictEqual(runAsPane(w, source).stdout, '', source);
});

test('a builder folder whose pane has no letter gets nothing (no pane id, an id not in the record, no record)', () => {
  const unknown = builderWorld(CARRY, { letters: { 'another-pane': 'B' } });
  assert.strictEqual(runAsPane(unknown, 'startup').stdout, '', 'an id the record does not name');
  assert.strictEqual(runAsPane(builderWorld(CARRY), 'startup', { pane: null, session: PANE }).stdout, '', 'no CONSONANCE_PANE, though the session id has a letter');
  const none = world({ seat: BUILDER, pinned: CARRY, name: LETTER });   // no letters.json at all
  const r = runAsPane(none, 'compact');
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '', 'no letters.json');
  assert.ok(ledger(unknown).every((x) => x.event === 'skipped'), 'each is a skipped row');
});

test('a session that is not the pane\'s own gets nothing, even in the builder\'s folder', () => {
  const w = builderWorld(CARRY);
  assert.strictEqual(runAsPane(w, 'startup', { session: 'some-other-session' }).stdout, '', 'a different session id');
  assert.strictEqual(run(w, { source: 'startup', cwd: w.cwd }, { CONSONANCE_PANE: PANE }).stdout, '', 'no session id');
});

test('a record that is half written, or a letter not in the letter\'s shape, serves nothing and exits 0', () => {
  const torn = builderWorld(CARRY, { letters: `{"${PANE}":"C","9f` });
  const r = runAsPane(torn, 'startup');
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '', 'a torn letters.json');
  assert.ok(ledger(torn).some((x) => x.event === 'error'), 'the torn record is an error row');
  for (const bad of ['#', '../librarian', 'c', 'main', '']) {
    // a file waits where the bad letter would point, so only the shape check stands between it and the context
    const w = world({ seat: BUILDER, pinned: null, letters: { [PANE]: bad } });
    const at = path.join(w.repo, 'exo_memory', 'pinned', `${bad}.md`);
    fs.mkdirSync(path.dirname(at), { recursive: true });
    fs.writeFileSync(at, CARRY);
    assert.strictEqual(runAsPane(w, 'startup').stdout, '', `letter ${JSON.stringify(bad)}`);
  }
});

test('a fixed seat is served its own file even when its pane id has a letter', () => {
  const w = world({ seat: 'main', pinned: CARRY, letters: { [PANE]: 'D' } });
  fs.writeFileSync(path.join(w.repo, 'exo_memory', 'pinned', 'D.md'), 'the letter D\'s file');
  const r = runAsPane(w, 'startup');
  assert.ok(r.ctx && r.ctx.includes(CARRY), 'main.md, word for word');
  assert.ok(!r.ctx.includes('the letter D\'s file'), 'never D.md');
});

test('a seat that is neither fixed nor a builder is served as before: after a compaction, not at a startup', () => {
  const w = world({ seat: 'third-place', pinned: CARRY });
  assert.ok(run(w, { source: 'compact', cwd: w.cwd }).ctx.includes(CARRY), 'compact');
  assert.strictEqual(run(w, { source: 'startup', cwd: w.cwd }).stdout, '', 'startup');
});

// AMENDED BY NAME (D738, pane E): these two rows ran as a builder; a builder now has its own cap (BUILDER_CAP, rows below), so they run
// on a seat that is neither fixed nor a builder, where the 2,000-byte rule still holds. Same assertions.
const otherWorld = (pinned) => world({ seat: 'third-place', pinned });
test('a file over 2,000 bytes is injected up to the cap with a line saying it was cut, never dropped', () => {
  // 1,999 ASCII bytes and then a 3-byte character straddling the cap: the cut must not split it.
  const head = 'a'.repeat(1999), body = head + '—' + 'tail that is past the cap\n'.repeat(40);
  const w = otherWorld(body);
  const size = Buffer.byteLength(body);
  const r = run(w, { source: 'compact', cwd: w.cwd });
  assert.strictEqual(r.status, 0);
  assert.ok(r.ctx.includes(head), 'the first 1,999 bytes are there');
  assert.ok(!r.ctx.includes('tail that is past the cap'), 'nothing past the cap');
  assert.ok(!r.ctx.includes('�'), 'no character is split at the cut');
  const cut = r.ctx.split('\n').find((l) => /\bcut\b/i.test(l));
  assert.ok(cut, 'a line says it was cut');
  assert.ok(cut.includes(String(size)) || cut.includes(size.toLocaleString('en-US')), `the cut line gives the file's size (${size}): ${cut}`);
  assert.ok(cut.includes('exo_memory/pinned/third-place.md'), 'the cut line names the file to open for the rest');
  assert.ok(ledger(w).some((x) => x.event === 'emitted' && x.cut === true), 'the ledger records the cut');
});

test('a file of exactly 2,000 bytes is whole and carries no cut line', () => {
  const body = 'b'.repeat(2000);
  const w = otherWorld(body);
  const r = run(w, { source: 'compact', cwd: w.cwd });
  assert.ok(r.ctx.includes(body));
  assert.ok(!/\bcut\b/i.test(r.ctx));
  assert.deepStrictEqual(ledger(w).filter((x) => x.event === 'emitted').map((x) => [x.bytes, x.cut]), [[2000, false]], 'the ledger records it whole, not cut');
});

test('a missing file injects nothing and the start goes on', () => {
  const w = world({ pinned: null });
  const r = run(w, { source: 'compact', cwd: w.cwd });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '', 'nothing on stdout');
  assert.ok(ledger(w).some((x) => x.event === 'none' && x.seat === 'librarian'), 'a ledger row says there was no file');
});

test('an unreadable file does not block: nothing injected, exit 0, the error in the ledger', () => {
  const w = world({ pinned: null });
  fs.mkdirSync(w.file);   // a folder where the file should be: every read of it fails
  const r = run(w, { source: 'compact', cwd: w.cwd });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '');
  assert.ok(ledger(w).some((x) => x.event === 'error'), 'the error is recorded');
});

test('a payload that is not JSON, or a cwd that is not a seat, injects nothing and exits 0', () => {
  const w = world({ pinned: CARRY });
  for (const p of ['not json', '', JSON.stringify({ source: 'compact' }), JSON.stringify({ source: 'compact', cwd: w.repo }),
    JSON.stringify({ source: 'compact', cwd: path.join(w.repo, 'exo_memory', 'librarian') })]) {
    const r = run(w, p);
    assert.strictEqual(r.status, 0, p);
    assert.strictEqual(r.stdout, '', `nothing injected for ${p.slice(0, 60)}`);
  }
});

test('each seat gets its own file only', () => {
  const w = builderWorld('C carry');
  fs.writeFileSync(path.join(w.repo, 'exo_memory', 'pinned', 'librarian.md'), 'the librarian\'s carry');
  const r = runAsPane(w, 'compact');
  assert.ok(r.ctx.includes('C carry'));
  assert.ok(!r.ctx.includes('the librarian\'s carry'));
  assert.ok(r.ctx.includes(`exo_memory/pinned/${LETTER}.md`));
});

test('a fresh pane, an overseer run and a dreaming instance get nothing', () => {
  const w = world({ seat: 'fresh-0c607a8e', pinned: CARRY });
  assert.strictEqual(run(w, { source: 'compact', cwd: w.cwd }).stdout, '', 'fresh pane');
  const v = world({ pinned: CARRY });
  assert.strictEqual(run(v, { source: 'compact', cwd: v.cwd }, { CLAUDE_OVERSEER_RUN: '1' }).stdout, '', 'overseer run');
  assert.strictEqual(run(v, { source: 'compact', cwd: v.cwd }, { CONSONANCE_DREAM: '1' }).stdout, '', 'dream');
});

test('the seeded librarian file in the repo is within the cap', () => {
  const f = path.join(__dirname, '..', '..', 'exo_memory', 'pinned', 'librarian.md');
  const n = fs.statSync(f).size;
  assert.ok(n > 0 && n <= FIXED_CAP, `exo_memory/pinned/librarian.md is ${n} bytes`);
});

// ---- the fixed seats (main, librarian, harmonia) are woken fresh mid-lap, so a startup is served, under a cap of 9,500 bytes (FIXED_CAP) ----

test('at a startup each fixed seat is served its own carry, word for word', () => {
  for (const seat of ['main', 'librarian', 'harmonia']) {
    const w = world({ seat, pinned: CARRY });
    const r = run(w, { source: 'startup', cwd: w.cwd });
    assert.strictEqual(r.status, 0, seat);
    assert.ok(r.ctx && r.ctx.includes(CARRY), `${seat}: the carry, word for word, at a startup`);
    assert.ok(r.ctx.includes(`exo_memory/pinned/${seat}.md`), `${seat}: the injection names its own file`);
    assert.ok(ledger(w).some((x) => x.event === 'emitted' && x.source === 'startup' && x.seat === seat), `${seat}: the ledger records the startup`);
  }
});

test('at a startup a folder that is neither fixed nor a builder is not served and leaves no ledger row', () => {
  const w = world({ seat: 'third-place', pinned: CARRY });
  const r = run(w, { source: 'startup', cwd: w.cwd });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '', 'nothing on stdout');
  assert.deepStrictEqual(ledger(w), [], 'not worth a row per start');
});

test('a fixed seat\'s 6,803-byte carry comes through whole, at a startup and after a compaction', () => {
  const line = '- a line of the chair\'s carry, with a dash — and a CRLF\r\n';
  let body = line.repeat(Math.floor(6803 / Buffer.byteLength(line)));
  body += 'x'.repeat(6803 - Buffer.byteLength(body));
  assert.strictEqual(Buffer.byteLength(body), 6803, 'the fixture is the size the chair\'s carry was measured at');
  const w = world({ seat: 'main', pinned: body });
  for (const source of ['startup', 'compact']) {
    const r = run(w, { source, cwd: w.cwd });
    assert.ok(r.ctx && r.ctx.includes(body), `${source}: the whole file`);
    assert.ok(!/\bcut\b/i.test(r.ctx.replace(body, '')), `${source}: no cut line`);
  }
  assert.deepStrictEqual(ledger(w).filter((x) => x.event === 'emitted').map((x) => [x.source, x.bytes, x.shown, x.cut]),
    [['startup', 6803, 6803, false], ['compact', 6803, 6803, false]], 'the ledger records it whole both times');
});

test('a fixed seat\'s carry of exactly the fixed cap is whole and carries no cut line', () => {
  const body = 'm'.repeat(FIXED_CAP);
  const w = world({ seat: 'main', pinned: body });
  const r = run(w, { source: 'startup', cwd: w.cwd });
  assert.ok(r.ctx && r.ctx.includes(body));
  assert.ok(!/\bcut\b/i.test(r.ctx));
});

test('a fixed seat\'s carry over the fixed cap is cut at the cap with the cut line naming the file, never mid-character', () => {
  const head = 'c'.repeat(FIXED_CAP - 1), body = head + '—' + 'past the fixed cap\n'.repeat(40);
  const w = world({ seat: 'main', pinned: body });
  const size = Buffer.byteLength(body);
  const r = run(w, { source: 'startup', cwd: w.cwd });
  assert.strictEqual(r.status, 0);
  assert.ok(r.ctx && r.ctx.includes(head), `the first ${FIXED_CAP - 1} bytes are there`);
  assert.ok(!r.ctx.includes('past the fixed cap'), 'nothing past the cap');
  assert.ok(!r.ctx.includes('�'), 'no character is split at the cut');
  const cut = r.ctx.split('\n').find((l) => /\bcut\b/i.test(l));
  assert.ok(cut, 'a line says it was cut');
  assert.ok(cut.includes(String(size)), `the cut line gives the file's size (${size}): ${cut}`);
  assert.ok(cut.includes(String(FIXED_CAP)), `the cut line gives the fixed seat's cap: ${cut}`);
  assert.ok(cut.includes('exo_memory/pinned/main.md'), 'the cut line names the file to open for the rest');
  assert.ok(ledger(w).some((x) => x.event === 'emitted' && x.cut === true && x.shown === FIXED_CAP - 1), 'the ledger records the cut');
});

test('a fixed seat with no carry file at a startup: no output, one ledger row, the start goes on', () => {
  const w = world({ seat: 'harmonia', pinned: null });
  const r = run(w, { source: 'startup', cwd: w.cwd });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '', 'nothing on stdout');
  assert.deepStrictEqual(ledger(w).map((x) => [x.event, x.source, x.seat, x.code]), [['none', 'startup', 'harmonia', 'ENOENT']]);
});

// ---- the hook cap: Claude Code swaps a hook string over 10,000 characters for a file path and a 2,000-character preview the seat is not asked to
// read (sessionstart-body.js HOOK_CAP). A fixed seat's served string, header and cut line included, stays under it, or the carry is lost whole ----

const { HOOK_CAP } = require('./sessionstart-body.js');
const pinned = require('./sessionstart-pinned.js');

// D738 (pane E): a builder is told to keep its carry under 4,000 bytes (the packet's "Every builder: your carry"); at the old 2,000 it came back
// cut at half. A builder has its own cap, BUILDER_CAP; other seats keep CAP and the fixed seats FIXED_CAP.
test('a builder\'s carry of exactly 4,000 bytes comes through whole, with no cut line, at a startup', () => {
  const body = 'e'.repeat(4000);
  const w = builderWorld(body);
  const r = runAsPane(w, 'startup');
  assert.strictEqual(r.status, 0);
  assert.ok(r.ctx && r.ctx.includes(body), 'all 4,000 bytes');
  assert.ok(!/\bcut\b/i.test(r.ctx), 'no cut line');
  assert.deepStrictEqual(ledger(w).filter((x) => x.event === 'emitted').map((x) => [x.bytes, x.cut, x.letter]), [[4000, false, LETTER]]);
});

test('a builder\'s carry over 4,000 bytes is cut at 4,000 with the cut line naming its letter\'s file, never mid-character', () => {
  const head = 'e'.repeat(3999), body = head + '—' + 'past the builder cap\n'.repeat(40);
  const w = builderWorld(body);
  const r = runAsPane(w, 'startup');
  assert.ok(r.ctx.includes(head), 'the first 3,999 bytes');
  assert.ok(!r.ctx.includes('past the builder cap') && !r.ctx.includes('�'), 'nothing past the cap, no split character');
  const cut = r.ctx.split('\n').find((l) => /\bcut\b/i.test(l));
  assert.ok(cut && cut.includes('4000') && cut.includes(`exo_memory/pinned/${LETTER}.md`), `the cut line gives the cap and the file: ${cut}`);
  assert.ok(pinned.BUILDER_CAP === 4000 && pinned.BUILDER_CAP + 500 < pinned.HOOK_CAP, 'the builder cap with its header and cut line stays under the hook cap');
});

test('the two start hooks hold one hook cap, and the fixed cap with its header and longest cut line stays under it', () => {
  assert.strictEqual(pinned.HOOK_CAP, HOOK_CAP, 'sessionstart-pinned.js and sessionstart-body.js name the same hook cap');
  for (const seat of pinned.FIXED_SEATS) {
    const rel = `exo_memory/pinned/${seat}.md`;
    const { text, cut } = pinned.render(rel, Buffer.alloc(pinned.FIXED_CAP + 4, 'm'), 999999999999, pinned.FIXED_CAP);
    assert.ok(cut, `${seat}: the fixture is over the cap`);
    assert.ok(text.length < HOOK_CAP, `${seat}: a cut carry is served as ${text.length} characters, the hook cap is ${HOOK_CAP}`);
  }
});

test('a fixed seat\'s carry over the cap is served whole under the hook cap, its header and first line kept', () => {
  const first = '# Chair (main) carry — written by the chair only';
  const body = `${first}\r\n` + '- a line of the chair\'s carry, with a dash — and a CRLF\r\n'.repeat(300);
  assert.ok(Buffer.byteLength(body) > 17339, 'the fixture is past the 17,339-byte carry that collapsed to the preview');
  const w = world({ seat: 'main', pinned: body });
  const r = run(w, { source: 'startup', cwd: w.cwd });
  assert.strictEqual(r.status, 0);
  assert.ok(r.ctx, 'something was injected');
  assert.ok(r.ctx.length < HOOK_CAP, `the served string is ${r.ctx.length} characters, the hook cap is ${HOOK_CAP}`);
  assert.ok(r.ctx.startsWith('[pinned] exo_memory/pinned/main.md, this seat\'s own carry'), 'the header is kept');
  assert.ok(r.ctx.split('\n')[1] === `${first}\r`, 'the carry\'s first line follows the header');
  assert.ok(r.ctx.split('\n').some((l) => /^\[pinned\] cut:/.test(l)), 'a line says it was cut');
});

// The real carries in this checkout, served as the hook serves them. A seat with no carry file is served nothing (no string, nothing to collapse).
for (const seat of ['main', 'librarian', 'harmonia']) {
  test(`the real exo_memory/pinned/${seat}.md is served under the hook cap`, () => {
    const real = path.join(__dirname, '..', '..', 'exo_memory', 'pinned', `${seat}.md`);
    const bytes = fs.existsSync(real) ? fs.readFileSync(real) : null;
    const w = world({ seat, pinned: bytes });
    const r = run(w, { source: 'startup', cwd: w.cwd });
    assert.strictEqual(r.status, 0);
    if (bytes === null) { assert.strictEqual(r.stdout, '', `${seat}: no carry file, nothing served`); return; }
    assert.ok(r.ctx && r.ctx.length < HOOK_CAP, `${seat}: served as ${r.ctx && r.ctx.length} characters, the hook cap is ${HOOK_CAP}`);
  });
}

test('the chair\'s real served string names Chrysos inside the 2,000-character preview', () => {
  const real = path.join(__dirname, '..', '..', 'exo_memory', 'pinned', 'main.md');
  const w = world({ seat: 'main', pinned: fs.readFileSync(real) });
  const r = run(w, { source: 'startup', cwd: w.cwd });
  assert.ok(r.ctx, 'the chair is served its carry');
  assert.ok(r.ctx.slice(0, 2000).includes('Chrysos'), 'Chrysos is in the first 2,000 characters');
});

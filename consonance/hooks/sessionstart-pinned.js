#!/usr/bin/env node
/* sessionstart-pinned.js — D689: a seat's own pinned carry, word for word, after every compaction and at every resume
 * (exo_memory/loop/packet_room_pinned_carry_2026-12-02.md, item 2 of his approved room list).
 *
 * WHY. Over 65 compactions of the librarian, third_place/ was touched in 20 windows and named in 7 summaries: the room side is what a summary drops
 * first (loop/wake_level2_2026-11-13/compaction_directive.md:286-291), and asking the summary harder (precompact-preserve.js) has not fixed it. So
 * the carry is kept OUTSIDE the summary: one short file per seat, exo_memory/pinned/<seat>.md, written by that seat only, put back verbatim by this
 * hook on SessionStart with source `compact` or `resume`.
 * THE FIXED SEATS (FIXED_SEATS: the chair `main`, the `librarian`, `harmonia`) are also served at a `startup`, and under FIXED_CAP, not CAP: they
 * are retired and woken fresh mid-lap, and their intake does not carry what they held mid-lap, so a fresh start without the carry wipes it.
 * A BUILDER (a sibling-<id> folder, the app's is_builder_dir_name) is served at a `startup` too, under BUILDER_CAP (D738: 4,000 B, the size
 * every builder is told to keep its carry under; at CAP a carry came back cut at half), and its file is named by its LETTER,
 * never its folder: exo_memory/pinned/<letter>.md. The folder is where a pane lives; the letter is who it is, and the room keeps
 * its other per-letter pages by letter too. The letter is <data>/letters.json (the app's pane id -> letter record, written once when a pane is born) looked up by the
 * pane id the app sets in CONSONANCE_PANE, and only when the payload's session_id is that same id: a session that is not the pane's own (one
 * started inside its environment) is not the letter. No pane id, an id the record does not name, an unreadable record or a letter not in the
 * app's shape (LETTER) serves nothing: never a fall back to the folder.
 *
 *   [pinned] exo_memory/pinned/<seat>.md, this seat's own carry, word for word (<n> bytes):
 *   <the file's bytes, unchanged>
 *   [pinned] cut: the file is <n> bytes and the cap is <2000, 4000 for a builder, or 9500 for a fixed seat>; the first <m> are above. Open exo_memory/pinned/<seat>.md for the rest.   (only when cut)
 *
 * THE SEAT is the pane's own folder name when that folder sits directly under the instances folder (the app's rule, as sessionstart-body.js's
 * isFreshCwd reads it): librarian, main, third-place, sibling-<id>. Any other cwd (the repo, exo_memory/librarian, a worktree) is no seat and gets
 * nothing. Fresh panes and overseer runs get nothing, as in sessionstart-body.js; a dreaming instance gets nothing at all (the dream gate).
 * THE ROOM is ~/.consonance.json room_path (…/exo_memory/BOOT.md), two levels up, as sessionstart-body.js's roomRepo.
 *
 * NEVER BLOCKS A START. A missing file, an unreadable one, a bad payload or any error injects nothing and exits 0; a watchdog exits at 6 s. Over the
 * cap the file is injected up to the cap (never splitting a character) with the cut line: never dropped silently. The ledger,
 * <data>/sessionstart-pinned.jsonl, records sizes and outcomes, never the content.
 */
'use strict';

if (process.env.CONSONANCE_DREAM) process.exit(0);   // THE DREAM GATE (dream-gate.test.js): the gap-dream gets no hooks

const fs = require('fs');
const os = require('os');
const path = require('path');

// D273 dirs: begin. The Consonance data and instances folders by THE APP'S OWN RULE (consonance/src-tauri/src/main.rs set_dirs and default_data /
// default_instances): ~/.consonance.json's data_dir / instances_dir when set, else %USERPROFILE%\.consonance and %USERPROFILE%\claude-instances.
// Never a hard-coded C:\Consonance: on a stranger's machine that wrote where the app never reads. One text in the five hooks that need it
// (session-start, sessionstart-state, findings-return, sourced-stop, precompact-preserve); consonance/hooks/dirs.test.js holds them to it.
function consonanceDir(key, under) {
  const home = process.env.USERPROFILE || '.';
  try { const v = JSON.parse(fs.readFileSync(path.join(home, '.consonance.json'), 'utf8').replace(/^\uFEFF/, ''))[key]; if (typeof v === 'string' && v.trim()) return v.trim(); } catch (e) { /* no config, or not JSON: the default, as the app */ }
  return `${home}\\${under}`;
}
// D273 dirs: end
const DATA = process.env.CONSONANCE_DATA || consonanceDir('data_dir', '.consonance');
const LEDGER = path.join(DATA, 'sessionstart-pinned.jsonl');
const CAP = 2000;                        // bytes, the packet's cap
const SOURCES = ['compact', 'resume'];   // the packet: after every compaction and at every resume
const FIXED_SEATS = ['main', 'librarian', 'harmonia'];   // the chair, the librarian, the lander: woken fresh mid-lap (seatOf's names)
// Claude Code swaps a hook string over HOOK_CAP characters for a file path and a 2,000-character preview the seat is not asked to read
// (sessionstart-body.js holds the same number; sessionstart-pinned.test.js holds the two equal). A fixed seat's carry is cut under it, with room
// left for its header and cut line, so a long carry is served cut and never swapped whole for the preview. A byte is at most one character.
const HOOK_CAP = 10000;                                  // characters, per hook string
const FIXED_CAP = HOOK_CAP - 500;                        // bytes, a fixed seat's cap: 500 left for the header and the cut line
const BUILDER_CAP = 4000;                                // bytes, a builder's cap (D738): its carry is to stay under 4,000 B
const FIXED_SOURCES = [...SOURCES, 'startup'];           // a fixed seat and a builder are served at a startup too
const WATCHDOG_MS = 6000;
const SEAT_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const LETTER = /^[A-Z]\d{0,2}$/;   // a pane letter as the app gives it (A..Z, then A1..); the app's '#' (letters ran out) is none

/** The room's repo: ~/.consonance.json room_path (…/exo_memory/BOOT.md), two levels up; null when there is none (sessionstart-body.js's roomRepo). */
function roomRepo() {
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^\uFEFF/, ''));
    if (!cfg.room_path) return null;
    const r = path.resolve(String(cfg.room_path), '..', '..');
    return fs.existsSync(r) ? r : null;
  } catch (_) { return null; }
}

/** The seat: the cwd's own folder name when it sits directly under the instances folder, else null. */
function seatOf(cwd) {
  if (typeof cwd !== 'string' || !cwd || !path.isAbsolute(cwd)) return null;
  const p = path.resolve(cwd).replace(/[\\/]+$/, '');
  const inst = path.resolve(consonanceDir('instances_dir', 'claude-instances'));
  if (path.dirname(p).toLowerCase() !== inst.toLowerCase()) return null;
  const name = path.basename(p);
  return SEAT_NAME.test(name) ? name : null;
}

/** Is this seat (seatOf's name, or null) one of the fixed seats? */
function isFixed(seat) { return typeof seat === 'string' && FIXED_SEATS.includes(seat.toLowerCase()); }

/** Is this seat (seatOf's name, or null) a builder's folder, sibling-<id>? */
function isBuilder(seat) { return typeof seat === 'string' && seat.toLowerCase().startsWith('sibling-'); }

/** A builder's letter: { letter } from <data>/letters.json by the pane id, when the session is the pane's own; else { reason }, with
 * error: true when the record exists and cannot be read (it is written whole, not by a rename, so a read can land mid-write). */
function letterOf(pane, sessionId, data = DATA) {
  const id = typeof pane === 'string' ? pane.trim() : '';
  if (!id) return { reason: 'no pane id' };
  if (sessionId !== id) return { reason: 'not the pane\'s own session' };
  let record;
  try { record = JSON.parse(fs.readFileSync(path.join(data, 'letters.json'), 'utf8').replace(/^\uFEFF/, '')); } catch (e) {
    return e && e.code === 'ENOENT' ? { reason: 'no letters.json' } : { reason: 'letters.json unreadable', error: true };
  }
  const letter = record && typeof record === 'object' && Object.prototype.hasOwnProperty.call(record, id) ? record[id] : undefined;
  if (letter === undefined) return { reason: 'no letter for this pane' };
  return typeof letter === 'string' && LETTER.test(letter) ? { letter } : { reason: 'not a letter' };
}

/** The text to inject for a file's bytes: the header, the bytes up to the cap (cut on a character boundary), and the cut line when cut. */
function render(rel, buf, size, cap = CAP) {
  let k = buf.length;
  if (size > cap) { k = cap; while (k > 0 && (buf[k] & 0xC0) === 0x80) k--; }   // back off a UTF-8 continuation byte: never split a character
  const shown = buf.subarray(0, k).toString('utf8');
  let text = `[pinned] ${rel}, this seat's own carry, word for word (${size} bytes):\n${shown}`;
  if (size > cap) text += `\n[pinned] cut: the file is ${size} bytes and the cap is ${cap}; the first ${k} are above. Open ${rel} for the rest.`;
  return { text, cut: size > cap, shown: k };
}

/** Read at most cap + 4 bytes of the file (enough to find the character boundary at the cap) and its size. Throws on any read error. */
function readHead(file, cap = CAP) {
  const fd = fs.openSync(file, 'r');
  try {
    const st = fs.fstatSync(fd);
    // On Windows a folder opens and reports size 0: without this it would read as an empty file, not as the error it is.
    if (!st.isFile()) { const e = new Error('not a file'); e.code = 'ENOTFILE'; throw e; }
    const size = st.size;
    const buf = Buffer.alloc(Math.min(size, cap + 4));
    let got = 0;
    while (got < buf.length) { const n = fs.readSync(fd, buf, got, buf.length - got, got); if (n <= 0) break; got += n; }
    return { buf: buf.subarray(0, got), size };
  } finally { fs.closeSync(fd); }
}

let WHO = {};   // a builder's { letter }, once found: every ledger row after it names the letter as well as the folder
function ledger(row) {
  try { fs.mkdirSync(DATA, { recursive: true }); fs.appendFileSync(LEDGER, JSON.stringify({ ts: new Date().toISOString(), ...row, ...WHO }) + '\n'); } catch (_) { /* never block a start */ }
}

function main() {
  setTimeout(() => process.exit(0), WATCHDOG_MS).unref();
  let payload = {};
  try { payload = JSON.parse(fs.readFileSync(0, 'utf8') || '{}') || {}; } catch (_) { /* a bad payload must not break a start */ }
  const source = typeof payload.source === 'string' ? payload.source : null;
  if (!FIXED_SOURCES.includes(source)) return;   // no source, or one never served: not worth a row per start
  const skip = process.env.CLAUDE_OVERSEER_RUN ? 'overseer run' : null;
  const seat = seatOf(payload.cwd);
  const fixed = isFixed(seat), builder = !fixed && isBuilder(seat), cap = fixed ? FIXED_CAP : builder ? BUILDER_CAP : CAP;
  if (!SOURCES.includes(source) && !fixed && !builder) return;   // a startup of any other seat: not served, and not worth a row per start
  if (skip || !seat || seat.startsWith('fresh-')) return ledger({ event: 'skipped', source, reason: skip || (seat ? 'fresh pane' : 'no seat') });
  const repo = roomRepo();
  if (!repo) return ledger({ event: 'skipped', source, seat, reason: 'no room_path' });
  let name = seat;
  if (builder) {
    const l = letterOf(process.env.CONSONANCE_PANE, payload.session_id);
    if (!l.letter) return ledger({ event: l.error ? 'error' : 'skipped', source, seat, reason: l.reason });
    name = l.letter; WHO = { letter: l.letter };
  }
  const rel = `exo_memory/pinned/${name}.md`;
  const file = path.join(repo, 'exo_memory', 'pinned', `${name}.md`);
  let head;
  try { head = readHead(file, cap); } catch (e) {
    return ledger({ event: e && e.code === 'ENOENT' ? 'none' : 'error', source, seat, code: (e && e.code) || 'error' });
  }
  if (head.size === 0) return ledger({ event: 'none', source, seat, code: 'empty' });
  const { text, cut, shown } = render(rel, head.buf, head.size, cap);
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } }));
  ledger({ event: 'emitted', source, seat, bytes: head.size, shown, cut });
}

module.exports = { seatOf, isFixed, isBuilder, letterOf, LETTER, render, readHead, roomRepo, CAP, BUILDER_CAP, SOURCES, FIXED_SEATS, FIXED_CAP, FIXED_SOURCES, HOOK_CAP };

if (require.main === module) { try { main(); } catch (_) { process.exit(0); } }

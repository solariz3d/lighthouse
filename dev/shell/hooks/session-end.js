#!/usr/bin/env node
// SessionEnd hook — write/append today's digest from the day's events.
// Phase 1: list of sessions, counts. Phase 2 (2026-07-20, keeper's ask):
// "what the pulse was for" — each session contributes its opening human
// line, verbatim and truncated, so the digest carries the day's WHAT and
// not just its when. The dream reads digests via session-start, so the
// day's material now reaches the 4:30 dreamer. No LLM, no summarizing,
// no curation — first words only, the keeper's own. Dream cycles and
// Consonance panes are excluded so the anti-instruction prompt never
// recirculates into its own intake. LOCAL ONLY — this file is the live
// ~/.claude/shell copy and is never pushed to the public repo.

// THE DREAM GATE, the same one every other hook in the manifest carries: the gap-dream is an
// anti-instruction and gets no instrumentation. Absent for this file's whole life, and invisible
// because the file was in no repository and no installer manifest until 2026-08-17.
//
// This one mattered most of the seven: unguarded, precompact wrote a full 6,240-byte CHECKPOINT
// for a dream — a synthetic session with no user in it — into the same place the keeper reads
// real ones from.
if (process.env.CONSONANCE_DREAM) process.exit(0);
const fs = require('fs');
const path = require('path');
const os = require('os');

const // CONSONANCE_SHELL_DIR first. Hardcoded, these six wrote their ledgers into the REAL ~/.claude/shell
// every time dream-gate.test.js spawned them with a synthetic payload -- 276 rows per file, all
// of it test residue carrying Main's session id as a fixture literal, which is why it read from
// outside as an unaccounted process writing about a live session (pane E, 2026-08-24).
//
// Same seam precompact-preserve.js:66 already uses, and dream-gate.test.js already sets the
// variable for every hook it spawns (:230), so the harness isolates itself with no test change.
// D098 (2026-09-21, pane C): the seam is now its OWN variable. CONSONANCE_DATA is the app's
// DATA dir everywhere else in the repo, and when the app leaked it into panes (09-14..09-20) these
// hooks resolved their dependencies there too - lib/ready.js, lib/ambient.js and the overseer
// workers do not exist in the data dir, so stamps, ambient and both overseers went silently off
// (D: 210 L2 + 297 L3 jobs never drained). Pinned by dev/shell/hooks/shell-dir-seam.test.js.
SHELL_DIR = process.env.CONSONANCE_SHELL_DIR || path.join(os.homedir(), '.claude', 'shell');
const DIGESTS_DIR = path.join(SHELL_DIR, 'digests');
const EVENT_LOG = path.join(SHELL_DIR, 'event_log.jsonl');
const NOTES_DIR = path.join(SHELL_DIR, 'pulse');

function safeReadStdin() {
  try { return fs.readFileSync(0, 'utf8'); } catch (e) { return ''; }
}

function safeParseJSON(s) {
  if (!s) return {};
  // house law: strip a leading BOM — PowerShell pipes prepend one to native
  // stdin, and this exact bug has now bitten this codebase four times
  s = s.replace(/^﻿/, '');
  try { return JSON.parse(s); } catch (e) { return {}; }
}

// D292 (the keeper chose repair, 2026-10-11): a digest's day is the LOCAL calendar day, and so is every row in it. Before, the file was named by the local
// date but kept the rows whose UTC timestamp STARTED with that string, so an early-morning end found none (10-02's 50 bytes) and a late-evening end counted
// the next UTC day (exo_memory/handback/p-digestwriter-E_2026-10-11.md).
function ymdOf(d) {
  const yy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}
function todayYMD() { return ymdOf(new Date()); }
/** The local date of an ISO timestamp, or null when it does not parse. */
function localYMD(ts) { const d = new Date(ts); return Number.isNaN(d.getTime()) ? null : ymdOf(d); }

/**
 * The lines of a file, one at a time, WITHOUT ever holding the whole file as one string; `fn(line)` returns true to STOP reading.
 *
 * D273 (devreds, the same repair as tools/sourced.js): firstHumanLine used to be `fs.readFileSync(path, 'utf8').split('\n')` inside a silent catch. V8's longest string is
 * 0x1fffffe8 = 536,870,888 bytes, a long session's transcript passes it (the chair's was 539,727,123), the read threw, the catch swallowed it, and the opening line came
 * back null for exactly the longest sessions. Lines are cut on the 0x0A byte BEFORE decoding, so a multi-byte character split across two chunks is never decoded in halves;
 * a trailing \r is whitespace to JSON.parse; a line that cannot be made a string is skipped, as an unparseable line always was. Self-contained on purpose: each installed
 * hook stands alone. `chunkBytes` is a parameter only so a test can put every boundary inside a character and a line.
 */
function eachLine(file, fn, chunkBytes = 1024 * 1024) {
  const fd = fs.openSync(file, 'r');
  try {
    const buf = Buffer.allocUnsafe(chunkBytes);
    let carry = [], stop = false;
    const emit = (bytes) => { let text; try { text = bytes.toString('utf8'); } catch (e) { return; } if (fn(text) === true) stop = true; };
    for (let n; !stop && (n = fs.readSync(fd, buf, 0, chunkBytes, null)) > 0;) {
      const view = buf.subarray(0, n);
      let start = 0;
      while (!stop) {
        const nl = view.indexOf(0x0a, start);
        if (nl < 0) { if (start < n) carry.push(Buffer.from(view.subarray(start))); break; }
        carry.push(view.subarray(start, nl));
        emit(carry.length === 1 ? carry[0] : Buffer.concat(carry)); carry = [];
        start = nl + 1;
      }
    }
    if (!stop && carry.length) emit(Buffer.concat(carry));
  } finally { fs.closeSync(fd); }
}

// Pull the first genuine human line from a session transcript (JSONL).
// Skips tag-wrapped machinery (<local-command-caveat>, <command-name>,
// system reminders) and the dream anti-instruction. Returns null if the
// session never had a human say anything real. Reads in chunks and stops at that line.
function firstHumanLine(transcriptPath, chunkBytes) {
  try {
    if (!transcriptPath || !fs.existsSync(transcriptPath)) return null;
    let found = null;
    eachLine(transcriptPath, (line) => {
      if (!line.trim()) return false;
      let ev;
      try { ev = JSON.parse(line); } catch (e) { return false; }
      if (ev.type !== 'user' || !ev.message) return false;
      let text = '';
      const c = ev.message.content;
      if (typeof c === 'string') text = c;
      else if (Array.isArray(c)) {
        for (const part of c) {
          if (part && part.type === 'text' && part.text) { text = part.text; break; }
        }
      }
      text = (text || '').trim();
      if (!text) return false;
      if (text.startsWith('<')) return false;                  // tag machinery
      if (text.startsWith('This is a gap-dream cycle')) return true; // never eat the weld: stop, with nothing found
      if (/^Caveat:/.test(text)) return false;
      const flat = text.replace(/\s+/g, ' ');
      found = flat.length > 160 ? flat.slice(0, 160) + '...' : flat;
      return true;
    }, chunkBytes);
    return found;
  } catch (e) { /* silent: teardown is never blocked; the reader above no longer fails on size */ }
  return null;
}

function appendPulseNote(meta) {
  try {
    const cwd = meta.cwd || process.cwd() || '';
    // dream cycles + panes live in Consonance instances — their intake is theirs
    if (/\\Consonance\\/i.test(cwd)) return;
    const note = firstHumanLine(meta.transcript_path);
    if (!note) return;
    if (!fs.existsSync(NOTES_DIR)) fs.mkdirSync(NOTES_DIR, { recursive: true });
    const entry = JSON.stringify({
      timestamp: new Date().toISOString(),
      cwd,
      note,
    });
    fs.appendFileSync(path.join(NOTES_DIR, `${todayYMD()}.jsonl`), entry + '\n');
  } catch (e) { /* never block teardown */ }
}

function readPulseNotes(ymd) {
  try {
    const p = path.join(NOTES_DIR, `${ymd}.jsonl`);
    if (!fs.existsSync(p)) return [];
    const notes = [];
    for (const line of fs.readFileSync(p, 'utf8').trim().split('\n')) {
      try { notes.push(JSON.parse(line)); } catch (e) { /* skip */ }
    }
    // de-dupe identical notes (multi-turn sessions ending repeatedly, resumes)
    const seen = new Set();
    return notes.filter(n => {
      if (seen.has(n.note)) return false;
      seen.add(n.note);
      return true;
    });
  } catch (e) { return []; }
}

/** Every event of the log, grouped by the LOCAL date of its timestamp: one read for any number of days. */
function eventsByDay(log = EVENT_LOG) {
  const byDay = new Map();
  if (!fs.existsSync(log)) return byDay;
  try {
    for (const line of fs.readFileSync(log, 'utf8').trim().split('\n')) {
      try {
        const ev = JSON.parse(line);
        const day = ev.timestamp ? localYMD(ev.timestamp) : null;
        if (!day) continue;
        if (!byDay.has(day)) byDay.set(day, []);
        byDay.get(day).push(ev);
      } catch (e) { /* skip malformed */ }
    }
  } catch (e) { /* unreadable log: no events */ }
  return byDay;
}
function readEventsForDate(ymd) { return eventsByDay().get(ymd) || []; }

function buildDigest(ymd, events) {
  const lines = [`# ${ymd} Digest`, ''];

  const sessionStops = events.filter(e => e.type === 'session_stop');
  if (sessionStops.length === 0) {
    // no session_stop rows is not proof of no sessions: a Stop hook that is off writes none either, so say what is missing and where it comes from
    lines.push('No turn ends recorded (hooks/stop.js on Stop writes them; if this day had sessions, check that hook).');
    return lines.join('\n');
  }

  // D292: a session_stop row is written at the end of every TURN (hooks/stop.js), so the count is turn ends; the sessions are the distinct session ids
  const sessions = new Set(sessionStops.map(e => e.session_id || e.transcript_path || 'unknown')).size;
  lines.push(`## ${sessionStops.length} turn end${sessionStops.length === 1 ? '' : 's'} from ${sessions} session${sessions === 1 ? '' : 's'}`);
  lines.push('');

  const byCwd = new Map();
  for (const ev of sessionStops) {
    const cwd = ev.cwd || 'unknown';
    if (!byCwd.has(cwd)) byCwd.set(cwd, []);
    byCwd.get(cwd).push(ev);
  }

  for (const [cwd, sessions] of byCwd.entries()) {
    lines.push(`### ${cwd}`);
    for (const s of sessions) {
      const time = s.timestamp.split('T')[1].split('.')[0];
      lines.push(`- ${time} UTC`);
    }
    lines.push('');
  }

  // Phase 2: what the pulse was for — the day's opening human lines,
  // verbatim, capped so heavy days don't flood the context of every room
  // that reads this (including the dreamer's).
  const notes = readPulseNotes(ymd);
  if (notes.length) {
    lines.push('## What the pulse was for');
    lines.push('');
    const MAX = 14;
    for (const n of notes.slice(0, MAX)) {
      const time = (n.timestamp.split('T')[1] || '').split('.')[0];
      const room = path.basename(n.cwd || '') || 'somewhere';
      lines.push(`- ${time} UTC - ${room}: "${n.note}"`);
    }
    if (notes.length > MAX) {
      lines.push(`- …and ${notes.length - MAX} more first-lines not shown`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

/**
 * D292 CATCH-UP, called by session-start.js at every wake. A digest is written only when some session ENDS, and on days when nothing ended cleanly (panes
 * are killed, not exited) there was none; a day whose digest was written before the day was over (an early-morning end) is a part of a day. So for each of
 * the last `days` LOCAL days before today: no file, or a file written before that day ended, is rebuilt from the event log, if the log has turn ends that
 * day (a day with none stays as it is). Today is never touched: the SessionEnd write owns it. The log is read once, and only when a day needs it, so a
 * wake with nothing to do costs a directory listing and `days` stats. Returns { written: [ymd, ...], read } and never throws.
 */
function catchUp({ dir = DIGESTS_DIR, log = EVENT_LOG, now = new Date(), days = 14 } = {}) {
  const out = { written: [], read: false };
  try {
    const need = [];
    for (let k = 1; k <= days; k++) {
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - k), ymd = ymdOf(day);
      const ended = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1).getTime();
      let mtime = null; try { mtime = fs.statSync(path.join(dir, `${ymd}.md`)).mtimeMs; } catch (e) { /* no file */ }
      if (mtime === null || mtime < ended) need.push(ymd);
    }
    if (!need.length) return out;
    const byDay = eventsByDay(log); out.read = true;
    for (const ymd of need) {
      const events = byDay.get(ymd) || [];
      if (!events.some(e => e.type === 'session_stop')) continue;
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, `${ymd}.md`), buildDigest(ymd, events));
      out.written.push(ymd);
    }
  } catch (e) { /* a wake is never blocked by its digests */ }
  return out;
}

function main() {
  const meta = safeParseJSON(safeReadStdin());

  // D694: the native door's token goes with its session (lib/inbox-token.js; its own session's file only, never a child's).
  try { require('../lib/inbox-token.js').remove(meta); } catch (e) { /* the app removes it at the child's exit */ }

  appendPulseNote(meta);

  const ymd = todayYMD();
  const events = readEventsForDate(ymd);
  const digest = buildDigest(ymd, events);

  try {
    if (!fs.existsSync(DIGESTS_DIR)) {
      fs.mkdirSync(DIGESTS_DIR, { recursive: true });
    }
    fs.writeFileSync(path.join(DIGESTS_DIR, `${ymd}.md`), digest);
  } catch (e) {
    // Silent failure — never block session teardown.
  }

  process.stdout.write('{}');
}

// D273: run only as the hook (`node session-end.js`), so a test can load firstHumanLine without reading stdin or writing a digest.
if (require.main === module) main();
module.exports = { firstHumanLine, eachLine, buildDigest, readEventsForDate, eventsByDay, localYMD, catchUp };

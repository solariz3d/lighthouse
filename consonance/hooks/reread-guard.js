'use strict';
// REREAD-GUARD: a PreToolUse hook on Read that refuses a lettered committee pane's second whole read of a file whose text is already in its
// context. Every later request re-reads every earlier tool result, so a whole file read twice is paid for twice on every turn after.
//
// THE MECHANISM, from the Claude Code hooks reference (code.claude.com/docs/en/hooks, PreToolUse decision control): a hook that prints
// `hookSpecificOutput.permissionDecision: "deny"` stops the call, and its `permissionDecisionReason` is shown to Claude.
//
// IT REFUSES only when all of these hold, else it prints nothing and the read goes ahead:
//   - the seat is a lettered committee pane (the same rule as log-trim.js: CONSONANCE_PANE names a seat in <data>/letters.json with a letter,
//     and it is none of the four fixed seats), and the call is not inside a subagent (`agent_id` in the input: a subagent's context is its own);
//   - the read is whole: no offset, no limit, no pages;
//   - this hook passed a whole read of the same file earlier this session and recorded its size and mtime then, and both are the same now;
//   - the last TAIL_BYTES of the session's transcript show that whole read returned without error and reached the end of the file (a long file comes
//     back as its first page only), no earlier than the record, and no compaction after it.
// The size and mtime come from this hook's own record (<data>/reread-guard/<session>.json), taken when it passed the first read: the
// transcript keeps the text a read returned, not the file's stat.
// FAILS OPEN: a transcript it cannot read, a record it cannot parse, or any error lets the read through, with a row in <data>/reread-guard.jsonl
// saying why. A wrong refusal stalls a build; a missed one costs only the tokens this hook exists to save. It always exits 0.

// THE DREAM GATE, the same one every hook here carries (dream-gate.test.js polices it): the gap-dream is an anti-instruction and gets no hooks.
if (process.env.CONSONANCE_DREAM) process.exit(0);

const fs = require('fs');
const os = require('os');
const path = require('path');

const FIXED_SEATS = new Set([
  '0c0c0c0a-0000-4000-8000-000000000a01',   // MAIN (main.rs MAIN_SID)
  '0c0c0c0b-0000-4000-8000-00000000115b',   // the librarian (LIBRARIAN_SID)
  '3d000000-0000-4000-8000-000000003d00',   // the Third Place (THIRD_PLACE_SID)
  '4a000000-0000-4000-8000-0000004a4a01',   // Harmonia (HARMONIA_SID)
]);
const LETTER = /^[A-Z]\d{0,2}$/;
const STATE_DIR = 'reread-guard';
const LEDGER = 'reread-guard.jsonl';
const TAIL_BYTES = 8 * 1024 * 1024;   // how much of the transcript's end is read: a long session's runs to hundreds of MB, and a read further back lets the next one through

const dataDir = () => require('./here.js').dataDir();

/** The pane's letter, or null for any seat that is not a lettered committee pane. */
function paneLetter(seat, dir) {
  if (!seat || FIXED_SEATS.has(seat)) return null;
  let letter; try { letter = JSON.parse(fs.readFileSync(path.join(dir, 'letters.json'), 'utf8').replace(/^\uFEFF/, ''))[seat]; } catch (_) { return null; }
  return typeof letter === 'string' && LETTER.test(letter) ? letter : null;
}

/** One key per file: absolute, one separator, case folded on Windows (the docs: Read's file_path is always absolute, backslashed on Windows). */
const keyOf = (p) => { const r = path.resolve(String(p)).replace(/\\/g, '/'); return process.platform === 'win32' ? r.toLowerCase() : r; };
const isSet = (v) => v !== undefined && v !== null && v !== '';
const isWhole = (input) => !isSet(input.offset) && !isSet(input.limit) && !isSet(input.pages);
const safeName = (s) => String(s).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64);

function statePath(dir, session) { return path.join(dir, STATE_DIR, `${safeName(session)}.json`); }
function readState(dir, session) {
  const p = statePath(dir, session);
  if (!fs.existsSync(p)) return {};
  return JSON.parse(fs.readFileSync(p, 'utf8'));   // a broken record throws, and main lets the read through
}
function writeState(dir, session, state) {
  fs.mkdirSync(path.join(dir, STATE_DIR), { recursive: true });
  fs.writeFileSync(statePath(dir, session), JSON.stringify(state));
}
function record(dir, row) {
  try { fs.appendFileSync(path.join(dir, LEDGER), JSON.stringify({ t: new Date().toISOString(), ...row }) + '\n'); } catch (_) { /* bookkeeping must not break a turn */ }
}

/**
 * The last whole read of `key` that returned the file to its end without error and has no compaction after it: { at: Date, lines } or null.
 * Only the transcript's last `bound` bytes are looked at. Throws when the transcript cannot be read.
 */
function lastWholeRead(transcript, key, bound = TAIL_BYTES) {
  const fd = fs.openSync(transcript, 'r');
  let text;
  try {
    const size = fs.fstatSync(fd).size, start = Math.max(0, size - bound), buf = Buffer.alloc(size - start);
    if (fs.readSync(fd, buf, 0, buf.length, start) !== buf.length) throw new Error('short read');   // the missing end could hold a compaction
    text = buf.toString('utf8');
    if (start > 0) text = text.slice(text.indexOf('\n') + 1);   // the first line may be cut
  } finally { fs.closeSync(fd); }
  const asked = new Set();   // tool_use ids of whole reads of this file
  let last = null;
  for (const line of text.split('\n')) {
    if (!line) continue;
    const compaction = line.includes('"compact_boundary"') || line.includes('"isCompactSummary"');
    if (!compaction && !line.includes('"Read"') && !line.includes('tool_result')) continue;
    let e; try { e = JSON.parse(line); } catch (_) { continue; }   // a line being written as we read
    if ((e.type === 'system' && e.subtype === 'compact_boundary') || e.isCompactSummary === true) { last = null; asked.clear(); continue; }
    if (e.isSidechain) continue;
    const content = e.message && Array.isArray(e.message.content) ? e.message.content : [];
    for (const b of content) {
      if (b && b.type === 'tool_use' && b.name === 'Read' && b.input && isWhole(b.input) && isSet(b.input.file_path) && keyOf(b.input.file_path) === key) asked.add(b.id);
      else if (b && b.type === 'tool_result' && asked.has(b.tool_use_id) && !b.is_error) {
        const at = new Date(e.timestamp);
        const file = e.toolUseResult && e.toolUseResult.file;
        // the record says which lines came back; one that stops short of the end, or does not say, is no whole read
        const toEnd = file && Number.isFinite(file.numLines) && Number.isFinite(file.totalLines) && (file.startLine || 1) + file.numLines - 1 >= file.totalLines;
        if (toEnd && !Number.isNaN(at.getTime())) last = { at, lines: file.totalLines };
      }
    }
  }
  return last;
}

function refusal(filePath, read, now) {
  const mins = Math.max(0, Math.round((now - read.at.getTime()) / 60000));
  const lines = read.lines ? ` It has ${read.lines} lines.` : '';
  return `[reread-guard] ${filePath} was read whole at ${read.at.toISOString().slice(11, 19)}Z (${mins} min ago), and it is unchanged since `
    + `(the same size and mtime) with no compaction after: its text is already in your context, and a second whole read is paid for again on `
    + `every later turn. Scroll back to that read, or read only the line range you need (Read with offset and limit).${lines}`;
}

/** { deny: reason } to refuse, or null to let the read through. Throws on what it cannot read; main lets the read through then. */
function decide(payload, env = process.env, now = Date.now()) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
  if (payload.hook_event_name !== 'PreToolUse' || payload.tool_name !== 'Read') return null;
  const input = payload.tool_input;
  if (!input || typeof input !== 'object' || !isSet(input.file_path) || !isWhole(input)) return null;
  if (isSet(payload.agent_id)) return null;
  const session = String(payload.session_id || '');
  if (!safeName(session)) return null;
  const dir = dataDir();
  const letter = paneLetter((env.CONSONANCE_PANE || '').trim(), dir);
  if (!letter) return null;
  let st; try { st = fs.statSync(input.file_path); } catch (_) { return null; }   // no file: Read says so itself
  if (!st.isFile()) return null;
  const key = keyOf(input.file_path);
  const state = readState(dir, session);
  const prior = state[key];
  const same = prior && prior.size === st.size && prior.mtimeMs === st.mtimeMs;
  if (same) {
    let read;
    try { read = lastWholeRead(String(payload.transcript_path || ''), key); } catch (e) {
      record(dir, { decision: 'open', why: `transcript unreadable: ${e && e.code ? e.code : 'error'}`, seat: env.CONSONANCE_PANE, letter, file: key });
      return null;
    }
    if (read && read.at.getTime() >= prior.t) {
      record(dir, { decision: 'refuse', seat: env.CONSONANCE_PANE, letter, file: key, bytes: st.size, readAt: read.at.toISOString() });
      return { deny: refusal(input.file_path, read, now) };
    }
  }
  state[key] = { size: st.size, mtimeMs: st.mtimeMs, t: now };
  writeState(dir, session, state);
  return null;
}

function main() {
  let payload; try { payload = JSON.parse(fs.readFileSync(0, 'utf8')); } catch (_) { return; }
  let verdict;
  try { verdict = decide(payload); } catch (e) {
    const msg = e && e.message ? e.message : String(e);
    record(dataDir(), { decision: 'open', why: `error: ${msg}`, seat: process.env.CONSONANCE_PANE });
    process.stderr.write(`[reread-guard] error, read let through: ${msg}\n`);
    return;
  }
  if (!verdict) return;
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: verdict.deny } }));
}

if (require.main === module) {
  try { main(); } catch (e) { try { process.stderr.write(`[reread-guard] error, read let through: ${e && e.message ? e.message : e}\n`); } catch (_) { /* nothing left to say it on */ } }
  process.exit(0);
}

module.exports = { decide, lastWholeRead, keyOf, isWhole, paneLetter };

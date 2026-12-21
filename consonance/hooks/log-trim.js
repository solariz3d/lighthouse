'use strict';
// LOG-TRIM: a PostToolUse hook on the two shell tools (Bash, PowerShell) that
// keeps a committee pane's long shell output out of its context.
// Every later request re-reads every earlier tool result, so a long log a pane reads once is paid for on every turn after.
//
// THE MECHANISM, from the Claude Code hooks reference (code.claude.com/docs/en/hooks, PostToolUse decision control; CLI 2.1.353):
// `hookSpecificOutput.updatedToolOutput` "Replaces the tool's output with the provided value before it is sent to Claude", and it "also works for
// built-in tools". The command itself is never touched: the tool has already run, so its exit code, pipes, quoting and heredocs are its own.
// PostToolUse runs only after a call that succeeded. A failed call goes to PostToolUseFailure, which has no field that replaces the output, and
// Claude Code already cuts a failure to a head-and-tail excerpt of about 10,000 characters. So a failed call is never this hook's to trim.
//
// WHAT IT TRIMS, all of these, else it prints nothing and the output is untouched:
//   - the seat is a lettered committee pane: CONSONANCE_PANE names a seat in <data>/letters.json with a letter, and it is none of the four
//     fixed seats (MAIN, the librarian, the Third Place, Harmonia), which carry letters in that registry too;
//   - the command is any command but one that reads a full log under trimlog/ (until L395 only a build or test runner was trimmed; a file read
//     through sed, cat, grep or git is now trimmed too, and its full text is in the log the first line names);
//   - the response has the shell shape (string stdout), not interrupted, not an image, not a background start;
//   - stdout and stderr together run over CAP (lines or estimated tokens, see CAP);
//   - no line reports a failure count above zero (a masked failing run is left whole).
// WHAT IT KEEPS: the first HEAD and last TAIL lines of each stream; every line with a failure word, with CONTEXT_BEFORE lines above and
// CONTEXT_AFTER below (an assertion diff, a compiler's arrow and snippet); every summary line. Each gap is one marker line with its count.
// Lines are matched on the text a terminal shows (escape codes removed, each carriage-return segment), and kept as they came.
// The first line the pane sees names the full log, written first under <scratch>/trimlog/. A pane that reads that log through the shell gets
// it whole (a command naming trimlog/ is never trimmed).
// FAILS OPEN: no log written means no trim, and any error leaves the output whole and says so on stderr. It always exits 0.

// THE DREAM GATE, the same one every hook here carries (dream-gate.test.js polices it): the gap-dream is an anti-instruction and gets no hooks.
if (process.env.CONSONANCE_DREAM) process.exit(0);

const fs = require('fs');
const os = require('os');
const path = require('path');

const SHELL_TOOLS = new Set(['Bash', 'PowerShell']);
const FIXED_SEATS = new Set([
  '0c0c0c0a-0000-4000-8000-000000000a01',   // MAIN (main.rs MAIN_SID)
  '0c0c0c0b-0000-4000-8000-00000000115b',   // the librarian (LIBRARIAN_SID)
  '3d000000-0000-4000-8000-000000003d00',   // the Third Place (THIRD_PLACE_SID)
  '4a000000-0000-4000-8000-0000004a4a01',   // Harmonia (HARMONIA_SID)
]);
const LETTER = /^[A-Z]\d{0,2}$/;
const LOG_DIR = 'trimlog';
const LEDGER = 'log-trim.jsonl';
// THE CAP, his number (one constant, one unit): output over it is trimmed. `{ lines: N }` counts stdout and stderr lines together;
// `{ tokens: N }` estimates tokens as characters / CHARS_PER_TOKEN. 150 lines is about 6-10k characters of cargo output, and it stays the
// default until he names another figure; the hand-back that widened this hook (L395) proposes { tokens: 2000 } with its measurement.
// Under the cap the saving is small against the cost of a pane missing a line it needed.
const CAP = { lines: 150 };
const CHARS_PER_TOKEN = 4;
// The docs' own example keeps the last 100 lines; the tail here is 60 because the failure and summary lines are kept wherever they are.
// CONTEXT_BEFORE is 4 so a PowerShell error record's message line, four lines above its `+ CategoryInfo`, is kept with it.
const HEAD = 10, TAIL = 60, CONTEXT_BEFORE = 4, CONTEXT_AFTER = 10;

// A failure word. `error` only as a whole word, so a test named error_handling is not one; case-insensitive where tools vary. An MSVC
// linker line (`fatal error LNK1104`) carries `error`, so it needs no pattern of its own.
// node --test's spec reporter marks a failing test with `✖` and no failure word, and `\berror\b` cannot see TypeError or RangeError.
const FAILURE = [
  /\berror\b/i, /\bFAILED\b/, /\bFAIL\b/, /\bfailures?:/, /panicked/, /^\s*not ok\b/, /\bassert/i, /^\s*(left|right|expected|actual)\s*:/,
  /\bfatal\b/i, /\bexception\b/i, /Traceback/, /FullyQualifiedErrorId|CategoryInfo/, /\bundefined reference\b/,
  /^\s*✖/, /\b[A-Z]\w*Error\b/,
];
// A run that says it failed: a count above zero (libtest's `test result: FAILED` line always carries "N failed"). Such a run is left
// whole (see decide).
const REPORTS_FAILURE = [/\b[1-9]\d* failed\b/, /^\s*[ℹ#]\s*(fail|cancelled)\s+[1-9]/];
// A summary line: libtest's (its `test result:` line always carries "N passed"), node --test's spec and TAP reporters, and the common
// "N passed / N failed".
const SUMMARY = [
  /^\s*Running\b/, /^\s*Doc-tests\b/, /^---- .* ----$/, /^#\s*(tests|suites|pass|fail|cancelled|skipped|todo|duration_ms)\b/,
  /^\s*ℹ\s*(tests|suites|pass|fail|cancelled|skipped|todo|duration_ms)\b/, /\b\d+ (passed|failed)\b/,
];

// A command that names a full log under trimlog/ is the pane asking for the whole text, so it is never cut.
const READS_LOG = new RegExp(`${LOG_DIR}[\\\\/]`, 'i');

function dataDir() {
  const env = (process.env.CONSONANCE_DATA || '').trim();
  if (env) return env;
  try { const d = String((JSON.parse(fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^\uFEFF/, '')) || {}).data_dir || '').trim(); if (d) return d; } catch (_) { /* no config */ }
  return path.join(os.homedir(), '.consonance');
}

/** The pane's letter, or null for any seat that is not a lettered committee pane. */
function paneLetter(seat, dir) {
  if (!seat || FIXED_SEATS.has(seat)) return null;
  let letter; try { letter = JSON.parse(fs.readFileSync(path.join(dir, 'letters.json'), 'utf8').replace(/^\uFEFF/, ''))[seat]; } catch (_) { return null; }
  return typeof letter === 'string' && LETTER.test(letter) ? letter : null;
}

const inScope = (command) => typeof command === 'string' && !READS_LOG.test(command);

/** True when the output runs over the cap, in the cap's own unit. */
function overCap(stdout, stderr, cap = CAP) {
  if (cap.tokens !== undefined) return (stdout.length + stderr.length) / CHARS_PER_TOKEN > cap.tokens;
  return stdout.split('\n').length + (stderr ? stderr.split('\n').length : 0) > cap.lines;
}

// Every pattern is matched on the text a terminal would show, never on the raw line. Every pane runs with FORCE_COLOR=1, so node's
// `✖` and `ℹ fail N` rows and cargo's `error` arrive wrapped in escape codes (`\x1b[31m✖`, where `merror` has no word boundary).
// Removed: CSI sequences (colour, cursor moves, line erase), OSC sequences (titles, hyperlinks; BEL- or ST-ended), other two-byte
// escapes, and the 8-bit CSI. Then a line a carriage return overwrote is read as each of its segments, since a progress line can end in
// the failure that overwrote it, and a CRLF line's text is its first segment. The line kept is always the original, codes and all.
const ESCAPES = /\u001b\[[0-?]*[ -/]*[@-~]|\u001b\][^\u0007\u001b]*(?:\u0007|\u001b\\)|\u001b[ -/]*[0-~]|\u009b[0-?]*[ -/]*[@-~]/g;
const segments = (line) => line.replace(ESCAPES, '').split('\r');
const matches = (patterns, line) => segments(line).some((s) => patterns.some((r) => r.test(s)));
const keeps = (line) => matches(FAILURE, line) || matches(SUMMARY, line);
const reportsFailure = (text) => text.split('\n').some((l) => matches(REPORTS_FAILURE, l));

/** One stream's kept text: head, tail, failure lines with their context, summary lines; each gap one marker line. */
const trimStream = (text) => trimCounted(text).text;

/** trimStream's text, and how many of the stream's lines it dropped. */
function trimCounted(text) {
  const ls = text.split('\n');
  if (ls.length <= HEAD + TAIL) return { text, dropped: 0 };
  const keep = new Uint8Array(ls.length);
  for (let i = 0; i < HEAD; i++) keep[i] = 1;
  for (let i = ls.length - TAIL; i < ls.length; i++) keep[i] = 1;
  for (let i = 0; i < ls.length; i++) {
    if (matches(FAILURE, ls[i])) { for (let j = Math.max(0, i - CONTEXT_BEFORE); j <= Math.min(ls.length - 1, i + CONTEXT_AFTER); j++) keep[j] = 1; }
    else if (matches(SUMMARY, ls[i])) keep[i] = 1;
  }
  const out = [];
  let dropped = 0;
  for (let i = 0; i < ls.length;) {
    if (keep[i]) { out.push(ls[i]); i++; continue; }
    let j = i; while (j < ls.length && !keep[j]) j++;
    out.push(`[log-trim] ${j - i} line${j - i === 1 ? '' : 's'} dropped`);
    dropped += j - i;
    i = j;
  }
  return { text: out.join('\n'), dropped };
}

/** Write the full log first; its path, or throws. */
function writeLog(root, letter, id, stdout, stderr) {
  const dir = path.join(root, LOG_DIR);
  fs.mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const safeId = String(id || process.pid).replace(/[^A-Za-z0-9_-]/g, '').slice(-24) || String(process.pid);
  const p = path.join(dir, `${letter.toLowerCase()}-${stamp}-${safeId}.log`);
  fs.writeFileSync(p, stderr ? `${stdout}\n----- stderr -----\n${stderr}` : stdout);
  return p;
}

function record(dir, row) {
  try { fs.appendFileSync(path.join(dir, LEDGER), JSON.stringify({ t: new Date().toISOString(), ...row }) + '\n'); } catch (_) { /* bookkeeping must not break a turn */ }
}

/** The replacement tool response, or null to leave the output untouched. */
function decide(payload, env = process.env, cap = CAP) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
  if (payload.hook_event_name !== 'PostToolUse' || !SHELL_TOOLS.has(payload.tool_name)) return null;
  const tr = payload.tool_response;
  if (!tr || typeof tr !== 'object' || Array.isArray(tr) || typeof tr.stdout !== 'string') return null;
  if (tr.interrupted || tr.isImage || tr.backgroundTaskId) return null;
  if (!inScope(payload.tool_input && payload.tool_input.command)) return null;
  const stdout = tr.stdout, stderr = typeof tr.stderr === 'string' ? tr.stderr : '';
  if (!overCap(stdout, stderr, cap)) return null;
  // A failing run reaches this hook only when something after it masked its exit (`; echo $?`, `| tail`, `|| true`). It is rare, and it is
  // where a line the patterns miss costs the most, so it is left whole: the patterns only ever decide what a passing run keeps.
  if (reportsFailure(stdout) || reportsFailure(stderr)) return null;
  const dir = dataDir();
  const letter = paneLetter((env.CONSONANCE_PANE || '').trim(), dir);
  if (!letter) return null;
  const scratch = require('../tools/scratch.js');   // a literal, so install.ps1's require check sees it
  const logPath = writeLog(scratch.scratchRoot(env), letter, payload.tool_use_id, stdout, stderr).replace(/\\/g, '/');
  const outLines = stdout.split('\n').length, errLines = stderr ? stderr.split('\n').length : 0;
  const o = trimCounted(stdout), e = stderr ? trimCounted(stderr) : { text: stderr, dropped: 0 };
  const keptOut = o.text, keptErr = e.text;
  const notice = `[log-trim] ${o.dropped + e.dropped} of ${outLines + errLines} lines cut (stdout ${outLines}, stderr ${errLines}): kept the head, the tail, and the lines matching its failure and summary patterns with their context; anything else, a failure in a form the patterns do not know included, is only in the full log: ${logPath}`
    + ' (open it by section with the Read tool)';
  const shown = { ...tr, stdout: `${notice}\n${keptOut}`, stderr: keptErr };
  const before = Buffer.byteLength(stdout) + Buffer.byteLength(stderr), after = Buffer.byteLength(shown.stdout) + Buffer.byteLength(shown.stderr);
  if (after >= before) return null;
  record(dir, { seat: env.CONSONANCE_PANE, letter, tool: payload.tool_name, tool_use_id: payload.tool_use_id, before, after, log: logPath });
  return shown;
}

function main() {
  let payload; try { payload = JSON.parse(fs.readFileSync(0, 'utf8')); } catch (_) { return; }
  let shown;
  try { shown = decide(payload); } catch (e) {
    process.stderr.write(`[log-trim] error, output left whole: ${e && e.message ? e.message : e}\n`);
    return;
  }
  if (!shown) return;
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', updatedToolOutput: shown } }));
}

if (require.main === module) {
  try { main(); } catch (e) { try { process.stderr.write(`[log-trim] error, output left whole: ${e && e.message ? e.message : e}\n`); } catch (_) { /* nothing left to say it on */ } }
  process.exit(0);
}

module.exports = { decide, trimStream, trimCounted, inScope, overCap, paneLetter, keeps, CAP, CHARS_PER_TOKEN, HEAD, TAIL };

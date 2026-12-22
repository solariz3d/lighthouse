// dispatch-gate.js - ASK before a dispatch that carries no citation.
//
// WHY IT EXISTS, measured rather than argued. `ferry.js --report` on 2026-08-24: 109 measured
// artifact commits, 84 never put in front of another mind, a 77.1% miss rate - while `ferry-watch`
// printed "Route the OBJECT, not a description of it" in EVERY prompt for hours. The correction was
// present, correct, and read past. That is this room's own finding about its own reminders: one
// that fires regardless is ignored; one that carries a QUESTION and waits for an answer was acted
// on 60 of 60 times (brief/BUILDING.md, THE JOINT STEP).
//
// So this is deliberately the second kind. It does not print advice. It returns
// permissionDecision:"ask", which stops and asks a question that has to be answered before the
// dispatch leaves. Prose could not fix this, because prose is what already failed.
//
// WHAT IT IS ACTUALLY GUARDING, which is not tidiness. On the first night the librarian channel
// existed, the chair dispatched "your intake puts THE SHELF before THE ROOM it indexes" - a claim
// read off a failing assertion's implication and never checked against the source. The librarian
// ruled on it, WRONGLY, because the brief it was handed was wrong. A dispatch is un-revisable:
// once it renders in another seat's pane it is spent, and that seat begins reasoning from it. The
// cost of the missing citation is not an untidy transcript, it is a wrong answer in a second mind.
//
// It also fixes the ORDER, which is the mechanical half. Dispatching before committing makes citing
// a commit impossible - there is no sha yet - so the sequence itself forces prose. Asking here is
// asking "have you filed it first", at the only moment where the answer can still change.
//
// FAILS OPEN, always. Any error, any timeout, any shape it does not recognise: allow. A gate that
// can break a dispatch is worse than no gate - the same reasoning ferry-watch states about nags,
// one severity up. This may only ever ADD a question, never remove the ability to speak.
//
// KNOWN LIMIT, measured on the first live run and stated here because it decides how much this
// file is worth: BYPASS-PERMISSIONS MODE OVERRIDES "ask". An uncited dispatch went through with
// no prompt while `data/dispatch-gate.jsonl` recorded outcome:"asked", chars:80 - the hook ran,
// decided, and the decision was dropped. Under bypass the systemMessage below is all that reaches
// anyone, and a line that prints regardless is precisely the kind of reminder this room measured
// as ignorable. So: this gate BITES only when bypass is off. Under bypass it is a visible
// warning, which is better than silence and is NOT the mechanism the ferry rate needed.

'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

// THE DREAM GATE. The gap-dream is an anti-instruction and gets no hooks. Kept here even though
// the dream runner dispatches nothing and would never trip this, because ferry-watch.js states
// the reason and it is the right one: a rule that holds only because a DIFFERENT guard happens to
// cover it breaks silently the day that guard moves. Placed above everything, so it precedes the
// entry point rather than merely existing in the file.
if (process.env.CONSONANCE_DREAM) process.exit(0);

/// The repo, resolved rather than assumed. `room_path` points at the room MASTER
/// (.../exo_memory/BOOT.md), so the repository is two directories up.
///
/// Returns null rather than guessing. A gate that silently checks citations against the wrong
/// tree would report every correct dispatch as uncited, and a gate that silently gives up is
/// indistinguishable from a satisfied one - which is the failure class this room keeps finding.
function repoRoot() {
  const env = (process.env.FERRY_REPO || '').trim();
  if (env) return env;
  try {
    const raw = fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^\uFEFF/, '');
    const room = String((JSON.parse(raw) || {}).room_path || '').trim();
    if (room) return path.dirname(path.dirname(room));
  } catch (_) { /* an unreadable config is not a repo path */ }
  return null;
}

const REPO = repoRoot();

/// Where the gate records that it ran. Same resolution order as the repo, and it ends where the app's
/// own does (main.rs default_data): with no data_dir named, the app's folder is ~/.consonance.
function dataDir() {
  const env = (process.env.CONSONANCE_DATA || '').trim();
  if (env) return env;
  try {
    const raw = fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^\uFEFF/, '');
    const d = String((JSON.parse(raw) || {}).data_dir || '').trim();
    if (d) return d;
  } catch (_) {}
  return path.join(os.homedir(), '.consonance');
}

/// Write one row per firing. THE POINT: an uncited dispatch went through with no prompt on
/// 2026-08-24 and two explanations looked identical from outside - bypass-permissions mode
/// overriding "ask", or the hook never running at all. A gate whose silence cannot be told from
/// its absence is the 08-17 failure, where three pipe tests returned `0 rows` and exit 0 and a
/// verdict was one step from being published on an instrument that was working the whole time.
///
/// Never throws, never blocks: a ledger that can break a dispatch is the thing this file refuses
/// to be.
function record(row) {
  try {
    const dir = dataDir();
    if (!dir) return;
    fs.appendFileSync(path.join(dir, 'dispatch-gate.jsonl'),
      JSON.stringify({ ts: new Date().toISOString(), ...row, ...LAP_FIELDS }) + '\n');
  } catch (_) { /* the gate's job is the question, not the bookkeeping */ }
}

// The two verbs that put text into another seat's pane. raise_pull is deliberately NOT here: it
// queues a card for a human to read and decide, so it is already gated by a person.
// ── GATE MODE, 2026-08-31 ────────────────────────────────────────────────────────────────────────
//
// 'print' keeps the ledger row and the systemMessage and DROPS permissionDecision, so the verb no
// longer stops for a click. 'ask' restores the prompt. ONE LINE turns it back on, deliberately —
// the keeper asked for this off during a working session and kept for after, not deleted.
//
// WHY IT IS OFF: 18 asked rows on the live ledger, every one a click he had to make, and the last
// was the chair dispatching prose with no sha — the chair failing the gate's own rule and the
// keeper paying for it. The gate is a cue for the chair; the cost was landing on him.
//
// AND IT IS AN EXPERIMENT, NOT A CONCESSION. This is exactly BRAVO's focal+PRINTS-no-ask cell —
// the 2x2 corner nothing could build, because a print at PreToolUse cannot change an already
// composed dispatch while an ask can. It now runs as a natural experiment on one subject for free.
// FALSIFIER, BRAVO's own and registered before the switch: if the cited-rate under 'print' does not
// fall well below the 90.4% measured under 'ask', THE ASK WAS NOT THE LEVER — and ASK-012's gated
// second vantage matters less than it was registered to.
//
// The ledger row carries `mode` from this timestamp so --report can split the rate by mode. Rows
// before it have no mode field and are 'ask' by construction; do not backfill them.
// The env read is BRAVO's one-liner, taken verbatim from its hand-back §3.2. Its finding: the first
// version of this constant was a bare const with no override, so the suite could not exercise both
// arms without deriving a copy of the source — "not a test of a flip mechanism, because there isn't
// one." A switch built with no way to flip it. Default stays 'print'; CONSONANCE_GATE_MODE=ask
// restores the prompt for a run without editing anything.
const GATE_MODE = (process.env.CONSONANCE_GATE_MODE === 'ask' ? 'ask' : 'print');
const GATE_MODE_SINCE = '2026-08-31';

const DISPATCH_VERBS = new Set([
  'mcp__consonance__chair_inject',
  'mcp__consonance__call_chair',
]);

// A genuine interrupt - "stop, you are about to clobber something" - claims nothing and must not
// wait on a citation. Opting out is a deliberate, visible act rather than a silent bypass: the
// token lands in the dispatched text and is readable by whoever receives it.
const INTERRUPT = /\[interrupt\]/i;

/// Does this text route an OBJECT? Pure, so both directions can be pinned without a repo.
///
/// `exists` and `shaOk` are injected: the tests give them fixtures, main gives them the filesystem
/// and git. Returns the KIND of citation found, or null. Kind matters in the question we ask - a
/// dispatch citing only paths may still be uncommitted, which is a different problem from one
/// citing nothing at all.
/// Returns { kind, token } - the KIND as `findCitation` always has, plus the exact string that
/// matched. The token is the JOIN KEY the outcome column needs (see THE OUTCOME COLUMN below);
/// without it a row records that *a* sha was cited and not *which*, which is unjoinable.
function findCitationDetail(text, exists, shaOk) {
  if (typeof text !== 'string' || !text) return { kind: null, token: null };
  if (INTERRUPT.test(text)) return { kind: 'interrupt', token: null };

  // shas first: they are the stronger citation because they pin content, not just a location
  for (const m of text.match(/\b[0-9a-f]{7,40}\b/g) || []) {
    if (shaOk(m)) return { kind: 'sha', token: m };
  }
  // then repo-relative paths. A trailing :line / :line-line is stripped - "main.rs:4818" is the
  // house citation format and must count.
  for (const raw of text.match(/[A-Za-z0-9_.\-/]+\/[A-Za-z0-9_.\-]+/g) || []) {
    const p = raw.replace(/[:.,;)\]]+$/, '').split(':')[0];
    if (p && exists(p)) return { kind: 'path', token: p };
  }
  return { kind: null, token: null };
}

/// Unchanged contract, kept as the thin wrapper it now is: other seats' analyses import this by
/// name and split transcripts with it (the L017 64.6%->96.2% retrospective is one), so its return
/// value must stay exactly what it was.
function findCitation(text, exists, shaOk) {
  return findCitationDetail(text, exists, shaOk).kind;
}

// ── RANGED POINTERS (L395 M5): a room document is named with the lines a pane needs ──────────────
//
// WHY: a builder's job grows inside itself, and whole reads of room documents are a large part of
// it: C's job read the lap's map 5 times and spent 54k on room documents; one hand-back read whole
// cost 9.6k (research/token_plumbing_measured_2026-12-21.md :75-87). A packet that says "read the
// map" gets the map read whole. So an order, and any packet it names, should give each room
// document as `path:N-M`.
//
// A ROOM DOCUMENT is an existing file under exo_memory/ that is the lap's map (`loop/map_*.md`),
// research (`research/*.md`) or a hand-back (`handback/*.md`). `research/INDEX.md` is exempt: it is
// the index the packets ask every pane to scan. A path that does not exist is a file to WRITE (the
// pane's own hand-back), not a read, so it is silent. A pointer is RANGED when a line range follows
// the path (`map.md:18-22`), or its own line carries a range token after it (`… map.md — the
// finding :18-22`), which is how packets write it. WARN ONLY, never ask or deny: a whole read can be
// right, and the pane decides.
const ROOM_DOC = /(?:exo_memory\/)?(?:research\/|handback\/|loop\/map_)[A-Za-z0-9_.\-\/]*\.md/g;
const RANGE_AFTER = /(?:^|[\s(])(?:\S*\.md)?:\d+(?:-\d+)?\b/;

/// The room-document pointers in `text` that carry no line range, repo-relative and deduplicated.
/// `exists` takes a repo-relative path. Pure, so each direction is pinned without a repo.
function unrangedRoomPointers(text, exists) {
  if (typeof text !== 'string' || !text) return [];
  const out = [];
  for (const line of text.replace(/\\/g, '/').split('\n')) {
    ROOM_DOC.lastIndex = 0;
    let m;
    while ((m = ROOM_DOC.exec(line))) {
      const before = line[m.index - 1];
      // a path segment must START here: `research/` inside `consonance/research/` is not the room's;
      // `exo_memory/` may sit under any checkout (`C:/Consonance/lighthouse/exo_memory/...`)
      if (before && !/[\s`'"(\[]/.test(before) && !(before === '/' && m[0].startsWith('exo_memory/'))) continue;
      const rel = m[0].startsWith('exo_memory/') ? m[0] : 'exo_memory/' + m[0];
      if (rel === 'exo_memory/research/INDEX.md' || out.includes(rel)) continue;
      const rest = line.slice(m.index + m[0].length);
      if (/^:\d+/.test(rest) || RANGE_AFTER.test(rest)) continue;
      if (exists(rel)) out.push(rel);
    }
  }
  return out;
}

/// The warning line for an order: its own unranged room pointers, and those of every packet
/// (`exo_memory/loop/packet_*.md`) it names, read from the room. null when there are none. `read`
/// takes a repo-relative path and returns its text or null.
function rangeNote(text, exists, read) {
  if (typeof text !== 'string' || !text) return null;
  const found = unrangedRoomPointers(text, exists).map((p) => p + ' (in the order)');
  const packets = new Set((text.replace(/\\/g, '/').match(/exo_memory\/loop\/packet_[A-Za-z0-9_.\-]+\.md/g) || []));
  for (const pk of packets) {
    const body = read(pk);
    if (typeof body !== 'string') continue;
    for (const p of unrangedRoomPointers(body, exists)) found.push(p + ' (in ' + pk + ')');
  }
  if (!found.length) return null;
  return 'RANGED POINTERS: ' + found.length + ' room-document pointer(s) carry no line range, so the pane will read ' +
    'each whole: ' + found.join('; ') + '. Name the lines it needs as path:N-M (BUILDING.md, "What a dispatch ' +
    'carries"). A warning: the order is sent.';
}

/// The question. It has to be answerable and specific, or it becomes the nag it replaces.
function buildQuestion(verb, dirty) {
  const who = verb.endsWith('call_chair') ? 'the orchestrator' : 'that seat';
  const lines = [
    `This dispatch to ${who} cites no commit and no repo path, so it carries a DESCRIPTION rather than an object.`,
    '',
    'A dispatch is un-revisable: once it renders, the receiving seat reasons from it and there is no edit.',
    'On 2026-08-24 an uncited, unverified claim sent this way produced a wrong ruling in the seat that received it.',
  ];
  if (dirty) {
    lines.push(
      '',
      'The working tree is DIRTY, so whatever this is about is probably not filed yet — which is also why there is',
      'no sha to cite. That is the order problem, not a formatting one.',
    );
  }
  lines.push(
    '',
    'Send it anyway only if it genuinely claims nothing. Otherwise: finish, verify, commit or write to a path,',
    'then dispatch citing it. If this IS a bare interrupt, put [interrupt] in the text and it will not be asked again.',
  );
  return lines.join('\n');
}

function isDirty() {
  try {
    const out = execFileSync('git', ['status', '--porcelain'], {
      cwd: REPO, encoding: 'utf8', timeout: 4000, maxBuffer: 4 * 1024 * 1024,
    });
    return out.trim().length > 0;
  } catch (_) {
    return false; // unknown is not dirty; never invent a reason to ask
  }
}

// ── THE LAP RULE: one lap open at a time, and every order to a pane is a piece of it ─────────────
//
// His rule: a lap is one substantial chunk of a project, only one is open at a time, and the panes
// work it as mini laps. Held in memory, the rule did not hold, so it is held here, at the one moment
// an order can still be changed: before it leaves.
//
// - Only `chair_inject` is read: it is the verb that puts an order into a pane. `call_chair` speaks
//   to the chair and is not an order.
// - An order names its lap in this order: a `LAP: <id>` line, read by the room's one reader
//   (`lapLine`); else the lap id at the head of the order (any L or D id starting its first line:
//   "Lnnn (X): …", "Lnnn same lap: …", "Lnnn — …", "**Lnnn**", "Lnnn build …"), because that is the
//   form orders are written in, and a deny that needs the very line it refuses refuses nothing; else
//   chair_inject's own `lap` field. Blank lines and `[[…]]` directive lines (the chair's
//   `[[withdraw-queued N]]`, consumed at delivery, after this hook has read the text) are skipped
//   before the head. When the field and the text both name a lap and they differ, the order is
//   DENIED, naming both. An order naming no lap at all is a WARNING, never a deny.
// - The laps that may take orders are this machine's open set (`openSet(repo, machine)`): the open
//   row, and a parallel row written with his words. An order naming a lap outside it is DENIED, with
//   the reason, also when no lap is open: a lap starts with its row in the lap ledger, not with an
//   order. Deny, not ask: bypass mode drops "ask" (KNOWN LIMIT above), and a lap rule that only asks
//   is one more reminder.
// - While the reader reports a ledger fault (a row whose status the ledger does not define, such as
//   `paralel`), every lap id is DENIED, naming the row and the word: a misspelt status can open the
//   lap it misspells and shut the real one, so no lap is trusted until the row is fixed.
// - A STOP, a HOLD or an [interrupt] is never denied, whatever lap it names, whatever the field says
//   and whatever the ledger's fault. STOP or HOLD in any case, as the first word after the head (a
//   [tag], the id, its seat groups, "same lap"), is a stop. A gate that holds back a stop costs more
//   than the second lap it would prevent, and more than a false stop.
// - The machine is CONSONANCE_MACHINE, then `machine_tag` in ~/.consonance.json. With neither, no
//   machine is passed, and openSet answers room-wide, as the reader defines it (each machine's newest
//   open row, plus every parallel row, at the reader's R3 change). That is not failing closed: it
//   can admit another machine's lap. So every lap message on an untagged seat says
//   "(no machine set: CONSONANCE_MACHINE or machine_tag; read room-wide)". Never the host name,
//   which matches no row, so every lap would read closed and the gate would fail open.
// - The reader is loaded from the repo this gate resolves, because the hook runs as an installed
//   copy with nothing beside it, and it reads that repo's ledger, never the cwd's. A reader that
//   cannot be loaded, or has no openSet or lapLine: the order is sent with one line, "LAP gate off:
//   cannot load lap-open.js (<path>)". A reader that fails while reading: the order is sent, and the
//   warning says its lap was not checked.

/// A chair directive line, `[[…]]` alone on its line (`[[withdraw-queued N]]`): consumed at delivery,
/// after this hook has read the text, so it is skipped before the head is read.
const DIRECTIVE = /^\s*\[\[[^\]\n]*\]\]\s*$/;

/// The head of a STOP or HOLD: an optional [tag], optional bold, an optional lap id (L or D, the two
/// machines' laps) and any number of seat groups in brackets, an optional "same lap", then the word,
/// whole, in any case ("Stop" is a stop: a false stop costs less than a refused one).
const STOP_HEAD = /^(?:\[[^\]\n]*\]\s*)?(?:\*\*)?(?:[LD]\d{3,4}[a-z]?(?![A-Za-z0-9])(?:\s*\([^)\n]*\))*)?[\s,:\-—–*]*(?:same lap)?[\s,:\-—–*]*(?:stop|hold)(?![A-Za-z0-9])/i;

/// Is this order a stop? [interrupt] anywhere, or STOP/HOLD at the head of the first line after any
/// LAP lines, directive lines and blank lines (none of them may hide a STOP put under it).
function isStopOrder(text) {
  if (typeof text !== 'string' || !text) return false;
  if (INTERRUPT.test(text)) return true;
  const lines = text.split(/\r?\n/);
  let i = 0;
  while (i < lines.length && (/^\s*LAP:/.test(lines[i]) || !lines[i].trim() || DIRECTIVE.test(lines[i]))) i++;
  return STOP_HEAD.test((lines[i] || '').trim());
}

/// The lap id starting an order's first line (after blank and directive lines): any L or D id, with a
/// lower-case letter after it if the id has one (as the LAP line reads "D900b"), whatever follows it
/// but a letter or digit. An optional [tag] and bold before it. { id, chunk: '' } or null.
const HEAD_ID = /^\s*(?:\[[^\]\n]*\]\s*)?(?:\*\*)?([LD]\d{3,4}[a-z]?)(?![A-Za-z0-9])/;
function headLap(text) {
  if (typeof text !== 'string') return null;
  const first = text.split(/\r?\n/).find((l) => l.trim() && !DIRECTIVE.test(l)) || '';
  const m = HEAD_ID.exec(first);
  return m ? { id: m[1], chunk: '' } : null;
}

const lapId = (s) => String(s == null ? '' : s).trim().toUpperCase();

/// The words every lap message carries on a seat with no machine set (B3).
const NO_MACHINE_NOTE = '(no machine set: CONSONANCE_MACHINE or machine_tag; read room-wide)';

/// The name of the reader's ledger-fault export (F10). Provisional, a stub's name, until C rings its own.
const LEDGER_FAULT_EXPORT = 'ledgerFaults';

/// The rule, pure. named: lapLine's answer for the order, or null (then the head is read, then the
/// field). set: the open set, a list of { id, chunk, opened } (one row, or null, is read as a list).
/// machine: for the words only; none means the set was read room-wide. field: chair_inject's own
/// `lap`, or undefined. faults: the reader's ledger faults, rows { id, status }, or none.
/// Returns { rule: 'ok' | 'warn' | 'deny', lap, reason? }.
function lapDecision(text, named, set, machine, field, faults) {
  const said = named || headLap(text);
  const fieldId = typeof field === 'string' && field.trim() ? field.trim() : null;
  named = said || (fieldId ? { id: fieldId, chunk: '' } : null);
  const lap = named ? named.id : null;
  const open = (set == null ? [] : Array.isArray(set) ? set : [set])
    .map((r) => (typeof r === 'string' ? { id: r } : r)).filter((r) => r && r.id);
  const ids = open.map((r) => r.id).join(' and ');
  const openWords = (!open.length ? 'no lap is open' + (machine ? ' on machine ' + machine : '')
    : (open.length === 1 ? 'the open lap is ' : 'the open laps are ') +
      open.map((r) => r.id + ' (' + (r.chunk || 'no chunk named') + ', open since ' + (r.opened || 'an unnamed time') + ')').join(' and ')) +
    (machine ? '' : ' ' + NO_MACHINE_NOTE);
  const bad = (faults == null ? [] : Array.isArray(faults) ? faults : [faults]).filter((r) => r && typeof r === 'object');
  const faultWords = 'the lap ledger has a fault: ' + bad.map((r) => 'row ' + (r.id || '(no id)') + ' has the status "' +
    (r.status != null ? r.status : r.word) + '"').join(' and ') + ', which the ledger does not define';
  const stop = isStopOrder(text);
  if (!named) {
    return { rule: 'warn', lap, reason: 'lap gate: this order carries no "LAP: <id>" line and no lap id at its head. ' +
      openWords.charAt(0).toUpperCase() + openWords.slice(1) + '. ' +
      (bad.length ? faultWords.charAt(0).toUpperCase() + faultWords.slice(1) + '. ' : '') +
      (open.length ? 'An order to a pane is a piece of it, so its first line is "LAP: ' + open[open.length - 1].id + '". ' : '') +
      'It is sent this time.' };
  }
  if (said && fieldId && lapId(said.id) !== lapId(fieldId)) {
    const why = 'lap gate: this order\'s text names ' + said.id + ', but its lap field names ' + fieldId + '.';
    if (stop) return { rule: 'warn', lap, reason: why + ' A stop is never held back, so it is sent.' };
    return { rule: 'deny', lap, reason: why + ' The LAP line (or the id at the head) and chair_inject\'s lap are one lap: ' +
      'make them agree, then send it.' };
  }
  if (bad.length) {
    if (stop) return { rule: 'warn', lap, reason: 'lap gate: this stop names ' + named.id + ', but ' + faultWords + '. A stop is never held back, so it is sent.' };
    return { rule: 'deny', lap, reason: 'lap gate: this order names ' + named.id + ', but ' + faultWords + '. While it stands every lap id ' +
      'is refused, the open one too: a misspelt status can open the lap it misspells and shut the real one. Fix that row\'s ' +
      'status in LAP.md first.' };
  }
  if (open.some((r) => lapId(r.id) === lapId(named.id))) return { rule: 'ok', lap };
  if (stop) {
    return { rule: 'warn', lap, reason: 'lap gate: this stop names ' + named.id + ', but ' + openWords +
      '. A stop is never held back, so it is sent.' };
  }
  return { rule: 'deny', lap, reason: 'lap gate: this order names ' + named.id + ', but ' + openWords + '. One lap is open at a time' +
    ', and its pieces go to the panes as mini laps of it. ' +
    (open.length ? 'Send this as a piece of ' + ids + '; or land or drop ' + ids + ', and ' : 'A lap starts with its row: ') +
    'open its row in LAP.md first. A second lap at once is his to ask for, in his words, as a parallel row.' };
}

/// The machine: CONSONANCE_MACHINE, then `machine_tag` in ~/.consonance.json, else none (undefined),
/// which openSet answers room-wide, as the reader defines it. That can admit another machine's lap,
/// so it is not failing closed; the lap messages say so (NO_MACHINE_NOTE). Never the host name: it
/// matches no row's machine, so every lap would read closed and the rule would fail open.
function machineTag() {
  const env = (process.env.CONSONANCE_MACHINE || '').trim();
  if (env) return env;
  try {
    const raw = fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^﻿/, '');
    const v = (JSON.parse(raw) || {}).machine_tag;
    if (typeof v === 'string' && v.trim()) return v.trim();
  } catch (_) { /* no config: no machine */ }
  return undefined;
}

/// The rule against a repo: loads the repo's reader and asks it. null for a verb that is not an order.
/// `repo` is the room this gate resolved (REPO), never the cwd: a pane's worktree holds a ledger only
/// as new as its branch. A reader that cannot be loaded turns the rule OFF, and says so in one line
/// on every order, so the gate is never silently absent.
function lapCheck(repo, verb, text, field) {
  if (verb !== 'mcp__consonance__chair_inject') return null;
  const file = path.join(repo, 'consonance', 'tools', 'lap-open.js');
  let reader = null;
  try { reader = require(file); } catch (_) { reader = null; }
  if (!reader || typeof reader.openSet !== 'function' || typeof reader.lapLine !== 'function') {
    return { rule: 'off', lap: null, reason: 'LAP gate off: cannot load lap-open.js (' + file + ')' +
      (reader ? ': it has no openSet or no lapLine' : '') };
  }
  try {
    const body = typeof text === 'string' ? text : '';
    const machine = machineTag();
    const set = reader.openSet(repo, machine);
    if (!Array.isArray(set)) throw new Error('openSet gave no list');
    // A reader without the fault export is read as before; one whose fault read throws is "not checked".
    const faults = typeof reader[LEDGER_FAULT_EXPORT] === 'function' ? reader[LEDGER_FAULT_EXPORT](repo, machine) : null;
    return lapDecision(body, reader.lapLine(body), set, machine, field, faults);
  } catch (e) {
    return { rule: 'unread', lap: null, reason: 'lap gate: the open lap could not be read (' +
      ((e && e.message) || 'no reason given') + '), so this order\'s lap was not checked. It is sent.' };
  }
}

/// The lap fields of this firing's ledger row. Set once in main and added by `record`, so the
/// existing record lines (which the contract mutants anchor on) stay exactly as they were.
let LAP_FIELDS = {};

function main() {
  let input = '';
  try { input = fs.readFileSync(0, 'utf8'); } catch (_) { process.exit(0); }

  let payload;
  try { payload = JSON.parse(input); } catch (_) { process.exit(0); }

  const verb = payload && payload.tool_name;
  if (!DISPATCH_VERBS.has(verb)) process.exit(0);

  // No repo, no citation check. Allow - but SAY so, because a gate that quietly stops working
  // reads exactly like a gate that is being satisfied every time.
  if (!REPO) {
    // An order to a pane would have had its lap read too: the lap rule is off with the citations, and says so.
    const lapOff = verb === 'mcp__consonance__chair_inject';
    if (lapOff) LAP_FIELDS = { lap: null, lap_rule: 'off' };
    record({ verb, outcome: 'inert', why: 'no repo resolved' });
    process.stdout.write(JSON.stringify({
      systemMessage: 'dispatch-gate is INERT: could not resolve the repo (set FERRY_REPO, or room_path in ~/.consonance.json). Dispatches are NOT being checked for citations.' +
        (lapOff ? '\nLAP gate off: no repo resolved, so this order\'s lap is not checked.' : ''),
    }));
    process.exit(0);
  }

  const text = payload.tool_input && payload.tool_input.text;
  const exists = (p) => { try { return fs.existsSync(path.join(REPO, p)); } catch (_) { return false; } };
  const shaOk = (s) => {
    try {
      execFileSync('git', ['cat-file', '-t', s], {
        cwd: REPO, encoding: 'utf8', timeout: 4000, stdio: ['ignore', 'pipe', 'ignore'],
      });
      return true;
    } catch (_) { return false; }
  };

  // The target the text is about to land in, so a row can be joined to the pane that received it.
  // ONLY the target letter: `tool_input` also carries the chair token, and the text itself, and
  // neither belongs in a ledger that exists to be read by everyone.
  const target = verb.endsWith('call_chair')
    ? 'MAIN'
    : (payload.tool_input && typeof payload.tool_input.target === 'string'
        ? payload.tool_input.target : null);

  // The lap rule first: a denied order is not sent, so its citation does not matter.
  const lap = lapCheck(REPO, verb, text, payload.tool_input && payload.tool_input.lap);
  if (lap) LAP_FIELDS = { lap: lap.lap, lap_rule: lap.rule };
  if (lap && lap.rule === 'deny') {
    record({ verb, outcome: 'denied', cited: null, citation: null, target,
             chars: (text || '').length, mode: GATE_MODE });
    process.stdout.write(JSON.stringify({ hookSpecificOutput: {
      hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: lap.reason } }));
    process.exit(0);
  }
  // L395 M5: the order's room-document pointers, and its packets', with no line range. Warn only,
  // after the lap's note on the same channel, so an order with none prints exactly as before.
  const read = (p) => { try { return fs.readFileSync(path.join(REPO, p), 'utf8'); } catch (_) { return null; } };
  let ranged = null;
  try { ranged = rangeNote(text, exists, read); } catch (_) { ranged = null; }   // fails open, as the gate does
  const lapNote = [lap && lap.reason, ranged].filter(Boolean).join('\n\n') || null;

  const detail = findCitationDetail(text, exists, shaOk);
  const cited = detail.kind;
  if (cited) {
    record({ verb, outcome: 'allowed', cited, citation: detail.token, target,
             chars: (text || '').length, mode: GATE_MODE });
    if (lapNote) process.stdout.write(JSON.stringify({ systemMessage: lapNote }));
    process.exit(0);
  }

  record({ verb, outcome: 'asked', cited: null, citation: null, target,
           chars: (text || '').length, mode: GATE_MODE });

  const question = buildQuestion(verb, isDirty());
  // Survives bypass mode, where permissionDecision does not. Deliberately the same words: two
  // channels, one question, so nothing is softened on the path that still reaches a reader.
  const out = { systemMessage: 'UNCITED DISPATCH — ' + question };
  if (lapNote) out.systemMessage += '\n\n' + lapNote;   // the lap warning follows the question, never inside it
  // In 'print' mode the question still reaches the chair on the channel that survives bypass; what
  // is dropped is the CLICK, which was landing on the keeper rather than on the seat being cued.
  if (GATE_MODE === 'ask') {
    out.hookSpecificOutput = {
      hookEventName: 'PreToolUse',
      permissionDecision: 'ask',
      permissionDecisionReason: question,
    };
  }
  process.stdout.write(JSON.stringify(out));
  process.exit(0);
}

// ═══════════════════════════════════════════════════════════════════════════════════════════════
// THE LEDGER POLLUTION, AND THE QUARANTINE
// ═══════════════════════════════════════════════════════════════════════════════════════════════
//
// `dispatch-gate.test.js` spawned this hook with the ambient environment, so `CONSONANCE_DATA` was
// unset, `dataDir()` fell through to `~/.consonance.json`, and every test run appended FOUR rows to
// the LIVE ledger. The test suite was writing to the instrument it tests.
//
// The room then quoted the result: "the dispatch-gate ledger's cited-rate rose 10.8% -> 25.3% over
// four days - the most direct evidence in this file that a focal cue does something". B found it and
// withdrew it: the "trend" was the ratio of test runs to real dispatches per day.
//
// NEVER DELETE. The polluted rows are moved to a sibling file, verbatim, because the real rows
// mixed among them are the only before/after any cue in this room has, and because a classifier
// that is wrong is recoverable only if nothing was destroyed.
//
// HOW A TEST ROW IS RECOGNISED, and it is deliberately narrow. One run of the suite emits exactly
// these four rows, in this order, inside a second - measured, by running the suite into a temp dir:
//
//     chair_inject asked cited:null chars:43     <- 'a confident paragraph citing nothing at all'
//     chair_inject asked cited:null chars:16     <- 'no citation here'
//     call_chair   asked cited:null chars:22     <- 'plan is ready, pull it'
//     chair_inject asked cited:null chars:0      <- the no-tool_input fail-open case
//
// A row is quarantined ONLY as part of a contiguous quadruple matching that order AND landing
// inside TEST_BURST_MS. Both conditions, because either alone is weaker than the pair: the values
// could in principle be a real sequence, and a burst alone says nothing about what wrote it.
// The classifier is biased toward FALSE NEGATIVES - it would rather leave pollution in the live
// file than move one real row - and `--quarantine` prints every near-miss rather than swallowing it.
//
// ═══════════════════════════════════════════════════════════════════════════════════════════════
// THE OUTCOME COLUMN - REGISTERED HERE, BEFORE THE FIELD EXISTS
// ═══════════════════════════════════════════════════════════════════════════════════════════════
//
// The gate records that a dispatch cited an openable object. It has never recorded whether the
// object was OPENED, so it can be scored on compliance and not on effect - and the 64.6% -> 96.2%
// shift has three candidate mechanisms (forced second composition, focality, the keeper being able
// to see it) that nothing on disk separates.
//
// THE OUTCOME IS NOT A FIELD THIS HOOK CAN WRITE. PreToolUse fires BEFORE the dispatch lands, so at
// record time the answer does not exist yet. What the hook writes is the JOIN KEYS - `citation`
// (the exact token that matched) and `target` (the pane letter) - and a separate pass computes the
// outcome. Any design where the writer claims the outcome is a design that reports a guess.
//
// `--outcomes` assigns each row EXACTLY ONE of three values, and three is the point:
//
//   opened      the citation token appears inside the INPUT of a tool_use in the target pane's
//               transcript, at a timestamp AFTER the row's own.
//   not_opened  the target's transcript was resolved and read IN FULL, and the token is not there.
//   unknowable  the row carries no citation token (EVERY row written before this change), or no
//               transcript could be resolved for the target.
//
// `unknowable` NEVER ENTERS A DENOMINATOR. The rate is opened/(opened+not_opened) and the
// unknowable count is printed beside it, always. A two-state field would be the exact hazard the
// packet named: a column that is sometimes filled, counted as though it were always filled.
//
// REGISTERED CONSEQUENCE, before any data: every row that exists today scores `unknowable`, so this
// column starts empty and fills only forward. The first scoreable window begins at the first row
// carrying a `citation` field.
//
// REGISTERED FALSIFIER: if, after 30 rows that DO carry a citation, more than 20% of them still
// score `unknowable`, the join is unreliable and this column must be withdrawn rather than reported.
// `--outcomes` prints that share on every run so the condition cannot be quietly missed.
//
// WHAT IT STILL WILL NOT SEPARATE, stated so nobody reads more out of it: "opened" measures that the
// receiving seat looked, not that looking changed anything. It can distinguish a routed object from
// an ignored one. It cannot, by itself, tell forced-second-composition from focality.

const TEST_SIGNATURE = [
  { verb: 'mcp__consonance__chair_inject', outcome: 'asked', cited: null, chars: 43 },
  { verb: 'mcp__consonance__chair_inject', outcome: 'asked', cited: null, chars: 16 },
  { verb: 'mcp__consonance__call_chair', outcome: 'asked', cited: null, chars: 22 },
  { verb: 'mcp__consonance__chair_inject', outcome: 'asked', cited: null, chars: 0 },
];
const TEST_BURST_MS = 10000;

function matchesSignature(row, k) {
  const s = TEST_SIGNATURE[k];
  return !!row && row.verb === s.verb && row.outcome === s.outcome &&
         (row.cited === null || row.cited === undefined) && row.chars === s.chars;
}

/// Pure: rows in, a partition out. No I/O, so both directions are pinnable.
function classifyLedger(rows, burstMs) {
  const limit = typeof burstMs === 'number' ? burstMs : TEST_BURST_MS;
  const isTest = new Array(rows.length).fill(false);
  const runs = [];
  const nearMisses = [];
  for (let i = 0; i + 3 < rows.length; i++) {
    if (isTest[i]) continue;
    if (![0, 1, 2, 3].every((k) => matchesSignature(rows[i + k], k))) continue;
    const ts = [0, 1, 2, 3].map((k) => Date.parse(rows[i + k].ts));
    const span = Math.max.apply(null, ts) - Math.min.apply(null, ts);
    if (!(span >= 0 && span <= limit)) {
      // Matched the values and not the clock. Never quarantined; always printed.
      nearMisses.push({ index: i, ts: rows[i].ts, spanMs: span });
      continue;
    }
    for (const k of [0, 1, 2, 3]) isTest[i + k] = true;
    runs.push({ index: i, ts: rows[i].ts, spanMs: span });
    i += 3;
  }
  const quarantine = rows.filter((_, i) => isTest[i]);
  const keep = rows.filter((_, i) => !isTest[i]);
  // Any row left behind that still looks like a piece of a test run is reported, so a partial
  // quadruple cannot sit in the live file unnoticed.
  const orphans = keep.filter((r) => r.outcome === 'asked' && !r.cited &&
                                     TEST_SIGNATURE.some((s) => s.chars === r.chars));
  return { runs, quarantine, keep, orphans, nearMisses };
}

function readLedger(file) {
  return fs.readFileSync(file, 'utf8').split(/\r?\n/).filter((s) => s.trim())
           .map((s) => JSON.parse(s));
}

function cliQuarantine(args) {
  const dir = dataDir();
  if (!dir) { console.error('no data dir resolved'); return 1; }
  const live = path.join(dir, 'dispatch-gate.jsonl');
  const quarantineFile = path.join(dir, 'dispatch-gate.test-pollution.jsonl');
  const rows = readLedger(live);
  const c = classifyLedger(rows);

  // The partition must be exhaustive or the report is describing a set nobody measured.
  if (c.keep.length + c.quarantine.length !== rows.length) {
    console.error('refusing: partition does not sum'); return 1;
  }
  console.log('live ledger      ' + live);
  console.log('  rows           ' + rows.length);
  console.log('  test runs      ' + c.runs.length + '  (' + c.quarantine.length + ' rows)');
  console.log('  real rows kept ' + c.keep.length);
  const cited = c.keep.filter((r) => r.cited === 'sha' || r.cited === 'path').length;
  const gated = c.keep.filter((r) => r.outcome === 'allowed' || r.outcome === 'asked').length;
  // The RATE is gone on purpose, 2026-08-31, on ECHO's recommendation and the librarian's ruling.
  // These rows span two gate modes -- 'ask' before GATE_MODE_SINCE and 'print' after -- and pooling
  // them destroys the one comparison BRAVO's falsifier needs: whether the cited-rate under print
  // falls below the 90.4% measured under ask. Two periods are not one population.
  //
  // A LABEL WOULD NOT HAVE SAVED IT. Labelling the figure "pooled" and printing it anyway is how a
  // number gets quoted without its caveat -- the room has the case: 25.3% travelled for weeks as
  // evidence a cue worked, and 79% of it was the test suite measuring itself. So the counts stay
  // and the division goes; anyone who wants a rate uses the tool that refuses to pool.
  console.log('  of the kept: ' + cited + ' cited of ' + gated + ' gated' +
              '   (no rate here: rows span two gate modes — use dispatch-gate-report.js)');
  console.log('  orphans (test-shaped rows NOT in a quadruple, left in place): ' + c.orphans.length);
  console.log('  near misses (values matched, clock did not, left in place): ' + c.nearMisses.length);
  for (const n of c.nearMisses) console.log('      index ' + n.index + ' ' + n.ts + ' span ' + n.spanMs + 'ms');
  if (!args.includes('--apply')) {
    console.log('\nDRY RUN. Nothing written. Re-run with --apply to move the rows.');
    return 0;
  }
  // NEVER DELETE: the original file is copied aside before it is rewritten, and the removed rows
  // are appended verbatim to the sibling.
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backup = live + '.pre-quarantine-' + stamp + '.bak';
  fs.copyFileSync(live, backup);
  fs.appendFileSync(quarantineFile, c.quarantine.map((r) => JSON.stringify(r)).join('\n') + '\n');
  fs.writeFileSync(live, c.keep.map((r) => JSON.stringify(r)).join('\n') + '\n');
  console.log('\nbackup      ' + backup);
  console.log('quarantine  ' + quarantineFile + '  (+' + c.quarantine.length + ' rows)');
  console.log('live         rewritten with ' + c.keep.length + ' rows');
  return 0;
}

/// pane letter -> the transcript directory the harness writes for that pane's cwd.
function transcriptDirFor(target, dir) {
  try {
    const panes = JSON.parse(fs.readFileSync(path.join(dir, 'panes.json'), 'utf8'));
    const list = Array.isArray(panes) ? panes : (panes.panes || []);
    const hit = list.find((p) => String(p.pane || p.letter || '').toUpperCase() === String(target).toUpperCase());
    if (!hit || !hit.cwd) return null;
    const slug = String(hit.cwd).replace(/[^A-Za-z0-9]+/g, '-');
    const d = path.join(os.homedir(), '.claude', 'projects', slug);
    return fs.existsSync(d) ? d : null;
  } catch (_) { return null; }
}

function openedIn(transcriptDir, token, afterIso) {
  const files = fs.readdirSync(transcriptDir).filter((f) => f.endsWith('.jsonl'))
    .map((f) => path.join(transcriptDir, f));
  const after = Date.parse(afterIso);
  for (const f of files) {
    let text;
    try { text = fs.readFileSync(f, 'utf8'); } catch (_) { continue; }
    if (!text.includes(token)) continue;          // cheap reject before parsing
    for (const line of text.split(/\r?\n/)) {
      if (!line.trim() || !line.includes(token)) continue;
      let j; try { j = JSON.parse(line); } catch (_) { continue; }
      const m = j.message;
      if (!m || !Array.isArray(m.content)) continue;
      if (!(Date.parse(j.timestamp) > after)) continue;
      for (const c of m.content) {
        if (c.type === 'tool_use' && JSON.stringify(c.input || {}).includes(token)) return true;
      }
    }
  }
  return false;
}

function cliOutcomes() {
  const dir = dataDir();
  if (!dir) { console.error('no data dir resolved'); return 1; }
  const rows = readLedger(path.join(dir, 'dispatch-gate.jsonl'));
  const tally = { opened: 0, not_opened: 0, unknowable: 0 };
  let withCitation = 0, unknowableWithCitation = 0;
  for (const r of rows) {
    if (!r.citation || !r.target) { tally.unknowable++; continue; }
    withCitation++;
    const td = transcriptDirFor(r.target, dir);
    if (!td) { tally.unknowable++; unknowableWithCitation++; continue; }
    let hit = false;
    try { hit = openedIn(td, r.citation, r.ts); }
    catch (_) { tally.unknowable++; unknowableWithCitation++; continue; }
    tally[hit ? 'opened' : 'not_opened']++;
  }
  const denom = tally.opened + tally.not_opened;
  console.log('rows ' + rows.length);
  console.log('  opened      ' + tally.opened);
  console.log('  not_opened  ' + tally.not_opened);
  console.log('  unknowable  ' + tally.unknowable + '   <- never enters the denominator');
  console.log('  opened rate ' + (denom ? (tally.opened / denom * 100).toFixed(1) + '%  of ' + denom
                                        : 'NOT REPORTABLE — no row is yet scoreable'));
  console.log('  rows carrying a citation: ' + withCitation +
              (withCitation ? '   unknowable among them: ' +
                 (unknowableWithCitation / withCitation * 100).toFixed(1) + '%' : ''));
  if (withCitation >= 30 && unknowableWithCitation / withCitation > 0.2) {
    console.log('\n  REGISTERED FALSIFIER FIRED: more than 20% of citation-carrying rows are');
    console.log('  unknowable after 30 rows. The join is unreliable; withdraw this column.');
  }
  return 0;
}

if (require.main === module) {
  const argv = process.argv.slice(2);
  if (argv[0] === '--quarantine') process.exit(cliQuarantine(argv));
  else if (argv[0] === '--outcomes') process.exit(cliOutcomes());
  // The hook path is untouched by the above: the harness invokes this file with no arguments.
  else try { main(); } catch (_) { process.exit(0); } // fail OPEN, without exception
}

module.exports = {
  findCitation, findCitationDetail, buildQuestion, DISPATCH_VERBS, unrangedRoomPointers, rangeNote, isStopOrder, lapDecision, lapCheck, LEDGER_FAULT_EXPORT,
  TEST_SIGNATURE, TEST_BURST_MS, matchesSignature, classifyLedger, transcriptDirFor, openedIn,
};

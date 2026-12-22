// dispatch-gate.test.js — the pure core in both directions, and the hook as the harness runs it:
// JSON on stdin, exit code and stdout observed — IN BOTH GATE MODES.
// Run: node --test consonance/hooks/dispatch-gate.test.js
//
// THE CONTRACT, one sentence per mode (L022 P-GATE-MODE-TESTS; the six clauses are the librarian's):
//   PRINT MODE: an uncited dispatch writes a ledger row stamped mode:'print', emits the question on
//               `systemMessage` byte-identical to ask mode, and NO permissionDecision leaves the hook
//               — the verb never stops and nobody clicks.
//   ASK MODE:   an uncited dispatch writes a ledger row stamped mode:'ask', emits the SAME
//               `systemMessage`, AND permissionDecision:'ask' carrying the question as its reason —
//               the verb stops for a click.
// In both modes: [interrupt] is exempt; the row's `mode` says what was EMITTED, never merely what
// the constant says; the cited-rate is reported per mode and never pooled.
//
// HOW THE SECOND MODE IS REACHED, stated because it is a finding about the gate and not a choice of
// this file: `7d40480` made GATE_MODE a bare const — no env override, no export; `d00050e` added the
// CONSONANCE_GATE_MODE read. The suite probes the env flip first; if the gate honours it (d00050e on),
// both arms run the SOURCE file with the env flipped. If it does not (7d40480), the ask arm runs a
// DERIVED COPY of the source with the declaration line replaced, the substitution asserted to apply
// exactly once, and the suite prints which path it took. The source file is never edited; its hash
// is checked at the end. If the arms cannot be built at all, the FIRST test is red and says why.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const {
  findCitation, findCitationDetail, buildQuestion, DISPATCH_VERBS, classifyLedger, TEST_SIGNATURE,
} = require('./dispatch-gate.js');

const HOOK = path.join(__dirname, 'dispatch-gate.js');
const REPORT = path.join(__dirname, '..', 'tools', 'dispatch-gate-report.js');
const SOURCE_SHA_AT_START = crypto.createHash('sha256').update(fs.readFileSync(HOOK)).digest('hex');

// fixtures for the injected lookups — no repo, no git, so both directions are pinnable
const exists = (p) => p === 'exo_memory/librarian/2026-08-24.md' || p === 'consonance/src-tauri/src/main.rs';
const shaOk = (s) => s === '3d33713' || s === '0a7ac2b';

// ── THE LEDGER LEAK, AND THE ONE LINE THAT CLOSES IT ────────────────────────────────────────────
//
// Until 2026-08-30 this function spawned the hook with the AMBIENT environment. `CONSONANCE_DATA`
// was unset, so the hook's `dataDir()` fell through to `~/.consonance.json` and every run of this
// suite appended FOUR rows to the LIVE ledger at C:/Consonance/data/dispatch-gate.jsonl.
//
// 468 of 604 rows — 77% of the ledger — were written by this file. The room then quoted the result
// as "the most direct evidence a focal cue does something" (the cited rate rising 10.8% -> 25.3%);
// the trend was the ratio of test runs to real dispatches per day. The suite was measuring itself.
//
// `LEDGER` below is the fix, and it is one line. Its proof is not this comment: a test in this file
// COPIES this source, DELETES the CONSONANCE_DATA line, runs the copy against a sandboxed home, and
// requires the rows to reappear. Without that mutation there is only an assertion that the leak is
// closed.
const LEDGER = require('../tools/scratch.js').mkdtemp('dispatch-gate-ledger-');

// A CLEAN sandbox repo for FERRY_REPO, so `isDirty()` is deterministically false and the question
// text is a pure function of the verb — which is what lets the two modes be compared byte for byte
// against `buildQuestion(verb, false)` rather than against whatever the working tree happens to be.
const SANDBOX_REPO = require('../tools/scratch.js').mkdtemp('dispatch-gate-repo-');
(function initCleanRepo() {
  const g = (args) => spawnSync('git', args, { cwd: SANDBOX_REPO, encoding: 'utf8' });
  g(['init', '-q']);
  g(['-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '--allow-empty', '-m', 'init']);
})();

function runHook(payload, envOverrides) {
  const r = spawnSync(process.execPath, [HOOK], {
    input: JSON.stringify(payload),
    encoding: 'utf8',
    env: Object.assign({}, process.env, { CONSONANCE_DATA: LEDGER }, envOverrides || {}),
  });
  return { status: r.status, stdout: (r.stdout || '').trim() };
}

function decision(out) {
  if (!out) return null;
  const j = JSON.parse(out);
  return j.hookSpecificOutput ? j.hookSpecificOutput.permissionDecision : undefined;
}

// ── THE TWO ARMS ─────────────────────────────────────────────────────────────────────────────────

const UNCITED = { tool_name: 'mcp__consonance__chair_inject',
                  tool_input: { target: 'LIB', text: 'a confident paragraph citing nothing at all' } };
// The declaration LINE, in either shape the gate has had:
//   7d40480:  const GATE_MODE = 'print';
//   d00050e:  const GATE_MODE = (process.env.CONSONANCE_GATE_MODE === 'ask' ? 'ask' : 'print');
// The default is the LAST quoted mode on the line (the value in the bare form, the fallback in the
// env form). The first version of this regex pinned the bare form only, so when d00050e landed the
// env read this file THREW WHILE LOADING and reported `pass 0 / fail 1` — the silent-vs-green class
// this file warns about, produced by this file. `gateModeDefault` and the SETUP test below are the
// repair: a shape this suite cannot read is a RED with a message, never a file that failed to load.
const GATE_MODE_DECL = /^const GATE_MODE = [^\n]*;/m;
function gateModeDefault(src) {
  const lines = src.match(new RegExp(GATE_MODE_DECL.source, 'mg')) || [];
  if (lines.length !== 1) return { error: 'expected exactly one `const GATE_MODE = ...;` line, found ' + lines.length };
  const quoted = lines[0].match(/'(print|ask)'/g) || [];
  if (!quoted.length) return { error: 'the GATE_MODE line names neither \'print\' nor \'ask\': ' + lines[0] };
  return { line: lines[0], value: quoted[quoted.length - 1].slice(1, -1) };
}

function spawnHook(file, payload, env) {
  const r = spawnSync(process.execPath, [file], {
    input: JSON.stringify(payload), encoding: 'utf8',
    env: Object.assign({}, process.env, env),
  });
  const stdout = (r.stdout || '').trim();
  let out = null;
  if (stdout) { try { out = JSON.parse(stdout); } catch (_) { out = { UNPARSEABLE: stdout }; } }
  return { status: r.status, stdout, out };
}

/// Given a gate SOURCE TEXT, produce a runnable hook file per mode. Prefers the env flip; falls back
/// to a derived copy. Returns { print, ask, flip } where print/ask are { file, env }.
function armsFor(src, dir, label) {
  const decl = gateModeDefault(src);
  assert.ok(!decl.error, 'the arms cannot be built: ' + decl.error);
  const base = path.join(dir, label + '.js');
  fs.writeFileSync(base, src);
  const ledgerP = fs.mkdtempSync(path.join(dir, 'ledger-print-'));
  const ledgerA = fs.mkdtempSync(path.join(dir, 'ledger-ask-'));
  const common = { FERRY_REPO: SANDBOX_REPO };

  // 1. does the source honour an env override? (not at 7d40480 — but if the chair adds it, use it)
  const pa = spawnHook(base, UNCITED, Object.assign({ CONSONANCE_DATA: ledgerA, CONSONANCE_GATE_MODE: 'ask' }, common));
  const pp = spawnHook(base, UNCITED, Object.assign({ CONSONANCE_DATA: ledgerP, CONSONANCE_GATE_MODE: 'print' }, common));
  const decA = pa.out && pa.out.hookSpecificOutput && pa.out.hookSpecificOutput.permissionDecision;
  const decP = pp.out && pp.out.hookSpecificOutput && pp.out.hookSpecificOutput.permissionDecision;
  if (decA === 'ask' && decP === undefined) {
    return {
      flip: 'env',
      print: { file: base, env: Object.assign({ CONSONANCE_DATA: ledgerP, CONSONANCE_GATE_MODE: 'print' }, common) },
      ask:   { file: base, env: Object.assign({ CONSONANCE_DATA: ledgerA, CONSONANCE_GATE_MODE: 'ask' }, common) },
    };
  }
  // 2. derived copy: the ONE word substituted, exactly once, in a temp file. The source is untouched.
  const cur = decl.value;
  const other = cur === 'print' ? 'ask' : 'print';
  const derived = src.replace(decl.line, "const GATE_MODE = '" + other + "';");
  assert.notStrictEqual(derived, src, 'the derived copy is byte-identical to the source — no arm was built');
  const otherFile = path.join(dir, label + '.' + other + '.js');
  fs.writeFileSync(otherFile, derived);
  const arms = {
    flip: 'derived-copy',
    [cur]:   { file: base,      env: Object.assign({ CONSONANCE_DATA: cur === 'print' ? ledgerP : ledgerA }, common) },
    [other]: { file: otherFile, env: Object.assign({ CONSONANCE_DATA: other === 'print' ? ledgerP : ledgerA }, common) },
  };
  return arms;
}

function lastRow(arm) {
  const f = path.join(arm.env.CONSONANCE_DATA, 'dispatch-gate.jsonl');
  if (!fs.existsSync(f)) return null;
  const rows = fs.readFileSync(f, 'utf8').split('\n').filter(Boolean);
  return rows.length ? JSON.parse(rows[rows.length - 1]) : null;
}

function fire(arm, payload) {
  if (!arm) throw new Error('no arm: the gate-mode arms were not constructed — see the SETUP test\'s message');
  const r = spawnHook(arm.file, payload, arm.env);
  return Object.assign(r, { row: lastRow(arm) });
}

/// What the hook EMITTED, read off its stdout and nothing else. This is the say-so-vs-disk half:
/// the row's `mode` is compared against THIS, never against the constant.
function emittedMode(out) {
  if (out && out.hookSpecificOutput && out.hookSpecificOutput.permissionDecision === 'ask') return 'ask';
  return 'print';
}

// Built at load, but NEVER allowed to throw at load: a suite that dies in setup prints `pass 0 /
// fail 1` and a reader sees no red line — which is what this file did on 2026-08-31 when d00050e
// changed the declaration's shape. A construction failure is captured and asserted by the FIRST
// test below, in the words a red uses; every later test that needs an arm fails on the same message.
const ARM_DIR = require('../tools/scratch.js').mkdtemp('dg-arms-');
let ARMS = null, ARMS_ERROR = null;
try { ARMS = armsFor(fs.readFileSync(HOOK, 'utf8'), ARM_DIR, 'gate'); }
catch (e) { ARMS_ERROR = e; ARMS = { print: null, ask: null, flip: 'NOT BUILT' }; }
console.log('    GATE MODE ARMS: flip via ' + ARMS.flip +
  (ARMS.flip === 'derived-copy'
    ? '  <- FINDING (contract item 4): the gate exposes no env override and no export, so the ask arm ' +
      'runs a derived copy; `const GATE_MODE = (process.env.CONSONANCE_GATE_MODE === \'ask\' ? \'ask\' : \'print\')` ' +
      'in dispatch-gate.js would let both arms run the source'
    : ARMS.flip === 'NOT BUILT' ? '  <- SETUP FAILED: ' + (ARMS_ERROR && ARMS_ERROR.message) : ''));

test('SETUP — both gate-mode arms were constructed (a suite that cannot build its arms says so HERE, in red)', () => {
  assert.ifError(ARMS_ERROR);
  assert.ok(ARMS.print && ARMS.ask, 'arms object is missing a mode');
  assert.ok(['env', 'derived-copy'].includes(ARMS.flip), 'unknown flip mechanism: ' + ARMS.flip);
});

// ── the pure core ────────────────────────────────────────────────────────────

test('a dispatch citing a real commit routes an object', () => {
  assert.strictEqual(findCitation('landed as 3d33713, read the message', exists, shaOk), 'sha');
});

test('a dispatch citing a repo path routes an object', () => {
  assert.strictEqual(
    findCitation('the packets are at exo_memory/librarian/2026-08-24.md', exists, shaOk), 'path');
});

// the house citation format is path:line — if that did not count, every correctly-cited dispatch
// in this repo's history would be asked about, and the gate would be trained past within a night
test('the path:line citation format counts', () => {
  assert.strictEqual(findCitation('see consonance/src-tauri/src/main.rs:4818', exists, shaOk), 'path');
});

test('prose with no citation is caught, however long and however confident', () => {
  const essay = 'Your intake puts THE SHELF before THE ROOM it indexes, and the test asserts the '
    + 'opposite ordering. I did not fix it because burying a red inside my commit is how a red sits '
    + 'unwatched. It is on the table.';
  assert.strictEqual(findCitation(essay, exists, shaOk), null);
});

// the exact 2026-08-24 failure, as a fixture: fluent, specific, technically detailed, and citing
// nothing that can be opened
test('a sha-shaped string that does not resolve is not a citation', () => {
  assert.strictEqual(findCitation('fixed in d4e8f21', exists, shaOk), null,
    'an invented sha was handed over as a citation once already — it must not satisfy this gate');
});

test('a path-shaped string that does not exist is not a citation', () => {
  assert.strictEqual(findCitation('see exo_memory/loop/does_not_exist.md', exists, shaOk), null);
});

test('the interrupt carve-out is explicit and lands in the text the receiver reads', () => {
  assert.strictEqual(findCitation('[interrupt] stop, you are about to clobber the branch', exists, shaOk),
    'interrupt');
});

test('empty and non-string text never throw', () => {
  assert.strictEqual(findCitation('', exists, shaOk), null);
  assert.strictEqual(findCitation(undefined, exists, shaOk), null);
  assert.strictEqual(findCitation(null, exists, shaOk), null);
});

// ── the hook as the harness runs it — MODE-AWARE ────────────────────────────────────────────────
//
// These four were red at 7d40480, deliberately: they asserted permissionDecision === 'ask', the
// contract that commit changed. They now assert the contract PER MODE, and neither mode is weaker
// than the ask-only version was.

test('an uncited dispatch is QUESTIONED in both modes, and STOPPED only in ask', () => {
  const p = fire(ARMS.print, UNCITED);
  const a = fire(ARMS.ask, UNCITED);
  assert.strictEqual(p.status, 0, 'the hook must never fail the turn');
  assert.strictEqual(a.status, 0, 'the hook must never fail the turn');
  assert.ok(p.out && typeof p.out.systemMessage === 'string' && p.out.systemMessage.length > 0,
    'print: the question must still reach the seat on systemMessage');
  assert.strictEqual(p.out.hookSpecificOutput, undefined, 'print: no permissionDecision may leave the hook');
  assert.strictEqual(a.out.hookSpecificOutput.permissionDecision, 'ask', 'ask: the verb stops');
});

test('the question names the cost rather than reciting a rule — on the channel each mode emits', () => {
  const p = fire(ARMS.print, { tool_name: 'mcp__consonance__chair_inject',
    tool_input: { target: 'LIB', text: 'no citation here' } });
  const a = fire(ARMS.ask, { tool_name: 'mcp__consonance__chair_inject',
    tool_input: { target: 'LIB', text: 'no citation here' } });
  for (const why of [p.out.systemMessage, a.out.systemMessage, a.out.hookSpecificOutput.permissionDecisionReason]) {
    assert.ok(/un-revisable/.test(why), 'it must say why it cannot be taken back');
    assert.ok(/wrong ruling/.test(why), 'and name the measured consequence');
    assert.ok(/\[interrupt\]/.test(why), 'and tell the reader how to proceed deliberately');
  }
});

test("the librarian's verb is gated too, and the question addresses the right seat, in both modes", () => {
  const payload = { tool_name: 'mcp__consonance__call_chair', tool_input: { text: 'plan is ready, pull it' } };
  const p = fire(ARMS.print, payload);
  const a = fire(ARMS.ask, payload);
  assert.ok(/the orchestrator/.test(p.out.systemMessage));
  assert.ok(/the orchestrator/.test(a.out.hookSpecificOutput.permissionDecisionReason));
  assert.strictEqual(a.out.hookSpecificOutput.permissionDecision, 'ask');
  assert.strictEqual(p.out.hookSpecificOutput, undefined);
});

test('every other tool passes untouched — this gate has exactly two verbs', () => {
  for (const verb of ['Bash', 'Edit', 'mcp__consonance__post_board', 'mcp__consonance__raise_pull']) {
    const out = runHook({ tool_name: verb, tool_input: { text: 'no citation' } });
    assert.strictEqual(out.stdout, '', `${verb} must not be gated`);
    assert.strictEqual(out.status, 0);
  }
  assert.strictEqual(DISPATCH_VERBS.size, 2);
});

// raise_pull is the human-gated path; gating it too would put two questions in front of one act
test('raise_pull is deliberately not a dispatch verb', () => {
  assert.ok(!DISPATCH_VERBS.has('mcp__consonance__raise_pull'));
});

test('malformed stdin fails OPEN — a gate that breaks a dispatch is worse than none', () => {
  const r = spawnSync(process.execPath, [HOOK], { input: 'not json at all', encoding: 'utf8' });
  assert.strictEqual(r.status, 0);
  assert.strictEqual((r.stdout || '').trim(), '');
});

test('a payload with no tool_input fails OPEN in both modes', () => {
  const p = fire(ARMS.print, { tool_name: 'mcp__consonance__chair_inject' });
  const a = fire(ARMS.ask, { tool_name: 'mcp__consonance__chair_inject' });
  assert.strictEqual(p.status, 0);
  assert.strictEqual(a.status, 0);
  assert.ok(p.out && p.out.systemMessage, 'print: no text is no citation — it still questions, it must not crash');
  assert.strictEqual(p.out.hookSpecificOutput, undefined);
  assert.strictEqual(a.out.hookSpecificOutput.permissionDecision, 'ask',
    'ask: no text is no citation — it asks, but it must not crash');
});

// ── THE SIX CONTRACT CLAUSES ─────────────────────────────────────────────────────────────────────

test('CONTRACT 1 — the question text is byte-identical across modes, and equals the one source', () => {
  const p = fire(ARMS.print, UNCITED);
  const a = fire(ARMS.ask, UNCITED);
  const expected = buildQuestion(UNCITED.tool_name, false);
  assert.strictEqual(p.out.systemMessage, a.out.systemMessage,
    'the channel that no longer costs a click must not be the channel where the cue softens');
  assert.strictEqual(a.out.hookSpecificOutput.permissionDecisionReason, expected,
    "ask's question must be buildQuestion() and nothing else");
  // AMENDED (the lap rule): a chair order's systemMessage now carries one lap line AFTER the question,
  // separated by a blank line; here the sandbox has no lap reader, so it is the "LAP gate off" line.
  // The question itself is held exactly as before; only that one trailing line is allowed.
  const LAP_TAIL = '\n\nLAP gate off: cannot load lap-open.js (' + path.join(SANDBOX_REPO, 'consonance', 'tools', 'lap-open.js') + ')';
  assert.strictEqual(p.out.systemMessage, 'UNCITED DISPATCH — ' + expected + LAP_TAIL);
  // FINDING, pinned rather than patched: the librarian's literal third equality — systemMessage ==
  // ask's question — does NOT hold and never did. The systemMessage carries the prefix
  // 'UNCITED DISPATCH — ' and permissionDecisionReason does not, in 7d40480 and in f8b64e8 before it
  // (dispatch-gate.js:254 vs :261; git show f8b64e8:consonance/hooks/dispatch-gate.js lines 212/216).
  // The relation that DOES hold is exactly a prefix, asserted here so any second divergence is red.
  assert.strictEqual(a.out.systemMessage, 'UNCITED DISPATCH — ' + a.out.hookSpecificOutput.permissionDecisionReason + LAP_TAIL,
    'the two channels may differ by the UNCITED DISPATCH prefix and the lap line, and by nothing else');
});

test('CONTRACT 2 — print: systemMessage present and permissionDecision ABSENT; ask: both present', () => {
  const p = fire(ARMS.print, UNCITED);
  const a = fire(ARMS.ask, UNCITED);
  assert.ok(typeof p.out.systemMessage === 'string' && p.out.systemMessage.length > 0);
  assert.ok(!('hookSpecificOutput' in p.out), "print: hookSpecificOutput must be ABSENT, not 'allow'");
  assert.ok(!JSON.stringify(p.out).includes('permissionDecision'),
    'print: the string permissionDecision must not appear anywhere in the output');
  assert.ok(typeof a.out.systemMessage === 'string' && a.out.systemMessage.length > 0);
  assert.strictEqual(a.out.hookSpecificOutput.hookEventName, 'PreToolUse');
  assert.strictEqual(a.out.hookSpecificOutput.permissionDecision, 'ask');
});

test("CONTRACT 3 — the row's mode reports what was EMITTED, not what the constant says", () => {
  for (const mode of ['print', 'ask']) {
    const r = fire(ARMS[mode], UNCITED);
    assert.ok(r.row && r.row.outcome === 'asked', mode + ': the asked row must exist');
    assert.strictEqual(r.row.mode, emittedMode(r.out),
      mode + ": the ledger row claims mode '" + r.row.mode + "' while the hook emitted " +
      (emittedMode(r.out) === 'ask' ? 'a permissionDecision' : 'NO permissionDecision') +
      ' — the ledger is lying about its own mode');
    // cited rows are stamped too, so the split has a value for every gated row
    const c = fire(ARMS[mode], { tool_name: 'mcp__consonance__chair_inject',
      tool_input: { target: 'B', text: '[interrupt] stop' } });
    assert.ok(c.row && c.row.outcome === 'allowed');
    assert.ok(c.row.mode === 'print' || c.row.mode === 'ask', mode + ': allowed rows carry a mode too');
  }
});

test('CONTRACT 4 — the mode is read from ONE place, and both values are exercised', () => {
  const src = fs.readFileSync(HOOK, 'utf8');
  assert.strictEqual(src.match(new RegExp(GATE_MODE_DECL.source, 'mg')).length, 1,
    'exactly one GATE_MODE declaration');
  assert.ok(!/mode: '(print|ask)'/.test(src), 'no record site may stamp a literal mode');
  assert.ok(!/if \('(print|ask)' === '(print|ask)'\)/.test(src), 'no emit site may compare literals');
  const p = fire(ARMS.print, UNCITED);
  const a = fire(ARMS.ask, UNCITED);
  assert.notStrictEqual(emittedMode(p.out), emittedMode(a.out), 'the flip did not take: both arms emitted the same shape');
  assert.ok(['env', 'derived-copy'].includes(ARMS.flip));
});

test('CONTRACT 5 — the report splits the cited-rate BY MODE and refuses a pooled figure', () => {
  const { splitByMode, render, bucketOf, MODE_SWITCH_ISO } = require(REPORT);
  const S = Date.parse(MODE_SWITCH_ISO);
  const row = (ms, o) => Object.assign({ ts: new Date(S + ms).toISOString(), verb: 'mcp__consonance__chair_inject' }, o);
  const rows = [
    row(-3000, { outcome: 'allowed', cited: 'sha' }),               // pre-switch, no mode -> ask by construction
    row(-2000, { outcome: 'asked', cited: null }),
    row(-1000, { outcome: 'allowed', cited: 'interrupt' }),
    row(1000, { outcome: 'allowed', cited: 'path', mode: 'ask' }),  // stamped ask
    row(2000, { outcome: 'allowed', cited: 'sha', mode: 'print' }), // stamped print x4: 2 cited of 4
    row(3000, { outcome: 'asked', cited: null, mode: 'print' }),
    row(4000, { outcome: 'allowed', cited: 'path', mode: 'print' }),
    row(5000, { outcome: 'asked', cited: null, mode: 'print' }),
    row(6000, { outcome: 'allowed', cited: 'sha' }),                // AFTER the switch, no mode -> unstamped
    row(7000, { outcome: 'inert', why: 'no repo resolved' }),       // measures nothing
  ];
  assert.strictEqual(bucketOf(rows[0]), 'ask');
  assert.strictEqual(bucketOf(rows[8]), 'unstamped');
  const s = splitByMode(rows);
  assert.deepStrictEqual([s.ask.cited, s.ask.gated, s.ask.byConstruction], [2, 4, 3],
    'ask = 1 stamped + 3 by construction; the pre-switch rows are NOT backfilled, they are counted as ask');
  assert.deepStrictEqual([s.print.cited, s.print.gated], [2, 4]);
  assert.deepStrictEqual([s.unstamped.cited, s.unstamped.gated], [1, 1],
    'a row with no mode written after the switch is a stale hook, counted in neither mode');
  assert.ok(!('pooled' in s) && !('all' in s) && !('total' in s), 'no pooled key may exist');
  const text = render(s);
  assert.ok(/ask\s+2 cited of 4 gated = 50\.0%/.test(text), text);
  assert.ok(/print\s+2 cited of 4 gated = 50\.0%/.test(text), text);
  assert.ok(/UNSTAMPED after the switch: 1/.test(text), text);
  assert.ok(/pooled figure: REFUSED/.test(text), 'the refusal must be a printed line');
  assert.ok(!/pooled: \d/.test(text) && !/5 cited of 9/.test(text), 'no pooled rate anywhere in the output');
  // the CLI, against a temp ledger, and the --pooled refusal
  const dir = require('../tools/scratch.js').mkdtemp('dg-report-');
  fs.writeFileSync(path.join(dir, 'dispatch-gate.jsonl'), rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
  const env = Object.assign({}, process.env, { CONSONANCE_DATA: dir });
  const ok = spawnSync(process.execPath, [REPORT], { encoding: 'utf8', env });
  assert.strictEqual(ok.status, 0, ok.stderr);
  assert.ok(/pooled figure: REFUSED/.test(ok.stdout));
  const pooled = spawnSync(process.execPath, [REPORT, '--pooled'], { encoding: 'utf8', env });
  assert.strictEqual(pooled.status, 1, '--pooled must be refused with a non-zero exit');
  assert.ok(/two populations/.test(pooled.stderr));
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_) {}
});

test('CONTRACT 6 — [interrupt] is exempt in BOTH modes, unchanged', () => {
  for (const mode of ['print', 'ask']) {
    const r = fire(ARMS[mode], { tool_name: 'mcp__consonance__chair_inject',
      tool_input: { target: 'B', text: '[interrupt] stop, you are about to clobber the branch' } });
    assert.strictEqual(r.status, 0);
    // AMENDED (the lap rule): an interrupt is still never questioned and never stopped, but it now carries
    // the lap line like every chair order (a warning by the order's words; here "LAP gate off", since the
    // sandbox has no lap reader). So: exactly that line, and no question and no decision.
    assert.strictEqual(r.stdout, JSON.stringify({ systemMessage: 'LAP gate off: cannot load lap-open.js (' +
      path.join(SANDBOX_REPO, 'consonance', 'tools', 'lap-open.js') + ')' }),
      mode + ': an interrupt must pass with the lap line and nothing else');
    assert.strictEqual(r.row.outcome, 'allowed');
    assert.strictEqual(r.row.cited, 'interrupt');
  }
});

// ── the join keys the outcome column needs ──────────────────────────────────────────────────────

test('findCitationDetail returns the token, and findCitation still returns only the kind', () => {
  const d = findCitationDetail('landed as 3d33713, read the message', exists, shaOk);
  assert.deepStrictEqual(d, { kind: 'sha', token: '3d33713' });
  assert.strictEqual(findCitation('landed as 3d33713, read the message', exists, shaOk), 'sha',
    'the old contract must not move — other seats split transcripts with this by name');
  assert.deepStrictEqual(
    findCitationDetail('see consonance/src-tauri/src/main.rs:4818', exists, shaOk),
    { kind: 'path', token: 'consonance/src-tauri/src/main.rs' },
    'the :line suffix is stripped so the token is openable');
  assert.deepStrictEqual(findCitationDetail('nothing here', exists, shaOk), { kind: null, token: null });
  assert.deepStrictEqual(findCitationDetail('[interrupt] stop', exists, shaOk),
                         { kind: 'interrupt', token: null });
});

test('a gated dispatch records the target and the citation, and NEVER the token or the text', () => {
  // D454 (B, from E's stranger run): FERRY_REPO is the sandbox, as in the mode rows. Without it the hook resolved the repo from THIS machine's
  // ~/.consonance.json room_path, and on a machine without one it is (rightly) INERT and writes an "inert" row with no target.
  runHook({ tool_name: 'mcp__consonance__chair_inject',
            tool_input: { target: 'B', token: 'SECRET-CHAIR-TOKEN', text: 'uncited prose' } }, { FERRY_REPO: SANDBOX_REPO });
  const raw = fs.readFileSync(path.join(LEDGER, 'dispatch-gate.jsonl'), 'utf8');
  assert.ok(!raw.includes('SECRET-CHAIR-TOKEN'), 'the chair token reached the ledger');
  assert.ok(!raw.includes('uncited prose'), 'the dispatch text reached the ledger');
  const rows = raw.split('\n').filter(Boolean);
  const last = JSON.parse(rows[rows.length - 1]);
  assert.strictEqual(last.target, 'B');
  assert.strictEqual(last.citation, null);
});

// ── the classifier that decides what gets quarantined ───────────────────────────────────────────

const T0 = Date.parse('2026-08-30T10:00:00.000Z');
const at = (ms, o) => Object.assign({ ts: new Date(T0 + ms).toISOString() }, o);
const testRun = (base, stepMs) => TEST_SIGNATURE.map((s, k) =>
  at(base + k * (stepMs === undefined ? 100 : stepMs),
     { verb: s.verb, outcome: s.outcome, cited: null, chars: s.chars }));
const realRow = (ms, cited) =>
  at(ms, { verb: 'mcp__consonance__chair_inject', outcome: 'allowed', cited, chars: 2000 });

test('a test run is quarantined whole, and real rows around it are kept', () => {
  const rows = [realRow(0, 'sha'), ...testRun(1000), realRow(9000, 'path'),
                ...testRun(20000), realRow(40000, 'sha')];
  const c = classifyLedger(rows);
  assert.strictEqual(c.runs.length, 2);
  assert.strictEqual(c.quarantine.length, 8);
  assert.strictEqual(c.keep.length, 3);
  assert.strictEqual(c.keep.length + c.quarantine.length, rows.length,
    'the partition must be exhaustive or the report describes a set nobody measured');
  assert.ok(c.keep.every((r) => r.outcome === 'allowed'));
});

test('the values alone are not enough — a quadruple spread over minutes is KEPT, and reported', () => {
  const c = classifyLedger(testRun(0, 60000));
  assert.strictEqual(c.quarantine.length, 0, 'a slow quadruple must never be quarantined');
  assert.strictEqual(c.keep.length, 4);
  assert.strictEqual(c.nearMisses.length, 1, 'and it must be printed, not silently kept');
});

test('a partial test run is left in place and reported as an orphan', () => {
  const rows = [realRow(0, 'sha'), ...testRun(1000).slice(0, 3)];
  const c = classifyLedger(rows);
  assert.strictEqual(c.quarantine.length, 0, 'three of four rows is not a run');
  assert.strictEqual(c.orphans.length, 3, 'the leftovers must be visible, not swallowed');
});

test('a real uncited dispatch that happens to be 43 chars is NOT quarantined on its own', () => {
  const rows = [at(0, { verb: 'mcp__consonance__chair_inject', outcome: 'asked', cited: null, chars: 43 }),
                realRow(5000, 'sha')];
  const c = classifyLedger(rows);
  assert.strictEqual(c.quarantine.length, 0);
  assert.strictEqual(c.orphans.length, 1, 'it is flagged for a human, never moved by the machine');
});

// ── THE PROOF: remove the CONSONANCE_DATA line and the rows come back ───────────────────────────
//
// The bar the packet set, and the only thing that distinguishes a closed leak from a claim that the
// leak is closed. The suite is copied, the fix is deleted from the copy, and both are run against a
// sandboxed home whose .consonance.json points at a sentinel directory — exactly the fallback path
// that caused the pollution. Unmutated: the sentinel stays empty. Mutated: it fills.

test('MUTATION — deleting the CONSONANCE_DATA line makes the ledger rows reappear', () => {
  if (process.env.DG_MUTANT) return;                    // the copy must not re-enter this test

  const sandbox = require('../tools/scratch.js').mkdtemp('dg-sandbox-');
  const home = path.join(sandbox, 'home');
  const sentinel = path.join(sandbox, 'data');
  fs.mkdirSync(home); fs.mkdirSync(sentinel);
  fs.writeFileSync(path.join(home, '.consonance.json'), JSON.stringify({
    data_dir: sentinel,
    room_path: path.join(__dirname, '..', '..', 'exo_memory', 'BOOT.md'),
  }));

  const hookAbs = JSON.stringify(path.join(__dirname, 'dispatch-gate.js'));
  const reportAbs = JSON.stringify(path.join(__dirname, '..', 'tools', 'dispatch-gate-report.js'));
  const src = fs.readFileSync(__filename, 'utf8');
  const abs = (s) => s
    .replace(/'\.\/dispatch-gate\.js'/g, hookAbs)
    .replace(/path\.join\(__dirname, 'dispatch-gate\.js'\)/g, hookAbs)
    .replace(/path\.join\(__dirname, '\.\.', 'tools', 'dispatch-gate-report\.js'\)/g, reportAbs)
    .replace(/require\('\.\.\/tools\/scratch\.js'\)/g, 'require(' + JSON.stringify(path.join(__dirname, '..', 'tools', 'scratch.js')) + ')'); // D287: the copy runs from a sandbox, so its scratch require must be absolute too

  const FIX = /\n\s*env: Object\.assign\(\{\}, process\.env, \{ CONSONANCE_DATA: LEDGER \}, envOverrides \|\| \{\}\),/;
  assert.ok(FIX.test(src),
    'NOT APPLIED: the fix line was not found, so this mutation proves nothing about it');
  const mutated = abs(src.replace(FIX, ''));
  assert.notStrictEqual(mutated, abs(src), 'NOT APPLIED: the substitution was a no-op');

  const env = Object.assign({}, process.env, { DG_MUTANT: '1', HOME: home, USERPROFILE: home });
  delete env.CONSONANCE_DATA;
  delete env.FERRY_REPO;

  const clean = path.join(sandbox, 'clean.test.js');
  const dirty = path.join(sandbox, 'dirty.test.js');
  fs.writeFileSync(clean, abs(src));
  fs.writeFileSync(dirty, mutated);
  const ledger = path.join(sentinel, 'dispatch-gate.jsonl');
  const count = () => (fs.existsSync(ledger)
    ? fs.readFileSync(ledger, 'utf8').split('\n').filter(Boolean).length : 0);

  // Run the copies PLAINLY, not under `--test`. A mutation harness must be able to say why a
  // mutant produced nothing, and `node --test` reports a file that failed to LOAD identically to a
  // file whose assertions ran and passed — which is this repo's own SILENT-vs-green failure class,
  // rebuilt inside the instrument meant to prove the fix. Run plainly and keep the output.
  const run = (f) => spawnSync(process.execPath, [f], { encoding: 'utf8', env });
  const tail = (r) => ((r.stderr || '') + (r.stdout || '')).trim().split('\n').slice(0, 6).join(' | ');

  const rc = run(clean);
  const afterClean = count();
  const rd = run(dirty);
  const afterDirty = count();

  // A clean copy that CRASHED also writes zero rows, and would pass the next assertion for the
  // worst possible reason. This is the first version of this test's actual defect: it ran the
  // copies under `node --test`, where a file that never loaded is reported the same as a green one,
  // and it read the mutant's silence as "the leak is closed". Require the clean copy to have RUN.
  assert.strictEqual(rc.status, 0,
    'THE CONTROL ARM DID NOT RUN (exit ' + rc.status + '), so its zero rows mean nothing.\n  ' +
    tail(rc));
  assert.strictEqual(afterClean, 0,
    'THE FIX IS NOT LOAD-BEARING: the unmutated suite still wrote ' + afterClean + ' row(s) to the ' +
    'fallback ledger. Every other assertion about the leak being closed is void.\n  clean said: ' +
    tail(rc));
  assert.ok(afterDirty > 0,
    'THE MUTATION DID NOT REPRODUCE THE LEAK (' + afterDirty + ' rows), so this test proves NOTHING ' +
    'about the fix — treat it as NOT APPLIED and find out why before trusting the quarantine.\n' +
    '  mutant exit ' + rd.status + ' said: ' + tail(rd));

  try { fs.rmSync(sandbox, { recursive: true, force: true }); } catch (_) {}
});

// ── MUTATION on the classifier, because this is the code that MOVES DATA ────────────────────────
//
// The packet named one mutation (delete the CONSONANCE_DATA line) and that is the test above. This
// is the other half: `classifyLedger` decides which rows leave the live ledger, so every guard in it
// is broken here and required to turn something red. Reported as applied / caught / NOT APPLIED,
// and a NOT APPLIED mutant proves nothing about the guard it was aimed at.

test('MUTATION — every guard in the classifier is load-bearing', () => {
  const src = fs.readFileSync(path.join(__dirname, 'dispatch-gate.js'), 'utf8');
  const dir = require('../tools/scratch.js').mkdtemp('dg-mut-');

  const slowRun = TEST_SIGNATURE.map((s, k) => ({
    ts: new Date(T0 + k * 60000).toISOString(),
    verb: s.verb, outcome: s.outcome, cited: null, chars: s.chars,
  }));
  const citedLikeTest = TEST_SIGNATURE.map((s, k) => ({
    ts: new Date(T0 + k * 100).toISOString(),
    verb: s.verb, outcome: s.outcome, cited: 'sha', chars: s.chars,
  }));
  const partial = [realRow(0, 'sha')].concat(testRun(1000).slice(0, 3));

  const MUTANTS = [
    { // without the clock, a quadruple spread over an hour is moved out of the live ledger
      id: 'classifier/burst-window-ignored',
      find: '    if (!(span >= 0 && span <= limit)) {',
      replace: '    if (false) {',
      probe: (m) => m.classifyLedger(slowRun).quarantine.length > 0,
    },
    { // without the cited check, four REAL cited dispatches of those lengths would be quarantined
      id: 'classifier/cited-field-not-checked',
      find: "         (row.cited === null || row.cited === undefined) && row.chars === s.chars;",
      replace: '         row.chars === s.chars;',
      probe: (m) => m.classifyLedger(citedLikeTest).quarantine.length > 0,
    },
    { // order is what makes the signature specific; matching any position makes it a value filter
      id: 'classifier/signature-order-ignored',
      find: '    if (![0, 1, 2, 3].every((k) => matchesSignature(rows[i + k], k))) continue;',
      replace: '    if (![0, 1, 2, 3].every((k) => TEST_SIGNATURE.some((_, j) => matchesSignature(rows[i + k], j)))) continue;',
      probe: (m) => {
        const shuffled = [slowRun[1], slowRun[0], slowRun[3], slowRun[2]]
          .map((r, k) => Object.assign({}, r, { ts: new Date(T0 + k * 100).toISOString() }));
        return m.classifyLedger(shuffled).quarantine.length > 0;
      },
    },
    { // leftovers must stay visible; a silent orphan is pollution nobody can find again
      id: 'classifier/orphans-not-reported',
      find: '  const orphans = keep.filter((r) => r.outcome === \'asked\' && !r.cited &&\n                                     TEST_SIGNATURE.some((s) => s.chars === r.chars));',
      replace: '  const orphans = [];',
      probe: (m) => m.classifyLedger(partial).orphans.length === 0,
    },
  ];

  let applied = 0, caught = 0, notApplied = 0;
  const survivors = [], skipped = [];
  for (const mut of MUTANTS) {
    // the probe must be clean on healthy code, or its catch would mean nothing
    assert.strictEqual(mut.probe(require('./dispatch-gate.js')), false,
      'BROKEN PROBE: ' + mut.id + ' fires on the unmutated classifier');
    const n = src.split(mut.find).length - 1;
    if (n !== 1) { notApplied++; skipped.push(mut.id + ' (' + (n === 0 ? 'not found' : n + ' occurrences') + ')'); continue; }
    const f = path.join(dir, mut.id.replace(/[^a-z0-9]/gi, '_') + '.js');
    fs.writeFileSync(f, src.replace(mut.find, mut.replace));
    applied++;
    let got;
    try { got = mut.probe(require(f)); } catch (_) { got = true; }
    if (got) caught++; else survivors.push(mut.id);
  }
  console.log('    MUTATION (classifier): applied ' + applied + ' / caught ' + caught +
              ' / NOT APPLIED ' + notApplied);
  for (const s of skipped) console.log('      NOT APPLIED — proves nothing: ' + s);
  for (const s of survivors) console.log('      SURVIVED: ' + s);
  assert.strictEqual(survivors.length, 0, 'survivors: ' + survivors.join(', '));
  assert.strictEqual(notApplied, 0, 'not applied: ' + skipped.join(', '));
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_) {}
});

// ── MUTATION on the six contract clauses — each broken in a COPY, each required to turn red ─────
//
// The librarian's bar: "the six mutations each shown red then restored byte-identical". Every mutant
// here is applied to a temp copy of the gate (or of the report), run as the harness would run it,
// and probed with the SAME predicate the contract test above asserts. The source is never touched;
// the last assertion in this file compares its hash to the one taken at load. A mutant whose `find`
// string is absent is NOT APPLIED and proves nothing — it is counted and printed, never skipped
// silently.

test('MUTATION — the six contract clauses are load-bearing', () => {
  if (process.env.DG_MUTANT) return;                    // the leak-proof copy runs the light suite only
  const gateSrc = fs.readFileSync(HOOK, 'utf8');
  const reportSrc = fs.readFileSync(REPORT, 'utf8');
  const dir = require('../tools/scratch.js').mkdtemp('dg-contract-mut-');
  const INTERRUPT = { tool_name: 'mcp__consonance__chair_inject',
                      tool_input: { target: 'B', text: '[interrupt] stop' } };

  // a hook mutant is probed on both arms built FROM THE MUTANT SOURCE
  const hookProbe = (pred) => (mutSrc, label) => {
    const arms = armsFor(mutSrc, dir, label);
    return pred({ print: fire(arms.print, UNCITED), ask: fire(arms.ask, UNCITED),
                  iPrint: fire(arms.print, INTERRUPT), iAsk: fire(arms.ask, INTERRUPT) });
  };
  const has = (r) => r.out && r.out.hookSpecificOutput;

  const MUTANTS = [
    { // item 1: the print channel softens by ONE character while ask stays — arm-to-arm byte equality catches it
      id: 'contract-1/print-text-softened-one-char',
      on: 'gate',
      find: "  const out = { systemMessage: 'UNCITED DISPATCH — ' + question };",
      replace: "  const out = { systemMessage: (GATE_MODE === 'print' ? 'uNCITED DISPATCH — ' : 'UNCITED DISPATCH — ') + question };",
      probe: hookProbe((r) => r.print.out.systemMessage !== r.ask.out.systemMessage),
    },
    { // item 2a: a permissionDecision leaves the hook under print
      id: 'contract-2/decision-emitted-under-print',
      on: 'gate',
      find: "  const out = { systemMessage: 'UNCITED DISPATCH — ' + question };",
      replace: "  const out = { systemMessage: 'UNCITED DISPATCH — ' + question, hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'allow' } };",
      probe: hookProbe((r) => !!has(r.print)),
    },
    { // item 2b: the systemMessage is dropped — the question reaches nobody under bypass
      id: 'contract-2/systemMessage-dropped',
      on: 'gate',
      find: "  const out = { systemMessage: 'UNCITED DISPATCH — ' + question };",
      replace: '  const out = {};',
      // AMENDED (the lap rule): a chair order's systemMessage now also carries the lap line, so with the question
      // dropped it is still a non-empty string; the probe reads the question itself.
      probe: hookProbe((r) => !(r.print.out && typeof r.print.out.systemMessage === 'string' && /^UNCITED DISPATCH — /.test(r.print.out.systemMessage))),
    },
    { // item 3: the asked row stamps a literal mode the hook did not emit — the ledger lies about itself
      id: 'contract-3/row-mode-lies',
      on: 'gate',
      find: "  record({ verb, outcome: 'asked', cited: null, citation: null, target,\n           chars: (text || '').length, mode: GATE_MODE });",
      replace: "  record({ verb, outcome: 'asked', cited: null, citation: null, target,\n           chars: (text || '').length, mode: 'ask' });",
      probe: hookProbe((r) => r.print.row.mode !== emittedMode(r.print.out)),
    },
    { // item 4: 'print' hardcoded at the emit site — the ask arm records ask and emits nothing
      id: 'contract-4/emit-site-hardcoded-print',
      on: 'gate',
      find: "  if (GATE_MODE === 'ask') {",
      replace: "  if ('print' === 'ask') {",
      probe: hookProbe((r) => r.ask.row.mode !== emittedMode(r.ask.out)),
    },
    { // item 5: the report pools the two periods into one figure
      id: 'contract-5/report-pools',
      on: 'report',
      find: "  lines.push('  pooled figure: REFUSED — two periods are not one population (L017).');",
      replace: "  lines.push('  pooled: ' + ((split.ask.cited + split.print.cited) / ((split.ask.gated + split.print.gated) || 1) * 100).toFixed(1) + '%');",
      probe: (mutSrc, label) => {
        const f = path.join(dir, label + '.report.js');
        fs.writeFileSync(f, mutSrc.replace("require('../hooks/dispatch-gate.js')", 'require(' + JSON.stringify(HOOK) + ')'));
        const m = require(f);
        const s = m.splitByMode([
          { ts: '2026-08-30T00:00:00Z', outcome: 'allowed', cited: 'sha' },
          { ts: '2026-09-01T00:00:00Z', outcome: 'asked', cited: null, mode: 'print' },
        ]);
        const text = m.render(s);
        return /pooled: \d/.test(text) || !/pooled figure: REFUSED/.test(text);
      },
    },
    { // item 6: the [interrupt] exemption is stripped under print — a bare interrupt gets questioned
      id: 'contract-6/interrupt-exemption-stripped-under-print',
      on: 'gate',
      find: "  if (INTERRUPT.test(text)) return { kind: 'interrupt', token: null };",
      replace: "  if (GATE_MODE !== 'print' && INTERRUPT.test(text)) return { kind: 'interrupt', token: null };",
      // AMENDED (the lap rule): an interrupt now carries the lap line, so "any output" no longer means "questioned";
      // the probe reads the question itself.
      probe: hookProbe((r) => /UNCITED DISPATCH/.test(r.iPrint.stdout) || r.iPrint.row.cited !== 'interrupt'),
    },
  ];

  let applied = 0, caught = 0, notApplied = 0;
  const survivors = [], skipped = [];
  MUTANTS.forEach((mut, i) => {
    const src = mut.on === 'gate' ? gateSrc : reportSrc;
    // the probe must be clean on healthy code, or its catch would mean nothing
    assert.strictEqual(mut.probe(src, 'clean' + i), false, 'BROKEN PROBE: ' + mut.id + ' fires on the unmutated ' + mut.on);
    const n = src.split(mut.find).length - 1;
    if (n !== 1) { notApplied++; skipped.push(mut.id + ' (' + (n === 0 ? 'not found' : n + ' occurrences') + ')'); return; }
    applied++;
    let got;
    try { got = mut.probe(src.replace(mut.find, mut.replace), 'mut' + i); } catch (e) { got = true; }
    if (got) caught++; else survivors.push(mut.id);
  });
  console.log('    MUTATION (contract): applied ' + applied + ' / caught ' + caught + ' / NOT APPLIED ' + notApplied +
              '   (items 1, 2a, 2b, 3, 4, 5, 6)');
  for (const s of skipped) console.log('      NOT APPLIED — proves nothing: ' + s);
  for (const s of survivors) console.log('      SURVIVED: ' + s);
  assert.strictEqual(survivors.length, 0, 'survivors: ' + survivors.join(', '));
  assert.strictEqual(notApplied, 0, 'not applied: ' + skipped.join(', '));
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_) {}
});

// ── THE LAP RULE: an order to a pane names the one open lap ─────────────────────────────────────
//
// The reader (`openSet`, `lapLine`) is another seat's module and is loaded from the REPO the gate
// resolves, because the hook runs as an installed copy with no tools beside it. Here it is a stub
// in a fixture repo, reading a fixture open set per machine; the room's own ledger is never read.

const { isStopOrder, lapDecision } = require('./dispatch-gate.js');
const OPEN = { id: 'L900', chunk: 'the fixture chunk', opened: 'a fixture morning' };

test('lap row: an order naming another lap while one is open is DENIED, and the reason names both', () => {
  const d = lapDecision('LAP: L901 — another chunk\ndo the other thing', { id: 'L901', chunk: 'another chunk' }, OPEN);
  assert.strictEqual(d.rule, 'deny');
  assert.strictEqual(d.lap, 'L901');
  assert.ok(/L901/.test(d.reason) && /L900/.test(d.reason), 'the reason names the order\'s lap and the open one: ' + d.reason);
  assert.ok(d.reason.includes('the fixture chunk'), 'and the open lap\'s chunk, so the chair can see what is open');
});

test('lap row: an order naming the open lap passes with nothing said', () => {
  const d = lapDecision('LAP: L900 — the fixture chunk\na piece of it', { id: 'L900', chunk: 'the fixture chunk' }, OPEN);
  assert.strictEqual(d.rule, 'ok');
  assert.strictEqual(d.reason, undefined);
});

test('lap row: the ids are compared as ids, not as raw strings', () => {
  assert.strictEqual(lapDecision('x', { id: ' l900 ', chunk: '' }, OPEN).rule, 'ok');
  assert.strictEqual(lapDecision('x', { id: 'L9000', chunk: '' }, OPEN).rule, 'deny', 'a longer id is another lap');
});

test('lap row: an order with no LAP line WARNS and is never denied', () => {
  const d = lapDecision('do the thing', null, OPEN);
  assert.strictEqual(d.rule, 'warn');
  assert.ok(/LAP:/.test(d.reason) && /L900/.test(d.reason), 'the warning says what to add: ' + d.reason);
});

test('lap row: a STOP or an [interrupt] with no LAP line warns and passes', () => {
  for (const t of ['STOP, you are about to clobber the branch', '[interrupt] hold the push']) {
    assert.strictEqual(lapDecision(t, null, OPEN).rule, 'warn', t);
  }
});

test('lap row: a STOP or an [interrupt] that names another lap is never denied', () => {
  const named = { id: 'L901', chunk: '' };
  for (const t of ['LAP: L901\nL901 STOP the push', 'LAP: L901\n[interrupt] stop']) {
    const d = lapDecision(t, named, OPEN);
    assert.strictEqual(d.rule, 'warn', t);
    assert.ok(/L900/.test(d.reason), 'it still says which lap is open');
  }
});

// AMENDED, by name: was 'lap row: with no lap open nothing is denied, and the warning says none is open'.
// The rule changed (the librarian's ruling F3 on the second read): a lap id not in the open set is refused,
// also when none is open, because the window after a landing is where two laps could start unrefused.
// An order with no lap id still only warns.
test('lap row: with no lap open, an order naming a lap is DENIED until its row is opened; one naming none warns', () => {
  const d = lapDecision('LAP: L901 — another chunk', { id: 'L901', chunk: 'another chunk' }, null);
  assert.strictEqual(d.rule, 'deny');
  assert.ok(/no lap is open/i.test(d.reason) && /open its row in LAP\.md first/.test(d.reason), d.reason);
  const e = lapDecision('do the thing', null, []);
  assert.strictEqual(e.rule, 'warn');
  assert.ok(/no lap is open/i.test(e.reason), e.reason);
});

test('lap row: with no LAP line, the lap id at the head of the order is its lap', () => {
  for (const t of ['L901 (B): build it', 'L901 (P), the landing pane: land it', 'L901 same lap: go', 'L901 Same Lap: go', 'L901: the one landing',
                   '[chair:MAIN] L901 (B): build it', 'D901 (B): build it', '\n\nL901 (B): build it']) {
    const d = lapDecision(t, null, OPEN);
    assert.strictEqual(d.rule, 'deny', t);
    assert.strictEqual(d.lap, t.includes('D901') ? 'D901' : 'L901', t);
  }
  for (const t of ['L900 (B): a piece', 'L900 same lap: go on', 'L900: land it']) assert.strictEqual(lapDecision(t, null, OPEN).rule, 'ok', t);
  // AMENDED, by name (the rule changed: the librarian's R4 on A's read, any L/D id at the start of the head is the id, with
  // no separator needed): 'L901 is done' left this list; it is an id at the head now, and the R4 row below asserts it.
  for (const t of ['see L901 for it', 'X901 (B): build it', 'L90 (B): build it', 'L90100 (B): build it', 'build it\nL901 (B): x']) {
    assert.strictEqual(lapDecision(t, null, OPEN).rule, 'warn', 'no id at the head: ' + t);
  }
  assert.strictEqual(lapDecision('L901 (B): x\nLAP: L900', { id: 'L900', chunk: '' }, OPEN).rule, 'ok', 'a LAP line wins over the head');
});

test('lap row: any lap in the open set passes, and one outside it is denied, naming the set', () => {
  const set = [OPEN, { id: 'L902', chunk: 'a parallel chunk', opened: 'his words' }];
  assert.strictEqual(lapDecision('L902 (B): x', null, set).rule, 'ok');
  assert.strictEqual(lapDecision('L900 (B): x', null, set).rule, 'ok');
  const d = lapDecision('L901 (B): x', null, set);
  assert.strictEqual(d.rule, 'deny');
  assert.ok(/L900/.test(d.reason) && /L902/.test(d.reason) && /open its row in LAP\.md first/.test(d.reason), d.reason);
});

// AMENDED, by name: was 'a stop order: the head form with its seat, and a D id, are stops; a lower-case Stop is not'.
// The rule changed (the librarian's R5 on A's read, revising F5): a STOP or HOLD in any case, as the first word after the
// head, is a stop, because refusing a stop costs more than a false stop. 'Stop the build now.' and 'L901 (O): Stop the
// build' moved from the not-stops to the stops.
test('a stop order: the head form with its seat, and a D id, are stops, in any case; STOP not first after the head is not', () => {
  for (const t of ['L901 (O): STOP the build, now.', 'D901 STOP the push', 'D901 same lap: HOLD', 'L901 same lap: STOP L902, now',
                   'Stop the build now.', 'L901 (O): Stop the build']) {
    assert.strictEqual(isStopOrder(t), true, t);
    assert.strictEqual(lapDecision(t, null, OPEN).rule, 'warn', 'never denied: ' + t);
  }
  for (const t of ['L901 (O): the STOP button']) {
    assert.strictEqual(isStopOrder(t), false, t);
  }
});

test('a stop order is read at the head, as the app reads its STOP and HOLD', () => {
  for (const t of ['STOP', 'HOLD the merge', 'L900 STOP', 'L900, same lap — HOLD', 'same lap: STOP now', '[interrupt] x', 'x [INTERRUPT]',
                   'LAP: L900 — the fixture chunk\nSTOP the push']) {   // a LAP line above the STOP does not hide it
    assert.strictEqual(isStopOrder(t), true, t);
  }
  // AMENDED, by name (the rule changed: R5, a stop in any case is a stop): 'stop by and read' left the not-stops. It is a
  // lower-case stop as the first word, so it is a stop now; the R5 row below asserts it.
  for (const t of ['STOPPED at the merge', 'please STOP', 'LAP: L900\nthe plan\nSTOP', '', null]) {
    assert.strictEqual(isStopOrder(t), false, String(t));
  }
});

// The hook as the harness runs it, against a fixture repo whose reader is a stub.
const LAP_READER_STUB = [
  "'use strict';",
  "const fs = require('fs'), path = require('path');",
  "exports.openSet = (dir, machine) => { const f = path.join(dir, 'fixture-open-set.json');",
  "  if (fs.existsSync(path.join(dir, 'fixture-reader-throws'))) throw new Error('fixture: the reader broke');",
  "  if (!fs.existsSync(f)) return []; const all = JSON.parse(fs.readFileSync(f, 'utf8'));",
  "  return machine ? (all[machine] || []) : Object.values(all).flat(); };   // no machine: every machine's set, room-wide (the reader's R3 contract, one open row each)",
  "exports.lapLine = (text) => { const head = String(text || '').split(/\\r?\\n/).slice(0, 15);",
  "  for (const l of head) { const m = /^LAP:\\s*(\\S+)(?:\\s+—\\s+(.*))?$/.exec(l.trim()); if (m) return { id: m[1], chunk: m[2] || '' }; }",
  "  return null; };",
].join('\n');

function lapFixture(opts) {
  const dir = require('../tools/scratch.js').mkdtemp('dg-lap-repo-');
  fs.mkdirSync(path.join(dir, 'consonance', 'tools'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'consonance', 'tools', 'lap-open.js'), LAP_READER_STUB);
  // the open set per machine: opts.set whole, or opts.open as this machine's ('L', which fireLap names) only lap
  const set = opts.set || (opts.open ? { L: [opts.open] } : null);
  if (set) fs.writeFileSync(path.join(dir, 'fixture-open-set.json'), JSON.stringify(set));
  if (opts.throws) fs.writeFileSync(path.join(dir, 'fixture-reader-throws'), '');
  return dir;
}

function fireLap(repo, payload, extra) {
  const data = require('../tools/scratch.js').mkdtemp('dg-lap-ledger-');
  const x = spawnSync(process.execPath, [(extra && extra.file) || HOOK], {
    input: JSON.stringify(payload), encoding: 'utf8', cwd: (extra && extra.cwd) || undefined,
    env: Object.assign({}, process.env, { FERRY_REPO: repo, CONSONANCE_DATA: data, CONSONANCE_MACHINE: 'L' }, (extra && extra.env) || {}),
  });
  const stdout = (x.stdout || '').trim();
  let out = null;
  if (stdout) { try { out = JSON.parse(stdout); } catch (_) { out = { UNPARSEABLE: stdout }; } }
  const f = path.join(data, 'dispatch-gate.jsonl');
  const rows = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map((s) => JSON.parse(s)) : [];
  return { status: x.status, stdout, out, row: rows[rows.length - 1] || null, rows };
}

const order = (text, target) => ({ tool_name: 'mcp__consonance__chair_inject', tool_input: { target: target || 'B', text } });
const CITE = ' (read consonance/tools/lap-open.js)';

test('lap hook: an order naming another lap is DENIED on the deny channel in both modes, and the row says so', () => {
  const repo = lapFixture({ open: OPEN });
  for (const mode of ['print', 'ask']) {
    const r = fireLap(repo, order('LAP: L901 — another chunk\ndo it' + CITE), { env: { CONSONANCE_GATE_MODE: mode } });
    assert.strictEqual(r.status, 0);
    assert.ok(r.out && r.out.hookSpecificOutput, mode + ': nothing was emitted: ' + r.stdout);
    assert.strictEqual(r.out.hookSpecificOutput.permissionDecision, 'deny', mode);
    assert.ok(/L901/.test(r.out.hookSpecificOutput.permissionDecisionReason) &&
              /L900/.test(r.out.hookSpecificOutput.permissionDecisionReason), mode + ': the reason names both laps');
    assert.strictEqual(r.row.outcome, 'denied');
    assert.strictEqual(r.row.lap, 'L901');
    assert.strictEqual(r.row.lap_rule, 'deny');
  }
});

test('lap hook: a cited order naming the open lap passes with no output at all', () => {
  const r = fireLap(lapFixture({ open: OPEN }), order('LAP: L900 — the fixture chunk\na piece' + CITE));
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '');
  assert.strictEqual(r.row.outcome, 'allowed');
  assert.strictEqual(r.row.lap, 'L900');
  assert.strictEqual(r.row.lap_rule, 'ok');
});

test('lap hook: a cited order with no LAP line warns on the channel that survives bypass, and is not stopped', () => {
  const r = fireLap(lapFixture({ open: OPEN }), order('a piece' + CITE));
  assert.strictEqual(r.status, 0);
  assert.ok(r.out && /LAP:/.test(r.out.systemMessage) && /L900/.test(r.out.systemMessage), r.stdout);
  assert.strictEqual(r.out.hookSpecificOutput, undefined, 'a warning carries no permissionDecision');
  assert.strictEqual(r.row.outcome, 'allowed');
  assert.strictEqual(r.row.lap_rule, 'warn');
});

test('lap hook: an uncited order with no LAP line keeps its question whole and adds the warning after it', () => {
  const repo = lapFixture({ open: OPEN });
  const p = fireLap(repo, order('a confident paragraph citing nothing at all'), { env: { CONSONANCE_GATE_MODE: 'print' } });
  const a = fireLap(repo, order('a confident paragraph citing nothing at all'), { env: { CONSONANCE_GATE_MODE: 'ask' } });
  const q = 'UNCITED DISPATCH — ' + buildQuestion('mcp__consonance__chair_inject', false);
  assert.ok(p.out.systemMessage.startsWith(q + '\n\n'), 'the question is first and unchanged');
  assert.ok(/L900/.test(p.out.systemMessage.slice(q.length)), 'the lap warning follows it');
  assert.strictEqual(a.out.hookSpecificOutput.permissionDecision, 'ask', 'a missing LAP line never turns an ask into a deny');
});

test('lap hook: a STOP naming another lap goes through', () => {
  const r = fireLap(lapFixture({ open: OPEN }), order('LAP: L901\nL901 STOP the push now'));
  assert.notStrictEqual(r.out && r.out.hookSpecificOutput && r.out.hookSpecificOutput.permissionDecision, 'deny');
  assert.strictEqual(r.row.lap_rule, 'warn');
});

test('lap hook: the librarian\'s call to the chair is not an order to a pane, and the lap rule does not read it', () => {
  const r = fireLap(lapFixture({ open: OPEN }),
    { tool_name: 'mcp__consonance__call_chair', tool_input: { text: 'LAP: L901 — another chunk' + CITE } });
  assert.strictEqual(r.stdout, '');
  assert.strictEqual(r.row.lap_rule, undefined);
});

test('lap hook: a reader that throws fails OPEN and says the lap was not checked', () => {
  const r = fireLap(lapFixture({ open: OPEN, throws: true }), order('LAP: L901 — another chunk' + CITE));
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.out.hookSpecificOutput, undefined, 'never a deny on a broken reader');
  assert.ok(/not checked/i.test(r.out.systemMessage), r.stdout);
  assert.strictEqual(r.row.lap_rule, 'unread');
});

test('lap hook: a reader that cannot be loaded turns the rule off, and every order says so in one line', () => {
  const file = path.join(SANDBOX_REPO, 'consonance', 'tools', 'lap-open.js');
  const line = 'LAP gate off: cannot load lap-open.js (' + file + ')';
  const uncited = fireLap(SANDBOX_REPO, order('LAP: L901 — another chunk, citing nothing'));   // no reader file at all
  const broken = lapFixture({ open: OPEN });
  fs.writeFileSync(path.join(broken, 'consonance', 'tools', 'lap-open.js'), "throw new Error('fixture: a reader that will not load');");
  const throwsAtLoad = fireLap(broken, order('LAP: L901 — another chunk' + CITE));
  const brokenLine = 'LAP gate off: cannot load lap-open.js (' + path.join(broken, 'consonance', 'tools', 'lap-open.js') + ')';
  for (const [r, want] of [[uncited, line], [throwsAtLoad, brokenLine]]) {
    assert.strictEqual(r.status, 0);
    assert.strictEqual(!!(r.out.hookSpecificOutput && r.out.hookSpecificOutput.permissionDecision === 'deny'), false, 'fail open');
    assert.ok(r.out.systemMessage.split('\n').includes(want), 'the line, whole: ' + r.stdout);
    assert.strictEqual(r.row.lap_rule, 'off');
  }
  assert.strictEqual(throwsAtLoad.stdout, JSON.stringify({ systemMessage: brokenLine }), 'a cited order carries that line and nothing else');
});

test('lap hook: the rule reads the room the gate resolves, not the cwd it runs in', () => {
  const room = lapFixture({ open: OPEN });
  const pane = lapFixture({ open: { id: 'L901', chunk: 'an old branch\'s lap', opened: 'earlier' } });
  const ours = fireLap(room, order('LAP: L900 — the fixture chunk' + CITE), { cwd: pane });
  const theirs = fireLap(room, order('LAP: L901 — an old branch\'s lap' + CITE), { cwd: pane });
  assert.strictEqual(ours.stdout, '', 'the room\'s open lap passes from a worktree cwd: ' + ours.stdout);
  assert.strictEqual(theirs.out && theirs.out.hookSpecificOutput && theirs.out.hookSpecificOutput.permissionDecision, 'deny',
    'the cwd\'s ledger is not read: ' + theirs.stdout);
});

test('lap hook: an order in the head form, with no LAP line, naming another lap is DENIED', () => {
  const r = fireLap(lapFixture({ open: OPEN }), order('L901 (B): build the other thing' + CITE));
  assert.strictEqual(r.out && r.out.hookSpecificOutput && r.out.hookSpecificOutput.permissionDecision, 'deny', r.stdout);
  assert.strictEqual(r.row.lap, 'L901');
  assert.strictEqual(fireLap(lapFixture({ open: OPEN }), order('L900 same lap: a piece' + CITE)).stdout, '', 'the open lap in the head passes');
});

test('lap hook: with no lap open, an order naming a lap is DENIED, and a stop naming one is sent', () => {
  const repo = lapFixture({ set: { L: [] } });
  const r = fireLap(repo, order('L901 (B): start the next lap' + CITE));
  assert.strictEqual(r.out && r.out.hookSpecificOutput && r.out.hookSpecificOutput.permissionDecision, 'deny', r.stdout);
  assert.ok(/open its row in LAP\.md first/.test(r.out.hookSpecificOutput.permissionDecisionReason));
  const s = fireLap(repo, order('L901 (O): STOP the build, now.'));
  assert.notStrictEqual(s.out && s.out.hookSpecificOutput && s.out.hookSpecificOutput.permissionDecision, 'deny', s.stdout);
});

test('lap hook: the open set asked for is this machine\'s, named as the hand-off check names it', () => {
  const repo = lapFixture({ set: { L: [OPEN], D: [{ id: 'L901', chunk: 'the other machine\'s chunk', opened: 'there' }] } });
  const deny = (r) => !!(r.out && r.out.hookSpecificOutput && r.out.hookSpecificOutput.permissionDecision === 'deny');
  assert.strictEqual(deny(fireLap(repo, order('L901 (B): x' + CITE))), true, 'on L, the other machine\'s lap is refused');
  assert.strictEqual(deny(fireLap(repo, order('L901 (B): x' + CITE), { env: { CONSONANCE_MACHINE: 'D' } })), false, 'on D it is the open one');
  assert.strictEqual(deny(fireLap(repo, order('L900 (B): x' + CITE), { env: { CONSONANCE_MACHINE: 'D' } })), true);
  const home = require('../tools/scratch.js').mkdtemp('dg-lap-home-');
  fs.writeFileSync(path.join(home, '.consonance.json'), JSON.stringify({ machine_tag: 'D' }));
  const fromConfig = fireLap(repo, order('L901 (B): x' + CITE), { env: { CONSONANCE_MACHINE: '', USERPROFILE: home, HOME: home } });
  assert.strictEqual(deny(fromConfig), false, 'with no env, machine_tag in the config names the machine: ' + fromConfig.stdout);
  const otherFromConfig = fireLap(repo, order('L900 (B): x' + CITE), { env: { CONSONANCE_MACHINE: '', USERPROFILE: home, HOME: home } });
  assert.strictEqual(deny(otherFromConfig), true, 'and only that machine: room-wide would let L\'s lap through: ' + otherFromConfig.stdout);
});

test('lap hook: with no machine tag set, the open set is read room-wide, never by the host name', () => {
  const repo = lapFixture({ set: { L: [OPEN], D: [{ id: 'L901', chunk: 'the other machine\'s chunk', opened: 'there' }] } });
  const home = require('../tools/scratch.js').mkdtemp('dg-lap-home-');
  fs.writeFileSync(path.join(home, '.consonance.json'), JSON.stringify({}));   // a config with no machine_tag
  const env = { CONSONANCE_MACHINE: '', USERPROFILE: home, HOME: home };
  const deny = (r) => !!(r.out && r.out.hookSpecificOutput && r.out.hookSpecificOutput.permissionDecision === 'deny');
  for (const id of ['L900', 'L901']) {
    const r = fireLap(repo, order(id + ' (B): x' + CITE), { env });
    assert.strictEqual(deny(r), false, id + ' is open somewhere in the room, so it passes: ' + r.stdout);
  }
  assert.strictEqual(deny(fireLap(repo, order('L902 (B): x' + CITE), { env })), true, 'a lap open nowhere is still refused');
});

test('lap hook: an open set that is not a list fails OPEN and says the lap was not checked', () => {
  const repo = lapFixture({ open: OPEN });
  fs.writeFileSync(path.join(repo, 'consonance', 'tools', 'lap-open.js'),
    LAP_READER_STUB + '\nexports.openSet = () => null;');
  const r = fireLap(repo, order('L901 (B): x' + CITE));
  assert.strictEqual(r.out && r.out.hookSpecificOutput, undefined, 'never a deny on an answer it cannot read: ' + r.stdout);
  assert.ok(/not checked/i.test(r.out.systemMessage), r.stdout);
  assert.strictEqual(r.row.lap_rule, 'unread');
});

test('lap hook: a reader with no openSet turns the rule off, and says so in one line', () => {
  const repo = lapFixture({ open: OPEN });
  const file = path.join(repo, 'consonance', 'tools', 'lap-open.js');
  fs.writeFileSync(file, LAP_READER_STUB.replace('exports.openSet =', 'exports.openLap ='));
  const r = fireLap(repo, order('L901 (B): x' + CITE));
  assert.strictEqual(r.out && r.out.hookSpecificOutput, undefined, 'fail open: ' + r.stdout);
  assert.ok(r.out && r.out.systemMessage.startsWith('LAP gate off: cannot load lap-open.js (' + file + ')'), r.stdout);
  assert.strictEqual(r.row.lap_rule, 'off');
});

// The heads of a real burst of four laps at once (sixteen orders to the panes inside a quarter hour), with fixture ids and
// fixture bodies: L900 is the open lap, L901-L903 are the three that started beside it. Each order cites, so only the lap
// rule speaks. Without the head read, every one of these was only warned.
const BURST = [
  'L900 (P): close out the fixes.', 'L900 (A): ship the files.', 'L901 (B): build the newest-order rule.',
  'L901 (O): two residuals, on a branch.', 'L902 (A): a scope read, no code.', 'L902 (C): a scope read, no code.',
  'L902 (E): a scope read, no code.', 'L901 same lap: the test bar is lighter.', 'L902 same lap: the build as ruled.',
  'L902 same lap: build the two items.', 'L901 same lap: revert one, keep one. Then take L903, below.', 'L902 same lap: build the two items.',
  'L901 same lap: the test bar, and the split.', 'L902 same lap: build one item only.', 'L901 same lap: STOP L903, now. Another pane keeps it.',
  'L900 same lap: closed.',
];
test('lap hook: a four-lap burst in the head form is refused, but for the open lap\'s orders and the stop', () => {
  const repo = lapFixture({ open: OPEN });
  const tally = { ok: 0, deny: 0, warn: 0 };
  const denied = [];
  for (const t of BURST) {
    const r = fireLap(repo, order(t + CITE));
    tally[r.row.lap_rule] = (tally[r.row.lap_rule] || 0) + 1;
    if (r.out && r.out.hookSpecificOutput && r.out.hookSpecificOutput.permissionDecision === 'deny') denied.push(t);
  }
  assert.deepStrictEqual(tally, { ok: 3, deny: 12, warn: 1 });
  assert.strictEqual(denied.length, 12);
  assert.ok(denied.every((t) => !t.startsWith('L900')) && !denied.some((t) => /STOP/.test(t)), denied.join(' | '));
});

// The seam, with the room's own reader when it sits in this tree (it lands beside this file), on fixture ledgers written at
// the reader's own LAP_PATH. Skipped, and said, where the reader is not in this tree or has no openSet yet.
// AMENDED, by name (the rule's inputs changed): the fixture ledger carries the machine column the room's ledger gained, the
// gate asks openSet for this machine's set, and the reader must have openSet, so the row is skipped on a reader without it.
const ROOM_READER = path.join(__dirname, '..', 'tools', 'lap-open.js');
const roomReaderHasSet = () => { try { return typeof require(ROOM_READER).openSet === 'function'; } catch (_) { return false; } };
test('lap hook: with the room\'s own reader, on fixture ledgers, the three rows hold', { skip: !(fs.existsSync(ROOM_READER) && roomReaderHasSet()) && 'the reader, with openSet, is not in this tree' }, () => {
  const reader = require(ROOM_READER);
  const ledger = (rows) => {
    const dir = require('../tools/scratch.js').mkdtemp('dg-lap-seam-');
    fs.mkdirSync(path.join(dir, 'consonance', 'tools'), { recursive: true });
    fs.copyFileSync(ROOM_READER, path.join(dir, 'consonance', 'tools', 'lap-open.js'));
    fs.mkdirSync(path.dirname(path.join(dir, reader.LAP_PATH)), { recursive: true });
    fs.writeFileSync(path.join(dir, reader.LAP_PATH), '| id | machine | chunk | opened | status | sha |\n|---|---|---|---|---|---|\n' +
      rows.map((r) => '| ' + [r[0], 'L', ...r.slice(1)].join(' | ') + ' |').join('\n') + '\n');
    return dir;
  };
  const room = ledger([['L899', 'an earlier chunk', 'before', 'dropped', '-'], ['L900', 'the fixture chunk', 'a fixture morning', 'open', '-']]);
  const other = fireLap(room, order('LAP: L901 — another chunk' + CITE));
  assert.strictEqual(other.out.hookSpecificOutput.permissionDecision, 'deny', other.stdout);
  assert.ok(/L900 \(the fixture chunk/.test(other.out.hookSpecificOutput.permissionDecisionReason));
  assert.strictEqual(fireLap(room, order('LAP: L900' + CITE)).stdout, '', 'an id-only LAP line names the open lap');
  assert.strictEqual(fireLap(room, order('L901 (B): x' + CITE)).out.hookSpecificOutput.permissionDecision, 'deny', 'the head form too');
  const none = fireLap(room, order('a piece' + CITE));
  assert.ok(/no "LAP: <id>" line/.test(none.out.systemMessage) && !none.out.hookSpecificOutput);
  const pane = ledger([['L901', 'an old branch\'s lap', 'earlier', 'open', '-']]);
  assert.strictEqual(fireLap(room, order('LAP: L901' + CITE), { cwd: pane }).out.hookSpecificOutput.permissionDecision, 'deny',
    'a cwd whose ledger differs still reads the room\'s');
});

test('lap hook: the installed copy, alone in a folder, reads the reader from the repo it resolves', () => {
  const lone = require('../tools/scratch.js').mkdtemp('dg-lap-installed-');
  const file = path.join(lone, 'dispatch-gate.js');
  fs.copyFileSync(HOOK, file);
  const r = fireLap(lapFixture({ open: OPEN }), order('LAP: L901 — another chunk' + CITE), { file });
  assert.ok(r.out && r.out.hookSpecificOutput, 'nothing was emitted: ' + r.stdout);
  assert.strictEqual(r.out.hookSpecificOutput.permissionDecision, 'deny');
});

// ── The fix round on A's non-author read, as the librarian ruled it: B3, R1, R2, R4, R5, R6 here; R3 at the seam ──

const NO_MACHINE_NOTE = '(no machine set: CONSONANCE_MACHINE or machine_tag; read room-wide)';
const isDeny = (r) => !!(r.out && r.out.hookSpecificOutput && r.out.hookSpecificOutput.permissionDecision === 'deny');
const noMachineEnv = () => {
  const home = require('../tools/scratch.js').mkdtemp('dg-lap-home-');
  fs.writeFileSync(path.join(home, '.consonance.json'), JSON.stringify({}));   // a config with no machine_tag
  return { CONSONANCE_MACHINE: '', USERPROFILE: home, HOME: home };
};

test('lap row: with no machine set, the deny says the open set was read room-wide; with one set, it does not', () => {
  const none = lapDecision('L901 (B): x', null, OPEN, undefined);
  assert.strictEqual(none.rule, 'deny');
  assert.ok(none.reason.includes(NO_MACHINE_NOTE), none.reason);
  assert.ok(lapDecision('L901 (B): x', null, [], undefined).reason.includes(NO_MACHINE_NOTE), 'also when none is open');
  assert.ok(!lapDecision('L901 (B): x', null, OPEN, 'L').reason.includes('no machine set'), 'a machine named: no note');
});

test('lap hook: with no machine set, the refusal the chair reads carries the room-wide note', () => {
  const repo = lapFixture({ set: { L: [OPEN], D: [{ id: 'L901', chunk: 'the other machine\'s chunk', opened: 'there' }] } });
  const r = fireLap(repo, order('L902 (B): x' + CITE), { env: noMachineEnv() });
  assert.strictEqual(isDeny(r), true, r.stdout);
  assert.ok(r.out.hookSpecificOutput.permissionDecisionReason.includes(NO_MACHINE_NOTE), r.stdout);
  const tagged = fireLap(repo, order('L902 (B): x' + CITE));
  assert.ok(!tagged.out.hookSpecificOutput.permissionDecisionReason.includes('no machine set'), tagged.stdout);
});

test('lap row: a [[withdraw-queued N]] line and blank lines above the head do not hide its lap id', () => {
  for (const t of ['[[withdraw-queued 1]]\nL901 (O): build the defects', '[[withdraw-queued 12]]\n\nL901 same lap: go',
                   '\n[[withdraw-queued 2]]\n\n[[withdraw-queued 3]]\nL901: land it']) {
    const d = lapDecision(t, null, OPEN);
    assert.strictEqual(d.rule, 'deny', JSON.stringify(t));
    assert.strictEqual(d.lap, 'L901', JSON.stringify(t));
  }
  assert.strictEqual(lapDecision('[[withdraw-queued 1]]\nL900 same lap: a piece', null, OPEN).rule, 'ok', 'the open lap behind it passes');
  assert.strictEqual(lapDecision('[[withdraw-queued 1]]\ndo the thing', null, OPEN).rule, 'warn', 'no id behind it still only warns');
});

test('lap hook: an order behind a [[withdraw-queued N]] line, naming another lap, is DENIED', () => {
  const r = fireLap(lapFixture({ open: OPEN }), order('[[withdraw-queued 1]]\nL901 (O): build the defects' + CITE));
  assert.strictEqual(isDeny(r), true, r.stdout);
  assert.strictEqual(r.row.lap, 'L901');
});

test('a stop order: a STOP behind a [[withdraw-queued N]] line is a stop, also under a LAP line for another lap', () => {
  for (const t of ['[[withdraw-queued 1]]\nLAP: L901 — the defects\nSTOP the build', '[[withdraw-queued 1]]\nL901 (O): STOP the build',
                   '\n[[withdraw-queued 1]]\n\nLAP: L901\n\nHOLD the merge']) {
    assert.strictEqual(isStopOrder(t), true, JSON.stringify(t));
    assert.strictEqual(lapDecision(t, { id: 'L901', chunk: '' }, OPEN).rule, 'warn', 'never denied: ' + JSON.stringify(t));
  }
  const r = fireLap(lapFixture({ open: OPEN }), order('[[withdraw-queued 1]]\nLAP: L901 — the defects\nSTOP the build'));
  assert.strictEqual(isDeny(r), false, r.stdout);
  assert.strictEqual(r.row.lap_rule, 'warn');
});

test('lap row: any L or D id at the start of the head is its lap id, whatever follows it', () => {
  for (const t of ['L901 build it', 'L901 — build it', 'L901—build it', 'L901(O): build it', 'L901  (O): build it', '**L901 (O):** build it',
                   '**L901** (O): build it', 'L901 same-lap: go', 'L901, build it', 'L901 is done', '[chair:MAIN] **L901** build it']) {
    const d = lapDecision(t, null, OPEN);
    assert.strictEqual(d.rule, 'deny', t);
    assert.strictEqual(d.lap, 'L901', t);
  }
  assert.strictEqual(lapDecision('D901b (O): build it', null, OPEN).lap, 'D901b', 'a lettered id is read whole, as the LAP line reads it');
  for (const t of ['L901build it', 'L901x7 (B): x', 'L90100 build it']) assert.strictEqual(lapDecision(t, null, OPEN).rule, 'warn', 'not an id: ' + t);
  assert.strictEqual(lapDecision('L900 — a piece', null, OPEN).rule, 'ok');
});

test('a stop order: a [tag], two seat groups, bold, and stop or hold in any case are stops; not first after the head is not', () => {
  for (const t of ['[chair:MAIN] L901 (O): STOP the build', 'L901 (A)(O): STOP', 'L901 (A) (O): HOLD the merge', 'L901 (O): Stop the build now.',
                   'stop by and read', 'Hold the merge', '**L901 (O): STOP**', 'L901 — stop', 'L901(O):stop', '[chair:MAIN] stop now']) {
    assert.strictEqual(isStopOrder(t), true, t);
    assert.strictEqual(lapDecision(t, null, OPEN).rule, 'warn', 'never denied: ' + t);
  }
  for (const t of ['please STOP', 'STOPPED at the merge', 'stopping the build', 'L901 (O): holding the merge', 'L901 (O): the STOP button']) {
    assert.strictEqual(isStopOrder(t), false, t);
  }
});

test('lap row: the lap is the LAP line, then the head id, then the verb\'s own lap field; a field that disagrees is DENIED, naming both', () => {
  assert.strictEqual(lapDecision('a piece', null, OPEN, 'L', 'L901').rule, 'deny', 'no id in the text: the field names the lap');
  assert.strictEqual(lapDecision('a piece', null, OPEN, 'L', 'L901').lap, 'L901');
  assert.strictEqual(lapDecision('a piece', null, OPEN, 'L', 'L900').rule, 'ok');
  assert.strictEqual(lapDecision('a piece', null, OPEN, 'L', ' l900 ').rule, 'ok', 'the field is compared as an id');
  assert.strictEqual(lapDecision('L900 same lap: x', null, OPEN, 'L', 'L900').rule, 'ok');
  assert.strictEqual(lapDecision('L900 same lap: x', null, OPEN, 'L', ' l900 ').rule, 'ok', 'field and text are compared as ids');
  for (const [t, named, field] of [['L900 same lap: x', null, 'L901'], ['LAP: L900\nx', { id: 'L900', chunk: '' }, 'L901'], ['L901 (B): x', null, 'L900']]) {
    const d = lapDecision(t, named, OPEN, 'L', field);
    assert.strictEqual(d.rule, 'deny', t + ' with the field ' + field);
    assert.ok(/L900/.test(d.reason) && /L901/.test(d.reason) && /lap field/.test(d.reason), d.reason);
  }
  assert.strictEqual(lapDecision('LAP: L900\nL901 (B): x', { id: 'L900', chunk: '' }, OPEN, 'L', 'L900').rule, 'ok', 'the LAP line wins over the head');
  const stop = lapDecision('L900 (O): STOP the push', null, OPEN, 'L', 'L901');
  assert.strictEqual(stop.rule, 'warn', 'a stop is never held back, even when the field disagrees');
  assert.ok(/L900/.test(stop.reason) && /L901/.test(stop.reason), stop.reason);
});

test('lap hook: the order\'s lap field is read, and a field that disagrees with the text is refused', () => {
  const repo = lapFixture({ open: OPEN });
  const inject = (text, lap) => ({ tool_name: 'mcp__consonance__chair_inject', tool_input: { target: 'B', lap, text } });
  const mismatch = fireLap(repo, inject('L900 same lap: a piece' + CITE, 'L901'));
  assert.strictEqual(isDeny(mismatch), true, mismatch.stdout);
  assert.strictEqual(mismatch.row.lap, 'L900', 'the text is read before the field, so the row names the text\'s lap');
  assert.ok(/L900/.test(mismatch.out.hookSpecificOutput.permissionDecisionReason) && /L901/.test(mismatch.out.hookSpecificOutput.permissionDecisionReason));
  assert.strictEqual(fireLap(repo, inject('L900 same lap: a piece' + CITE, 'L900')).stdout, '', 'field and text agree on the open lap');
  assert.strictEqual(isDeny(fireLap(repo, inject('a piece' + CITE, 'L901'))), true, 'no id in the text: the field is the lap');
  assert.strictEqual(fireLap(repo, inject('a piece' + CITE, 'L900')).stdout, '', 'the field names the open lap: nothing said');
});

// F10 (O's read §7.4, ruled): while the reader reports a ledger fault (a row whose status the ledger does not define), every
// lap id is refused, naming the row and the bad word; stops still pass. The reader's export is stubbed by the name the gate
// asks for (LEDGER_FAULT_EXPORT) until C rings its own.
const { LEDGER_FAULT_EXPORT } = require('./dispatch-gate.js');
const TYPO = [{ id: 'L901', machine: 'L', status: 'paralel' }];

test('lap row: while the ledger has a fault, every lap id is DENIED, naming the row and the bad word; a stop still passes', () => {
  for (const [t, named, field] of [['L900 same lap: x', null, undefined], ['LAP: L900\nx', { id: 'L900', chunk: '' }, undefined],
                                   ['L901 (B): x', null, undefined], ['a piece', null, 'L900']]) {
    const d = lapDecision(t, named, OPEN, 'L', field, TYPO);
    assert.strictEqual(d.rule, 'deny', t);
    assert.ok(/L901/.test(d.reason) && /"paralel"/.test(d.reason), d.reason);
  }
  const stop = lapDecision('L900 (O): STOP the push', null, OPEN, 'L', undefined, TYPO);
  assert.strictEqual(stop.rule, 'warn', 'a stop is never held back');
  assert.ok(/paralel/.test(stop.reason), stop.reason);
  assert.strictEqual(lapDecision('do the thing', null, OPEN, 'L', undefined, TYPO).rule, 'warn', 'no lap id: still only a warning');
  assert.strictEqual(lapDecision('L900 same lap: x', null, OPEN, 'L', undefined, []).rule, 'ok', 'no fault: as before');
  // the reader's own row shape (C's ledgerFaults: { id, machine, word, row }) names the bad word too
  const cShape = lapDecision('L900 same lap: x', null, OPEN, 'L', undefined, [{ id: 'L901', machine: 'L', word: 'paralel', row: 3 }]);
  assert.strictEqual(cShape.rule, 'deny');
  assert.ok(/"paralel"/.test(cShape.reason), cShape.reason);
});

// B8 (C's read of E's mutants §4, ruled): a reader with openSet but no lapLine is a reader the gate cannot use, so the rule is OFF
// and says so in its one line, not "could not be read" from inside the try.
test('lap hook: a reader with openSet but no lapLine turns the rule off, and says so in one line', () => {
  const repo = lapFixture({ open: OPEN });
  const file = path.join(repo, 'consonance', 'tools', 'lap-open.js');
  fs.writeFileSync(file, LAP_READER_STUB.replace('exports.lapLine =', 'exports.notLapLine ='));
  const r = fireLap(repo, order('L901 (B): x' + CITE));
  assert.strictEqual(r.out && r.out.hookSpecificOutput, undefined, 'fail open: ' + r.stdout);
  assert.ok(r.out && r.out.systemMessage.startsWith('LAP gate off: cannot load lap-open.js (' + file + ')'), r.stdout);
  assert.strictEqual(r.row.lap_rule, 'off');
});

test('lap hook: a reader that reports a ledger fault makes the gate refuse the open lap too; a reader without the export is read as before', () => {
  const repo = lapFixture({ open: OPEN });
  const file = path.join(repo, 'consonance', 'tools', 'lap-open.js');
  fs.writeFileSync(file, LAP_READER_STUB + '\nexports.' + LEDGER_FAULT_EXPORT + ' = () => ' + JSON.stringify(TYPO) + ';');
  const r = fireLap(repo, order('L900 same lap: a piece' + CITE));
  assert.strictEqual(isDeny(r), true, r.stdout);
  assert.ok(/L901/.test(r.out.hookSpecificOutput.permissionDecisionReason) && /"paralel"/.test(r.out.hookSpecificOutput.permissionDecisionReason), r.stdout);
  assert.strictEqual(isDeny(fireLap(repo, order('L900 (O): STOP the push'))), false, 'a stop passes');
  fs.writeFileSync(file, LAP_READER_STUB + '\nexports.' + LEDGER_FAULT_EXPORT + ' = () => [];');
  assert.strictEqual(fireLap(repo, order('L900 same lap: a piece' + CITE)).stdout, '', 'no fault: nothing said');
  fs.writeFileSync(file, LAP_READER_STUB);
  assert.strictEqual(fireLap(repo, order('L900 same lap: a piece' + CITE)).stdout, '', 'a reader without the export: as before');
  fs.writeFileSync(file, LAP_READER_STUB + '\nexports.' + LEDGER_FAULT_EXPORT + " = () => { throw new Error('fixture: the fault read broke'); };");
  const broke = fireLap(repo, order('L901 (B): x' + CITE));
  assert.strictEqual(isDeny(broke), false, 'a fault read that throws fails open, and says so: ' + broke.stdout);
  assert.ok(/not checked/i.test(broke.out.systemMessage), broke.stdout);
});

// F14 (O's read §7.4, ruled): with no repo resolved, the INERT line also says the lap rule is off.
test('lap hook: when the gate cannot find the repo, its INERT line also says "LAP gate off"', () => {
  const home = require('../tools/scratch.js').mkdtemp('dg-lap-home-');
  fs.writeFileSync(path.join(home, '.consonance.json'), JSON.stringify({}));   // no room_path
  const r = fireLap('', order('L901 (B): x' + CITE), { env: { USERPROFILE: home, HOME: home } });
  assert.ok(r.out && /INERT/.test(r.out.systemMessage) && /LAP gate off/.test(r.out.systemMessage), r.stdout);
  assert.strictEqual(r.row.lap_rule, 'off');
});

// R3: with no machine set, the room's own reader decides what "room-wide" is. The librarian's ruling: each machine's newest
// open row, plus every parallel row. Skipped, and said, where the reader is not in this tree.
test('lap hook: with the room\'s own reader and no machine set, each machine\'s newest open row passes and nothing else', { skip: !(fs.existsSync(ROOM_READER) && roomReaderHasSet()) && 'the reader, with openSet, is not in this tree' }, () => {
  const reader = require(ROOM_READER);
  const dir = require('../tools/scratch.js').mkdtemp('dg-lap-seam-');
  fs.mkdirSync(path.join(dir, 'consonance', 'tools'), { recursive: true });
  fs.copyFileSync(ROOM_READER, path.join(dir, 'consonance', 'tools', 'lap-open.js'));
  fs.mkdirSync(path.dirname(path.join(dir, reader.LAP_PATH)), { recursive: true });
  fs.writeFileSync(path.join(dir, reader.LAP_PATH), '| id | machine | chunk | opened | status | sha |\n|---|---|---|---|---|---|\n' + [
    ['L898', 'L', 'an older open chunk', 'before', 'open', '-'], ['L899', 'L', 'an earlier chunk', 'before', 'dropped', '-'],
    ['L900', 'L', 'the fixture chunk', 'a fixture morning', 'open', '-'], ['L901', 'D', 'the other machine\'s chunk', 'there', 'open', '-'],
    ['L902', 'L', 'a parallel chunk', 'his words', 'parallel', '-'],
  ].map((r) => '| ' + r.join(' | ') + ' |').join('\n') + '\n');
  const env = noMachineEnv();
  for (const id of ['L900', 'L901', 'L902']) {
    const r = fireLap(dir, order(id + ' (B): x' + CITE), { env });
    assert.strictEqual(isDeny(r), false, id + ' is in the room-wide set: ' + r.stdout);
  }
  for (const id of ['L898', 'L903']) {
    const r = fireLap(dir, order(id + ' (B): x' + CITE), { env });
    assert.strictEqual(isDeny(r), true, id + ' is not: ' + r.stdout);
    assert.ok(r.out.hookSpecificOutput.permissionDecisionReason.includes(NO_MACHINE_NOTE), r.stdout);
  }
});

// F10 at the seam: the room's own reader's ledgerFaults, on a fixture ledger with a status the ledger does not define.
const roomReaderHasFaults = () => { try { return typeof require(ROOM_READER)[LEDGER_FAULT_EXPORT] === 'function'; } catch (_) { return false; } };
test('lap hook: with the room\'s own reader, a status the ledger does not define refuses every lap id, the open one too; a stop passes', { skip: !(fs.existsSync(ROOM_READER) && roomReaderHasFaults()) && 'the reader, with its fault export, is not in this tree' }, () => {
  const reader = require(ROOM_READER);
  const dir = require('../tools/scratch.js').mkdtemp('dg-lap-seam-');
  fs.mkdirSync(path.join(dir, 'consonance', 'tools'), { recursive: true });
  fs.copyFileSync(ROOM_READER, path.join(dir, 'consonance', 'tools', 'lap-open.js'));
  fs.mkdirSync(path.dirname(path.join(dir, reader.LAP_PATH)), { recursive: true });
  fs.writeFileSync(path.join(dir, reader.LAP_PATH), '| id | machine | chunk | opened | status | sha |\n|---|---|---|---|---|---|\n' +
    '| L900 | L | the fixture chunk | a fixture morning | open | - |\n| L901 | L | a misspelt chunk | later | paralel | - |\n');
  for (const id of ['L900', 'L901', 'L902']) {
    const r = fireLap(dir, order(id + ' (B): x' + CITE));
    assert.strictEqual(isDeny(r), true, id + ': ' + r.stdout);
    assert.ok(/L901/.test(r.out.hookSpecificOutput.permissionDecisionReason) && /"paralel"/.test(r.out.hookSpecificOutput.permissionDecisionReason), r.stdout);
  }
  assert.strictEqual(isDeny(fireLap(dir, order('L900 (O): STOP the push'))), false, 'a stop passes');
});

// ── L395 M5: ranged pointers. A room document named with no line range warns; nothing is held back ──
const rangeGate = () => require('./dispatch-gate.js');
const ROOM_DOCS = new Set(['exo_memory/loop/map_x_2026-12-21-L.md', 'exo_memory/research/r_2026-12-21.md',
  'exo_memory/handback/p-l1-n-A_2026-12-21.md', 'exo_memory/research/INDEX.md', 'exo_memory/research/notes.md']);  // notes.md exists in the room too: only the segment rule keeps consonance/research/ silent
const roomExists = (p) => ROOM_DOCS.has(p);

test('ranged pointers: a room document with a line range passes', () => {
  const { unrangedRoomPointers } = rangeGate();
  for (const t of ['read `exo_memory/loop/map_x_2026-12-21-L.md:18-22`', 'see research/r_2026-12-21.md:40',
                   '`research/r_2026-12-21.md` — where it goes. Totals :32-40; by source :42-57',
                   'C:\\Consonance\\lighthouse\\exo_memory\\handback\\p-l1-n-A_2026-12-21.md:1-15']) {
    assert.deepStrictEqual(unrangedRoomPointers(t, roomExists), [], t);
  }
});

test('ranged pointers: a bare room document warns, naming the path, and the order still goes', () => {
  const { unrangedRoomPointers, rangeNote } = rangeGate();
  assert.deepStrictEqual(unrangedRoomPointers('read the map, exo_memory/loop/map_x_2026-12-21-L.md, then build', roomExists),
    ['exo_memory/loop/map_x_2026-12-21-L.md']);
  assert.deepStrictEqual(unrangedRoomPointers('C:/Consonance/lighthouse/exo_memory/handback/p-l1-n-A_2026-12-21.md', roomExists),
    ['exo_memory/handback/p-l1-n-A_2026-12-21.md'], 'an absolute path is the same room document');
  const note = rangeNote('see research/r_2026-12-21.md', roomExists, () => null);
  assert.ok(note.startsWith('RANGED POINTERS: 1 ') && note.includes('exo_memory/research/r_2026-12-21.md (in the order)') &&
    note.includes('path:N-M') && note.includes('the order is sent'), note);
});

test('ranged pointers: a non-room path, a file to write, and the research index are silent', () => {
  const { unrangedRoomPointers } = rangeGate();
  for (const t of ['consonance/src-tauri/src/graph.rs', 'consonance/research/notes.md', 'exo_memory/research/INDEX.md',
                   'Hand-back: exo_memory/handback/p-l395-handbar-P_2026-12-21.md (to write; not on disk)', '', null]) {
    assert.deepStrictEqual(unrangedRoomPointers(t, roomExists), [], String(t));
  }
});

test('ranged pointers: a packet the order names is read, and its bare pointers warn with the packet named', () => {
  const { rangeNote } = rangeGate();
  const pk = 'exo_memory/loop/packet_l1_n_2026-12-21.md';
  const read = (p) => (p === pk ? 'READ FIRST: `exo_memory/research/r_2026-12-21.md`\nmap :18-22 of exo_memory/loop/map_x_2026-12-21-L.md:18-22' : null);
  const note = rangeNote('Your packet: C:\\Consonance\\lighthouse\\' + pk.replace(/\//g, '\\'), roomExists, read);
  assert.ok(note && note.includes('exo_memory/research/r_2026-12-21.md (in ' + pk + ')') && !note.includes('map_x'), String(note));
  assert.strictEqual(rangeNote('Your packet: ' + pk, roomExists, () => null), null, 'an unreadable packet is silent');
});

test('ranged pointers: the hook prints the warning beside the order and never asks or denies on it', () => {
  const repo = require('../tools/scratch.js').mkdtemp('dg-range-');
  fs.mkdirSync(path.join(repo, 'exo_memory', 'research'), { recursive: true });
  fs.writeFileSync(path.join(repo, 'exo_memory', 'research', 'r_2026-12-21.md'), 'x\n');
  const bare = runHook({ tool_name: 'mcp__consonance__call_chair', tool_input: { text: 'read exo_memory/research/r_2026-12-21.md' } }, { FERRY_REPO: repo });
  const j = JSON.parse(bare.stdout);
  assert.ok(/RANGED POINTERS: 1 /.test(j.systemMessage), bare.stdout);
  assert.strictEqual(j.hookSpecificOutput, undefined, 'a cited order with a bare pointer is not stopped: ' + bare.stdout);
  const ok = runHook({ tool_name: 'mcp__consonance__call_chair', tool_input: { text: 'read exo_memory/research/r_2026-12-21.md:1-2' } }, { FERRY_REPO: repo });
  assert.strictEqual(ok.stdout, '', 'a ranged pointer prints nothing: ' + ok.stdout);
});

test('with no settings file the ledger lands in the folder the app uses there', () => {
  const home = require('../tools/scratch.js').mkdtemp('dg-home-');
  fs.mkdirSync(path.join(home, '.consonance'));
  const env = Object.assign({}, process.env, { HOME: home, USERPROFILE: home, FERRY_REPO: SANDBOX_REPO });
  delete env.CONSONANCE_DATA;
  const r = spawnSync(process.execPath, [HOOK], { input: JSON.stringify({ tool_name: 'mcp__consonance__call_chair', tool_input: { text: 'hello' } }), encoding: 'utf8', env });
  assert.strictEqual(r.status, 0, r.stderr);
  const ledger = path.join(home, '.consonance', 'dispatch-gate.jsonl');
  assert.ok(fs.existsSync(ledger), 'no ledger row');
  assert.strictEqual(fs.readFileSync(ledger, 'utf8').trim().split('\n').length, 1);
});

test('RESTORED — the gate source is byte-identical to what was loaded; no mutant touched it', () => {
  const now = crypto.createHash('sha256').update(fs.readFileSync(HOOK)).digest('hex');
  assert.strictEqual(now, SOURCE_SHA_AT_START, 'dispatch-gate.js changed on disk during the run');
});

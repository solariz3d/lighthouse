/* Tests for precompact-preserve.js.
 *
 * The load-bearing property is the OUTPUT SHAPE. `additionalContext` reaches the summarizer only
 * as a ROOT-LEVEL field; the hookSpecificOutput shape the event docs gesture at is rejected by
 * the harness's schema validator, and the rejection is NON-FATAL and INVISIBLE - compaction
 * proceeds, the summary is simply unshaped, and from outside that is indistinguishable from
 * success. So the shape is asserted here rather than trusted, and it is asserted in the negative
 * too: this must NOT emit hookSpecificOutput.
 *
 * Run: node precompact-preserve.test.js
 */
'use strict';
const assert = require('node:assert');
const test = require('node:test');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const HOOK = path.join(__dirname, 'precompact-preserve.js');
const { instruction, CANARY } = require('./precompact-preserve.js');

const LEDGER_DIR = require('../tools/scratch.js').mkdtemp('ppD-');
function run(payload, env = {}) {
  const out = execFileSync(process.execPath, [HOOK], {
    input: JSON.stringify(payload),
    env: { ...process.env, CONSONANCE_DATA: LEDGER_DIR, ...env },   // never this machine's own ledger
    encoding: 'utf8',
  });
  return out;
}

test('emits additionalContext at the ROOT, never under hookSpecificOutput', () => {
  const parsed = JSON.parse(run({ trigger: 'manual', session_id: 's1' }));
  assert.strictEqual(typeof parsed.additionalContext, 'string');
  assert.ok(parsed.additionalContext.length > 200, 'the directive must actually be present');
  assert.strictEqual(parsed.hookSpecificOutput, undefined,
    'hookSpecificOutput is rejected by the validator, non-fatally and invisibly');
});

test('the output is a single valid JSON object — a stray log line would break the contract', () => {
  const raw = run({ trigger: 'auto' });
  assert.doesNotThrow(() => JSON.parse(raw));
  assert.strictEqual(raw.trim().indexOf('{'), 0, 'nothing may precede the JSON');
});

test('the canary token is in the directive, so fired-and-ignored can be told from never-fired', () => {
  const parsed = JSON.parse(run({ trigger: 'manual' }));
  assert.match(parsed.additionalContext, new RegExp(CANARY));
});

test('the directive names all five classes B measured, not a vague plea for detail', () => {
  const t = instruction('manual');
  for (const must of ['commit sha', 'denominator', 'FALSIFIER', 'instrument', 'correction']) {
    assert.match(t, new RegExp(must, 'i'), `directive must name: ${must}`);
  }
  // The measured gradient itself belongs in the directive: it is the reason, and a directive
  // without its reason is the same unverifiable instruction this whole hook exists to fight.
  assert.match(t, /3\.5%/, 'the falsifier survival rate is the justification and must be stated');
  assert.match(t, /33\.8%/);
});

test('falsifiers must be demanded VERBATIM — a paraphrased falsifier stops being able to fire', () => {
  const t = instruction('manual');
  // The first version of this test matched /original wording|VERBATIM/i and a mutation proved it
  // vacuous: changing "in its original wording" to "SUMMARISED from its original wording" still
  // matched and the suite stayed green. The assertion has to pin the exact demand, because the
  // whole point is that a loosely restated falsifier can no longer fire.
  // \s+ because the directive is assembled from wrapped lines: "in its original\n   wording".
  assert.match(t, /\bin its original\s+wording\b/,
    'the falsifier clause must demand the original wording, not a derivative of it');
  assert.match(t, /carry forward VERBATIM and in full/,
    'the carry-forward instruction itself must say verbatim');
  assert.doesNotMatch(t, /summaris\w*\s+from|paraphras\w*\s+(them|these|it)\b/i,
    'nothing in the directive may license restating the preserved classes');
});

test('the trigger is carried into the directive, so manual and auto are distinguishable later', () => {
  assert.match(instruction('auto'), /auto/);
  assert.match(instruction('manual'), /manual/);
  assert.match(instruction(undefined), /unknown/, 'a missing trigger must not silently read as manual');
});

test('a malformed payload still produces a valid directive — never block a compaction', () => {
  const out = execFileSync(process.execPath, [HOOK], { input: 'not json at all', encoding: 'utf8', env: { ...process.env, CONSONANCE_DATA: LEDGER_DIR } });
  const parsed = JSON.parse(out);
  assert.ok(parsed.additionalContext.length > 200);
  assert.match(parsed.additionalContext, /unknown/);
});

test('every attempt is ledgered, and it is recorded as an ATTEMPT not a compaction', () => {
  // PreCompact fires on aborted compactions too (A observed one with no PostCompact after it),
  // so calling these rows "compactions" would overcount. Completions come from compact_boundary.
  const dir = require('../tools/scratch.js').mkdtemp('pcp-');
  const led = path.join(dir, 'sub', 'precompact.jsonl');
  run({ trigger: 'auto', session_id: 'abc' }, { CONSONANCE_PRECOMPACT_LOG: led });
  const rows = fs.readFileSync(led, 'utf8').trim().split('\n').map(JSON.parse);
  assert.strictEqual(rows.length, 1);
  assert.strictEqual(rows[0].event, 'precompact-attempt');
  assert.strictEqual(rows[0].trigger, 'auto');
  assert.strictEqual(rows[0].session_id, 'abc');
  assert.strictEqual(rows[0].canary, CANARY);
});

test('an unwritable ledger does not stop the directive — the hook must never block a compaction', () => {
  const bad = process.platform === 'win32' ? 'Z:\\nope\\precompact.jsonl' : '/proc/nope/x.jsonl';
  const parsed = JSON.parse(run({ trigger: 'manual' }, { CONSONANCE_PRECOMPACT_LOG: bad }));
  assert.ok(parsed.additionalContext.length > 200, 'directive must survive a ledger failure');
});

test('the ledger honours CONSONANCE_DATA, so a generic harness cannot pollute production', () => {
  // Added after this hook wrote 112 test rows into the production ledger. dream-gate.test.js
  // spawns every hook with CONSONANCE_DATA set and cannot know each hook's private env var, so a
  // hook that honours only its private override is unsafe under any generic harness. The failure
  // is invisible in the worst way: the pollution looks exactly like the activity being counted.
  const dir = require('../tools/scratch.js').mkdtemp('pcp-data-');
  run({ trigger: 'manual', session_id: 'seam' }, { CONSONANCE_DATA: dir });
  const led = path.join(dir, 'precompact.jsonl');
  assert.ok(fs.existsSync(led), 'CONSONANCE_DATA must redirect the ledger');
  const rows = fs.readFileSync(led, 'utf8').trim().split('\n').map(JSON.parse);
  assert.strictEqual(rows.length, 1);
  assert.strictEqual(rows[0].session_id, 'seam');
});

test('the specific override still wins over CONSONANCE_DATA', () => {
  const dir = require('../tools/scratch.js').mkdtemp('pcp-both-');
  const explicit = path.join(dir, 'explicit.jsonl');
  run({ trigger: 'manual', session_id: 'both' }, { CONSONANCE_DATA: dir, CONSONANCE_PRECOMPACT_LOG: explicit });
  assert.ok(fs.existsSync(explicit), 'the explicit path must take precedence');
  assert.strictEqual(fs.existsSync(path.join(dir, 'precompact.jsonl')), false,
    'and must not also write the data-dir default');
});

// ── D245 items 1 and 2 (pane C, 2026-10-05; exo_memory/handback/p-compact-C_2026-10-05.md) ──
// The OLD directive (b6fff168..0d6faf70), pinned by sha256 per trigger: a build seat's output must be byte-identical to it except for the ONE
// new line, item 6. The hashes were taken from the installed hook BEFORE the change (its byte-identical backup is beside the hand-back).
const crypto = require('node:crypto');
// RE-PINNED, deliberately (Lap W, W2 step 2, pane P, 2026-11-13; exo_memory/loop/wake_level2_2026-11-13/00_lap_w_spec.md:256-262): the old pin
// held the exact lines D089 showed out of date (the pre-directive figures stated as current, "any of the five above" over six items, and "the
// previous seven summaries of this conversation", true only of Main). The new hashes were derived from the OLD directive by those three exact
// line replacements, by a script that never loaded the changed hook (P's scratchpad lapw/newpin.js), so the pin checks the edit, not itself.
// The pre-D245 hashes it replaces: manual 0a5872ed…, auto 3bdc67c8…, unknown 1e99447c….
const OLD_SHA = {
  manual: '58245adaeb0c973c10783dfff2d275b615d817ee8afb84b120665190086aa1d8',
  auto: '73e726bb768414268ded45cc34890615a563af3cc0e3c232a01338eda390ab9a',
  unknown: '43feae26f490952329f370083b8ff4f145307824cf4c8a1eef6a14cbf260cba8',
};
const ITEM6 = '6. VERBATIM and quoted, every sentence of the assistant\'s that the user answered with a correction or an agreement.\n';
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const TP = [String.raw`C:\Consonance\instances\third-place`, 'C:\\Consonance\\instances\\third-place\\', 'C:/Consonance/instances/third-place',
  'c:/consonance/instances/third-place/', String.raw`C:\Consonance\instances\third-place\.`];
const BUILD = [String.raw`C:\Consonance\instances\main`, String.raw`C:\Consonance\instances\librarian`, String.raw`C:\Consonance\instances\sibling-0845a868`,
  String.raw`C:\Consonance\instances\third-placement`, String.raw`C:\Consonance\instances\third_place`, String.raw`C:\x\my third-place`, 'third-place', undefined];

test('item 1: EVERY seat gets item 6, and a build seat\'s directive is byte-identical to the old one except that line (all three triggers)', () => {
  // Lap W (W2): the librarian's cwd now gets the room-side section, tested on its own below, so it leaves this byte-for-byte loop.
  for (const cwd of BUILD.filter((c) => !/[\\/]librarian$/i.test(String(c)))) for (const trigger of ['manual', 'auto', undefined]) {
    const out = run({ trigger, cwd, session_id: 's' }, { CONSONANCE_DATA: require('../tools/scratch.js').mkdtemp('ppC-') });
    const parsed = JSON.parse(out), text = parsed.additionalContext;
    assert.strictEqual(text.split(ITEM6).length - 1, 1, `item 6 once, cwd ${cwd}`);
    assert.strictEqual(sha(text.replace(ITEM6, '')), OLD_SHA[trigger || 'unknown'], `the rest is the old directive, byte for byte: cwd ${cwd}, trigger ${trigger}`);
    assert.strictEqual(out, JSON.stringify({ additionalContext: text, suppressOutput: true }), 'and the stdout shape is unchanged');
  }
});

test('item 2: the Third Place\'s seat (every spelling, path-normalised as board-digest does) gets the "alive for them" section FIRST, then the same directive', () => {
  for (const cwd of TP) {
    const text = JSON.parse(run({ trigger: 'auto', cwd }, { CONSONANCE_DATA: require('../tools/scratch.js').mkdtemp('ppC-') })).additionalContext;
    const lines = text.split('\n');
    assert.match(lines[3], /^0\. FIRST, at the very top of the summary/, `cwd ${cwd}`);
    assert.ok(text.includes('"What is alive for them right now"'));
    assert.ok(text.indexOf('What is alive for them') < text.indexOf('1. Every commit sha'), 'above every task-shaped item');
    assert.ok(text.includes(ITEM6), 'and item 6 too');
  }
});

test('the dream gate still wins over both: a dreaming instance gets nothing, on the Third Place\'s cwd too', () => {
  const out = run({ trigger: 'auto', cwd: TP[0] }, { CONSONANCE_DREAM: '1', CONSONANCE_DATA: require('../tools/scratch.js').mkdtemp('ppC-') });
  assert.strictEqual(out, '');
});

// ── Lap W, W2 step 2 (pane P, 2026-11-13; 00_lap_w_spec.md:256-275, compaction_directive.md sections 5 and 6) ──
// The librarian's summaries dropped the room side: over 65 auto windows on D, third_place/ was touched in 20 and named in 7, map/M.md in 12
// and 5 (the window-path count, red on the recorded case). The librarian's seat gets "Room side, with paths" first, as item 0.
// Every spelling the Third Place's test uses (Windows, trailing separator, slash, lower case, "\."), for the librarian's folder. Derived from TP so
// no new machine-specific path enters the tree (portable-paths.js baselines the lists above).
const LIB = TP.map((c) => c.replace(/third-place/i, 'librarian'));
const NOT_LIB = [BUILD[0], BUILD[2], `${LIB[0]}-old`, LIB[2].replace(/instances\/librarian$/, 'x/my librarian x'),
  LIB[0].replace(/instances\\librarian$/, 'exo_memory\\librarian'), LIB[2].replace(/instances\/librarian$/, 'exo_memory/librarian/'), TP[0], undefined];

test('W2: the librarian seat gets "Room side, with paths" FIRST, with its paths, on every trigger and every spelling', () => {
  for (const cwd of LIB) for (const trigger of ['manual', 'auto', undefined]) {
    const text = instruction(trigger, cwd), lines = text.split('\n');
    assert.match(lines[3], /^0\. FIRST, at the very top of the summary/, `cwd ${cwd}`);
    assert.ok(text.includes('"Room side, with paths"'), `the section is titled: cwd ${cwd}`);
    for (const p of ['exo_memory/third_place/', 'exo_memory/librarian/TO_THE_NEXT_ONE_*.md', 'exo_memory/librarian/<date>.md', 'exo_memory/map/M.md'])
      assert.ok(text.includes(p), `it names ${p}: cwd ${cwd}`);
    assert.ok(text.includes('"none in this window"'), 'an empty kind is said, not left out');
    assert.ok(text.indexOf('Room side, with paths') < text.indexOf('1. Every commit sha'), 'above every task-shaped item');
    assert.ok(text.includes(ITEM6), 'and item 6 too');
  }
});

test('W2: no other seat gets the room-side section (build seats, the Third Place, a cwd that only ends in "librarian")', () => {
  for (const cwd of NOT_LIB) assert.ok(!instruction('auto', cwd).includes('Room side'), `cwd ${cwd}`);
});

test('W2: the directive never states its own item count, so it cannot go stale again', () => {
  for (const cwd of [LIB[0], TP[0], BUILD[0]]) assert.doesNotMatch(instruction('auto', cwd), /any of the (five|six|seven|eight) above/i, `cwd ${cwd}`);
});

test('W2: the stated survival figures are dated, and include the 2026-09-19 re-measure', () => {
  const t = instruction('manual');
  assert.match(t, /Measured before this directive/);
  assert.match(t, /6\.4%/, 'the re-measured falsifier survival');
  assert.match(t, /2026-09-19/);
  assert.doesNotMatch(t, /summaries of this conversation/, "the measurement was of Main's seven, not of every seat's own");
});

test("W2: the dream gate still wins on the librarian's cwd: a dreaming instance gets nothing", () => {
  const out = run({ trigger: 'auto', cwd: LIB[0] }, { CONSONANCE_DREAM: '1', CONSONANCE_DATA: require('../tools/scratch.js').mkdtemp('ppW-') });
  assert.strictEqual(out, '');
});

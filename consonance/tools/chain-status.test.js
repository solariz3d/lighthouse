// chain-status.test.js - the baton writer and the one-line reader.
// Run: node consonance/tools/chain-status.test.js
//
// EVERY ASSERTION HERE READS BEHAVIOUR, NEVER SOURCE. Two days ago a Rust test asserting the
// librarian brief says "No work." stayed GREEN after the keeper struck the phrase, because the
// sentence RETIRING it quotes it verbatim - a test satisfied by the CORRECTION of the claim it
// asserts. So nothing below greps a file for a word: each test drives the tool against a fixture
// ledger and reads what came out of it. The comments in chain-status.js quote every phrase these
// tests look for; if any assertion were a grep over the source it would pass on the comment alone.
//
// Fixtures live in a temp dir. Nothing touches C:\Consonance\data, the repo, or ~/.claude.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const READER = path.join(__dirname, 'chain-status.js');
const WRITER = path.join(__dirname, 'lap-row.js');
const NODE = process.execPath;

function fixture(rows) {
  const dir = require('./scratch.js').mkdtemp('chain-');
  const ledger = path.join(dir, 'lap.jsonl');
  if (rows) fs.writeFileSync(ledger, rows.map(r => (typeof r === 'string' ? r : JSON.stringify(r))).join('\n') + '\n');
  return { dir, ledger, cleanup: () => fs.rmSync(dir, { recursive: true, force: true }) };
}
/** A lap that exists, so the chain writer has something to attach to. */
const OPEN_ROW = { lap: 'L007', stage: 'open', at: 1000, initiator: 'chair', inquiry: 'x', guess: ['a/b.js'], blind: true, head: null };

/* spawnSync, not execFileSync: execFileSync only hands back stderr on a NON-ZERO exit, and this
 * tool's whole contract is that it stays quiet and exits 0. The first version of this helper
 * asserted on a channel it was not capturing and reported the tool broken when the harness was. */
function run(tool, args, ledger) {
  const r = spawnSync(NODE, [tool, ...args], {
    encoding: 'utf8', env: { ...process.env, LAP_LEDGER: ledger },
  });
  return { code: r.status, stdout: r.stdout || '', stderr: r.stderr || '' };
}
const mod = () => { delete require.cache[require.resolve('./chain-status.js')]; return require('./chain-status.js'); };
// D138: clause 6 reads seats' transcripts from ~/.claude/projects. No test may read the REAL one (a live seat waiting on
// the keeper would leak into every line here), so the whole file, and every CLI it spawns, points at an empty temp dir.
// Tests that need transcripts build their own and pass it as `projectsDir`.
process.env.CONSONANCE_PROJECTS_DIR = require('./scratch.js').mkdtemp('chain-projects-empty-');

// ---------------------------------------------------------------- reader: with and without

test('reader: with a ledger it prints one line naming lap, stage and holder', () => {
  const fx = fixture([OPEN_ROW,
    { lap: 'L007', stage: 'chain', at: 2000, chain: 'return-leg', holder: 'librarian' }]);
  const r = mod().line({ ledger: fx.ledger, now: 2000 + 11 * 60000, dirty: 4 });
  assert.ok(r.text, 'a ledger with an unfiled baton row must produce a line');
  assert.strictEqual(r.text.split('\n').length, 1, 'it is ONE line: ' + JSON.stringify(r.text));
  assert.match(r.text, /^chain: L007 RETURN-LEG/);
  assert.match(r.text, /holder librarian/);
  assert.match(r.text, /11m/);
  fx.cleanup();
});

// D273 lap 2 AMENDED THIS ROW BY NAME (pane B, 2026-10-08). It was "reader: WITHOUT a ledger it prints nothing, writes no stderr, and exits 0". The parity
// cold sweep scores a README tool that exits 0 with zero bytes as MUTE (lap 1: handback/p-consumer-parity-B_2026-10-08.md §4), and the lap's ruling is that
// the MUTE is fixed. The pulse's contract is unchanged: both callers (userprompt_pulse.py, userprompt-submit.js) read STDOUT only, so the reason goes to stderr.
test('reader: WITHOUT a ledger it prints nothing on stdout, exits 0, and says why on stderr (never MUTE)', () => {
  // Called from the pulse on every prompt in every seat. A reader that can fail takes the pulse
  // with it, and a hook that errors every turn is uninstalled within a day.
  const fx = fixture(null);
  const r = run(READER, ['--ledger', fx.ledger], fx.ledger);
  assert.strictEqual(r.code, 0, 'absent ledger must exit 0, got ' + r.code + ' / ' + r.stderr);
  assert.strictEqual(r.stdout, '', 'absent ledger must print NOTHING on stdout, got ' + JSON.stringify(r.stdout));
  assert.match(r.stderr, /silent — no ledger/, 'a person running it must learn why it said nothing: ' + JSON.stringify(r.stderr));
  assert.strictEqual(r.stderr.trim().split('\n').length, 1, 'one line, not a report');
  fx.cleanup();
});

test('reader: the silence is CHOSEN, not a swallowed crash - --why names the reason', () => {
  // Without this, "it printed nothing" and "it threw and something ate it" are the same
  // observation, which is the blindness this whole tool exists to end, one level down.
  const fx = fixture(null);
  const r = run(READER, ['--ledger', fx.ledger, '--why'], fx.ledger);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.stdout, '', 'the reason goes to stderr; stdout stays clean for the pulse');
  assert.match(r.stderr, /silent/, 'the silence must be attributable: ' + JSON.stringify(r.stderr));
  assert.match(r.stderr, /no ledger/);
  fx.cleanup();
});

// ---------------------------------------------------------------- reader: the filed filter

test('THE BAR: a lap whose newest baton row is `filed` does NOT appear in the line', () => {
  const fx = fixture([OPEN_ROW,
    { lap: 'L007', stage: 'chain', at: 2000, chain: 'return-leg', holder: 'librarian' },
    { lap: 'L007', stage: 'chain', at: 3000, chain: 'filed', holder: 'keeper' }]);
  const r = mod().line({ ledger: fx.ledger, now: 4000, dirty: 0 });
  assert.strictEqual(r.text, null, 'a filed lap must be silent, got: ' + r.text);
  assert.match(r.why, /filed/, 'and the silence must say why: ' + r.why);
  fx.cleanup();
});

test('a filed lap is not resurrected by its own earlier row', () => {
  // Filtering `filed` out of the stream FIRST and then taking the newest of what remains would
  // report L007 RETURN-LEG forever, because that row can never stop being the newest non-filed
  // one. Newest-per-lap first, then filter. This test fails if the order is ever swapped.
  const fx = fixture([OPEN_ROW,
    { lap: 'L007', stage: 'chain', at: 2000, chain: 'dispatched', holder: 'panes' },
    { lap: 'L007', stage: 'chain', at: 2500, chain: 'return-leg', holder: 'librarian' },
    { lap: 'L007', stage: 'chain', at: 3000, chain: 'filed', holder: 'keeper' }]);
  const open = mod().openLaps(JSON.parse('[' + fs.readFileSync(fx.ledger, 'utf8').trim().split('\n').join(',') + ']'));
  assert.deepStrictEqual(open, [], 'the finished lap came back from an earlier row');
  fx.cleanup();
});

test('an unfiled lap alongside a filed one is the one reported, and the count is stated', () => {
  const fx = fixture([OPEN_ROW, { lap: 'L008', stage: 'open', at: 1001, initiator: 'chair', inquiry: 'y', guess: ['q.js'], head: null },
    { lap: 'L007', stage: 'chain', at: 3000, chain: 'filed', holder: 'keeper' },
    { lap: 'L008', stage: 'chain', at: 4000, chain: 'working', holder: 'pane-a' }]);
  const r = mod().line({ ledger: fx.ledger, now: 4000, dirty: 2 });
  assert.match(r.text, /^chain: L008 WORKING/);
  assert.doesNotMatch(r.text, /^chain: L007/, 'a finished lap must not be reported as the chain position: ' + r.text);
  // NARROWED 2026-08-29 BY THE WORK-LEG CLAUSE, recorded here rather than done quietly. The
  // original assertion was `!/L007/` - "must not appear ANYWHERE in the line" - which was
  // equivalent to the property above ONLY because a filed lap had no other reason to be named.
  // It has one now: this fixture's L007 carries a single `filed` row and no work-leg row, so it is
  // exactly the shape the new clause counts. The property the test protects is asserted above and
  // is STRICTER about position than the old form was. What is no longer asserted is that the id is
  // absent from the whole string - and that absence is the blindness the chair dispatched this to
  // end. So the id is pinned to ONE segment instead: if L007 leaks anywhere else, this still fails.
  const seg = r.text.split(' · ').filter(s => /L007/.test(s));
  assert.deepStrictEqual(seg, ['1 of 2 chained laps unwitnessed (L007)'],
    'L007 appeared outside the work-leg clause: ' + r.text);
  assert.ok(!/more open/.test(r.text), 'one open lap must not claim others: ' + r.text);
  fx.cleanup();
});

test('two unfiled laps: the newest leads and the line SAYS the others exist', () => {
  const fx = fixture([OPEN_ROW, { lap: 'L008', stage: 'open', at: 1001, initiator: 'chair', inquiry: 'y', guess: ['q.js'], head: null },
    { lap: 'L007', stage: 'chain', at: 3000, chain: 'return-leg', holder: 'librarian' },
    { lap: 'L008', stage: 'chain', at: 4000, chain: 'working', holder: 'pane-a' }]);
  const r = mod().line({ ledger: fx.ledger, now: 4000, dirty: 0 });
  assert.match(r.text, /^chain: L008 WORKING/);
  assert.match(r.text, /\+1 more open/, 'one line must not silently drop the other lap: ' + r.text);
  fx.cleanup();
});

// ---------------------------------------------------------------- reader: the universe

test('the line states what it cannot see: one machine, and a repo-wide dirty count', () => {
  // P-UNIVERSE clause 1. The test of a universe line is that a reader can name, from the line
  // alone, one specific thing the instrument cannot see. Here: the desktop's laps, and which seat
  // those dirty files belong to.
  const fx = fixture([OPEN_ROW, { lap: 'L007', stage: 'chain', at: 2000, chain: 'return-leg', holder: 'librarian' }]);
  const r = mod().line({ ledger: fx.ledger, now: 2000, dirty: 4 });
  assert.match(r.text, /this machine only/, 'cross-machine blindness must be stated, not merely true');
  assert.match(r.text, /dirty 4 repo-wide/, '"dirty 4" next to "holder librarian" reads as the librarian\'s four');
  fx.cleanup();
});

test('an unreadable git tree prints `dirty ?`, never `dirty 0`', () => {
  // An unreadable count reported as a clean tree is the false green this room keeps finding.
  const fx = fixture([OPEN_ROW, { lap: 'L007', stage: 'chain', at: 2000, chain: 'working', holder: 'pane-a' }]);
  const r = mod().line({ ledger: fx.ledger, now: 2000, dirty: null });
  assert.match(r.text, /dirty \? repo-wide/, 'unknown must not render as zero: ' + r.text);
  fx.cleanup();
});

test('a ledger line that will not parse is COUNTED, not filtered away', () => {
  const fx = fixture([OPEN_ROW, '{ this is not json',
    { lap: 'L007', stage: 'chain', at: 2000, chain: 'handbacks-in', holder: 'chair' }]);
  const r = mod().line({ ledger: fx.ledger, now: 2000, dirty: 0 });
  assert.match(r.text, /1 unreadable/, 'an unparseable row is UNKNOWN, not absent: ' + r.text);
  fx.cleanup();
});

test('dirtyCount returns null rather than 0 when git cannot answer', () => {
  const fx = fixture(null);
  assert.strictEqual(mod().dirtyCount(path.join(fx.dir, 'not-a-repo-at-all')), null);
  fx.cleanup();
});

// ---------------------------------------------------------------- writer: the refusals

test('writer: an unknown stage is REFUSED and the vocabulary is printed', () => {
  const fx = fixture([OPEN_ROW]);
  const before = fs.readFileSync(fx.ledger, 'utf8');
  const r = run(WRITER, ['--stage', 'L007', 'nearly-done', '--holder', 'chair'], fx.ledger);
  assert.strictEqual(r.code, 2, 'an invented stage must not be written');
  assert.match(r.stderr, /unknown stage/);
  assert.match(r.stderr, /handbacks-in/, 'the refusal must say what WOULD be accepted: ' + r.stderr);
  assert.strictEqual(fs.readFileSync(fx.ledger, 'utf8'), before, 'a refused write must leave the ledger byte-identical');
  fx.cleanup();
});

test('writer: a row with no holder is REFUSED - a baton must name a hand', () => {
  const fx = fixture([OPEN_ROW]);
  const before = fs.readFileSync(fx.ledger, 'utf8');
  const r = run(WRITER, ['--stage', 'L007', 'return-leg'], fx.ledger);
  assert.strictEqual(r.code, 2);
  assert.match(r.stderr, /--holder is required/);
  assert.strictEqual(fs.readFileSync(fx.ledger, 'utf8'), before);
  fx.cleanup();
});

test('writer: `filed` needs a holder too - no exemption', () => {
  // An exemption is where the next defect lives. js-suite learned this on 2026-08-17: a canary is
  // an exemption from FAILING, never from CLASSIFICATION.
  const fx = fixture([OPEN_ROW]);
  const r = run(WRITER, ['--stage', 'L007', 'filed'], fx.ledger);
  assert.strictEqual(r.code, 2, 'the terminal stage must not be a hole in the rule');
  fx.cleanup();
});

test('writer: the chain cannot MINT a lap', () => {
  // laps() builds an entry for any row carrying a lap id, so a chain row for an unknown id would
  // produce a lap with no open row that --report files as NO-OPEN and excludes.
  const fx = fixture([OPEN_ROW]);
  const r = run(WRITER, ['--stage', 'L999', 'working', '--holder', 'pane-a'], fx.ledger);
  assert.strictEqual(r.code, 2);
  assert.match(r.stderr, /no such lap/);
  fx.cleanup();
});

test('writer: an accepted row round-trips to the reader', () => {
  const fx = fixture([OPEN_ROW]);
  const w = run(WRITER, ['--stage', 'L007', 'return-leg', '--holder', 'librarian'], fx.ledger);
  assert.strictEqual(w.code, 0, w.stderr);
  assert.match(w.stdout, /RETURN-LEG/);
  assert.match(w.stdout, /librarian/);
  const r = mod().line({ ledger: fx.ledger, dirty: 0 });
  assert.match(r.text, /^chain: L007 RETURN-LEG \u00b7 holder librarian/);
  fx.cleanup();
});

// ---------------------------------------------------------------- the collision that had to be avoided

test('THE COLLISION: a chain row must not land in the `stage` field, and does not', () => {
  // Measured before any of this was written. A chain row written as {stage:'map'} - which is what
  // "more values of the existing field" literally means - CRASHES `--report` with a TypeError and
  // then blocks the real --map for that lap FOREVER, the ledger being append-only. Both halves are
  // reproduced here so that a future seat "simplifying" the row shape sees the cost immediately.
  const fx = fixture([OPEN_ROW]);
  delete require.cache[require.resolve('./lap-row.js')];
  process.env.LAP_LEDGER = fx.ledger;
  const lap = require('./lap-row.js');

  // the collision, reproduced by hand
  fs.appendFileSync(fx.ledger, JSON.stringify({ lap: 'L007', stage: 'map', at: 2000, holder: 'librarian' }) + '\n');
  assert.throws(() => lap.report(0, () => {}), TypeError, '--report survived a paths-less map row');
  assert.throws(() => lap.map('L007', ['x.js'], 3000), /already has a map/, 'the real map was still writable');

  // the shape that shipped, on a clean ledger: inert to the existing measurement
  const fx2 = fixture([OPEN_ROW,
    { lap: 'L007', stage: 'map', at: 2000, paths: ['a/b.js'], guess_seal: null, head: null }]);
  delete require.cache[require.resolve('./lap-row.js')];
  process.env.LAP_LEDGER = fx2.ledger;
  const lap2 = require('./lap-row.js');
  const before = []; lap2.report(0, l => before.push(l));
  lap2.chain('L007', 'return-leg', 'librarian', null, 4000);
  const after = []; lap2.report(0, l => after.push(l));
  assert.deepStrictEqual(after, before, 'a baton row changed the guess-vs-map report; the two measurements are entangled');

  fx.cleanup(); fx2.cleanup();
});

// ---------------------------------------------------------------- the work leg (2026-08-29)
//
// THE FAILURE UNDER TEST is the chair's, twice: a lap reached MAP and never reached the panes
// (L010, L011 - both `dispatched -> map -> filed`). The reader was blind to it BY CONSTRUCTION,
// because filing a dead lap removes it from the line. Every fixture below is a real ledger shape
// transcribed from C:\Consonance\data\lap.jsonl, not one invented to make a rule look good.
//
// AND THE ONE THAT MATTERS MOST IS THE SPARING, not the firing. L009 has no `working` row either
// and the panes demonstrably worked; a rule that fires on it is counting paperwork.

/** L010/L011: dispatched -> map -> filed. Nothing ever attested the work leg. */
const DEAD = (lap, t) => [
  { lap, stage: 'open', at: t, initiator: 'chair', inquiry: 'x', guess: ['a/b.js'], blind: true, head: null },
  { lap, stage: 'chain', at: t + 1, chain: 'dispatched', holder: 'librarian' },
  { lap, stage: 'chain', at: t + 2, chain: 'map', holder: 'chair' },
  { lap, stage: 'chain', at: t + 3, chain: 'filed', holder: 'chair' },
];
/** L008: the full healthy lap, work leg crossed. */
const ALIVE = (lap, t) => [
  { lap, stage: 'open', at: t, initiator: 'human', inquiry: 'x', guess: ['a/b.js'], blind: true, head: null },
  { lap, stage: 'chain', at: t + 1, chain: 'dispatched', holder: 'librarian' },
  { lap, stage: 'chain', at: t + 2, chain: 'map', holder: 'chair' },
  { lap, stage: 'chain', at: t + 3, chain: 'working', holder: 'panes' },
  { lap, stage: 'chain', at: t + 4, chain: 'filed', holder: 'chair' },
];

test('THE BAR: a lap filed without ever reaching the work leg is NAMED, where this was silent', () => {
  const fx = fixture(DEAD('L010', 1000));
  const r = mod().line({ ledger: fx.ledger, now: 1000 + 60 * 60000, dirty: 6 });
  assert.ok(r.text, 'a lap that died before the panes must produce a line; silence here IS the bug');
  assert.match(r.text, /^chain: L010 FILED/, r.text);
  assert.match(r.text, /WORK LEG UNWITNESSED/, r.text);
  assert.strictEqual(r.text.split('\n').length, 1, 'still ONE line: ' + JSON.stringify(r.text));
  fx.cleanup();
});

test('THE MUTATION: one `working` row silences it, and it is the ONLY thing that changed', () => {
  // Red-then-green on a single row. If the red arm passed without the mutation, the assertion
  // would be reading something other than the rule.
  const red = fixture(DEAD('L010', 1000));
  const green = fixture(ALIVE('L010', 1000));
  const a = mod().line({ ledger: red.ledger, now: 5000, dirty: 6 });
  const b = mod().line({ ledger: green.ledger, now: 5000, dirty: 6 });
  assert.match(a.text, /WORK LEG UNWITNESSED/, 'red arm did not fire: ' + a.text);
  assert.strictEqual(b.text, null, 'green arm still printed a line: ' + b.text);
  assert.strictEqual(b.unwitnessed, 0, 'green arm still counted the lap as unwitnessed');
  red.cleanup(); green.cleanup();
});

test('THE DISCRIMINATION: a lap that reached `return-leg` with no `working` row is SPARED', () => {
  // L009, verbatim: dispatched -> return-leg -> filed. The `working` row was never written and the
  // panes worked anyway - four hand-backs, per that row's own note. A definition that catches this
  // measures bookkeeping, not chain deaths, and would have reported the night's real work dead.
  const fx = fixture([
    { lap: 'L009', stage: 'open', at: 1000, initiator: 'human', inquiry: 'x', guess: ['a/b.js'], blind: true, head: null },
    { lap: 'L009', stage: 'chain', at: 1001, chain: 'dispatched', holder: 'panes' },
    { lap: 'L009', stage: 'chain', at: 1002, chain: 'return-leg', holder: 'librarian' },
    { lap: 'L009', stage: 'chain', at: 1003, chain: 'filed', holder: 'chair' },
  ]);
  const r = mod().line({ ledger: fx.ledger, now: 9000, dirty: 6 });
  assert.strictEqual(r.text, null, 'L009 was reported dead; the panes had worked: ' + r.text);
  assert.strictEqual(r.unwitnessed, 0, 'L009 counted as unwitnessed - the false-positive class');
  fx.cleanup();
});

test('a healthy lap prints the line it printed before this section existed, byte for byte', () => {
  // "silent as now" asserted as EQUALITY, not as the absence of one substring. A clause added
  // anywhere in a healthy line is a clause the reader learns to skip past.
  const fx = fixture([
    { lap: 'L008', stage: 'open', at: 1000, initiator: 'human', inquiry: 'x', guess: ['a/b.js'], blind: true, head: null },
    { lap: 'L008', stage: 'chain', at: 2000, chain: 'working', holder: 'panes' },
  ]);
  const r = mod().line({ ledger: fx.ledger, now: 2000 + 11 * 60000, dirty: 4 });
  assert.strictEqual(
    r.text,
    'chain: L008 WORKING \u00b7 holder panes \u00b7 dirty 4 repo-wide \u00b7 11m \u00b7 this machine only',
    'a healthy lap picked up a new clause');
  fx.cleanup();
});

test('the universe rides the claim: the denominator is printed WITH it, never left to the reader', () => {
  const fx = fixture([...DEAD('L010', 1000), ...DEAD('L011', 2000), ...ALIVE('L008', 500)]);
  const r = mod().line({ ledger: fx.ledger, now: 9000, dirty: 6 });
  assert.match(r.text, /2 of 3 chained laps unwitnessed/, r.text);
  // and the universe is CHAINED laps, not every lap in the ledger
  fs.appendFileSync(fx.ledger, JSON.stringify(
    { lap: 'L001', stage: 'open', at: 10, initiator: 'human', inquiry: 'y', guess: ['q.js'], head: null }) + '\n');
  const r2 = mod().line({ ledger: fx.ledger, now: 9000, dirty: 6 });
  assert.match(r2.text, /2 of 3 chained laps unwitnessed/, 'a lap with no chain row entered the denominator: ' + r2.text);
  fx.cleanup();
});

test('the claim carries its own limit, and ONLY where the claim is made', () => {
  // `unwitnessed` is a fact about ROWS. The ledger is self-report, so the line must never read as
  // "the panes did not work" - `rows only` is that limit, printed rather than filed in a header.
  const dead = fixture(DEAD('L010', 1000));
  const alive = fixture(ALIVE('L008', 1000));
  assert.match(mod().line({ ledger: dead.ledger, now: 9000, dirty: 6 }).text, /rows only/);
  const ok = mod().line({ ledger: alive.ledger, now: 9000, dirty: 6 });
  assert.strictEqual(ok.text, null, 'expected silence on the healthy fixture: ' + ok.text);
  dead.cleanup(); alive.cleanup();
});

test('the loud clause is bounded to the NEWEST lap: an open lap leads, the dead one falls to the count', () => {
  // The bound is structural, not a timeout. Without it a lap that died three weeks ago headlines
  // every turn forever, and a hook that nags is a hook that gets uninstalled - this file's own law.
  const fx = fixture([...DEAD('L010', 1000),
    { lap: 'L012', stage: 'open', at: 3000, initiator: 'human', inquiry: 'z', guess: ['a/b.js'], blind: true, head: null },
    { lap: 'L012', stage: 'chain', at: 3001, chain: 'working', holder: 'panes' }]);
  const r = mod().line({ ledger: fx.ledger, now: 9000, dirty: 6 });
  assert.match(r.text, /^chain: L012 WORKING/, 'the live lap must lead: ' + r.text);
  assert.doesNotMatch(r.text, /WORK LEG UNWITNESSED/, 'the loud clause outlived its lap: ' + r.text);
  assert.match(r.text, /1 of 2 chained laps unwitnessed \(L010\)/, 'the dead lap vanished entirely: ' + r.text);
  fx.cleanup();
});

test("E-3.1: ONE healthy lap filing after the deaths must not mute the alarm on STDOUT", () => {
  // THE FINDING THIS REPLACES WAS MINE AND IT WAS WRONG. v1 gated the all-filed speak-up on the
  // newest lap being the dead one, and I wrote a test asserting exactly that: silence here, with
  // the finding parked on `--why`. Pane E swept eleven fixtures and showed stdout empty at every
  // one - and `userprompt_pulse.py:151-153` does not read stderr, deliberately. So the alarm died
  // one healthy lap after the deaths, in the quiet-ledger state a stalled loop actually produces.
  //
  // Silence must mean the ledger is CLEAN. It must not mean the ledger is QUIET.
  const fx = fixture([...DEAD('L010', 1000), ...ALIVE('L011', 2000)]);
  const r = mod().line({ ledger: fx.ledger, now: 9000, dirty: 6 });
  assert.ok(r.text, 'the alarm went mute behind one healthy lap - E-3.1, reopened');
  assert.match(r.text, /^chain: no open lap/, 'no live position, and the line must say so: ' + r.text);
  assert.match(r.text, /1 of 2 chained laps unwitnessed \(L010\)/, r.text);
  assert.match(r.text, /rows only/, r.text);
  fx.cleanup();
});

test('E-3.1: and it reaches STDOUT through the cli, which is the only channel the pulse reads', () => {
  const fx = fixture([...DEAD('L010', 1000), ...ALIVE('L011', 2000)]);
  // AMENDED BY NAME (D633, fix 5): the pulse no longer prints unwitnessed; it reaches the CLI's stdout under --full only
  // (the trimmed default is pinned by the D633 rows). The one-line contract below still holds for --full.
  const r = run(READER, ['--ledger', fx.ledger, '--full'], fx.ledger);
  assert.strictEqual(r.code, 0, 'exit ' + r.code + ' / ' + r.stderr);
  assert.match(r.stdout, /unwitnessed \(L010\)/, 'stdout: ' + JSON.stringify(r.stdout));
  assert.strictEqual(r.stdout.trim().split('\n').length, 1,
    'the pulse keeps only the FIRST line; a second would ship green and never leave the tool');
  fx.cleanup();
});

test('E-3.2: the window cap names what it dropped instead of shrinking the count in silence', () => {
  // E swept the real ledger forward: L010 left the count at +8 healthy laps and L011 at +9, after
  // which --why reported "every lap with a baton row is filed" over a ledger holding two chain
  // deaths. The cap stays; its silence does not.
  const rows = [];
  for (let i = 1; i <= 3; i++) rows.push(...DEAD('D' + i, i * 1000));
  for (let i = 1; i <= 9; i++) rows.push(...ALIVE('H' + i, 10000 + i * 1000));
  const fx = fixture(rows);
  const r = mod().line({ ledger: fx.ledger, now: 99000, dirty: 0 });
  assert.ok(r.text, 'twelve chained laps, three of them dead, and the reader went silent');
  assert.strictEqual(r.older, 2, 'expected two deaths pushed past the 10-lap window, got ' + r.older);
  assert.match(r.text, /2 older beyond the 10-lap window/, 'the cap dropped two laps silently: ' + r.text);
  fx.cleanup();
});

test('E-3.3: a lap with a damaged chain row is UNKNOWN, never counted as a chain death', () => {
  // `attested` asks whether any row carries a work-attesting `chain` value. A `working` row whose
  // `chain` field is damaged therefore un-attests a HEALTHY lap and manufactures a chain death out
  // of corruption. Unknown is not absent - residue.js, 2026-08-17.
  const fx = fixture([
    { lap: 'L0', stage: 'open', at: 1, initiator: 'chair', inquiry: 'x', guess: ['a.js'], head: null },
    { lap: 'L0', stage: 'chain', at: 2, chain: 'dispatched', holder: 'librarian' },
    { lap: 'L0', stage: 'chain', at: 3, holder: 'panes' },              // was `working`; field gone
    { lap: 'L0', stage: 'chain', at: 4, chain: 'filed', holder: 'chair' }]);
  const r = mod().line({ ledger: fx.ledger, now: 90, dirty: 0 });
  assert.strictEqual(r.unwitnessed, 0, 'damage was reported as a chain death: ' + r.text);
  assert.strictEqual(r.damaged, 1, 'and the damage was dropped instead of counted');
  assert.match(r.text, /1 lap\(s\) UNKNOWN, damaged rows/, r.text);
  fx.cleanup();
});

test('E-3.3: a wholly corrupt ledger reads as CORRUPT on stdout, never as clean', () => {
  // `led.unreadable` was computed on every path and appended only where a line already printed, so
  // all three silent returns threw it away: a destroyed ledger and an unstarted one were one
  // output. The count is load-bearing now - `0 unwitnessed` over an unreadable file is a false
  // green with an alarm attached to it.
  const fx = fixture(null);
  fs.writeFileSync(fx.ledger, 'not json\n{broken\ngarbage\n');
  const r = run(READER, ['--ledger', fx.ledger], fx.ledger);
  assert.strictEqual(r.code, 0, 'exit ' + r.code + ' / ' + r.stderr);
  assert.match(r.stdout, /3 unreadable/, 'a destroyed ledger printed nothing: ' + JSON.stringify(r.stdout));
  fx.cleanup();
});

test('membership, never ordering: the map/dispatched order every real lap uses is read the same', () => {
  // lap-row.js declares map -> dispatched; all four real laps write dispatched -> map. A rule
  // computing "did it get past index N" would misread the entire record.
  const a = fixture([{ lap: 'L0', stage: 'open', at: 1, initiator: 'chair', inquiry: 'x', guess: ['a.js'], head: null },
    { lap: 'L0', stage: 'chain', at: 2, chain: 'dispatched', holder: 'librarian' },
    { lap: 'L0', stage: 'chain', at: 3, chain: 'map', holder: 'chair' },
    { lap: 'L0', stage: 'chain', at: 4, chain: 'filed', holder: 'chair' }]);
  const b = fixture([{ lap: 'L0', stage: 'open', at: 1, initiator: 'chair', inquiry: 'x', guess: ['a.js'], head: null },
    { lap: 'L0', stage: 'chain', at: 2, chain: 'map', holder: 'chair' },
    { lap: 'L0', stage: 'chain', at: 3, chain: 'dispatched', holder: 'librarian' },
    { lap: 'L0', stage: 'chain', at: 4, chain: 'filed', holder: 'chair' }]);
  const ra = mod().line({ ledger: a.ledger, now: 90, dirty: 0 });
  const rb = mod().line({ ledger: b.ledger, now: 90, dirty: 0 });
  assert.strictEqual(ra.unwitnessed, 1);
  assert.strictEqual(rb.unwitnessed, 1, 'the two stage orders classified differently');
  a.cleanup(); b.cleanup();
});

test('a lap continued after being filed is OPEN, not dead - the two readers agree about `closed`', () => {
  // `filed` reads the NEWEST row, matching openLaps(). If one asked "is there a filed row anywhere"
  // and the other "is the newest row filed", a resumed lap would be open and dead in the same line.
  // THE FIXTURE HAS TO STAY PRE-WORK AFTER THE FILE, or the two definitions cannot diverge and
  // this asserts nothing. The first version resumed with a `working` row: `attested` then went
  // true and BOTH definitions reported the lap healthy, so the test passed under the mutation it
  // was written to catch. Caught by mutating the line it guards (M2, 2026-08-29) - which is the
  // only reason it is known to bite now.
  const fx = fixture([{ lap: 'L0', stage: 'open', at: 1, initiator: 'chair', inquiry: 'x', guess: ['a.js'], head: null },
    { lap: 'L0', stage: 'chain', at: 2, chain: 'map', holder: 'chair' },
    { lap: 'L0', stage: 'chain', at: 3, chain: 'filed', holder: 'chair' },
    { lap: 'L0', stage: 'chain', at: 4, chain: 'dispatched', holder: 'librarian' }]);
  const r = mod().line({ ledger: fx.ledger, now: 90, dirty: 0 });
  assert.match(r.text, /^chain: L0 DISPATCHED/, 'the resumed lap must lead as open: ' + r.text);
  assert.strictEqual(r.unwitnessed, 0,
    'a lap reported OPEN in the same line was also counted dead - the two readers disagree about `closed`');
  assert.doesNotMatch(r.text, /unwitnessed/, r.text);
  fx.cleanup();
});

test('more unwitnessed laps than the list cap: ids truncate with +N and the COUNT stays exact', () => {
  const rows = [];
  for (let i = 1; i <= 5; i++) rows.push(...DEAD('L' + String(i).padStart(3, '0'), i * 1000));
  const fx = fixture(rows);
  const r = mod().line({ ledger: fx.ledger, now: 90000, dirty: 0 });
  assert.match(r.text, /^chain: L005 FILED/, r.text);
  assert.match(r.text, /5 of 5 chained laps unwitnessed/, 'the count truncated with the list: ' + r.text);
  assert.match(r.text, /\+1/, 'the truncation was silent: ' + r.text);
  assert.strictEqual(r.text.split('\n').length, 1);
  fx.cleanup();
});

// D273 lap 2 AMENDED THIS ROW BY NAME (pane B, 2026-10-08), the same rule change as the no-ledger row above: it was "a ledger with chain rows and NOTHING
// unwitnessed still exits 0 in silence", with an empty stderr. Stdout (what the pulse reads) is still empty; the reason for the silence now goes to stderr.
test('a ledger with chain rows and NOTHING unwitnessed still exits 0 with stdout silent, and stderr says why', () => {
  const fx = fixture(ALIVE('L008', 1000));
  const r = run(READER, ['--ledger', fx.ledger], fx.ledger);
  assert.strictEqual(r.code, 0, 'exit ' + r.code + ' / ' + r.stderr);
  assert.strictEqual(r.stdout, '', 'printed on a clean chain: ' + JSON.stringify(r.stdout));
  assert.match(r.stderr, /^chain-status: silent — /, 'the silence must be attributable: ' + JSON.stringify(r.stderr));
  fx.cleanup();
});

test('the dead lap reaches the ACTUAL cli, not only line() - the hook reads stdout', () => {
  const fx = fixture(DEAD('L010', 1000));
  // AMENDED BY NAME (D633, fix 5): the chain tail (WORK LEG UNWITNESSED with it) is dropped from the pulse; --full still prints it.
  const r = run(READER, ['--ledger', fx.ledger, '--full'], fx.ledger);
  assert.strictEqual(r.code, 0, 'exit ' + r.code + ' / ' + r.stderr);
  assert.match(r.stdout, /WORK LEG UNWITNESSED/, 'stdout: ' + JSON.stringify(r.stdout));
  fx.cleanup();
});

// ── THE COLLATION CLAIM (pane B, 2026-08-29) ─────────────────────────────────────────────────────
// A store here is a temp dir holding all three files the claim joins — lap.jsonl, board.jsonl and
// letters.json — because the claim is a CONJUNCTION and a fixture that supplies one of them is
// testing something else. Nothing below reads C:\Consonance\data.

const LET = { 'aaaaaaaa-0000-4000-8000-000000000001': 'A', 'bbbbbbbb-0000-4000-8000-000000000002': 'B' };
const DISPATCH = (ts, id) => ({ pane: 'chair', role: 'committee', ts,
  text: 'chair injected (chair: claude-opus-5) -> ' + id.slice(0, 8) + ' [delivered and received]: go' });
const HANDBACK = (ts, letter) => ({ pane: letter, role: 'committee', ts, text: '[pane ' + letter + '] done' });
const WORKING = (at) => ([
  { lap: 'L900', stage: 'open', at: at - 100, initiator: 'human', inquiry: 'x', guess: ['a/b.js'], blind: true, head: null },
  { lap: 'L900', stage: 'chain', at, chain: 'working', holder: 'panes' },
]);

/** lap.jsonl + board.jsonl + letters.json in one temp dir. `board:null` omits the board entirely. */
function store(lapRows, boardRows, opts = {}) {
  const dir = require('./scratch.js').mkdtemp('chain-store-');
  fs.writeFileSync(path.join(dir, 'lap.jsonl'), lapRows.map((r) => JSON.stringify(r)).join('\n') + '\n');
  if (boardRows !== null) {
    fs.writeFileSync(path.join(dir, 'board.jsonl'),
      (opts.rawBoard || boardRows.map((r) => JSON.stringify(r)).join('\n')) + '\n');
  }
  if (opts.letters !== null) {
    fs.writeFileSync(path.join(dir, 'letters.json'), opts.rawLetters || JSON.stringify(opts.lettersMap || LET));
  }
  return { dir, ledger: path.join(dir, 'lap.jsonl'), cleanup: () => fs.rmSync(dir, { recursive: true, force: true }) };
}
const A = 'aaaaaaaa-0000-4000-8000-000000000001';
const B = 'bbbbbbbb-0000-4000-8000-000000000002';

test('BAR 1 — holder=panes and every dispatched pane has posted: the line SAYS SO', () => {
  const s = store(WORKING(1000), [DISPATCH(1100, A), DISPATCH(1200, B), HANDBACK(1300, 'A'), HANDBACK(1400, 'B')]);
  const r = mod().line({ ledger: s.ledger, now: 1400 + 65 * 60000, dirty: 0 });
  assert.match(r.text, /HANDBACKS IN, NOT COLLATED — 2 of 2 \(A,B\), last 65m ago/, r.text);
  s.cleanup();
});

// The round starts at the newest filing before THIS lap's first row. Counted from its newest row, another lap filed in the middle cut off
// the dispatches made before that filing, and the line read all in while those panes still owed.
const CHAINROW = (lap, chain, at, more = {}) => ({ lap, stage: 'chain', chain, holder: chain === 'filed' ? 'none' : 'panes', at, ...more });
const TWO_LAPS = [CHAINROW('L899', 'filed', 500), CHAINROW('L900', 'working', 1000), CHAINROW('L901', 'working', 1250), CHAINROW('L901', 'filed', 1300), CHAINROW('L900', 'working', 1400)];
const C3 = 'cccccccc-0000-4000-8000-000000000003', LET3 = { ...LET, [C3]: 'C' };
test('F13 another lap filed in the middle does not drop the earlier dispatches: the two panes still owe', () => {
  const s = store(TWO_LAPS, [DISPATCH(1100, A), DISPATCH(1200, B), DISPATCH(1450, C3), HANDBACK(1500, 'C')], { lettersMap: LET3 });
  const r = mod().line({ ledger: s.ledger, now: 1600, dirty: 0 });
  assert.match(r.text, /handbacks 1 of 3 \(owing A,B\)/, r.text);
  const o = mod().owedVisit({ ledger: s.ledger, now: 1600 });
  assert.deepStrictEqual([o.state, o.owing], ['owing', ['A', 'B']], 'the keep-warm visit reads the same round');
  s.cleanup();
});
test('F13 a dispatch from before the lap opened is still the earlier round\'s', () => {
  const s = store(TWO_LAPS, [DISPATCH(400, B), DISPATCH(1100, A), HANDBACK(1500, 'A')], { lettersMap: LET3 });
  assert.match(mod().line({ ledger: s.ledger, now: 1600, dirty: 0 }).text, /HANDBACKS IN, NOT COLLATED — 1 of 1 \(A\)/);
  s.cleanup();
});

test('BAR 2 — one pane has not posted: SILENT on the claim, and it names who is owed', () => {
  const s = store(WORKING(1000), [DISPATCH(1100, A), DISPATCH(1200, B), HANDBACK(1300, 'A')]);
  const r = mod().line({ ledger: s.ledger, now: 9e6, dirty: 0 });
  assert.ok(!/HANDBACKS IN/.test(r.text), 'fired with a pane still owing: ' + r.text);
  assert.match(r.text, /handbacks 1 of 2 \(owing B\)/, r.text);
  s.cleanup();
});

test('BAR 2b — a hand-back that PREDATES the dispatch does not count: it answered an older brief', () => {
  const s = store(WORKING(1000), [HANDBACK(1050, 'A'), DISPATCH(1100, A)]);
  const r = mod().line({ ledger: s.ledger, now: 9e6, dirty: 0 });
  assert.match(r.text, /handbacks 0 of 1 \(owing A\)/, r.text);
  s.cleanup();
});

test('BAR 3 — holder=chair is silent on the claim no matter how long every pane has been quiet', () => {
  const rows = [...WORKING(1000), { lap: 'L900', stage: 'chain', at: 2000, chain: 'return-leg', holder: 'chair' }];
  const s = store(rows, [DISPATCH(1100, A), DISPATCH(1200, B), HANDBACK(1300, 'A'), HANDBACK(1400, 'B')]);
  const r = mod().line({ ledger: s.ledger, now: 1400 + 99 * 3600000, dirty: 0 });
  assert.ok(!/HANDBACKS IN|handbacks |collation /.test(r.text), 'the claim leaked onto a chair line: ' + r.text);
  s.cleanup();
});

test('BAR 3b — holder=librarian is silent too, on the identical board', () => {
  const rows = [...WORKING(1000), { lap: 'L900', stage: 'chain', at: 2000, chain: 'return-leg', holder: 'librarian' }];
  const s = store(rows, [DISPATCH(1100, A), HANDBACK(1300, 'A')]);
  const r = mod().line({ ledger: s.ledger, now: 9e6, dirty: 0 });
  assert.ok(!/HANDBACKS IN|handbacks |collation /.test(r.text), r.text);
  s.cleanup();
});

// ── THE TRAP: silent-on-unreadable is the false-green class ───────────────────────────────────────

test('THE TRAP — an UNPARSEABLE board says UNKNOWN, never silent', () => {
  const s = store(WORKING(1000), [], { rawBoard: '{not json' });
  const r = mod().line({ ledger: s.ledger, now: 9e6, dirty: 0 });
  // The first draft SKIPPED unparseable lines, which emptied the round, which read as 'n/a', which
  // printed silence — a damaged source reporting as nothing-to-say. Counted, and loud.
  assert.ok(r.text.includes('collation UNKNOWN — 1 board line(s) unreadable'), r.text);
  assert.ok(!/HANDBACKS IN/.test(r.text), 'a garbage board produced an all-in claim: ' + r.text);
  s.cleanup();
});

// ── THE FUSED LINE (2026-09-01, P-BOARD-LINE) ────────────────────────────────────────────────────
// board_push appends with `writeln!` on an unbuffered File: row and '\n' are two syscalls, and two
// writer threads interleave as A · B\n · \n. Measured on the live board: 30 of 152,806 lines, each
// exactly two complete rows from two panes, each followed by a stray empty line. One sat inside the
// 8 MB tail and held `collation UNKNOWN` for a day. The fixtures below reproduce that byte shape —
// `}{` with no newline, then the orphan newline — rather than an idealised one.
const FUSE = (...rows) => rows.map((r) => JSON.stringify(r)).join('') + '\n';

test('FUSED — the live shape (two rows glued `}{`, stray newline after) is RECOVERED, not UNKNOWN', () => {
  const raw = JSON.stringify(DISPATCH(1100, A)) + '\n' + FUSE(HANDBACK(1300, 'A'), { pane: 'x', role: 'user', text: 'replayed', ts: 900 });
  const s = store(WORKING(1000), [], { rawBoard: raw });
  const r = mod().line({ ledger: s.ledger, now: 1300 + 5 * 60000, dirty: 0 });
  assert.ok(!/collation UNKNOWN/.test(r.text), 'a recoverable line collapsed the state: ' + r.text);
  assert.match(r.text, /HANDBACKS IN, NOT COLLATED — 1 of 1 \(A\)/, 'the hand-back inside the fused line was not seen: ' + r.text);
  s.cleanup();
});

test('FUSED — the count PRINTS, so the write defect stays visible from the line everyone reads', () => {
  const raw = JSON.stringify(DISPATCH(1100, A)) + '\n' + FUSE(HANDBACK(1300, 'A'), { pane: 'x', role: 'user', text: 'replayed', ts: 900 });
  const s = store(WORKING(1000), [], { rawBoard: raw });
  const r = mod().line({ ledger: s.ledger, now: 1300 + 5 * 60000, dirty: 0 });
  assert.match(r.text, /1 board line\(s\) fused, rows recovered/, 'a repaired line hid the defect it repaired: ' + r.text);
  s.cleanup();
});

test('FUSED — THE GUARD SURVIVES: a DISPATCH hidden inside a fused line is counted, and the pane is owed', () => {
  // The lenient repair — skip the line you cannot parse — reads this board as 1 of 1 all-in.
  // B was dispatched inside the torn write and never answered; the honest line says so.
  const raw = [JSON.stringify(DISPATCH(1100, A)), JSON.stringify(HANDBACK(1300, 'A'))].join('\n') + '\n'
    + FUSE({ pane: 'x', role: 'user', text: 'replayed', ts: 900 }, DISPATCH(1200, B));
  const s = store(WORKING(1000), [], { rawBoard: raw });
  const r = mod().line({ ledger: s.ledger, now: 1300 + 5 * 60000, dirty: 0 });
  assert.match(r.text, /handbacks 1 of 2 \(owing B\)/, 'the dispatch inside the fused line was dropped: ' + r.text);
  assert.ok(!/HANDBACKS IN/.test(r.text), 'FALSE ALL-IN over a dispatch the reader could have seen: ' + r.text);
  s.cleanup();
});

test('FUSED — THE OTHER DIRECTION: `}{` clothing on a line that does NOT decompose is still UNKNOWN', () => {
  const s = store(WORKING(1000), [], { rawBoard: JSON.stringify(DISPATCH(1100, A)) + '\n{"a":1}{broken\n' });
  const r = mod().line({ ledger: s.ledger, now: 9e6, dirty: 0 });
  assert.ok(r.text.includes('collation UNKNOWN — 1 board line(s) unreadable'), 'salvage guessed on a half-readable line: ' + r.text);
  assert.ok(!/HANDBACKS IN|handbacks \d/.test(r.text), 'a state was claimed over an unreadable row: ' + r.text);
  s.cleanup();
});

test('FUSED — the split happens at the boundary that PARSES, not at the first `}{` in the bytes', () => {
  // A row whose text contains the two characters is not cut open at them.
  const first = { pane: 'x', role: 'user', text: 'a }{ b', ts: 1 };
  const second = { pane: 'y', role: 'assistant', text: 'c', ts: 2 };
  const p = mod().parseBoardLine(JSON.stringify(first) + JSON.stringify(second));
  assert.ok(p && p.fused, 'a two-row line did not read as fused: ' + JSON.stringify(p));
  assert.deepStrictEqual(p.rows, [first, second]);
});

test('FUSED — an ordinary single row is untouched: not fused, and the line does not mention it', () => {
  const s = store(WORKING(1000), [DISPATCH(1100, A), HANDBACK(1300, 'A')]);
  const r = mod().line({ ledger: s.ledger, now: 1300 + 5 * 60000, dirty: 0 });
  assert.ok(!/fused/.test(r.text), 'a clean board printed a fused count: ' + r.text);
  s.cleanup();
});

// ── THE DEADLOCK (2026-09-01, P3d — the pane→librarian edge) ─────────────────────────────────────
// The librarian is the seat that collates hand-backs. A chair ring to it (a chair_inject to the
// librarian's session) was counted as a dispatch creating a hand-back obligation, so the counter
// waited for the librarian while the librarian waited for the counter to say the panes were in.
// Live on 2026-09-01: `handbacks 1 of 3 (owing B,M)` with M the librarian's letter.
const LIB = '0c0c0c0b-0000-4000-8000-00000000115b';   // main.rs LIBRARIAN_SID
const LET_WITH_LIB = Object.assign({ [LIB]: 'M' }, LET);
const CALL_LIB = (ts, letter, receipt = 'Received') => ({ pane: 'chair', role: 'committee', ts,
  text: 'call_librarian ' + letter + ' -> LIB [' + receipt + ']: "handback at exo_memory/handback/x.md"' });

test('THE DEADLOCK — a chair ring to the LIBRARIAN is a wake, not a dispatch: the counter still completes', () => {
  const s = store(WORKING(1000), [DISPATCH(1100, A), DISPATCH(1200, LIB), HANDBACK(1300, 'A')], { lettersMap: LET_WITH_LIB });
  const r = mod().line({ ledger: s.ledger, now: 1300 + 5 * 60000, dirty: 0 });
  assert.match(r.text, /HANDBACKS IN, NOT COLLATED — 1 of 1 \(A\)/, 'the librarian was counted as owing a hand-back: ' + r.text);
  s.cleanup();
});

test('THE DEADLOCK — the exclusion is by SEAT, not by silence: a pane that has not posted is still owed', () => {
  // The mutation the fix must not admit: excluding the librarian must not widen into excluding
  // anyone quiet. B was dispatched and has said nothing; the line names it.
  const s = store(WORKING(1000), [DISPATCH(1100, A), DISPATCH(1150, B), DISPATCH(1200, LIB), HANDBACK(1300, 'A')], { lettersMap: LET_WITH_LIB });
  const r = mod().line({ ledger: s.ledger, now: 1300 + 5 * 60000, dirty: 0 });
  assert.match(r.text, /handbacks 1 of 2 \(owing B\)/, r.text);
  s.cleanup();
});

test('THE NEW ROUTE — a pane\'s `call_librarian` audit row IS its hand-back', () => {
  // No board post from A at all: the hand-back went pane -> librarian by the edge, and the app's
  // audit row is the only trace on the board. It is written by pane `chair`, which the old reader
  // skipped wholesale — so without the new match this reads `owing A`.
  const s = store(WORKING(1000), [DISPATCH(1100, A), CALL_LIB(1300, 'A')], { lettersMap: LET_WITH_LIB });
  const r = mod().line({ ledger: s.ledger, now: 1300 + 5 * 60000, dirty: 0 });
  assert.match(r.text, /HANDBACKS IN, NOT COLLATED — 1 of 1 \(A\)/, 'the edge\'s own audit row was not read as a hand-back: ' + r.text);
  s.cleanup();
});

// THE GRAPH ROUTE: a pane hands back by `hand_on`, and the app logs it as a chair row (graph.rs, the `accepted` audit). Its
// shape is copied from the app's format string: `hand_on <letter>: lap <lap> <from>→<to> accepted; ...`.
const HAND_ON = (ts, letter, tail = 'accepted; a sink, its land gates running') => ({ pane: 'chair', role: 'committee', ts,
  text: 'hand_on ' + letter + ': lap L900 drivetest→Harmonia ' + tail });

test('THE GRAPH ROUTE — an inject, then the pane\'s `hand_on … accepted`, reads all-in', () => {
  const s = store(WORKING(1000), [DISPATCH(1100, A), HAND_ON(1300, 'A')]);
  const r = mod().line({ ledger: s.ledger, now: 1300 + 5 * 60000, dirty: 0 });
  assert.match(r.text, /HANDBACKS IN, NOT COLLATED — 1 of 1 \(A\)/, 'an accepted hand_on was not read as a hand-back: ' + r.text);
  s.cleanup();
});

test('THE GRAPH ROUTE — a fan-out\'s accepted `hand_on` (its `to` is a list) reads as the hand-back', () => {
  const s = store(WORKING(1000), [DISPATCH(1100, A),
    { pane: 'chair', role: 'committee', ts: 1300, text: 'hand_on A: lap L900 tips→briefs, mapform, carry accepted; gates running' }]);
  const r = mod().line({ ledger: s.ledger, now: 1300 + 5 * 60000, dirty: 0 });
  assert.match(r.text, /HANDBACKS IN, NOT COLLATED — 1 of 1 \(A\)/, 'a fan-out hand_on was not read: ' + r.text);
  s.cleanup();
});

test('THE GRAPH ROUTE — a refused `hand_on` is not a hand-back', () => {
  const s = store(WORKING(1000), [DISPATCH(1100, A),
    { pane: 'chair', role: 'committee', ts: 1300, text: 'hand_on A REFUSED — the hand-back has no VERDICT line' }]);
  const r = mod().line({ ledger: s.ledger, now: 1300 + 5 * 60000, dirty: 0 });
  assert.match(r.text, /handbacks 0 of 1 \(owing A\)/, 'a refused hand_on was counted: ' + r.text);
  s.cleanup();
});

// L295 (B's trace, exo_memory/loop/stall_trace_work_turn_2026-12-05.md): a ring QUEUED behind a busy librarian left only the
// QUEUED and DELIVERED rows, which do not name the sender, so the pulse listed the pane as owing and D628 sent it a work turn.
// main.rs's drain now writes the counted row on delivery (`counted_ring_row(letter, "DeliveredFromQueue", label)`).
const QUEUED_AT_LIB = (ts) => ({ pane: 'chair', role: 'committee', ts, text: 'QUEUED -> 0c0c0c0b (1 waiting, stamp=working): exo_memory/handback/x.md' });
const DRAINED_AT_LIB = (ts) => ({ pane: 'chair', role: 'committee', ts, text: 'DELIVERED -> 0c0c0c0b [stamp=ready] [submitted]: exo_memory/handback/x.md' });

test('L295 — a ring held while the librarian is busy left the pane OWING (the defect, as the board read before the fix)', () => {
  const s = store(WORKING(1000), [DISPATCH(1100, A), QUEUED_AT_LIB(1300), DRAINED_AT_LIB(1400)], { lettersMap: LET_WITH_LIB });
  const r = mod().line({ ledger: s.ledger, now: 1400 + 5 * 60000, dirty: 0 });
  assert.match(r.text, /handbacks 0 of 1 \(owing A\)/, r.text);
  s.cleanup();
});

test('L295 — a ring held while the librarian is busy is counted once, on delivery, and the pane is no longer owing', () => {
  const s = store(WORKING(1000), [DISPATCH(1100, A), QUEUED_AT_LIB(1300), DRAINED_AT_LIB(1400), CALL_LIB(1400, 'A', 'DeliveredFromQueue')], { lettersMap: LET_WITH_LIB });
  const r = mod().line({ ledger: s.ledger, now: 1400 + 5 * 60000, dirty: 0 });
  assert.match(r.text, /HANDBACKS IN, NOT COLLATED — 1 of 1 \(A\)/, 'the drained ring was not read as A\'s hand-back: ' + r.text);
  s.cleanup();
});

// D746 (gap 8): the end ring goes to Harmonia, the lander, and its row now says so: `landing-ring <L> -> Harmonia [<receipt>]`.
const LANDING = (ts, letter, receipt = 'Received') => ({ pane: 'chair', role: 'committee', ts,
  text: 'landing-ring ' + letter + ' -> Harmonia [' + receipt + ']: "handback at exo_memory/handback/x.md"' });

test('D746 — the landing ring row (`landing-ring <L> -> Harmonia`) is the letter\'s hand-back', () => {
  const s = store(WORKING(1000), [DISPATCH(1100, A), LANDING(1300, 'A')], { lettersMap: LET_WITH_LIB });
  const r = mod().line({ ledger: s.ledger, now: 1300 + 5 * 60000, dirty: 0 });
  assert.match(r.text, /HANDBACKS IN, NOT COLLATED — 1 of 1 \(A\)/, 'the landing ring was not read as A\'s hand-back: ' + r.text);
  s.cleanup();
});

test('D746 — the old `call_librarian <L> -> LIB` row and the new landing-ring row both still read, side by side', () => {
  const s = store(WORKING(1000), [DISPATCH(1100, A), DISPATCH(1150, B), CALL_LIB(1300, 'A'), LANDING(1350, 'B', 'DeliveredFromQueue')], { lettersMap: LET_WITH_LIB });
  const r = mod().line({ ledger: s.ledger, now: 1350 + 5 * 60000, dirty: 0 });
  assert.match(r.text, /HANDBACKS IN, NOT COLLATED — 2 of 2 \(A, ?B\)/, r.text);
  s.cleanup();
});

test('D746 — a landing-ring row from an unknown sender shape is not a hand-back (lowercase letter, wrong receiver)', () => {
  const s = store(WORKING(1000), [DISPATCH(1100, A),
    { pane: 'chair', role: 'committee', ts: 1300, text: 'landing-ring a -> Harmonia [Received]: "x"' },
    { pane: 'chair', role: 'committee', ts: 1310, text: 'landing-ring A -> LIB [Received]: "x"' }], { lettersMap: LET_WITH_LIB });
  const r = mod().line({ ledger: s.ledger, now: 1310 + 5 * 60000, dirty: 0 });
  assert.match(r.text, /handbacks 0 of 1 \(owing A\)/, r.text);
  s.cleanup();
});

test('THE NEW ROUTE — a call that PREDATES the dispatch answered an older brief and does not count', () => {
  const s = store(WORKING(1000), [CALL_LIB(1050, 'A'), DISPATCH(1100, A)], { lettersMap: LET_WITH_LIB });
  const r = mod().line({ ledger: s.ledger, now: 1100 + 5 * 60000, dirty: 0 });
  assert.match(r.text, /handbacks 0 of 1 \(owing A\)/, r.text);
  s.cleanup();
});

test('THE NEW ROUTE — a REFUSED call is not a hand-back', () => {
  // The refusal line the gate writes has a different shape on purpose; it must not satisfy the join.
  const refused = { pane: 'chair', role: 'committee', ts: 1300,
    text: 'call_librarian REFUSED — mount A (seat committee) has no address row for call_librarian' };
  const s = store(WORKING(1000), [DISPATCH(1100, A), refused], { lettersMap: LET_WITH_LIB });
  const r = mod().line({ ledger: s.ledger, now: 1300 + 5 * 60000, dirty: 0 });
  assert.match(r.text, /handbacks 0 of 1 \(owing A\)/, 'a refused call satisfied the hand-back join: ' + r.text);
  s.cleanup();
});

test('THE TRAP — an unreadable letters.json says UNKNOWN, and the line carries it', () => {
  const s = store(WORKING(1000), [DISPATCH(1100, A), HANDBACK(1300, 'A')], { rawLetters: '{oops' });
  const r = mod().line({ ledger: s.ledger, now: 9e6, dirty: 0 });
  assert.match(r.text, /collation UNKNOWN — letters\.json unreadable/, r.text);
  s.cleanup();
});

test('THE TRAP — a dispatch to a pane with NO letter is UNKNOWN, not a smaller round', () => {
  // The false-green shape: drop the pane you cannot name, and the remaining round is "all in".
  const s = store(WORKING(1000), [DISPATCH(1100, A), DISPATCH(1200, 'cccccccc-0000-4000-8000-000000000003'), HANDBACK(1300, 'A')]);
  const r = mod().line({ ledger: s.ledger, now: 9e6, dirty: 0 });
  assert.match(r.text, /collation UNKNOWN — 1 dispatch target\(s\) unresolved/, r.text);
  assert.ok(!/HANDBACKS IN/.test(r.text), r.text);
  s.cleanup();
});

test('THE TRAP — an AMBIGUOUS id prefix resolves to nothing rather than to a guess', () => {
  const two = { 'abcdef00-0000-4000-8000-000000000001': 'A', 'abcdef00-0000-4000-8000-000000000002': 'B' };
  assert.strictEqual(mod().toLetter('abcdef00', two), null, 'a prefix matching two panes was guessed');
  assert.strictEqual(mod().toLetter('abcdef00-0000-4000-8000-000000000002', two), 'B');
  s_cleanup_noop();
});
function s_cleanup_noop() {}

test('THE TRAP — a byte tail that does not reach the anchor is UNKNOWN, not "nobody owes"', () => {
  // The anchor is the previous `filed` row. A tail whose oldest committee row is NEWER than the
  // anchor could be missing a dispatch, so the round could be short and a short round reads all-in.
  const c = mod().collation({
    now: 9e6, anchor: 1000,
    boardLines: [JSON.stringify(HANDBACK(5000, 'A'))], boardTruncated: true,
    lettersMap: LET, board: 'x', letters: 'y',
  });
  assert.strictEqual(c.state, 'unknown', JSON.stringify(c));
  assert.match(c.why, /did not reach the anchor/);
});

test('the anchor scopes the round: a dispatch from BEFORE the last `filed` row is not this cycle', () => {
  const rows = [
    { lap: 'L899', stage: 'open', at: 100, initiator: 'human', inquiry: 'x', guess: ['a/b.js'], blind: true, head: null },
    { lap: 'L899', stage: 'chain', at: 900, chain: 'filed', holder: 'chair' },
    ...WORKING(1000),
  ];
  // B was dispatched in the PREVIOUS cycle and never answered. Without the anchor it would owe
  // forever and this claim would be permanently mute — the measured failure over 206 dispatches.
  const s = store(rows, [DISPATCH(500, B), DISPATCH(1100, A), HANDBACK(1300, 'A')]);
  const r = mod().line({ ledger: s.ledger, now: 1300 + 5 * 60000, dirty: 0 });
  assert.match(r.text, /HANDBACKS IN, NOT COLLATED — 1 of 1 \(A\)/, r.text);
  s.cleanup();
});

test('a store with NO board.jsonl is not a room running a committee: n/a and silent', () => {
  // The applicability cut, and the reason it exists: the first version of this joined a temp-dir
  // fixture against the live 185 MB board. Around's byte-identical test caught it on run one.
  const s = store(WORKING(1000), null);
  const r = mod().line({ ledger: s.ledger, now: 9e6, dirty: 0 });
  assert.ok(!/collation|handbacks/.test(r.text), r.text);
  s.cleanup();
});

test('the chair\'s own board traffic is not a hand-back', () => {
  const s = store(WORKING(1000), [DISPATCH(1100, A), { pane: 'chair', role: 'committee', ts: 1500, text: 'call_chair -> Main [Received]: "x"' }]);
  const r = mod().line({ ledger: s.ledger, now: 9e6, dirty: 0 });
  assert.match(r.text, /handbacks 0 of 1 \(owing A\)/, 'a chair row was counted as a pane hand-back: ' + r.text);
  s.cleanup();
});

test('a delivery-UNCONFIRMED dispatch is counted and said, not silently treated as delivered', () => {
  const bad = { pane: 'chair', role: 'committee', ts: 1100,
    text: 'chair injected (chair: x) -> ' + A.slice(0, 8) + " [WRITTEN BUT UNCONFIRMED — no render in the pane's capture within 1800ms]: go" };
  const s = store(WORKING(1000), [bad, HANDBACK(1300, 'A')]);
  const r = mod().line({ ledger: s.ledger, now: 1300 + 3 * 60000, dirty: 0 });
  assert.match(r.text, /1 dispatch\(es\) delivery-unconfirmed/, r.text);
  s.cleanup();
});

test('THE UNIVERSE rides the claim: N of M and the round are printed, never left to the reader', () => {
  const s = store(WORKING(1000), [DISPATCH(1100, A), DISPATCH(1200, B), HANDBACK(1300, 'A'), HANDBACK(1400, 'B')]);
  const r = mod().line({ ledger: s.ledger, now: 1400 + 60000, dirty: 0 });
  assert.match(r.text, /2 of 2/, 'the denominator is missing: ' + r.text);
  assert.match(r.text, /\(A,B\)/, 'the round is not named: ' + r.text);
  s.cleanup();
});

test('MUTATION — remove one hand-back row and the fired claim goes silent', () => {
  const full = [DISPATCH(1100, A), DISPATCH(1200, B), HANDBACK(1300, 'A'), HANDBACK(1400, 'B')];
  const s1 = store(WORKING(1000), full);
  assert.match(mod().line({ ledger: s1.ledger, now: 9e6, dirty: 0 }).text, /HANDBACKS IN/);
  s1.cleanup();
  const s2 = store(WORKING(1000), full.slice(0, 3));
  const r = mod().line({ ledger: s2.ledger, now: 9e6, dirty: 0 });
  assert.ok(!/HANDBACKS IN/.test(r.text), 'the claim survived deleting the evidence for it: ' + r.text);
  s2.cleanup();
});

// ── THE BLIND GATE — pane E's attack §2b, the one item it said not to ship without ────────────────
// The claim carries cross-pane state onto a line printed in every seat. blind.js exists to mute that
// traffic; reading board.jsonl directly routes around it unless the gate is here.

test('BLIND — an active window withholds the claim and DECLARES the mute', () => {
  const s = store(WORKING(1000), [DISPATCH(1100, A), HANDBACK(1300, 'A')]);
  fs.writeFileSync(path.join(s.dir, 'blind.lock'),
    JSON.stringify({ until: new Date(Date.now() + 3600000).toISOString(), why: 'run', by: 'chair' }));
  const r = mod().line({ ledger: s.ledger, now: 9e6, dirty: 0 });
  assert.ok(!/HANDBACKS IN/.test(r.text), 'cross-pane state leaked through a blind window: ' + r.text);
  assert.match(r.text, /collation UNKNOWN — blind window/, r.text);
  s.cleanup();
});

test('BLIND — an UNREADABLE marker fails CLOSED, per blind.js decision 3', () => {
  const s = store(WORKING(1000), [DISPATCH(1100, A), HANDBACK(1300, 'A')]);
  fs.writeFileSync(path.join(s.dir, 'blind.lock'), '{ this is not json');
  const r = mod().line({ ledger: s.ledger, now: 9e6, dirty: 0 });
  assert.match(r.text, /collation UNKNOWN — blind window/, 'an unreadable marker did not mute: ' + r.text);
  s.cleanup();
});

test('BLIND — an EXPIRED marker does not mute: fail-closed is not fail-forever', () => {
  const s = store(WORKING(1000), [DISPATCH(1100, A), HANDBACK(1300, 'A')]);
  fs.writeFileSync(path.join(s.dir, 'blind.lock'),
    JSON.stringify({ until: new Date(Date.now() - 3600000).toISOString(), why: 'over', by: 'chair' }));
  const r = mod().line({ ledger: s.ledger, now: 1300 + 60000, dirty: 0 });
  assert.match(r.text, /HANDBACKS IN, NOT COLLATED/, 'an expired window kept the claim muted: ' + r.text);
  s.cleanup();
});

test('BLIND — the marker is read from the STORE, never from the live machine', () => {
  // The same defect Around's byte-identical test caught in the first draft, one file over: a
  // fixture must not consult C:\Consonance\data for anything, the blind window included.
  const s = store(WORKING(1000), [DISPATCH(1100, A), HANDBACK(1300, 'A')]);
  let asked = null;
  const c = mod().collation({
    now: 9e6, anchor: 0, board: path.join(s.dir, 'board.jsonl'), letters: path.join(s.dir, 'letters.json'),
    blindState: (p) => { asked = p; return { blind: false, reason: 'no-lock' }; },
  });
  assert.strictEqual(asked, path.join(s.dir, 'blind.lock'), 'the gate consulted ' + asked);
  assert.strictEqual(c.state, 'all-in');
  s.cleanup();
});

test('COVERAGE, stated: this claim cannot fire on a lap whose holder never reached panes', () => {
  // Pane E's §1. L010 and L011 died at MAP with holder=chair; only L013 is this clause's case. A
  // hand-back saying "this closes the failure I committed three times" is wrong by two-thirds.
  const rows = [
    { lap: 'L010', stage: 'open', at: 900, initiator: 'human', inquiry: 'x', guess: ['a/b.js'], blind: true, head: null },
    { lap: 'L010', stage: 'chain', at: 1000, chain: 'dispatched', holder: 'librarian' },
    { lap: 'L010', stage: 'chain', at: 1100, chain: 'map', holder: 'chair' },
  ];
  const s = store(rows, [DISPATCH(1200, A), HANDBACK(1300, 'A')]);
  const r = mod().line({ ledger: s.ledger, now: 9e6, dirty: 0 });
  assert.ok(!/HANDBACKS IN|handbacks |collation /.test(r.text),
    'the claim fired on a lap that never dispatched anyone: ' + r.text);
  s.cleanup();
});

/* ── CLAUSE 3: UNDELIVERED, and the timer that was asked for and not built (pane B, 2026-09-09) ──
 *
 * THE PACKET ASKED FOR `RETURN-LEG · holder chair · idle > 10 min · dirty tree => STALLED-AT-CHAIR`
 * and gave permission to refuse if idle could not be told from working. It cannot, and the file
 * header carries the measurement of tonight that refuses it. What is tested here is what was built
 * instead: the EVENT that was already on the board while the chair waited — a hand-back whose
 * delivery bounced — and the one subset of the dirty count that can be named.
 *
 * The first two tests are the red-first pair: the same return leg, with and without the event.
 * A duration alone must still print no verdict, because that is the axis this file has refuted
 * three times now and the refusal has to be enforced by something other than a comment.
 */

const RETURN_LEG = (at) => ([
  { lap: 'L949', stage: 'open', at: at - 100, initiator: 'human', inquiry: 'x', guess: ['a/b.js'], blind: true, head: null },
  { lap: 'L949', stage: 'chain', at, chain: 'return-leg', holder: 'chair' },
]);
// The row the control plane wrote at 07:12:39 tonight, in its own words.
const REFUSED_OOT = (ts, letter) => ({
  pane: 'chair', role: 'committee', ts,
  text: 'call_librarian REFUSED OUT OF TURN — mount ' + letter + ' tried to speak while NO open lap'
    + ' is held by panes; open laps are held by ["chair"] (newest: lap L048, holder chair).',
});
const HANDBACKS_ON_DISK = ['p-live-host_2026-09-09.md', 'p-state-set_2026-09-09.md'];

test('TONIGHT, REPRODUCED — the return leg carries the bounce and names what is sitting', () => {
  // 06:54:16 return leg opens, holder chair. 07:12:39 A's ring bounces. Two hand-backs untracked.
  const s = store(RETURN_LEG(1000), [DISPATCH(1100, A), REFUSED_OOT(2000, 'A')], { lettersMap: LET_WITH_LIB });
  const r = mod().line({
    ledger: s.ledger, now: 2000 + 15 * 60000, dirty: 21, handbacks: HANDBACKS_ON_DISK,
  });
  assert.match(r.text, /UNDELIVERED A \(refused 15m ago\)/, r.text);
  assert.match(r.text, /dirty 21 repo-wide \(2 hand-backs uncommitted: p-live-host_2026-09-09\.md, p-state-set_2026-09-09\.md\)/, r.text);
  assert.match(r.text, /holder chair/, 'the head must be unchanged');
  s.cleanup();
});

test('RED FIRST — the same leg, the same duration, no bounce: no verdict at all', () => {
  // This is the state a 10-minute idle timer would have fired on tonight between 06:56 and 07:12,
  // when the chair was correctly waiting for a pane it had rung. Nothing here may speak.
  const s = store(RETURN_LEG(1000), [DISPATCH(1100, A)], { lettersMap: LET_WITH_LIB });
  const r = mod().line({ ledger: s.ledger, now: 1000 + 29 * 60000, dirty: 21, handbacks: [] });
  assert.doesNotMatch(r.text, /UNDELIVERED/, r.text);
  assert.doesNotMatch(r.text, /STALL/i, 'no verdict on a duration: ' + r.text);
  assert.match(r.text, /holder chair · dirty 21 repo-wide · 29m/, r.text);
  s.cleanup();
});

test('a bounce CLEARED by a later delivery is not printed', () => {
  // The obligation is opened by an app-written row and closed by one. Drop the clear check and this
  // clause becomes a permanent accusation about a pane that got through on the second try.
  const s = store(RETURN_LEG(1000),
    [DISPATCH(1100, A), REFUSED_OOT(2000, 'A'), CALL_LIB(3000, 'A')], { lettersMap: LET_WITH_LIB });
  const r = mod().line({ ledger: s.ledger, now: 4000, dirty: 0, handbacks: [] });
  assert.doesNotMatch(r.text, /UNDELIVERED/, r.text);
  s.cleanup();
});

test('a delivery BEFORE the bounce does not clear it', () => {
  // A's first hand-back landed at 06:39 and its FOLLOW-UP bounced at 07:12. Ordering is the whole
  // join: the earlier success must not answer for the later refusal.
  const s = store(RETURN_LEG(1000),
    [DISPATCH(1100, A), CALL_LIB(1500, 'A'), REFUSED_OOT(2000, 'A')], { lettersMap: LET_WITH_LIB });
  const r = mod().line({ ledger: s.ledger, now: 2000 + 60000, dirty: 0, handbacks: [] });
  assert.match(r.text, /UNDELIVERED A/, r.text);
  s.cleanup();
});

test('the clause rides EVERY holder — a bounce under holder=panes is a bounce', () => {
  // The collation claim is gated to holder=panes so it does not ride lines where its question is
  // meaningless. This one is not gated, and must not become gated: tonight's bounce happened under
  // holder=chair, which is exactly why the existing board scan never ran.
  const s = store(WORKING(1000), [DISPATCH(1100, A), REFUSED_OOT(2000, 'A')], { lettersMap: LET_WITH_LIB });
  const r = mod().line({ ledger: s.ledger, now: 2000 + 60000, dirty: 0, handbacks: [] });
  assert.match(r.text, /UNDELIVERED A/, r.text);
  assert.match(r.text, /handbacks 0 of 1 \(owing A\)/, 'the collation claim still speaks in its own state');
  s.cleanup();
});

test('the collation segments stay gated: a holder=chair line gains clause 3 and nothing else', () => {
  const s = store(RETURN_LEG(1000), [DISPATCH(1100, A), REFUSED_OOT(2000, 'A')], { lettersMap: LET_WITH_LIB });
  const r = mod().line({ ledger: s.ledger, now: 3000, dirty: 0, handbacks: [] });
  assert.doesNotMatch(r.text, /handbacks \d+ of \d+/, 'the collation question is meaningless here: ' + r.text);
  assert.doesNotMatch(r.text, /HANDBACKS IN/, r.text);
  assert.match(r.text, /UNDELIVERED A/, r.text);
  s.cleanup();
});

test('a bounce from BEFORE the anchor is not resurrected', () => {
  // Self-limiting on the same anchor the collation claim uses: the previous `filed` row. Without it
  // a single old refusal would print forever, which is how an alarm stops being read.
  const rows = [
    { lap: 'L948', stage: 'chain', at: 500, chain: 'filed', holder: 'none' },
    ...RETURN_LEG(1000),
  ];
  const s = store(rows, [DISPATCH(1100, A), REFUSED_OOT(400, 'A')], { lettersMap: LET_WITH_LIB });
  const r = mod().line({ ledger: s.ledger, now: 3000, dirty: 0, handbacks: [] });
  assert.doesNotMatch(r.text, /UNDELIVERED/, r.text);
  s.cleanup();
});

test('a refusal naming a mount that resolves to no letter is COUNTED, never dropped', () => {
  const s = store(RETURN_LEG(1000), [DISPATCH(1100, A), REFUSED_OOT(2000, 'zzzzzzzz')], { lettersMap: LET_WITH_LIB });
  const r = mod().line({ ledger: s.ledger, now: 3000, dirty: 0, handbacks: [] });
  assert.match(r.text, /1 refusal\(s\) UNRESOLVED to a letter/, r.text);
  s.cleanup();
});

test('an unreadable board says delivery UNKNOWN on a line where collation cannot speak', () => {
  // Never silent on an unreadable source. Under holder=chair the `collation UNKNOWN` segment does
  // not print, so without this the same silence would mean "nothing bounced".
  const s = store(RETURN_LEG(1000), [], { rawLetters: '{oops' });
  const r = mod().line({ ledger: s.ledger, now: 3000, dirty: 0, handbacks: [] });
  assert.match(r.text, /delivery UNKNOWN — letters\.json unreadable/, r.text);
  s.cleanup();
});

/* ── THE DIRTY COUNT, ATTRIBUTED FOR THE ONE CLASS THAT CAN BE ──────────────────────────────── */

test('an unreadable tree claims NO hand-backs — `dirty ?` never carries a list', () => {
  const s = store(RETURN_LEG(1000), [DISPATCH(1100, A)], { lettersMap: LET_WITH_LIB });
  const r = mod().line({ ledger: s.ledger, now: 3000, dirty: null, handbacks: [] });
  assert.match(r.text, /dirty \? repo-wide/, r.text);
  assert.doesNotMatch(r.text, /uncommitted/, 'an unreadable tree must not report a clean one: ' + r.text);
  s.cleanup();
});

test('tree() names an UNTRACKED hand-back and not a committed one', () => {
  // Against a real repository, because the property is about what git considers untracked and a
  // mock of git would only prove the mock.
  const { execFileSync } = require('node:child_process');
  const dir = require('./scratch.js').mkdtemp('chain-tree-');
  const git = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8' });
  git('init', '-q');
  git('config', 'user.email', 'test@example.invalid');
  git('config', 'user.name', 'test');
  fs.mkdirSync(path.join(dir, 'exo_memory', 'handback'), { recursive: true });
  const landed = path.join(dir, 'exo_memory', 'handback', 'p-landed.md');
  const sitting = path.join(dir, 'exo_memory', 'handback', 'p-sitting.md');
  fs.writeFileSync(landed, 'filed and committed\n');
  git('add', 'exo_memory/handback/p-landed.md');
  git('commit', '-q', '-m', 'landed');
  fs.writeFileSync(sitting, 'filed and not committed\n');
  fs.writeFileSync(path.join(dir, 'elsewhere.txt'), 'not a hand-back\n');

  const t = mod().tree(dir);
  assert.deepStrictEqual(t.handbacks, ['p-sitting.md'], 'only the untracked hand-back');
  assert.strictEqual(t.dirty, 2, 'the repo-wide count still counts everything');

  // and once it lands, the claim goes away on its own
  git('add', 'exo_memory/handback/p-sitting.md');
  git('commit', '-q', '-m', 'landed too');
  assert.deepStrictEqual(mod().tree(dir).handbacks, []);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('tree() on a non-repo is dirty null and hand-backs EMPTY, never a claim', () => {
  const d = require('./scratch.js').mkdtemp('chain-nonrepo-');
  const t = mod().tree(path.join(d, 'not-a-repo-at-all'));
  assert.strictEqual(t.dirty, null);
  assert.deepStrictEqual(t.handbacks, []);
  fs.rmSync(d, { recursive: true, force: true });
});

test('more hand-backs than the list cap are counted, never silently trimmed', () => {
  const s = store(RETURN_LEG(1000), [DISPATCH(1100, A)], { lettersMap: LET_WITH_LIB });
  const many = ['a.md', 'b.md', 'c.md', 'd.md', 'e.md'];
  const r = mod().line({ ledger: s.ledger, now: 3000, dirty: 9, handbacks: many });
  assert.match(r.text, /5 hand-backs uncommitted: a\.md, b\.md, c\.md, \+2/, r.text);
  s.cleanup();
});

// ═══ THE IN-SYNC SEGMENT (A, P-STATE-REPO L052) ═══════════════════════════════════════════
//
// `this machine only` was the truthful limit for as long as lap.jsonl lived on one disk and
// nothing carried it anywhere. A state repo makes it a FALSE limit — worse than none, because it
// announces an isolation that is no longer real. These tests hold both halves: the old string
// survives byte-for-byte wherever there is no sync, and where there is one it is replaced by
// hashes that say what they are as-of.

test('IN SYNC — with no sync status in the store, the line is BYTE-IDENTICAL to what it printed before', () => {
  const s = store(WORKING(1000), []);
  const r = mod().line({ ledger: s.ledger, now: 1000 + 11 * 60000, dirty: 4 });
  assert.ok(r.text.endsWith('this machine only'), r.text);
  s.cleanup();
});

test('IN SYNC — one commit hash per machine, and it says AS OF, never a live agreement', () => {
  const s = store(WORKING(1000), []);
  fs.writeFileSync(path.join(s.dir, 'state-sync.status.json'), JSON.stringify({
    written: new Date(1000 + 5 * 60000).toISOString(),
    this_machine: 'L',
    machines: [{ machine: 'D', commit: 'a17007f' }, { machine: 'L', commit: '3b38d3b' }],
  }));
  const r = mod().line({ ledger: s.ledger, now: 1000 + 11 * 60000, dirty: 4 });
  assert.match(r.text, /in sync D a17007f\/L 3b38d3b as of 6m ago/, r.text);
  assert.ok(!r.text.includes('this machine only'), 'the stale admission must be REPLACED, not kept beside: ' + r.text);
  s.cleanup();
});

test('IN SYNC — one machine only is a QUESTION, not an agreement', () => {
  const s = store(WORKING(1000), []);
  fs.writeFileSync(path.join(s.dir, 'state-sync.status.json'), JSON.stringify({
    written: new Date(1000).toISOString(), this_machine: 'L', machines: [{ machine: 'L', commit: '3b38d3b' }],
  }));
  const r = mod().line({ ledger: s.ledger, now: 1000 + 60000, dirty: 0 });
  assert.match(r.text, /in sync\? L 3b38d3b/, r.text);
  s.cleanup();
});

test('IN SYNC — a machine that has pushed nothing prints `never`, never a blank', () => {
  const s = store(WORKING(1000), []);
  fs.writeFileSync(path.join(s.dir, 'state-sync.status.json'), JSON.stringify({
    written: new Date(1000).toISOString(), this_machine: 'L',
    machines: [{ machine: 'L', commit: '3b38d3b' }, { machine: 'D', commit: null }],
  }));
  const r = mod().line({ ledger: s.ledger, now: 1000 + 60000, dirty: 0 });
  assert.match(r.text, /D never/, r.text);
  s.cleanup();
});

test('IN SYNC — an unparseable status file falls back to the old admission, never to a crash', () => {
  const s = store(WORKING(1000), []);
  fs.writeFileSync(path.join(s.dir, 'state-sync.status.json'), '{ not json');
  const r = mod().line({ ledger: s.ledger, now: 1000 + 60000, dirty: 0 });
  assert.ok(r.text.endsWith('this machine only'), r.text);
  s.cleanup();
});

test('IN SYNC — the status is read from the STORE, never from the live machine', () => {
  // The defect this file has now caught twice in this one tool, and it caught it a third time in
  // the first draft of `inSync()`: a fixture line printed the LIVE machine's sync status because
  // the path was resolved from the module-level DATA_DIR instead of from the ledger in use.
  const s = store(WORKING(1000), []);
  const r = mod().line({ ledger: s.ledger, now: 1000 + 60000, dirty: 0 });
  // BASELINED IN portable-paths.baseline.json AS BENIGN-TEST, and the reason lives here because
  // the baseline carries a verdict and no free text. The literal is inside a FAILURE MESSAGE, not
  // a resolution: nothing reads it, nothing resolves against it, and the assertion passes or fails
  // identically on a machine with no C: drive. It is here so that when this test does fail, the
  // reader is told which directory must not have been consulted — which is the whole content of
  // the defect. Resolving it from config would make the message correct on a machine that has
  // never had the bug, and unreadable on the one that does.
  assert.ok(r.text.endsWith('this machine only'),
    'a temp-dir fixture must not see C:\Consonance\data: ' + r.text);
  s.cleanup();
});

// ---------------------------------------------------------------- D072 P-STALE-LAP: an unfiled lap older than a day
//
// THE CASE (`loop/live_checks_trailer_seal_2026-09-16.md:47-48`): lap D064 was left open by the chair from
// 09-15 13:14:09 and was parked at 09-16 13:15:38. In between it held the station for `chair`, so at 13:15:10
// C's `call_librarian` was REFUSED OUT OF TURN for a lap nobody was running.
//
// WHAT THE PULSE SAID AT THAT MOMENT, replayed with the code as it stood (hand-back §1):
//   chain: D064 WORKING · holder chair · dirty 0 repo-wide · 24h · …
// It NAMED the lap, its holder and its age. What it did not do is say anything was WRONG: that is the
// exact shape of a healthy lap the chair is working. The segment below is the verdict that line lacked.
//
// D064's 29 real rows, copied from C:\Consonance\data\lap.jsonl on D (fields lap/stage/chain/holder/by/at
// only — the notes are not read). The command that extracted them is in the hand-back. Frozen here because
// this file's rule is that nothing reads C:\Consonance\data.
const D064_ROWS = [
  {"lap":"D064","stage":"open","at":1789484026622},
  {"lap":"D064","stage":"void","by":"chair","at":1789484026747},
  {"lap":"D064","stage":"chain","chain":"working","holder":"chair","by":"chair","at":1789484057608},
  {"lap":"D064","stage":"chain","chain":"dispatched","holder":"panes","by":"chair","at":1789484072221},
  {"lap":"D064","stage":"chain","chain":"working","holder":"chair","by":"chair","at":1789484526102},
  {"lap":"D064","stage":"chain","chain":"dispatched","holder":"panes","by":"chair","at":1789484542278},
  {"lap":"D064","stage":"chain","chain":"working","holder":"chair","by":"chair","at":1789485615995},
  {"lap":"D064","stage":"chain","chain":"dispatched","holder":"panes","by":"chair","at":1789485629679},
  {"lap":"D064","stage":"chain","chain":"working","holder":"chair","by":"chair","at":1789486072076},
  {"lap":"D064","stage":"chain","chain":"dispatched","holder":"panes","by":"chair","at":1789486091497},
  {"lap":"D064","stage":"chain","chain":"working","holder":"chair","by":"chair","at":1789486541838},
  {"lap":"D064","stage":"chain","chain":"dispatched","holder":"panes","by":"chair","at":1789486557060},
  {"lap":"D064","stage":"chain","chain":"working","holder":"chair","by":"chair","at":1789487182986},
  {"lap":"D064","stage":"chain","chain":"dispatched","holder":"panes","by":"chair","at":1789487291352},
  {"lap":"D064","stage":"chain","chain":"dispatched","holder":"panes","by":"chair","at":1789487924243},
  {"lap":"D064","stage":"chain","chain":"working","holder":"chair","by":"chair","at":1789494009527},
  {"lap":"D064","stage":"chain","chain":"dispatched","holder":"panes","by":"chair","at":1789494025741},
  {"lap":"D064","stage":"chain","chain":"working","holder":"chair","by":"chair","at":1789495121529},
  {"lap":"D064","stage":"chain","chain":"filed","holder":"librarian","by":"chair","at":1789495179149},
  {"lap":"D064","stage":"chain","chain":"working","holder":"chair","by":"chair","at":1789495779935},
  {"lap":"D064","stage":"chain","chain":"dispatched","holder":"panes","by":"chair","at":1789495861891},
  {"lap":"D064","stage":"chain","chain":"working","holder":"chair","by":"chair","at":1789496887849},
  {"lap":"D064","stage":"chain","chain":"filed","holder":"librarian","by":"chair","at":1789496966697},
  {"lap":"D064","stage":"chain","chain":"working","holder":"chair","by":"chair","at":1789497542237},
  {"lap":"D064","stage":"chain","chain":"dispatched","holder":"panes","by":"chair","at":1789497567824},
  {"lap":"D064","stage":"chain","chain":"working","holder":"chair","by":"chair","at":1789498298390},
  {"lap":"D064","stage":"chain","chain":"dispatched","holder":"panes","by":"chair","at":1789498316143},
  {"lap":"D064","stage":"chain","chain":"working","holder":"chair","by":"chair","at":1789499649503},
  {"lap":"D064","stage":"chain","chain":"filed","holder":"none","by":"chair","at":1789586138013},
];
const D064_PARK_AT = 1789586138013;                        // the `filed` row: PARKED, NOT COMPLETED, 09-16 13:15:38
const D064_LAST_OPEN_AT = 1789499649503;                   // its newest row before that: 09-15 13:14:09
const G5_REFUSED_AT = Date.parse('2026-09-16T19:15:10Z');  // C's call_librarian refused OUT OF TURN, 13:15:10 local
const H = 3600 * 1000;
const beforePark = () => D064_ROWS.filter(r => r.at < D064_PARK_AT);

test('STALE, THE BAR: an open lap whose last row is older than 24 h is NAMED FIRST, with its id, holder and age', () => {
  const fx = fixture([{ lap: 'L010', stage: 'chain', at: 10 * H, chain: 'working', holder: 'chair' }]);
  const r = mod().line({ ledger: fx.ledger, now: 35 * H, dirty: 0, handbacks: [], collation: { state: 'n/a' } });
  assert.ok(r.text, 'an open lap must produce a line');
  assert.strictEqual(r.text.split('\n').length, 1, 'still ONE line: ' + JSON.stringify(r.text));
  assert.match(r.text, /^STALE L010 25h \(holder chair\) · chain: L010 WORKING/, r.text);
  fx.cleanup();
});

test('STALE, THE CITED CASE replayed at 13:15:10 on 09-16 — the moment C was refused — names D064 first', () => {
  const fx = fixture(beforePark());
  const r = mod().line({ ledger: fx.ledger, now: G5_REFUSED_AT, dirty: 0, handbacks: [], collation: { state: 'n/a' } });
  assert.match(r.text, /^STALE D064 24h \(holder chair\) · /, r.text);
  fx.cleanup();
});

test('STALE, the margin on the cited case: at 13:14:00 on 09-16 the 24 h rule is SILENT — it named D064 by 61 s', () => {
  // Not a wish, a boundary pinned: this rule would have been silent over identical harm two minutes earlier.
  const fx = fixture(beforePark());
  const at1314 = Date.parse('2026-09-16T19:14:00Z');
  const r = mod().line({ ledger: fx.ledger, now: at1314, dirty: 0, handbacks: [], collation: { state: 'n/a' } });
  assert.doesNotMatch(r.text, /STALE/, r.text);
  assert.match(r.text, /^chain: D064 WORKING · holder chair/, 'and the head reads exactly as a healthy lap does');
  fx.cleanup();
});

test('STALE, once D064 is parked it is gone from the line entirely', () => {
  const fx = fixture(D064_ROWS);
  const r = mod().line({ ledger: fx.ledger, now: D064_PARK_AT + 1000, dirty: 0, handbacks: [], collation: { state: 'n/a' } });
  assert.ok(!r.text || !/D064/.test(r.text), 'a filed lap must not be named: ' + r.text);
  fx.cleanup();
});

test('STALE, the boundary is strict: at exactly 24 h a lap is not stale, one millisecond later it is', () => {
  const fx = fixture([{ lap: 'L011', stage: 'chain', at: 0, chain: 'dispatched', holder: 'panes' }]);
  const at = (now) => mod().line({ ledger: fx.ledger, now, dirty: 0, handbacks: [], collation: { state: 'n/a' } }).text;
  assert.doesNotMatch(at(24 * H), /STALE/, 'exactly 24 h is not older than 24 h');
  assert.match(at(24 * H + 1), /^STALE L011 24h \(holder panes\)/);
  fx.cleanup();
});

test('STALE, the case the old line hid: a stale lap BEHIND a newer open lap is named, not folded into "+1 more open"', () => {
  const fx = fixture([
    { lap: 'L020', stage: 'chain', at: 0, chain: 'working', holder: 'chair' },
    { lap: 'L021', stage: 'chain', at: 40 * H, chain: 'dispatched', holder: 'panes' },
  ]);
  const r = mod().line({ ledger: fx.ledger, now: 41 * H, dirty: 0, handbacks: [], collation: { state: 'n/a' } });
  assert.match(r.text, /^STALE L020 41h \(holder chair\) · chain: L021 DISPATCHED/, r.text);
  fx.cleanup();
});

test('STALE, a fresh lap prints no STALE segment, and a filed lap however old is never stale', () => {
  const fx = fixture([
    { lap: 'L030', stage: 'chain', at: 0, chain: 'working', holder: 'chair' },
    { lap: 'L030', stage: 'chain', at: 1000, chain: 'filed', holder: 'librarian' },
    { lap: 'L031', stage: 'chain', at: 99 * H, chain: 'working', holder: 'chair' },
  ]);
  const r = mod().line({ ledger: fx.ledger, now: 100 * H, dirty: 0, handbacks: [], collation: { state: 'n/a' } });
  assert.doesNotMatch(r.text, /STALE/, r.text);
  assert.match(r.text, /^chain: L031 WORKING/);
  fx.cleanup();
});

test('STALE, age is measured from the lap\'s NEWEST row of any stage — a recent non-chain row keeps it alive', () => {
  const fx = fixture([
    { lap: 'L040', stage: 'chain', at: 0, chain: 'working', holder: 'chair' },
    { lap: 'L040', stage: 'opened', at: 30 * H, paths: ['a/b.md'] },
  ]);
  const r = mod().line({ ledger: fx.ledger, now: 31 * H, dirty: 0, handbacks: [], collation: { state: 'n/a' } });
  assert.doesNotMatch(r.text, /STALE/, 'a lap written to an hour ago is not abandoned: ' + r.text);
  fx.cleanup();
});

test('STALE, several: oldest first, capped at the list cap with +N, one line', () => {
  const rows = [0, 1, 2, 3, 4].map(i => ({ lap: 'L05' + i, stage: 'chain', at: i * H, chain: 'working', holder: 'chair' }));
  const fx = fixture(rows);
  const r = mod().line({ ledger: fx.ledger, now: 100 * H, dirty: 0, handbacks: [], collation: { state: 'n/a' } });
  assert.strictEqual(r.text.split('\n').length, 1);
  assert.match(r.text, /^STALE L050 100h \(holder chair\), L051 99h \(holder chair\), L052 98h \(holder chair\), \+2 · /, r.text);
  fx.cleanup();
});

test('STALE, NEVER THROWS on a damaged ledger, and still names the stale lap it can age', () => {
  const fx = fixture([
    'not json at all',
    'null',
    { lap: 'L060', stage: 'chain', at: 0, chain: 'working', holder: 'chair' },
    { lap: 'L061', stage: 'chain', at: 'yesterday', chain: 'working', holder: 'chair' },
    { stage: 'chain', at: 0, chain: 'working', holder: 'chair' },
    { lap: 'L062', stage: 'chain', at: 0, chain: 'working' },
  ]);
  let r;
  assert.doesNotThrow(() => { r = mod().line({ ledger: fx.ledger, now: 50 * H, dirty: 0, handbacks: [], collation: { state: 'n/a' } }); });
  assert.strictEqual(r.text.split('\n').length, 1);
  assert.match(r.text, /STALE .*L060 50h \(holder chair\)/, r.text);
  assert.match(r.text, /L062 50h \(holder \?\)/, 'a lap with no holder is named with the gap shown, not skipped: ' + r.text);
  assert.doesNotMatch(r.text, /L061 [0-9]/, 'a lap with no usable timestamp is not given an invented age');
  fx.cleanup();
});

test('STALE reaches STDOUT through the actual CLI — the only channel the pulse reads', () => {
  const fx = fixture([{ lap: 'L070', stage: 'chain', at: Date.now() - 30 * H, chain: 'working', holder: 'chair' }]);
  // AMENDED BY NAME (D633, fix 5): STALE is dropped from the pulse (D627 part 3: 4,577 fires, 1 indirect use); --full still prints it.
  const r = run(READER, ['--full'], fx.ledger);
  assert.strictEqual(r.code, 0, r.stderr);
  assert.strictEqual(r.stderr, '');
  assert.strictEqual(r.stdout.trim().split('\n').length, 1, r.stdout);
  assert.match(r.stdout, /^STALE L070 30h \(holder chair\) · chain: L070 WORKING/);
  fx.cleanup();
});

// ---- added AFTER the first mutant run: each test below exists because a named mutant survived (hand-back §4)

test('STALE, a DAMAGED row that comes first must not hide a lap that is stale by its well-formed rows (mutant M10)', () => {
  // Without the finite-timestamp guard the first row's `at` ('garbage') becomes the lap's newest, every later
  // numeric comparison against it is false, the age is NaN, and a lap stale for two days reads as fine.
  const fx = fixture([
    { lap: 'L063', stage: 'chain', at: 'garbage', chain: 'working', holder: 'chair' },
    { lap: 'L063', stage: 'chain', at: 0, chain: 'working', holder: 'chair' },
  ]);
  const r = mod().line({ ledger: fx.ledger, now: 48 * H, dirty: 0, handbacks: [], collation: { state: 'n/a' } });
  assert.match(r.text, /^STALE L063 48h \(holder chair\)/, r.text);
  fx.cleanup();
});

test('STALE, NEVER TAKES THE PULSE DOWN: a throw in the stale reader prints STALE UNKNOWN and the line still prints (mutant M11)', () => {
  const fx = fixture([{ lap: 'L064', stage: 'chain', at: 0, chain: 'working', holder: 'chair' }]);
  let r;
  assert.doesNotThrow(() => {
    r = mod().line({ ledger: fx.ledger, now: 48 * H, dirty: 0, handbacks: [], collation: { state: 'n/a' },
      staleLaps: () => { throw new Error('boom'); } });
  });
  assert.strictEqual(r.text.split('\n').length, 1);
  assert.match(r.text, /^STALE UNKNOWN — boom · chain: L064 WORKING/, r.text);
  fx.cleanup();
});

// ── L095 · QUEUED — a delivery waiting at a busy seat is surfaced like UNDELIVERED is ─────────────────────────────
// The board rows are the app's own (`main.rs` gate_or_queue :10189 writes QUEUED; drain_inboxes :10321/:10338 writes
// WITHDRAWN NOT DELIVERED / DELIVERED with the SAME label). A QUEUED row with no later drain row for the same receiver
// and label is still waiting. Behind `stamp=working` the hold is UNBOUNDED (main.rs drain_decision: Working => Hold), so
// that is where a stall lives; every other gate is force-delivered at the 240 s bound and only prints past it.
const QROW = (ts, sid, gate, label, n = 1) => ({ pane: 'chair', role: 'committee', ts,
  text: 'QUEUED -> ' + sid.slice(0, 8) + ' (' + n + ' waiting, ' + gate + '): ' + label });
const DROW = (ts, sid, label) => ({ pane: 'chair', role: 'committee', ts,
  text: 'DELIVERED -> ' + sid.slice(0, 8) + ' [stamp=ready]: ' + label });
const WROW = (ts, sid, label) => ({ pane: 'chair', role: 'committee', ts,
  text: 'WITHDRAWN NOT DELIVERED -> ' + sid.slice(0, 8) + ' (queued 30s ago, cancelled before this pane was ready for it): ' + label });
const MIN = 60000;
const T0 = Date.parse('2026-09-23T10:00:00.000Z');
const RING = 'L092 packet A (AGENTS.md + the repo description DRAFT): exo_memory/handback/p-l092-agents-A_2026-09-23.md';

// The app's own launch stamp, `<data>/app-started.json` = {"at": <RFC 3339, ms, UTC>, "pid": n}, the file the app writes
// once at startup. `stampText` writes the file's bytes as given (a garbled stamp); `lockAt` writes a leftover
// `stick-waiter.lock`, the proxy this reader used before the app wrote a stamp of its own.
function writeLaunch(dir, opts) {
  if (opts.kept !== undefined) fs.writeFileSync(path.join(dir, 'waiting-messages.json'), typeof opts.kept === 'string' ? opts.kept : JSON.stringify(opts.kept));
  if (opts.launchedAt) fs.writeFileSync(path.join(dir, 'app-started.json'), JSON.stringify({ at: new Date(opts.launchedAt).toISOString(), pid: 1 }));
  if (opts.stampText !== undefined) fs.writeFileSync(path.join(dir, 'app-started.json'), opts.stampText);
  if (opts.lockAt) fs.writeFileSync(path.join(dir, 'stick-waiter.lock'), JSON.stringify({ pid: 1, at: new Date(opts.lockAt).toISOString() }));
}

function qline(boardRows, now, opts = {}) {
  // `lap: null` is a ledger with NO baton rows at all: no open lap AND no claim, the one state in which line() used to
  // return no text. (The first version used a filed lap, which counts as unwitnessed, so the claim kept the line alive
  // and the no-lap test passed without ever reaching the exit it names — mutant Q8 survived.)
  const s = store(opts.lap === null ? [] : WORKING(T0 - 20 * MIN), boardRows, { lettersMap: LET_WITH_LIB });
  writeLaunch(s.dir, opts);
  const r = mod().line({ ledger: s.ledger, now, dirty: 0 });
  s.cleanup();
  return r.text || '';
}

test('QUEUED — a ring waiting 4 min behind stamp=working is printed, naming the seat and when it started waiting', () => {
  const t = qline([QROW(T0, A, 'stamp=working', RING)], T0 + 4 * MIN + 5000);
  // [0-9]{2}, not a backslash-d pair: portable-paths read `d:\` in that as a drive letter (L095, a false positive, fixed
  // at the source rather than baselined).
  assert.match(t, /QUEUED A 4m \(receiver busy since [0-9]{2}:[0-9]{2}\)/, t);
});

test('QUEUED — waiting 1 min behind stamp=working is ordinary, and is not printed', () => {
  const t = qline([QROW(T0, A, 'stamp=working', RING)], T0 + 1 * MIN);
  assert.ok(!/QUEUED/.test(t), t);
});

test('QUEUED — a ring that was DELIVERED is not printed, however long it waited', () => {
  const t = qline([QROW(T0, A, 'stamp=working', RING), DROW(T0 + 9 * MIN, A, RING)], T0 + 20 * MIN);
  assert.ok(!/QUEUED/.test(t), t);
});

// D130 (B's hand-back §4): since D074 a FORCED delivery's note carries "; composer: …" before the label, so the first
// ": " after the gate is not the label's. The row below is built from main.rs's own format strings (drain gate note
// :10239-10241, clause :10226). Before this fix it did not pair, and a delivered ring read as "waiting" for ever.
const FROW = (ts, sid, label) => ({ pane: 'chair', role: 'committee', ts,
  text: 'DELIVERED -> ' + sid.slice(0, 8) + ' [stamp=STALE (says working, screen says otherwise)] (FORCED after the bounded hold'
    + ' — the gate never got a usable ready signal; composer: read as text on 3 of 3 readings): ' + label });
test('QUEUED — a ring FORCE-delivered (the post-D074 row, with "; composer: …") is not printed as waiting', () => {
  const t = qline([QROW(T0, A, 'stamp=STALE (says working, screen says otherwise)', RING), FROW(T0 + 4 * MIN, A, RING)], T0 + 99 * MIN);
  assert.ok(!/QUEUED/.test(t), t);
});

// D424: a ring queued for a pane whose child then exited is REFUSED in the queue. The row is main.rs's own
// (`pane_exit::refused_row`, the 22:37 case: O exited with code 3 and was not reopened). Unpaired, the refused ring read
// as "waiting" for ever, which is the six silent hours over again.
const RROW = (ts, sid, label) => ({ pane: 'chair', role: 'committee', ts,
  text: 'REFUSED NOT DELIVERED -> ' + sid.slice(0, 8) + ' (queued 14s ago; its claude process exited by itself (exit code 3) at 04:24:58Z'
    + ' and is not being reopened, so nothing was written into it — ↻ on its pane reopens it): ' + label });
test('QUEUED — a ring REFUSED because its pane exited is not printed as waiting', () => {
  const t = qline([QROW(T0, A, 'stamp=ready', RING), RROW(T0 + 1 * MIN, A, RING)], T0 + 99 * MIN);
  assert.ok(!/QUEUED/.test(t), t);
});

test('QUEUED — a ring that was WITHDRAWN is not printed', () => {
  const t = qline([QROW(T0, A, 'stamp=working', RING), WROW(T0 + 2 * MIN, A, RING)], T0 + 20 * MIN);
  assert.ok(!/QUEUED/.test(t), t);
});

// ── THE ROWS OF A CHAIR ORDER THAT WAITS ────────────────────────────────────────────────────────────────────────────
// A chair order that cannot go at once is put in the pane's inbox with a row of its own (`ORDER WAITING`, or `HELD` behind a
// pending cut), and the drain writes only DELIVERED for it: no `chair injected` row is ever written. The texts are the app's.
const GIT_WHY = 'a git push is running on the pane; no Esc is sent until it ends, so it is not cut half-done. It is decided again every tick';
const BLIND_WHY = 'the composer could not be read, and unknown waits; no Esc was sent. It goes when the composer reads empty';
const crow = (ts, text) => ({ pane: 'chair', role: 'committee', ts, text });
const OWAIT = (ts, sid, label, why = GIT_WHY) => crow(ts, 'ORDER WAITING -> ' + sid.slice(0, 8) + ' (1 waiting): ' + why + ': ' + label);
const HELDROW = (ts, sid, label) => crow(ts, 'HELD -> held for ' + sid.slice(0, 8)
  + ' (1 waiting): a hand-back cut is pending for it; this delivers when the cut is confirmed or dropped: ' + label);
const ODONE = (ts, sid, label, fail = '') => crow(ts, 'DELIVERED -> ' + sid.slice(0, 8)
  + ' (a waiting order, after 42 s; Esc sent, prompt back in 900 ms; the newest order wins)' + fail + ': ' + label);
const ORDER = 'part 2: the reader and its tests';
const orderLine = (rows, now, opts = {}) => {
  const s = store(WORKING(1000), rows, { lettersMap: LET_WITH_LIB });
  writeLaunch(s.dir, opts);
  const r = mod().line({ ledger: s.ledger, now, dirty: 0 });
  s.cleanup();
  return r.text || '';
};

test('WAITING ORDER — an order waiting past the bound is printed, whichever row says so, and not once it is delivered or withdrawn', () => {
  const stop = crow(T0, 'STOP WAITING -> ' + A.slice(0, 8) + ' (1 waiting): ' + BLIND_WHY + ': ' + ORDER);
  for (const row of [OWAIT(T0, A, ORDER), OWAIT(T0, A, ORDER, BLIND_WHY), HELDROW(T0, A, ORDER), stop]) {
    assert.match(qline([row], T0 + 6 * MIN), /QUEUED A 6m/, row.text);
    assert.doesNotMatch(qline([row], T0 + 1 * MIN), /QUEUED/, 'an ordinary wait: ' + row.text);
    for (const end of [ODONE, DROW, FROW, WROW]) assert.doesNotMatch(qline([row, end(T0 + 2 * MIN, A, ORDER)], T0 + 9 * MIN), /QUEUED/, row.text);
  }
});

test('WAITING ORDER — a colon in the order\'s own text does not break its pairing', () => {
  const t = qline([OWAIT(T0, A, 'fix: the reader: again'), DROW(T0 + 1 * MIN, A, 'fix: the reader: again'), HELDROW(T0, B, 'b: c')], T0 + 9 * MIN);
  assert.match(t, /QUEUED B 9m/, t);
  assert.doesNotMatch(t, /\bA 9m/, t);
});

test('WAITING ORDER — delivered from the inbox it is a dispatch: that pane owes, and the round is not all in', () => {
  for (const [wait, done] of [[OWAIT, ODONE], [OWAIT, DROW], [OWAIT, FROW], [HELDROW, DROW], [HELDROW, ODONE]]) {
    const rows = [DISPATCH(1100, A), wait(1150, B, ORDER), done(1200, B, ORDER), HANDBACK(1300, 'A')];
    const t = orderLine(rows, 1400);
    assert.match(t, /handbacks 1 of 2 \(owing B\)/, t);
    assert.match(orderLine([...rows, HANDBACK(1350, 'B')], 1400), /HANDBACKS IN, NOT COLLATED — 2 of 2 \(A,B\)/);
  }
});

test('WAITING ORDER — a delivery that says it is a waiting order counts though its first row was a plain QUEUED (an open dialog)', () => {
  const t = orderLine([DISPATCH(1100, A), QROW(1150, B, 'waiting on an open dialog: a permission prompt; stamp=working', ORDER), ODONE(1200, B, ORDER), HANDBACK(1300, 'A')], 1400);
  assert.match(t, /handbacks 1 of 2 \(owing B\)/, t);
});

test('WAITING ORDER — still waiting, its pane owes, even when it hands back the work it had before', () => {
  for (const wait of [OWAIT, HELDROW]) {
    const t = orderLine([DISPATCH(1100, A), wait(1150, B, ORDER), HANDBACK(1200, 'B'), HANDBACK(1300, 'A')], 1400);
    assert.match(t, /handbacks 1 of 2 \(owing B\)/, t);
  }
});

test('GUARD WAITING ORDER — one that was withdrawn, not written, or lost with the process that held it is no dispatch', () => {
  const lost = orderLine([OWAIT(T0 - 9 * MIN, B, ORDER), DISPATCH(T0, A), HANDBACK(T0 + 1, 'A')], T0 + 2, { launchedAt: T0 - MIN });
  const withdrawn = orderLine([DISPATCH(1100, A), OWAIT(1150, B, ORDER), WROW(1200, B, ORDER), HANDBACK(1300, 'A')], 1400);
  const unwritten = orderLine([DISPATCH(1100, A), OWAIT(1150, B, ORDER), ODONE(1200, B, ORDER, ' [WRITE FAILED]'), HANDBACK(1300, 'A')], 1400);
  for (const t of [lost, withdrawn, unwritten]) assert.match(t, /HANDBACKS IN, NOT COLLATED — 1 of 1 \(A\)/, t);
});

test('GUARD WAITING ORDER — a graph edge or the librarian\'s change held at the same doors is not the chair\'s dispatch', () => {
  const lib = crow(1151, 'send_to_pane LIB -> B QUEUED (order waiting for ' + B.slice(0, 8) + ' — ' + GIT_WHY + '): "' + ORDER + '"');
  const change = orderLine([DISPATCH(1100, A), OWAIT(1150, B, ORDER), lib, ODONE(1200, B, ORDER), HANDBACK(1300, 'A')], 1400);
  const edge = '[graph:lap1 n1→n2] the packet';
  const graph = orderLine([DISPATCH(1100, A), HELDROW(1150, B, edge), DROW(1200, B, edge), HANDBACK(1300, 'A')], 1400);
  for (const t of [change, graph]) assert.match(t, /HANDBACKS IN, NOT COLLATED — 1 of 1 \(A\)/, t);
});

test('GUARD WAITING ORDER — the row shapes are the ones the app writes', () => {
  const rs = require('./app-src.js').readAppSrc();
  for (const shape of ['"ORDER WAITING -> {short} ({depth} waiting): {why}: {preview}"', '"{kind} WAITING -> {short} ({depth} waiting): {why}: {preview}"',
    '"held for {} ({depth} waiting): a hand-back cut is pending for it; this delivers when the cut is confirmed or dropped"', '"HELD -> {said}: {preview}"',
    '"DELIVERED -> {} (a waiting order, after {} s; {how}; the newest order wins){}: {}"', '"send_to_pane LIB -> {letter} QUEUED ({queued}): \\"{preview}\\""']) {
    assert.ok(rs.includes(shape), 'the app no longer writes ' + shape);
  }
});

test('QUEUED — the librarian as the receiver is printed by name, every seat included', () => {
  const t = qline([QROW(T0, LIB, 'stamp=working', RING)], T0 + 4 * MIN + 5000);
  assert.match(t, /QUEUED librarian 4m/, t);
});

test('QUEUED — behind stamp=ready it is NOT printed inside the 240 s bound: the app force-delivers it itself', () => {
  // Measured on L's board: 135 rings queued behind stamp=ready, median AND p90 exactly 240 s — the bound. Printing them
  // at 3 min would put 116 lines a night in every seat for a wait the app ends on its own.
  const t = qline([QROW(T0, A, 'stamp=ready', RING)], T0 + 4 * MIN);
  assert.ok(!/QUEUED/.test(t), t);
});

test('QUEUED — behind stamp=ready but STILL waiting past the bound (5 min +) is printed: the forced delivery did not happen', () => {
  const t = qline([QROW(T0, A, 'stamp=ready', RING)], T0 + 6 * MIN);
  assert.match(t, /QUEUED A 6m/, t);
});

// The app keeps what was waiting in `waiting-messages.json` and gives it after a restart. So a row older than the launch still waits exactly
// when that list holds its message; one the list does not hold is gone (the runs before the list existed, and what a restart does not keep).
const SAVED = (sid, label, more = {}) => ({ pane: sid, text: 'x', label, queued_ms: T0, ...more });
test('QUEUED — a ring kept across a restart and still waiting is printed, with its whole wait', () => {
  const t = qline([QROW(T0, A, 'stamp=working', RING)], T0 + 30 * MIN, { launchedAt: T0 + 10 * MIN, kept: [SAVED(A, RING)] });
  assert.match(t, /QUEUED A 30m/, t);
});

test('QUEUED — a ring older than the launch that the app\'s list does not hold is not printed: no list, another ring, another seat, withdrawn', () => {
  for (const kept of [undefined, [], [SAVED(A, 'another ring')], [SAVED(B, RING)], [SAVED(A, RING, { withdrawn: true })]]) {
    const t = qline([QROW(T0, A, 'stamp=working', RING)], T0 + 30 * MIN, { launchedAt: T0 + 10 * MIN, kept });
    assert.ok(!/QUEUED/.test(t), JSON.stringify(kept) + ' → ' + t);
  }
});

test('QUEUED — a list that does not parse excludes nothing: the error runs toward printing', () => {
  for (const kept of ['[{"pane":', '{}', '']) {
    const t = qline([QROW(T0, A, 'stamp=working', RING)], T0 + 30 * MIN, { launchedAt: T0 + 10 * MIN, kept });
    assert.match(t, /QUEUED A 30m/, JSON.stringify(kept) + ' → ' + t);
  }
});

test('WAITING ORDER — one kept across a restart is still a dispatch: its pane owes', () => {
  const rows = [OWAIT(T0 - 9 * MIN, B, ORDER), DISPATCH(T0, A), HANDBACK(T0 + 1, 'A')];
  assert.match(orderLine(rows, T0 + 2, { launchedAt: T0 - MIN, kept: [SAVED(B, ORDER)] }), /handbacks 1 of 2 \(owing B\)/);
});

test('QUEUED — with no launch stamp the same old ring IS printed: the error runs toward printing, never toward silence', () => {
  const t = qline([QROW(T0, A, 'stamp=working', RING)], T0 + 30 * MIN);
  assert.match(t, /QUEUED A 30m/, t);
});

test('QUEUED — a garbled launch stamp (not JSON, or an `at` that is no date) excludes nothing', () => {
  for (const stampText of ['{"at": "2026-09-23T10:1', JSON.stringify({ at: 'yesterday', pid: 1 }), JSON.stringify({ pid: 1 }), '']) {
    const t = qline([QROW(T0, A, 'stamp=working', RING)], T0 + 30 * MIN, { stampText });
    assert.match(t, /QUEUED A 30m/, JSON.stringify(stampText) + ' → ' + t);
  }
});

test('QUEUED — a leftover stick-waiter.lock is not read as the launch: only the app\'s own stamp ends a wait', () => {
  const t = qline([QROW(T0, A, 'stamp=working', RING)], T0 + 30 * MIN, { lockAt: T0 + 10 * MIN });
  assert.match(t, /QUEUED A 30m/, t);
});

test('QUEUED — a ring queued after the stamped launch is still printed: the stamp excludes only what is older', () => {
  const t = qline([QROW(T0 + 12 * MIN, A, 'stamp=working', RING)], T0 + 30 * MIN, { launchedAt: T0 + 10 * MIN });
  assert.match(t, /QUEUED A 18m/, t);
});

test('QUEUED — pairing is by receiver AND label: a delivery to another seat, or of another ring, does not clear it', () => {
  const t = qline([QROW(T0, A, 'stamp=working', RING), DROW(T0 + MIN, B, RING), DROW(T0 + MIN, A, 'a different ring: x')], T0 + 4 * MIN + 5000);
  assert.match(t, /QUEUED A 4m/, t);
});

test('QUEUED — with NO open lap it still prints: a ring can back up when nothing is open', () => {
  // The control first: the same empty ledger with nothing queued prints no line at all.
  assert.strictEqual(qline([], T0 + 4 * MIN + 5000, { lap: null }), '', 'the control must be the no-text state');
  const t = qline([QROW(T0, A, 'stamp=working', RING)], T0 + 4 * MIN + 5000, { lap: null });
  assert.match(t, /QUEUED A 4m/, 'silent with no lap open: ' + t);
});

test('QUEUED — several waiting at one seat: the OLDEST sets the age, and the count is said', () => {
  const t = qline([QROW(T0, A, 'stamp=working', RING), QROW(T0 + 2 * MIN, A, 'stamp=working', 'second ring: y', 2)], T0 + 5 * MIN);
  assert.match(t, /QUEUED A 5m, 2 waiting/, t);
});

// ── D132: "in sync" printed over two DIFFERENT heads ─────────────────────────────────────────────────────────────────
// On D, 2026-09-24, the pulse read `in sync D f70d50a/L 9486b30` on every prompt while D had not published for 14 days and
// the launch sync was refusing 8 diverged files (sync-pull.log). The status file already carries the state `head` and
// each machine's last push `at`; a machine whose last push is not the head is BEHIND, and the line must say so.
const D132_STATUS = (over = {}) => ({
  written: '2026-09-24T22:54:26.768Z', by: 'state-sync.js', this_machine: 'D', head: '9486b30',
  machines: [
    { machine: 'D', commit: 'f70d50a', at: '2026-09-10T07:39:42.374Z' },
    { machine: 'L', commit: '9486b30', at: '2026-09-22T13:44:45.975Z' },
  ], ...over,
});
const d132Line = (status, now) => {
  const s = store(WORKING(1000), []);
  fs.writeFileSync(path.join(s.dir, 'state-sync.status.json'), JSON.stringify(status));
  const r = mod().line({ ledger: s.ledger, now, dirty: 0 });
  s.cleanup();
  return r.text;
};
const D132_NOW = Date.parse('2026-09-24T23:06:00Z');

test('D132 — the LIVE D status (head 9486b30, D last pushed f70d50a) reads NOT in sync, never "in sync"', () => {
  const t = d132Line(D132_STATUS(), D132_NOW);
  assert.doesNotMatch(t, /(^|[^T] )in sync D/, t);
  assert.match(t, /NOT in sync/, t);
});

test('D132 — the machine behind the head is NAMED, with its last push and how long ago', () => {
  const t = d132Line(D132_STATUS(), D132_NOW);
  assert.match(t, /D behind — last pushed f70d50a 351h ago/, t);
});

test('D132 — the machine AT the head is marked as the head, with its age', () => {
  const t = d132Line(D132_STATUS(), D132_NOW);
  assert.match(t, /L 9486b30 \(head, 57h ago\)/, t);
});

test('D132 — the whole line still says AS OF (it is this machine\'s last sync, never a live check)', () => {
  const t = d132Line(D132_STATUS(), D132_NOW);
  assert.match(t, /as of 12m ago/, t);
});

test('D132 — every machine at the head is still "in sync", in the old words', () => {
  const t = d132Line(D132_STATUS({ machines: [{ machine: 'D', commit: '9486b30', at: '2026-09-22T14:00:00Z' }, { machine: 'L', commit: '9486b30', at: '2026-09-22T13:44:45.975Z' }] }), D132_NOW);
  assert.match(t, /in sync D 9486b30\/L 9486b30 as of 12m ago/, t);
  assert.doesNotMatch(t, /NOT in sync/, t);
});

test('D132 — a machine that never pushed, with a head present, reads "never pushed", not "behind"', () => {
  const t = d132Line(D132_STATUS({ machines: [{ machine: 'D' }, { machine: 'L', commit: '9486b30', at: '2026-09-22T13:44:45.975Z' }] }), D132_NOW);
  assert.match(t, /NOT in sync: D never pushed/, t);
});

test('D132 — a behind machine with no `at` still says behind, and invents no age', () => {
  const t = d132Line(D132_STATUS({ machines: [{ machine: 'D', commit: 'f70d50a' }, { machine: 'L', commit: '9486b30' }] }), D132_NOW);
  assert.match(t, /D behind — last pushed f70d50a[ ·]/, t);
  assert.doesNotMatch(t, /f70d50a \d/, t);
});

// ── D137 · UNRECEIVED — a ring the app wrote but never saw rendered, and no receipt followed ─────────────────────────
// The send record IS the app's audit row: `call_chair -> Main [<receipt>]` / `call_librarian <L> -> LIB [<receipt>]`,
// written by librarian_call_exec / pane_call_librarian_exec (main.rs:11501, :11569) in the SAME call that answers the
// sender, after await_render. `[Received]` means the app saw the text drawn in the receiver's pane; `[Unconfirmed]` means
// it did not, inside the budget, and the sender was told "UNCONFIRMED". The receipt that can still arrive later is the
// receiver's own transcript row on the board: role `user`, pane = the receiver's session id, text carrying the
// system-written sender tag (`[librarian:LIB] ` / `[pane:<L>] `) followed by the ring's text.
const MAIN_T = '0c0c0c0a-0000-4000-8000-000000000a01';   // main.rs MAIN_SID
const SEND = (ts, receipt, body, letter) => ({ pane: 'chair', role: 'committee', ts,
  text: (letter ? 'call_librarian ' + letter + ' -> LIB' : 'call_chair -> Main') + ' [' + receipt + ']: "'
    + (body.length > 110 ? body.slice(0, 110) + '…' : body) + '"' });
const RECV = (ts, body, letter) => ({ pane: letter ? LIB : MAIN_T, role: 'user', ts, ts_source: 'transcript',
  text: '<pasted_content id="f5af">\n' + (letter ? '[pane:' + letter + '] ' : '[librarian:LIB] ') + body });
const RING2 = 'Librarian — batch 9 COLLATED; the master is exo_memory/loop/plan_x.md, and the next lap is dispatched to A and E now';

// D746 (gap 8): the landing ring's receiver is Harmonia, so its receipt is Harmonia's own transcript row.
const HARM = '4a000000-0000-4000-8000-0000004a4a01';   // main.rs HARMONIA_SID
const LSEND = (ts, receipt, body, letter) => ({ pane: 'chair', role: 'committee', ts,
  text: 'landing-ring ' + letter + ' -> Harmonia [' + receipt + ']: "' + (body.length > 110 ? body.slice(0, 110) + '…' : body) + '"' });
const HRECV = (ts, body, letter) => ({ pane: HARM, role: 'user', ts, ts_source: 'transcript',
  text: '<pasted_content id="f5af">\n[pane:' + letter + '] ' + body });
const LRING = 'exo_memory/handback/p-d900-x-P_2026-12-19.md — the pass is in; land the greens in graph order';

test('UNRECEIVED (D746) — a landing ring written UNCONFIRMED and drawn in HARMONIA\'s pane is silent', () => {
  const t = qline([LSEND(T0, 'Unconfirmed', LRING, 'P'), HRECV(T0 + 2 * MIN, LRING, 'P')], T0 + 15 * MIN);
  assert.doesNotMatch(t, /UNRECEIVED/, t);
});

test('UNRECEIVED (D746) — a landing ring never received names Harmonia as the end it did not reach', () => {
  const t = qline([LSEND(T0, 'Unconfirmed', LRING, 'P')], T0 + 11 * MIN);
  assert.match(t, /UNRECEIVED P→Harmonia 11m \(sent [0-9]{2}:[0-9]{2}, written "Unconfirmed", no render and no receipt since\)/, t);
});

test('UNRECEIVED (D746) — a landing ring is not paid by the LIBRARIAN\'s row: the receiver is Harmonia', () => {
  const t = qline([LSEND(T0, 'Unconfirmed', LRING, 'P'), RECV(T0 + 2 * MIN, LRING, 'P')], T0 + 15 * MIN);
  assert.match(t, /UNRECEIVED P→Harmonia/, t);
});

test('UNRECEIVED (D746) — an old-shape `call_librarian <L> -> LIB` ring still reads, paid by the librarian as before', () => {
  assert.doesNotMatch(qline([SEND(T0, 'Unconfirmed', LRING, 'P'), RECV(T0 + 2 * MIN, LRING, 'P')], T0 + 15 * MIN), /UNRECEIVED/);
  assert.match(qline([SEND(T0, 'Unconfirmed', LRING, 'P')], T0 + 11 * MIN), /UNRECEIVED P→librarian 11m/);
});

test('UNRECEIVED — a ring written UNCONFIRMED and received 2 min later is silent', () => {
  const t = qline([SEND(T0, 'Unconfirmed', RING2), RECV(T0 + 2 * MIN, RING2)], T0 + 15 * MIN);
  assert.doesNotMatch(t, /UNRECEIVED/, t);
});

test('UNRECEIVED — a ring written UNCONFIRMED and never received is flagged past 10 min, naming both ends and the send time', () => {
  const t = qline([SEND(T0, 'Unconfirmed', RING2)], T0 + 11 * MIN);
  assert.match(t, /UNRECEIVED librarian→chair 11m \(sent [0-9]{2}:[0-9]{2}, written "Unconfirmed", no render and no receipt since\)/, t);
});

test('UNRECEIVED — inside the 10-minute bound it is not flagged yet', () => {
  const t = qline([SEND(T0, 'Unconfirmed', RING2)], T0 + 9 * MIN);
  assert.doesNotMatch(t, /UNRECEIVED/, t);
});

test('UNRECEIVED — a ring to a busy seat is QUEUED only: the app writes no call_* row for a queued ring (main.rs:11490)', () => {
  const t = qline([QROW(T0, MAIN_T, 'stamp=working', RING2.slice(0, 110) + '…')], T0 + 12 * MIN);
  assert.match(t, /QUEUED chair 12m/, t);
  assert.doesNotMatch(t, /UNRECEIVED/, t);
});

test('UNRECEIVED — a [Received] ring is trusted on the app\'s render receipt, even with no transcript row on the board', () => {
  // Measured 2026-09-24 on D's board since 09-17: 433 of 436 [Received] rings have a receiver row (lag -512 ms..+1,444 ms);
  // the 3 without one were all acted on by the receiver within seconds. The row, not the ring, was missing. Checking
  // [Received] against the receiver row would print a false UNRECEIVED about every other day.
  const t = qline([SEND(T0, 'Received', RING2)], T0 + 30 * MIN);
  assert.doesNotMatch(t, /UNRECEIVED/, t);
});

test('UNRECEIVED — a pane\'s call_librarian written UNCONFIRMED and never received names the letter and the librarian', () => {
  const t = qline([SEND(T0, 'Unconfirmed', RING2, 'C')], T0 + 13 * MIN);
  assert.match(t, /UNRECEIVED C→librarian 13m/, t);
});

test('UNRECEIVED — two identical rings and one receipt: one is still flagged (each receipt is consumed once, in order)', () => {
  const t = qline([SEND(T0, 'Unconfirmed', RING2), SEND(T0 + MIN, 'Unconfirmed', RING2), RECV(T0 + 2 * MIN, RING2)], T0 + 20 * MIN);
  assert.match(t, /UNRECEIVED librarian→chair 19m/, t);
});

test('UNRECEIVED — a receipt for a DIFFERENT ring, or from a different sender tag, does not clear it', () => {
  const t = qline([SEND(T0, 'Unconfirmed', RING2), RECV(T0 + MIN, 'some other ring entirely, not this one at all, different text'),
    RECV(T0 + MIN, RING2, 'A')], T0 + 12 * MIN);
  assert.match(t, /UNRECEIVED librarian→chair 12m/, t);
});

test('UNRECEIVED — older than the 24 h look-back it stops printing (an old ring is history, not a live fault)', () => {
  const t = qline([SEND(T0, 'Unconfirmed', RING2)], T0 + 25 * 60 * MIN);
  assert.doesNotMatch(t, /UNRECEIVED/, t);
});

// THE REAL CASE, from D's board rows. The stall_trace (2026-09-24 23:3x) read it as "call_chair returned delivered at
// ~20:15 local, [Received] at 23:32:48". The board and the librarian's own transcript say otherwise: AskUserQuestion was
// open 02:04:45Z → 05:32:16Z (3 h 27 m waiting on the keeper); call_chair was CALLED at 05:32:48.184Z and returned
// "delivered" at 05:32:48.551Z; Main's transcript row is 05:32:48.407Z, the audit row 05:32:48.546Z. The ring rendered
// in 0.36 s. So this check must be SILENT on it — a check that flagged it would be flagging a fault that did not occur.
// Timestamps, panes, roles and receipt are the board's; the two ring bodies are replaced by neutral stand-ins, because
// the real text carries run-2 decisions this lap may not hold.
test('UNRECEIVED — the real 20:15→23:32 case, as the board recorded it, is SILENT: the ring was sent at 23:32:48 and rendered in 0.36 s', () => {
  const EARLIER = 'Librarian — D135 (specialization S1+S2) COLLATED [stand-in body]';
  const REAL = 'Librarian — the keeper answered [stand-in body; the real text is the keeper\'s answers]';
  const rows = [
    RECV(Date.parse('2026-09-25T02:04:40.196Z'), EARLIER), SEND(Date.parse('2026-09-25T02:04:40.348Z'), 'Received', EARLIER),
    RECV(Date.parse('2026-09-25T05:32:48.407Z'), REAL), SEND(Date.parse('2026-09-25T05:32:48.546Z'), 'Received', REAL),
  ];
  const t = qline(rows, Date.parse('2026-09-25T05:55:41.951Z'));
  assert.doesNotMatch(t, /UNRECEIVED/, t);
});

// THE ONE REAL [Unconfirmed] ring on D's board (2026-08-25T17:42:21.461Z, call_chair -> Main), with no receiver row
// after it anywhere on the board. It is the only recorded instance of the fault this clause exists for. Body replaced.
test('UNRECEIVED — the one real [Unconfirmed] ring on the board (2026-08-25 17:42:21Z), never received, is flagged', () => {
  const ts = Date.parse('2026-08-25T17:42:21.461Z');
  const t = qline([SEND(ts, 'Unconfirmed', 'THE THIRD PLACE OPENED (DELTA) [stand-in body]')], ts + 11 * MIN);
  assert.match(t, /UNRECEIVED librarian→chair 11m/, t);
});

// Added after mutants U5, U6 and U9 SURVIVED the first eleven: the pairing's tag and receiver were never isolated (the
// "different sender" test changed both at once), and the no-lap exit was never reached with only clause 5 to say.
test('UNRECEIVED — the ring\'s text in the RIGHT pane WITHOUT the system sender tag is not a receipt (mutant U5)', () => {
  // e.g. the chair quoting the ring back in its own prompt: same pane, same words, no `[librarian:LIB] ` tag.
  const quoted = { pane: MAIN_T, role: 'user', ts: T0 + MIN, ts_source: 'transcript', text: 'as the librarian said: ' + RING2 };
  const t = qline([SEND(T0, 'Unconfirmed', RING2), quoted], T0 + 12 * MIN);
  assert.match(t, /UNRECEIVED librarian→chair 12m/, t);
});

test('UNRECEIVED — the tagged text arriving in the WRONG pane is not a receipt (mutant U6)', () => {
  // the librarian's own pane carrying `[librarian:LIB] <ring>` (e.g. it pasted its ring back to itself) is not Main.
  const wrongPane = { pane: LIB, role: 'user', ts: T0 + MIN, ts_source: 'transcript', text: '[librarian:LIB] ' + RING2 };
  const t = qline([SEND(T0, 'Unconfirmed', RING2), wrongPane], T0 + 12 * MIN);
  assert.match(t, /UNRECEIVED librarian→chair 12m/, t);
});

test('UNRECEIVED — with NO open lap it still prints: an unreceived ring is a fault whether or not a lap is open (mutant U9)', () => {
  assert.strictEqual(qline([], T0 + 12 * MIN, { lap: null }), '', 'the control must be the no-text state');
  const t = qline([SEND(T0, 'Unconfirmed', RING2)], T0 + 12 * MIN, { lap: null });
  assert.match(t, /UNRECEIVED librarian→chair 12m/, 'silent with no lap open: ' + t);
});

// ── D138 · WAITING ON YOUR ANSWER — a seat whose last message is an open AskUserQuestion ─────────────────────────────
// The case: the librarian's turn sat on an AskUserQuestion 02:04:45Z → 05:32:16Z and nothing said so. The fixtures are
// transcript rows in Claude Code's shape, in a temp projects dir; the seat is "live" by a row of its own on the board.
const ISO = (ms) => new Date(ms).toISOString();
const TX = {
  ask: (ts, id) => ({ type: 'assistant', timestamp: ISO(ts), message: { role: 'assistant', content: [
    { type: 'tool_use', id, name: 'AskUserQuestion', input: { questions: [{ question: 'stand-in question?' }] } }] } }),
  result: (ts, id) => ({ type: 'user', timestamp: ISO(ts), message: { role: 'user', content: [
    { type: 'tool_result', tool_use_id: id, content: 'Your questions have been answered: stand-in' }] } }),
  bash: (ts, id) => ({ type: 'assistant', timestamp: ISO(ts), message: { role: 'assistant', content: [
    { type: 'tool_use', id, name: 'Bash', input: { command: 'sleep 600' } }] } }),
  said: (ts, text) => ({ type: 'assistant', timestamp: ISO(ts), message: { role: 'assistant', content: [{ type: 'text', text }] } }),
  typed: (ts, text) => ({ type: 'user', timestamp: ISO(ts), message: { role: 'user', content: text } }),
  attach: (ts) => ({ type: 'attachment', timestamp: ISO(ts), attachment: { type: 'stand-in' } }),
};
const SEAT_ROW = (ts, sid) => ({ pane: sid, role: 'assistant', ts, ts_source: 'transcript', text: 'a line of its own' });

/** A projects dir holding `{ <dir>: { <sid>: [rows] } }`, a store whose board makes the listed sids live, and the line. */
function wline(transcripts, boardRows, now, opts = {}) {
  const proj = require('./scratch.js').mkdtemp('chain-projects-');
  for (const [dir, bySid] of Object.entries(transcripts)) {
    fs.mkdirSync(path.join(proj, dir), { recursive: true });
    for (const [sid, rows] of Object.entries(bySid)) {
      fs.writeFileSync(path.join(proj, dir, sid + '.jsonl'), (opts.prefix || '') + rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
    }
  }
  const s = store(opts.lap === null ? [] : WORKING(T0 - 20 * MIN), boardRows, { lettersMap: opts.lettersMap || LET_WITH_LIB });
  writeLaunch(s.dir, opts);
  const r = mod().line({ ledger: s.ledger, now, dirty: 0, projectsDir: proj });
  s.cleanup(); fs.rmSync(proj, { recursive: true, force: true });
  return r.text || '';
}
const LIBDIR = 'C--Consonance-instances-librarian';

test('WAITING — a transcript ending in an unanswered AskUserQuestion prints "<seat> waiting on YOUR answer since <t>"', () => {
  const t = wline({ [LIBDIR]: { [LIB]: [TX.said(T0 - MIN, 'asking now'), TX.ask(T0, 'toolu_q1')] } }, [SEAT_ROW(T0 - MIN, LIB)], T0 + 90 * MIN);
  assert.match(t, /librarian waiting on YOUR answer since [0-9]{2}:[0-9]{2}/, t);
});

test('WAITING — the same transcript WITH its tool_result prints nothing: it clears the moment the answer lands', () => {
  const t = wline({ [LIBDIR]: { [LIB]: [TX.ask(T0, 'toolu_q1'), TX.result(T0 + 60 * MIN, 'toolu_q1'), TX.attach(T0 + 60 * MIN)] } },
    [SEAT_ROW(T0 - MIN, LIB)], T0 + 90 * MIN);
  assert.doesNotMatch(t, /waiting on YOUR answer/, t);
});

test('WAITING — a normal busy turn (last message a running Bash tool_use) is NOT "waiting on YOUR answer"', () => {
  const t = wline({ [LIBDIR]: { [LIB]: [TX.typed(T0 - MIN, 'go'), TX.bash(T0, 'toolu_b1')] } }, [SEAT_ROW(T0 - MIN, LIB)], T0 + 90 * MIN);
  assert.doesNotMatch(t, /waiting on YOUR answer/, t);
});

test('WAITING — an idle seat whose last message is its own reply is NOT waiting on an answer', () => {
  const t = wline({ [LIBDIR]: { [LIB]: [TX.typed(T0 - MIN, 'go'), TX.said(T0, 'done.')] } }, [SEAT_ROW(T0 - MIN, LIB)], T0 + 90 * MIN);
  assert.doesNotMatch(t, /waiting on YOUR answer/, t);
});

test('WAITING — rows written around a turn (an attachment after the question) do not hide the open question', () => {
  const t = wline({ [LIBDIR]: { [LIB]: [TX.ask(T0, 'toolu_q1'), TX.attach(T0 + 1000)] } }, [SEAT_ROW(T0 - MIN, LIB)], T0 + 10 * MIN);
  assert.match(t, /librarian waiting on YOUR answer/, t);
});

test('WAITING — a question typed over (the keeper pressed on with a new prompt) is no longer waiting', () => {
  const t = wline({ [LIBDIR]: { [LIB]: [TX.ask(T0, 'toolu_q1'), TX.typed(T0 + MIN, 'never mind, do this instead')] } },
    [SEAT_ROW(T0 - MIN, LIB)], T0 + 10 * MIN);
  assert.doesNotMatch(t, /waiting on YOUR answer/, t);
});

test('WAITING — a question opened before the app last launched died with its dialog, and is not reported', () => {
  const t = wline({ [LIBDIR]: { [LIB]: [TX.ask(T0, 'toolu_q1')] } }, [SEAT_ROW(T0 - MIN, LIB)], T0 + 10 * MIN, { launchedAt: T0 + 5 * MIN });
  assert.doesNotMatch(t, /waiting on YOUR answer/, t);
});

test('WAITING — with the launch stamp absent or garbled, or only a leftover stick-waiter.lock, the old question IS reported', () => {
  for (const opts of [{}, { stampText: 'not json' }, { lockAt: T0 + 5 * MIN }]) {
    const t = wline({ [LIBDIR]: { [LIB]: [TX.ask(T0, 'toolu_q1')] } }, [SEAT_ROW(T0 - MIN, LIB)], T0 + 10 * MIN, opts);
    assert.match(t, /waiting on YOUR answer/, JSON.stringify(opts) + ' → ' + t);
  }
});

test('WAITING — a lettered pane is named by its letter, and the chair by "chair"', () => {
  const t = wline({ 'C--Consonance-instances-sibling-x': { [A]: [TX.ask(T0, 'toolu_a')] }, 'C--Consonance-instances-main': { [MAIN_T]: [TX.ask(T0 + MIN, 'toolu_m')] } },
    [SEAT_ROW(T0 - MIN, A), SEAT_ROW(T0 - MIN, MAIN_T)], T0 + 10 * MIN);
  assert.match(t, /A waiting on YOUR answer since [0-9]{2}:[0-9]{2}, chair waiting on YOUR answer since/, t);
});

test('WAITING — only seats live on the board are read: a seat with no board row is not scanned', () => {
  const t = wline({ [LIBDIR]: { [LIB]: [TX.ask(T0, 'toolu_q1')] } }, [SEAT_ROW(T0 - MIN, A)], T0 + 10 * MIN);
  assert.doesNotMatch(t, /waiting on YOUR answer/, t);
});

test('WAITING — a transcript outside the room\'s own dirs is still found (the room\'s dirs are an ORDER, not a filter)', () => {
  const t = wline({ 'C--Users-someone-elsewhere': { [LIB]: [TX.ask(T0, 'toolu_q1')] } }, [SEAT_ROW(T0 - MIN, LIB)], T0 + 10 * MIN);
  assert.match(t, /librarian waiting on YOUR answer/, t);
});

test('WAITING — only the TAIL is read: a transcript larger than the tail, cut mid-row, still reads its last message', () => {
  const big = TX.said(T0 - 2 * MIN, 'x'.repeat(400 * 1024));
  const t = wline({ [LIBDIR]: { [LIB]: [big, TX.ask(T0, 'toolu_q1')] } }, [SEAT_ROW(T0 - MIN, LIB)], T0 + 10 * MIN);
  assert.match(t, /librarian waiting on YOUR answer/, t);
});

test('WAITING — with NO open lap it still prints: the keeper owes an answer whether or not a lap is open', () => {
  const t = wline({ [LIBDIR]: { [LIB]: [TX.ask(T0, 'toolu_q1')] } }, [SEAT_ROW(T0 - MIN, LIB)], T0 + 10 * MIN, { lap: null });
  assert.match(t, /librarian waiting on YOUR answer/, 'silent with no lap open: ' + t);
});

// THE REAL CASE, from the librarian's own transcript (0c0c0c0b-….jsonl): its D135 ring at 02:04:39.978Z → result
// 02:04:40.351Z, then AskUserQuestion toolu_…AUw8PJ at 02:04:45.342Z, answered at 05:32:16.649Z, with an attachment row
// at 05:32:16.657Z. Timestamps, row types and tool ids are the transcript's; the texts are stand-ins (the real ones carry
// run-2 content). During the wait the line must name it; after the answer it must not.
test('WAITING — the real 02:04:45Z → 05:32:16Z case: named while open, silent once answered', () => {
  const T = (s) => Date.parse(s);
  const before = [
    { type: 'assistant', timestamp: '2026-09-25T02:04:39.978Z', message: { role: 'assistant', content: [{ type: 'tool_use', id: 'toolu_01MC1AUBMuXDcnMsjFoJzq6w', name: 'mcp__consonance__call_chair', input: { text: 'stand-in' } }] } },
    { type: 'user', timestamp: '2026-09-25T02:04:40.351Z', message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: 'toolu_01MC1AUBMuXDcnMsjFoJzq6w', content: 'delivered to Main' }] } },
    { type: 'assistant', timestamp: '2026-09-25T02:04:45.342Z', message: { role: 'assistant', content: [{ type: 'tool_use', id: 'toolu_x_AUw8PJ', name: 'AskUserQuestion', input: { questions: [{ question: 'stand-in' }] } }] } },
  ];
  const after = [...before,
    { type: 'user', timestamp: '2026-09-25T05:32:16.649Z', message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: 'toolu_x_AUw8PJ', content: 'Your questions have been answered: stand-in' }] } },
    { type: 'attachment', timestamp: '2026-09-25T05:32:16.657Z', attachment: { type: 'stand-in' } },
  ];
  const board = [SEAT_ROW(T('2026-09-25T02:04:40.196Z'), LIB)];
  const during = wline({ [LIBDIR]: { [LIB]: before } }, board, T('2026-09-25T03:00:00Z'));
  assert.match(during, /librarian waiting on YOUR answer since [0-9]{2}:04/, during);
  const done = wline({ [LIBDIR]: { [LIB]: after } }, board, T('2026-09-25T05:33:00Z'));
  assert.doesNotMatch(done, /waiting on YOUR answer/, done);
});

test('WAITING — the test file itself reads NO real transcript: CONSONANCE_PROJECTS_DIR is an empty temp dir', () => {
  assert.ok(process.env.CONSONANCE_PROJECTS_DIR && fs.readdirSync(process.env.CONSONANCE_PROJECTS_DIR).length === 0);
  assert.strictEqual(mod().openQuestion(''), null);
});

test('WAITING — a subagent (sidechain) row after the question does not hide it, as main.rs last_request skips them', () => {
  const side = Object.assign(TX.said(T0 + 1000, 'subagent chatter'), { isSidechain: true });
  const t = wline({ [LIBDIR]: { [LIB]: [TX.ask(T0, 'toolu_q1'), side] } }, [SEAT_ROW(T0 - MIN, LIB)], T0 + 10 * MIN);
  assert.match(t, /librarian waiting on YOUR answer/, t);
});

test('WAITING — the chair is "chair" even where letters.json gives its session a letter (D\'s does: "D") (mutant W12)', () => {
  const t = wline({ 'C--Consonance-instances-main': { [MAIN_T]: [TX.ask(T0, 'toolu_m')] } }, [SEAT_ROW(T0 - MIN, MAIN_T)], T0 + 10 * MIN,
    { lettersMap: Object.assign({ [MAIN_T]: 'D' }, LET_WITH_LIB) });
  assert.match(t, /chair waiting on YOUR answer/, t);
  assert.doesNotMatch(t, /\bD waiting on YOUR answer/, t);
});

// D309 (seat A): the receiver's row now ends on the app's send line. The pairing reads the tag plus the first 60 characters, so a
// trailing line must not unpair a ring from its receipt.
test('UNRECEIVED — a receipt row that ends on the send line (sent, or sent and held) still pays for its ring (D309)', () => {
  for (const stamp of ['\n[sent 2026-10-12T07:25:51Z · Oct 12, 1:25 AM local]',
    '\n[sent 2026-10-12T07:25:51Z · Oct 12, 1:25 AM local · HELD 312 s · delivered 2026-10-12T07:31:03Z · Oct 12, 1:31 AM local]']) {
    const row = RECV(T0 + 2 * MIN, RING2); row.text += stamp;
    const t = qline([SEND(T0, 'Unconfirmed', RING2), row], T0 + 15 * MIN);
    assert.doesNotMatch(t, /UNRECEIVED/, t);
  }
  const row = RECV(T0 + 2 * MIN, RING2, 'B'); row.text += '\n[sent 2026-10-12T07:25:51Z · Oct 12, 1:25 AM local]';
  assert.doesNotMatch(qline([SEND(T0, 'Unconfirmed', RING2, 'B'), row], T0 + 15 * MIN), /UNRECEIVED/, 'a pane ring too');
});

// ── D628: the owed visit reads the pulse's own collation (O, 2026-11-03) ─────────────────────────────
// The keep-warm actuator (main.rs keep_warm_send) asks `chain-status.js --owed-json` whether the seat it
// is about to visit is OWED an action. The answer must be the SAME verdict the pulse line prints, from
// the same code, so these rows drive owedVisit and line() over one fixture and compare.
const CALL_LIB_AT = (ts, letter, p) => ({ pane: 'chair', role: 'committee', ts,
  text: 'call_librarian ' + letter + ' -> LIB [Received]: "D900 part 1: ' + p + ' (lighthouse 1234abcd)…"' });

test('D628 owedVisit: holder panes, B still owing, names the lap and exactly the pulse\'s owing letters', () => {
  const s = store(WORKING(1000), [DISPATCH(1100, A), DISPATCH(1200, B), CALL_LIB_AT(1300, 'A', 'exo_memory/handback/p-d900-a-A_2026-11-03.md')]);
  const v = mod().owedVisit({ ledger: s.ledger, now: 9e6 });
  assert.strictEqual(v.state, 'owing');
  assert.strictEqual(v.lap, 'L900');
  assert.deepStrictEqual(v.owing, ['B']);
  assert.match(mod().line({ ledger: s.ledger, now: 9e6, dirty: 0 }).text, /handbacks 1 of 2 \(owing B\)/, 'the pulse and the visit disagree');
  s.cleanup();
});

test('D628 owedVisit: all in, the round with each letter\'s newest hand-back pointer', () => {
  const s = store(WORKING(1000), [DISPATCH(1100, A), DISPATCH(1200, B),
    CALL_LIB_AT(1300, 'A', 'exo_memory/handback/p-d900-old-A_2026-11-03.md'),
    CALL_LIB_AT(1350, 'A', 'exo_memory/handback/p-d900-a-A_2026-11-03.md'),
    HANDBACK(1400, 'B')]);
  const v = mod().owedVisit({ ledger: s.ledger, now: 1400 + 65 * 60000 });
  assert.strictEqual(v.state, 'all-in');
  assert.deepStrictEqual(v.round, ['A', 'B']);
  assert.deepStrictEqual(v.pointers, { A: 'exo_memory/handback/p-d900-a-A_2026-11-03.md' }, 'newest pointer per letter; a bare post carries none');
  assert.match(mod().line({ ledger: s.ledger, now: 1400 + 65 * 60000, dirty: 0 }).text, /HANDBACKS IN, NOT COLLATED — 2 of 2 \(A,B\)/);
  s.cleanup();
});

test('D628 owedVisit: the panes are not the holder, so nobody is owed a visit (the pulse prints no hand-back count either)', () => {
  const lap = [WORKING(1000)[0], { lap: 'L900', stage: 'chain', at: 1000, chain: 'dispatched', holder: 'chair' }];
  const s = store(lap, [DISPATCH(1100, A)]);
  const v = mod().owedVisit({ ledger: s.ledger, now: 9e6 });
  assert.strictEqual(v.state, 'n/a');
  assert.ok(!v.owing && !v.round, JSON.stringify(v));
  assert.ok(!/HANDBACKS IN|handbacks /.test(mod().line({ ledger: s.ledger, now: 9e6, dirty: 0 }).text));
  s.cleanup();
});

test('D628 owedVisit: an unreadable board is unknown, never an owed or all-in claim', () => {
  const s = store(WORKING(1000), [], { rawBoard: '{not json' });
  const v = mod().owedVisit({ ledger: s.ledger, now: 9e6 });
  assert.strictEqual(v.state, 'unknown', JSON.stringify(v));
  s.cleanup();
});

test('D628 --owed-json prints owedVisit\'s object on stdout, and nothing else', () => {
  const s = store(WORKING(1000), [DISPATCH(1100, A), DISPATCH(1200, B), CALL_LIB_AT(1300, 'A', 'exo_memory/handback/p-d900-a-A_2026-11-03.md')]);
  const r = spawnSync(NODE, [READER, '--owed-json', '--ledger', s.ledger], { encoding: 'utf8', env: Object.assign({}, process.env) });
  assert.strictEqual(r.status, 0, r.stderr);
  const v = JSON.parse(r.stdout);
  assert.strictEqual(v.state, 'owing');
  assert.deepStrictEqual(v.owing, ['B']);
  s.cleanup();
});

test('D628 owedVisit: a pointer rung before the anchor (an earlier, filed lap) is not this round\'s hand-back path', () => {
  const lap = [
    { lap: 'L899', stage: 'open', at: 500, initiator: 'human', inquiry: 'x', guess: ['a/b.js'], blind: true, head: null },
    { lap: 'L899', stage: 'chain', at: 900, chain: 'filed', holder: 'chair' },
    ...WORKING(1000),
  ];
  const s = store(lap, [CALL_LIB_AT(800, 'A', 'exo_memory/handback/p-d899-old-A_2026-11-02.md'), DISPATCH(1100, A), HANDBACK(1300, 'A')]);
  const v = mod().owedVisit({ ledger: s.ledger, now: 1300 + 5 * 60000 });
  assert.strictEqual(v.state, 'all-in', JSON.stringify(v));
  assert.deepStrictEqual(v.pointers, {}, 'the last lap\'s pointer was offered as this round\'s');
  s.cleanup();
});

// ── D633: the pulse TRIMMED (O, 2026-11-03; fix 5, plan_room_fixes_2_5 part D633; D627 part 3 measured each item) ───
// KEEP: QUEUED, the hand-back counts, HANDBACKS IN (and what the plan names neither way). DROP: STALE, dirty, the sync
// segment, the chain/holder/age/+N/unwitnessed/older/rows-only tail, "fused" and UNRECEIVED. Every drop row carries an
// untrimmed control proving the fixture DOES produce the item, so a drop can never pass on a fixture that lacks it.
const T633 = Date.parse('2026-11-03T14:00:00Z');
const Q633 = { list: [{ seat: 'E', age: 24 * 60000, waiting: 2, since: T633 - 24 * 60000 }],
  unreceived: [{ from: 'O', to: 'librarian', age: 45 * 60000, since: T633 - 45 * 60000, receipt: 'Unconfirmed' }], waiting: [], why: null };
const STALE633 = () => [{ lap: 'D501', age: 139 * 3600000, holder: 'chair' }];
const both633 = (s, extra = {}) => {
  const o = { ledger: s.ledger, now: T633, dirty: 33, handbacks: ['p-d433-P_2026-10-22.md'], queued: Q633, staleLaps: STALE633, ...extra };
  return { full: mod().line(o).text, trim: mod().line({ ...o, trim: true }).text };
};
// a second, OLDER open lap, so the head stays L900 (holder panes) and the line also carries '+1 more open'
const LAP633 = [{ lap: 'L899', stage: 'open', at: 500, initiator: 'human', inquiry: 'y', guess: ['a/b.js'], blind: true, head: null },
  { lap: 'L899', stage: 'chain', at: 600, chain: 'dispatched', holder: 'chair' }, ...WORKING(1000)];

test('D633 the trimmed pulse KEEPS the hand-back count and QUEUED', () => {
  const s = store(LAP633, [DISPATCH(1100, A), DISPATCH(1200, B), HANDBACK(1300, 'A')]);
  const { trim } = both633(s);
  assert.match(trim, /handbacks 1 of 2 \(owing B\)/, trim);
  assert.match(trim, /QUEUED E 24m, 2 waiting \(receiver busy since \d\d:\d\d\)/, trim);
  s.cleanup();
});

test('D633 the trimmed pulse KEEPS HANDBACKS IN, NOT COLLATED', () => {
  const s = store(LAP633, [DISPATCH(1100, A), DISPATCH(1200, B), HANDBACK(1300, 'A'), HANDBACK(1400, 'B')]);
  assert.match(both633(s).trim, /HANDBACKS IN, NOT COLLATED — 2 of 2 \(A,B\)/);
  s.cleanup();
});

test('D633 the trimmed pulse DROPS STALE, dirty, the sync segment, the chain tail and UNRECEIVED (each present untrimmed)', () => {
  const s = store(LAP633, [DISPATCH(1100, A), DISPATCH(1200, B), HANDBACK(1300, 'A')]);
  const { full, trim } = both633(s);
  for (const [name, re] of [['STALE', /STALE D501/], ['dirty', /dirty 33 repo-wide/], ['sync', /this machine only|in sync|NOT in sync/],
    ['chain', /chain: L900/], ['holder', /holder panes/], ['+N more open', /\+1 more open/], ['UNRECEIVED', /UNRECEIVED O→librarian/]]) {
    assert.match(full, re, 'control: the untrimmed line has ' + name + ': ' + full);
    assert.doesNotMatch(trim, re, name + ' was not dropped: ' + trim);
  }
  const bareAge = (l) => l.split(' · ').some((p) => /^\d+[smh]$/.test(p));
  assert.ok(bareAge(full), 'control: the untrimmed line has the bare age: ' + full);
  assert.ok(!bareAge(trim), 'the bare age was not dropped: ' + trim);
  s.cleanup();
});

test('D633 the trimmed pulse DROPS fused', () => {
  const raw = JSON.stringify(DISPATCH(1100, A)) + '\n' + FUSE(HANDBACK(1300, 'A'), { pane: 'x', role: 'user', text: 'replayed', ts: 900 });
  const s = store(WORKING(1000), [], { rawBoard: raw });
  const { full, trim } = both633(s);
  assert.match(full, /board line\(s\) fused/, 'control: ' + full);
  assert.doesNotMatch(trim, /fused/, trim);
  assert.match(trim, /HANDBACKS IN, NOT COLLATED — 1 of 1 \(A\)/, 'the fused line is still READ, only not printed: ' + trim);
  s.cleanup();
});

test('D633 the trimmed pulse DROPS unwitnessed, older and rows only, and says nothing when nothing is kept', () => {
  const fx = fixture([...DEAD('L010', 1000), ...ALIVE('L011', 2000)]);
  const full = mod().line({ ledger: fx.ledger, now: 9e6, dirty: 0, queued: { list: [], why: null } });
  const trim = mod().line({ ledger: fx.ledger, now: 9e6, dirty: 0, queued: { list: [], why: null }, trim: true });
  assert.match(full.text, /unwitnessed \(L010\)/, 'control: ' + full.text);
  assert.match(full.text, /rows only/, 'control: ' + full.text);
  assert.strictEqual(trim.text, null, 'nothing kept, so nothing printed: ' + trim.text);
  assert.ok(trim.why, 'and the silence says why');
  fx.cleanup();
});

test('D633 the CLI (the channel the pulse reads) prints the TRIMMED line; --full prints the whole one', () => {
  const s = store(LAP633, [DISPATCH(1100, A), DISPATCH(1200, B), HANDBACK(1300, 'A')]);
  const plain = run(READER, ['--ledger', s.ledger], s.ledger), full = run(READER, ['--ledger', s.ledger, '--full'], s.ledger);
  assert.strictEqual(plain.code, 0, plain.stderr);
  assert.match(plain.stdout, /handbacks 1 of 2 \(owing B\)/, plain.stdout);
  assert.doesNotMatch(plain.stdout, /chain: |holder |dirty |in sync|this machine only/, plain.stdout);
  assert.match(full.stdout, /chain: L900 WORKING · holder panes/, full.stdout);
  s.cleanup();
});

test('D633 (the chair, 08:48) the trimmed pulse DROPS delivery-unconfirmed; it stays computed and in --full', () => {
  const UNCONF = (ts, id) => ({ pane: 'chair', role: 'committee', ts,
    text: 'chair injected (chair: claude-opus-5) -> ' + id.slice(0, 8) + ' [WRITTEN BUT UNCONFIRMED — no render in the pane\'s capture within 1800ms]: go' });
  const s = store(LAP633, [UNCONF(1100, A), DISPATCH(1200, B), HANDBACK(1300, 'A')]);
  const { full, trim } = both633(s);
  assert.match(full, /1 dispatch\(es\) delivery-unconfirmed/, 'control: the untrimmed line has it: ' + full);
  assert.doesNotMatch(trim, /delivery-unconfirmed/, 'not dropped: ' + trim);
  assert.match(trim, /handbacks 1 of 2 \(owing B\)/, 'the count beside it is still printed: ' + trim);
  s.cleanup();
});

// ---------------------------------------------------------------- D675: the idle holder in the pulse (P, 2026-11-14)
// The guard in heavy-run.js names a holder whose whole tree used no CPU for five minutes, on the BOARD, which no seat reads: on 11-14 E's
// filter landing held slot 2 for 50 minutes with nothing under it, named three times. This clause puts it in the one line the chair and the
// librarian read at every prompt, from the lock files and the guard's own rows, while that holder still holds. Its line is a prompt to look,
// never grounds to stop a holder (the guard's own rule).
const HR = require('./heavy-run.js');
// The guard's row of 2026-11-14T04:21:30Z, copied verbatim from the live board (no drive path in it). E's slot-2 lock file is gone; its record
// here is rebuilt from the row's own description of it (seat, pid, cmd, since).
const E_CMD = 'dreamzone-3 E LANDING d675-filter-c c9209c3 on main e0fcdec (merge 8249d58): build.bat test + dz-gym and dz-world self-tests at BelowNormal, each exit read directly (not a timing session)';
const E_STARTED = '2026-11-14T04:15:14.039Z';
const GUARD_ROW = { pane: 'P', role: 'committee', ts: 1794630090151, ts_source: 'push',
  text: 'heavy-run: IDLE HOLDER — a2122153 pid 25928 (' + E_CMD + ', since ' + E_STARTED + '): its whole process tree (node.exe, cmd.exe) used 0.00 s of CPU in the last 5 min. An idle shell that Git Bash started with its `cmd /c` rewritten into a drive argument looks like this. Reported only: nothing is stopped or released (L202).' };
const E_LOCK = { pid: 25928, seat: 'a2122153', cmd: E_CMD, started: E_STARTED, token: 'e-landing' };
const AT_0422 = Date.parse('2026-11-14T04:22:00Z');
const ALIVE_THEN = { alive: () => true, identify: () => null };   // the holder as it was at 04:22Z: alive (the pid is gone now)
function idleStore({ board = [GUARD_ROW], lock2 = E_LOCK } = {}) {
  const fx = fixture([]);
  if (board !== null) fs.writeFileSync(path.join(fx.dir, 'board.jsonl'), board.map((r) => JSON.stringify(r)).join('\n') + '\n');
  if (lock2) fs.writeFileSync(path.join(fx.dir, 'heavy-run.2.lock'), JSON.stringify(lock2));
  return fx;
}
const idleLine = (fx, extra = {}) => mod().line({ ledger: fx.ledger, now: AT_0422, dirty: 0, handbacks: [], idleWitness: ALIVE_THEN, blindState: () => ({ blind: false }), ...extra });

test('IDLE HOLDER (RED FIRST): the pulse built from the 04:21:30Z guard row and E\'s slot-2 lock at 04:22Z carries the holder, with no lap open', () => {
  const fx = idleStore();
  try {
    const r = idleLine(fx);
    assert.ok(r.text, 'the line must not be empty: ' + JSON.stringify(r));
    assert.match(r.text, /IDLE HOLDER a2122153 slot 2, held 7m, nothing under it \(named 1x, last 04:21Z\)/);
  } finally { fx.cleanup(); }
});

test('IDLE HOLDER rides the trimmed pulse (the CLI\'s default), not only --full', () => {
  const fx = idleStore();
  try { assert.match(idleLine(fx, { trim: true }).text || '', /IDLE HOLDER a2122153 slot 2/); } finally { fx.cleanup(); }
});

test('IDLE HOLDER through the hook\'s own call shape: the reader spawned as userprompt-submit.js spawns it, its FIRST line carries the holder', () => {
  // dev/shell/hooks/userprompt-submit.js:263-268 on D (and userprompt_pulse.py:322 on L): `node chain-status.js`, 3,000 ms, first line kept.
  // A spawned reader judges liveness for real, so the holder is this test process, described and named by the guard's own code.
  const fx = fixture([]);
  try {
    const lock = { pid: process.pid, seat: 'a2122153', cmd: 'E LANDING (hook-shape row)', started: new Date(Date.now() - 7 * 60000).toISOString(), token: 'hook' };
    let text = '';
    HR.reportIdle(lock, { cpu: 0, minutes: 5, names: ['node.exe', 'cmd.exe'] }, { log: (s) => { text = s; }, dataDir: fx.dir, env: {} });
    assert.ok(text.startsWith('heavy-run: IDLE HOLDER — '), 'the guard\'s own sentence');
    fs.writeFileSync(path.join(fx.dir, 'board.jsonl'), JSON.stringify({ pane: 'P', role: 'committee', ts: Date.now() - 60000, text }) + '\n');
    fs.writeFileSync(path.join(fx.dir, 'heavy-run.lock'), JSON.stringify(lock));
    const r = spawnSync(NODE, [READER], { encoding: 'utf8', timeout: 3000, env: { ...process.env, CONSONANCE_DATA: fx.dir, LAP_LEDGER: fx.ledger } });
    const first = (r.stdout || '').trim().split(String.fromCharCode(10))[0];
    assert.match(first, /IDLE HOLDER a2122153 slot 1, held 7m, nothing under it \(named 1x, last [0-9]{2}:[0-9]{2}Z\)/, 'stdout: ' + r.stdout + ' stderr: ' + r.stderr);
  } finally { fx.cleanup(); }
});

test('IDLE HOLDER: a released lock gets no line', () => {
  const fx = idleStore({ lock2: null });
  try { assert.doesNotMatch(idleLine(fx).text || '', /IDLE HOLDER/); } finally { fx.cleanup(); }
});

test('IDLE HOLDER: a lock re-taken by another run, even on the same pid, gets no line', () => {
  const fx = idleStore({ lock2: { ...E_LOCK, cmd: 'B js-suite', started: '2026-11-14T04:20:00.000Z', token: 'other' } });
  try { assert.doesNotMatch(idleLine(fx).text || '', /IDLE HOLDER/); } finally { fx.cleanup(); }
});

test('IDLE HOLDER: a guard row from before the holder took the lock does not count', () => {
  const fx = idleStore({ board: [{ ...GUARD_ROW, ts: Date.parse(E_STARTED) - 1000 }] });
  try { assert.doesNotMatch(idleLine(fx).text || '', /IDLE HOLDER/); } finally { fx.cleanup(); }
});

test('IDLE HOLDER: a live holder the guard never named gets no line', () => {
  const fx = idleStore({ board: [{ pane: 'C', role: 'committee', ts: AT_0422 - 1000, text: 'an ordinary board row' }] });
  try { assert.doesNotMatch(idleLine(fx).text || '', /IDLE HOLDER/); } finally { fx.cleanup(); }
});

test('IDLE HOLDER: a holder that is gone now (dead, old enough to need no second witness) gets no line', () => {
  const fx = idleStore();
  try { assert.doesNotMatch(idleLine(fx, { now: Date.parse(E_STARTED) + HR.YOUNG_MS + 60000, idleWitness: { alive: () => false } }).text || '', /IDLE HOLDER/); } finally { fx.cleanup(); }
});

test('IDLE HOLDER counts every naming of the same holder and gives the newest time', () => {
  const fx = idleStore({ board: [GUARD_ROW, { ...GUARD_ROW, pane: 'C', ts: GUARD_ROW.ts + 20000 }] });
  try { assert.match(idleLine(fx).text || '', /named 2x, last 04:21Z/); } finally { fx.cleanup(); }
});

test('IDLE HOLDER: a failure inside the clause is said, never silence (idle UNKNOWN)', () => {
  // (A directory named board.jsonl was the first fixture here: on Windows it stats as size 0 and reads as an EMPTY board, not an error,
  // so it could not make the read fail. The holder judgment throwing is a failure the clause really meets.)
  const fx = idleStore();
  try {
    const r = idleLine(fx, { idleWitness: { alive: () => { throw new Error('the liveness probe failed'); } } });
    assert.match(r.text || '', /idle UNKNOWN — the liveness probe failed/);
  } finally { fx.cleanup(); }
});

// ── L277: THE HEAD LAP IS NEVER ONE ANOTHER LAP HAS FILED AFTER (O, 2026-12-02) ─────────────────────
// The case (loop/stall_trace_pulse_head_lap_L262_2026-12-02.md): L262 was dispatched on 11-27 and never filed. Every lap
// after it was filed, so when L276 was filed the head fell back to L262, and every later dispatch and hand-back on the board
// counted as L262's round: a keep-warm went to O as a work turn for a lap O was never in. Tonight's shape, small: an old lap
// left `dispatched` to the panes, a newer lap dispatched and FILED after it, and board traffic after the filing.
const HEADLAP = () => ([
  { lap: 'L262', stage: 'open', at: 1000, initiator: 'chair', inquiry: 'x', guess: ['a/b.js'], blind: true, head: null },
  { lap: 'L262', stage: 'chain', at: 1100, chain: 'dispatched', holder: 'panes' },
  { lap: 'L276', stage: 'open', at: 5000, initiator: 'chair', inquiry: 'y', guess: ['c.js'], blind: true, head: null },
  { lap: 'L276', stage: 'chain', at: 5100, chain: 'dispatched', holder: 'panes' },
  { lap: 'L276', stage: 'chain', at: 9000, chain: 'filed', holder: 'librarian' },
]);

test('L277 THE BAR: an old lap left dispatched is NOT the head once a newer lap is filed after it (owedVisit and line agree)', () => {
  const s = store(HEADLAP(), [DISPATCH(6000, A), HANDBACK(8000, 'A'), DISPATCH(9500, B)]);
  // AMENDED BY NAME ("Ruled 05:2x", the 24 h floor): `now` was 9600, milliseconds after L262's last row, which the floor
  // rightly no longer skips. Tonight's L262 was five days old; three days keeps the case the row is for.
  const NOW = 1100 + 72 * H;
  try {
    const v = mod().owedVisit({ ledger: s.ledger, now: NOW });
    assert.notStrictEqual(v.lap, 'L262', 'the unfiled old lap captured the round: ' + JSON.stringify(v));
    assert.strictEqual(v.state, 'n/a', JSON.stringify(v));
    assert.ok(!v.owing && !v.round, 'nobody is owed a hand-back for a lap no one is in: ' + JSON.stringify(v));
    const t = mod().line({ ledger: s.ledger, now: NOW, dirty: 0, full: true }).text || '';
    assert.doesNotMatch(t, /chain: L262/, 'the pulse names the old lap as the chain position: ' + t);
    assert.doesNotMatch(t, /handbacks \d+ of \d+|HANDBACKS IN/, 'the pulse counts a round for it: ' + t);
  } finally { s.cleanup(); }
});

test('L277 no false skip: with nothing filed after it, the old lap is still the head and its round is still counted', () => {
  const rows = HEADLAP().filter((r) => !(r.lap === 'L276' && r.chain === 'filed'));
  const s1 = store(rows.filter((r) => r.lap === 'L262'), [DISPATCH(1200, A)]);
  try { assert.strictEqual(mod().owedVisit({ ledger: s1.ledger, now: 9600 }).lap, 'L262', 'a lone open lap must stay the head'); } finally { s1.cleanup(); }
  const s2 = store(rows, [DISPATCH(6000, A)]);   // L276 open and newer: it leads, as before
  try { assert.strictEqual(mod().owedVisit({ ledger: s2.ledger, now: 9600 }).lap, 'L276'); } finally { s2.cleanup(); }
});

test('L277 a lap opened AFTER the filing is the head, and its round starts at that filing', () => {
  const rows = HEADLAP().concat([
    { lap: 'L277', stage: 'open', at: 9200, initiator: 'chair', inquiry: 'z', guess: ['d.js'], blind: true, head: null },
    { lap: 'L277', stage: 'chain', at: 9300, chain: 'dispatched', holder: 'panes' }]);
  const s = store(rows, [DISPATCH(6000, A), HANDBACK(8000, 'A'), DISPATCH(9500, B)]);
  try {
    const v = mod().owedVisit({ ledger: s.ledger, now: 9600 });
    assert.strictEqual(v.lap, 'L277', JSON.stringify(v));
    assert.deepStrictEqual(v.owing, ['B'], 'the round is the dispatches after L276\'s filing only: ' + JSON.stringify(v));
  } finally { s.cleanup(); }
});

test('L277 the skipped lap is still OPEN and still named stale: only the head choice changed', () => {
  const rows = HEADLAP(), now = 1100 + 25 * 60 * 60 * 1000;
  assert.deepStrictEqual(mod().openLaps(rows).map((r) => r.lap), ['L262'], 'openLaps must not hide an unfiled lap');
  assert.deepStrictEqual(mod().staleLaps(rows, now).map((r) => r.lap), ['L262'], 'an abandoned lap must still be named');
});

// ── L277 "Ruled 05:2x": THE 24-HOUR FLOOR ───────────────────────────────────────────────────────────────────────
// Laps run in parallel. Over the real ledger the head rule without a floor passed over a LIVE lap 100 times (median 7 min,
// 88 while the panes held it), and during each the pulse went quiet. So a lap is skipped only when a later lap was filed
// after its last row AND that last row is more than 24 h old (STALE_MS, the stale rule's own floor).
test('L277 the floor: a live lap a later filing passes over WITHIN 24 h stays the head, and its round is still counted', () => {
  const t0 = 1e9;
  const rows = [
    { lap: 'L300', stage: 'open', at: t0, initiator: 'chair', inquiry: 'x', guess: ['a.js'], blind: true, head: null },
    { lap: 'L300', stage: 'chain', at: t0 + 100, chain: 'dispatched', holder: 'panes' },
    { lap: 'L301', stage: 'open', at: t0 + 1 * H, initiator: 'chair', inquiry: 'y', guess: ['b.js'], blind: true, head: null },
    { lap: 'L301', stage: 'chain', at: t0 + 1 * H + 100, chain: 'dispatched', holder: 'panes' },
    { lap: 'L301', stage: 'chain', at: t0 + 2 * H, chain: 'filed', holder: 'librarian' },
  ];
  const s = store(rows, [DISPATCH(t0 + 200, A)]);
  try {
    const now = t0 + 3 * H;   // the parallel lap was filed an hour ago; L300's panes are still working, two hours in
    const v = mod().owedVisit({ ledger: s.ledger, now });
    assert.strictEqual(v.lap, 'L300', 'a live lap went quiet because a parallel lap was filed: ' + JSON.stringify(v));
    assert.strictEqual(v.state, 'owing', JSON.stringify(v));
    assert.match(mod().line({ ledger: s.ledger, now, dirty: 0, full: true }).text || '', /chain: L300/);
  } finally { s.cleanup(); }
});

// ---------------------------------------------------------------- L368 (B): the fanout holder

const FAN_ROW = { lap: 'L007', stage: 'chain', at: 2000, chain: 'dispatched', holder: 'fanout', to: ['B', 'C'] };

test('fanout: the pulse draws the holder and the round count from the chair collect file', () => {
  const fx = fixture([OPEN_ROW, FAN_ROW]);
  const store = path.join(fx.dir, 'fanout-collect.jsonl');
  let r = mod().line({ ledger: fx.ledger, now: 3000, dirty: 0 });
  assert.match(r.text, /holder fanout/);
  assert.match(r.text, /fanout 0 of 2 collected \(owing B,C\)/, r.text);
  fs.writeFileSync(store, JSON.stringify({ lap: 'L007', round: 2000, letter: 'B', text: 'x', at: 2500 }) + '\n');
  r = mod().line({ ledger: fx.ledger, now: 3000, dirty: 0 });
  assert.match(r.text, /fanout 1 of 2 collected \(owing C\)/, r.text);
  fs.appendFileSync(store, JSON.stringify({ lap: 'L007', round: 1500, letter: 'C', text: 'an older round', at: 1600 }) + '\n');
  assert.match(mod().line({ ledger: fx.ledger, now: 3000, dirty: 0 }).text, /owing C/, 'a ring from another round is not this one');
  fs.appendFileSync(store, JSON.stringify({ lap: 'L007', round: 2000, released: true, at: 2900 }) + '\n');
  assert.match(mod().line({ ledger: fx.ledger, now: 3000, dirty: 0 }).text, /fanout 2 of 2 in, released to the chair once/);
  fx.cleanup();
});

test('fanout: the keep-warm owes no visit under fanout, and says why', () => {
  const fx = fixture([OPEN_ROW, FAN_ROW]);
  const v = mod().owedVisit({ ledger: fx.ledger, now: 3000 });
  assert.strictEqual(v.state, 'n/a');
  assert.match(v.why, /^fanout: the chair collects the round itself/);
  fx.cleanup();
});

// L370 (pane C, piece 4 fix 6, red first): the graph-edge and premise-disputed rows (plan_graph_build_2026-12-14-D.md, the seams) are
// events: counted on their lap, never its baton (the holder stays the last baton row's) and never damage.
test('L370: a graph-edge or premise-disputed row leaves the lap open with its holder, undamaged and counted', () => {
  const rows = [
    { lap: 'D716', stage: 'chain', chain: 'working', holder: 'panes', at: 100 },
    { lap: 'D716', stage: 'chain', chain: 'graph-edge', from: 'n1', to: 'n2', gates: ['scope'], ok: true, at: 200, by: 'app' },
    { lap: 'D716', stage: 'chain', chain: 'premise-disputed', from: 'C', note: 'x', at: 300 },
  ];
  const open = mod().openLaps(rows);
  assert.strictEqual(open.length, 1);
  assert.deepStrictEqual([open[0].chain, open[0].holder], ['working', 'panes']);
  const l = mod().chainLaps(rows)[0];
  assert.strictEqual(l.damaged, false, 'an event row is not damage');
  assert.strictEqual(l.events, 2, 'and it is counted');
  assert.deepStrictEqual([l.newest.chain, l.at], ['working', 100], 'the baton row is the newest');
});
test('L370: a lap holding only event rows is no open lap', () => {
  const rows = [{ lap: 'D716', stage: 'chain', chain: 'graph-edge', from: 'n1', to: 'n2', ok: false, at: 200, by: 'app' }];
  assert.strictEqual(mod().openLaps(rows).length, 0);
});

// L370 piece 5 (pane C, red first): a premise_disputed back-edge is counted APART from the graph's edges and replans (the research's
// critique 4: "a back-edge counted apart from replans"), so the falsifier can count pane->hub corrections per lap.
test('L370 piece 5: premise-disputed rows are counted apart, and still in events', () => {
  const rows = [
    { lap: 'D716', stage: 'chain', chain: 'working', holder: 'panes', at: 100 },
    { lap: 'D716', stage: 'chain', chain: 'graph-edge', from: 'n1', to: 'n2', ok: true, at: 200, by: 'app' },
    { lap: 'D716', stage: 'chain', chain: 'premise-disputed', from: 'C', note: 'x', at: 300 },
    { lap: 'D716', stage: 'chain', chain: 'premise-disputed', from: 'E', note: 'y', at: 400 },
  ];
  const l = mod().chainLaps(rows)[0];
  assert.strictEqual(l.disputes, 2);
  assert.strictEqual(l.events, 3);
  assert.strictEqual(mod().chainLaps([rows[0]])[0].disputes, 0, 'none is zero, not missing');
});

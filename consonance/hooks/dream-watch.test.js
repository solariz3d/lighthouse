// dream-watch.test.js — run: node consonance/hooks/dream-watch.test.js
//
// Zero dependencies, matching the hooks' own style: they are installed by copy onto a
// machine that has node and nothing else. There is no JS test harness in this repo (the
// Rust side has cargo, the live loop has pytest); this file is the whole harness for the
// hook layer, and it is deliberately runnable with one command and no install.
//
// What it covers is what a hook can get wrong silently: a parse that fails and returns a
// plausible-looking nothing (the BOM lesson, twice), a signed/unsigned confusion that
// turns a real failure into a benign one, and a cooldown that swallows a NEW failure
// because an old one already spoke.
'use strict';

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const W = require('./dream-watch.js');

let pass = 0;
const fails = [];
function t(name, fn) {
  try { fn(); pass++; }
  catch (e) { fails.push(`${name}\n    ${e.message.split('\n')[0]}`); }
}

// ── parseTaskQuery ──────────────────────────────────────────────────────────
// Captured from this bed, 2026-07-27, and verbatim except for ONE field. /fo LIST /v repeats
// every field once per trigger; the parser must take the first block and not trip over the
// repeats, which is the whole point of the fixture.
//
// HostName CARRIED THIS MACHINE'S REAL COMPUTER NAME UNTIL 2026-09-06, and it was shipping to a
// repository that is public today. It was the last identity survivor in the generated tree, and it
// slipped every class the sanitiser had: not a handle, not an email, not a path — a HOSTNAME,
// which happened to carry the keeper's given name as an upper-case prefix, so the name-token
// rule's TRAILING WORD BOUNDARY walked past it. Case was not the problem; that rule was already
// case-insensitive.
//
// FIXED IN BOTH PLACES, DELIBERATELY. `gen-consumer.js` grew a HOSTNAME class, keyed on the FIELD
// rather than on any name, so the next one is caught — including on a machine whose name contains
// nobody's name. And the value here is neutralised so the private tree stops carrying it at all.
// Fixing only the generator would leave a real hostname sitting in a public repository; fixing
// only the fixture would leave the class absent, and the next hostname would ship.
//
// The value is inert to every assertion below — this fixture exists to exercise the REPEAT, and
// nothing reads HostName's value. Checked before the edit rather than asserted after: `grep -n
// HostName` over this file returns the two fixture lines and nothing else.
const REAL = `
Folder: \\
HostName:                             EXAMPLE-HOST
TaskName:                             \\Consonance Dream Cycle
Next Run Time:                        2026-07-27 10:30:00 AM
Status:                               Ready
Last Run Time:                        2026-07-27 12:26:22 AM
Last Result:                          -2147020576
Scheduled Task State:                 Enabled

HostName:                             EXAMPLE-HOST
TaskName:                             \\Consonance Dream Cycle
Next Run Time:                        2026-07-27 10:30:00 AM
Status:                               Ready
Last Run Time:                        2026-07-27 12:26:22 AM
Last Result:                          -2147020576
Scheduled Task State:                 Enabled
`;

t('parseTaskQuery reads the first block of a repeated /v listing', () => {
  const p = W.parseTaskQuery(REAL);
  assert.strictEqual(p.lastResult, -2147020576);
  assert.strictEqual(p.lastRun, '2026-07-27 12:26:22 AM');
  assert.strictEqual(p.status, 'Ready');
});

t('parseTaskQuery survives a task that has never run', () => {
  const p = W.parseTaskQuery('TaskName: \\X\nLast Run Time: N/A\nLast Result: 267011\n');
  assert.strictEqual(p.lastResult, 267011);
  assert.strictEqual(p.lastRun, 'N/A');
});

t('parseTaskQuery returns null on junk rather than a plausible empty', () => {
  assert.strictEqual(W.parseTaskQuery('ERROR: cannot find the file specified.'), null);
  assert.strictEqual(W.parseTaskQuery(''), null);
  assert.strictEqual(W.parseTaskQuery(null), null);
});

t('parseTaskQuery tolerates an unparsable result without inventing one', () => {
  const p = W.parseTaskQuery('TaskName: \\X\nLast Result: \n');
  assert.strictEqual(p.lastResult, null);
});

// ── classifyResult ──────────────────────────────────────────────────────────
t('classifyResult treats success and the two running/never-ran codes as healthy', () => {
  assert.strictEqual(W.classifyResult(0), null);
  assert.strictEqual(W.classifyResult(267009), null); // 0x41301 running
  assert.strictEqual(W.classifyResult(267011), null); // 0x41303 not yet run
  assert.strictEqual(W.classifyResult(null), null);
  assert.strictEqual(W.classifyResult(undefined), null);
});

t('classifyResult normalises the SIGNED int schtasks prints — this is the live failure', () => {
  const signed = W.classifyResult(-2147020576);
  const unsigned = W.classifyResult(2147946720);
  assert.ok(signed && /0x800710E0/.test(signed), `expected 0x800710E0, got ${signed}`);
  assert.strictEqual(signed, unsigned, 'signed and unsigned forms must classify identically');
  assert.ok(/power conditions/i.test(signed), 'the one code this bed actually hit should be named');
});

t('classifyResult reports an unknown code as bare hex rather than guessing', () => {
  assert.strictEqual(W.classifyResult(5), '0x00000005');
});

// ── staleThresholdMs ────────────────────────────────────────────────────────
const H = 3600 * 1000;
t('staleThresholdMs floors at 48h so a normal quiet day never speaks', () => {
  assert.strictEqual(W.staleThresholdMs({}), 48 * H);                         // default 4/day -> 18h -> floor
  assert.strictEqual(W.staleThresholdMs({ dream_times: ['1', '2', '3', '4'] }), 48 * H);
  assert.strictEqual(W.staleThresholdMs({ dream_times: ['1', '2'] }), 48 * H); // 2/day -> 36h -> floor
});

t('staleThresholdMs stretches for a slow cadence', () => {
  assert.strictEqual(W.staleThresholdMs({ dream_times: ['04:30'] }), 72 * H); // 1/day -> 3 x 24h
});

t('staleThresholdMs lets config override, and ignores nonsense', () => {
  assert.strictEqual(W.staleThresholdMs({ dream_stale_hours: 6 }), 6 * H);
  assert.strictEqual(W.staleThresholdMs({ dream_stale_hours: 0 }), 48 * H);
  assert.strictEqual(W.staleThresholdMs({ dream_stale_hours: 'soon' }), 48 * H);
});

// ── buildLine ───────────────────────────────────────────────────────────────
const NOW = Date.parse('2026-07-27T04:00:00');
const healthy = {
  taskMissing: false, resultText: null, lastRun: '2026-07-27 00:26',
  newestDream: NOW - 3 * H, newestLog: NOW - 3 * H, instances: 3,
  dreamAgeMs: 3 * H, thresholdMs: 48 * H,
};

t('buildLine is silent when the cycle is healthy', () => {
  assert.strictEqual(W.buildLine(healthy), null);
});

t('buildLine names the 13-day silence this hook exists for', () => {
  const age = 13 * 24 * H;
  const line = W.buildLine({ ...healthy, newestDream: NOW - age, newestLog: NOW - age, dreamAgeMs: age });
  assert.ok(/13d/.test(line), line);
  assert.ok(/no dream in/.test(line), line);
});

t('buildLine reports a nonzero task result even while dreams are fresh', () => {
  const line = W.buildLine({ ...healthy, resultText: '0x800710E0 refused' });
  assert.ok(/scheduled task returned 0x800710E0/.test(line), line);
  assert.ok(/last run 2026-07-27 00:26/.test(line), line);
});

t('buildLine joins both findings when both are true', () => {
  const age = 13 * 24 * H;
  const line = W.buildLine({
    ...healthy, resultText: '0x800710E0 refused',
    newestDream: NOW - age, newestLog: NOW - age, dreamAgeMs: age,
  });
  assert.ok(/scheduled task returned/.test(line) && /no dream in/.test(line), line);
});

t('buildLine separates firing-and-skipping from silent — different failures, different first move', () => {
  const age = 13 * 24 * H;
  const line = W.buildLine({
    ...healthy, newestDream: NOW - age, dreamAgeMs: age, newestLog: NOW - 2 * H,
  });
  assert.ok(/firing and skipping/.test(line), line);
});

t('buildLine says so when a bed exists but has never dreamed', () => {
  const line = W.buildLine({ ...healthy, newestDream: 0, dreamAgeMs: Infinity });
  assert.ok(/no dream has ever been written on this bed/.test(line), line);
});

t('buildLine stays silent about dreams on a machine with no instances at all', () => {
  assert.strictEqual(W.buildLine({ ...healthy, newestDream: 0, instances: 0, dreamAgeMs: Infinity }), null);
});

t('buildLine reports a missing registration', () => {
  const line = W.buildLine({ ...healthy, taskMissing: true });
  assert.ok(/no "Consonance Dream Cycle" task is registered/.test(line), line);
});

t('buildLine never issues an instruction — facts only, per the digest law', () => {
  const age = 13 * 24 * H;
  const line = W.buildLine({
    ...healthy, resultText: '0x800710E0 refused',
    newestDream: NOW - age, newestLog: NOW - age, dreamAgeMs: age,
  });
  assert.ok(!/\byou should\b|\bre-run\b|\bplease\b|\bfix\b/i.test(line), `verdict language leaked: ${line}`);
});

// ── shouldEmit (the cooldown) ───────────────────────────────────────────────
t('shouldEmit speaks the first time', () => {
  assert.strictEqual(W.shouldEmit({}, 'a', NOW, W.COOLDOWN_MS), true);
  assert.strictEqual(W.shouldEmit(null, 'a', NOW, W.COOLDOWN_MS), true);
});

t('shouldEmit stays quiet for a repeat inside the window', () => {
  assert.strictEqual(W.shouldEmit({ line: 'a', at: NOW - 60000 }, 'a', NOW, W.COOLDOWN_MS), false);
});

t('shouldEmit speaks again once the window passes', () => {
  assert.strictEqual(W.shouldEmit({ line: 'a', at: NOW - 7 * H }, 'a', NOW, W.COOLDOWN_MS), true);
});

t('a NEW failure breaks the cooldown immediately — the whole point of keying on the reason', () => {
  assert.strictEqual(W.shouldEmit({ line: 'a', at: NOW - 60000 }, 'b', NOW, W.COOLDOWN_MS), true);
});

t('shouldEmit survives a corrupt state file', () => {
  assert.strictEqual(W.shouldEmit({ line: 'a', at: 'yesterday' }, 'a', NOW, W.COOLDOWN_MS), true);
});

// ── scanDreams (real filesystem, temp fixture) ──────────────────────────────
t('scanDreams finds the newest dream and the newest log across beds', () => {
  const root = require('../tools/scratch.js').mkdtemp('dreamwatch-');
  try {
    const a = path.join(root, 'sibling-a', 'dreams');
    const b = path.join(root, 'sibling-b', 'dreams');
    fs.mkdirSync(a, { recursive: true });
    fs.mkdirSync(b, { recursive: true });
    fs.writeFileSync(path.join(a, '2026-07-13_0646.md'), 'x');
    fs.writeFileSync(path.join(b, '2026-07-14_0157.md'), 'x');
    fs.writeFileSync(path.join(b, 'dream.log'), 'x');
    fs.writeFileSync(path.join(root, 'sibling-b', 'notes.md'), 'x'); // outside dreams/ — must be ignored

    const old = Date.now() - 10 * 24 * H;
    fs.utimesSync(path.join(a, '2026-07-13_0646.md'), old / 1000, old / 1000);
    const mid = Date.now() - 5 * 24 * H;
    fs.utimesSync(path.join(b, '2026-07-14_0157.md'), mid / 1000, mid / 1000);
    const recent = Date.now() - 2 * H;
    fs.utimesSync(path.join(b, 'dream.log'), recent / 1000, recent / 1000);

    const s = W.scanDreams(root, Date.now());
    assert.strictEqual(s.instances, 2);
    assert.ok(Math.abs(s.newestDream - mid) < 5000, 'newest .md should be the 5-day-old one');
    assert.ok(Math.abs(s.newestLog - recent) < 5000, 'dream.log tracked separately from dreams');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

t('scanDreams reports nothing rather than throwing when the instances dir is absent', () => {
  const s = W.scanDreams(path.join(os.tmpdir(), 'definitely-not-here-' + Date.now()), Date.now());
  // lastEvent/lastReason added 2026-08-24: the watcher now reads WHY the runner skipped, because
  // a deliberate skip (a human at the machine) is the guard working and must not read as a fault.
  assert.deepStrictEqual(s, { newestDream: 0, newestLog: 0, instances: 0, lastEvent: '', lastReason: '' });
});

t('scanDreams ignores a future mtime — clock skew is not evidence of health', () => {
  const root = require('../tools/scratch.js').mkdtemp('dreamwatch-');
  try {
    const d = path.join(root, 'sibling-a', 'dreams');
    fs.mkdirSync(d, { recursive: true });
    const f = path.join(d, 'future.md');
    fs.writeFileSync(f, 'x');
    const soon = Date.now() + 3 * 24 * H;
    fs.utimesSync(f, soon / 1000, soon / 1000);
    assert.strictEqual(W.scanDreams(root, Date.now()).newestDream, 0);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

// ── underDir (the global-install guard) ─────────────────────────────────────
t('underDir gates the hook to Consonance instances', () => {
  assert.strictEqual(W.underDir('C:\\Consonance\\instances\\sibling-a', 'C:\\Consonance\\instances'), true);
  assert.strictEqual(W.underDir('C:\\Consonance\\instances', 'C:\\Consonance\\instances'), true);
  assert.strictEqual(W.underDir('C:\\Users\\zackn\\code', 'C:\\Consonance\\instances'), false);
  assert.strictEqual(W.underDir('', 'C:\\Consonance\\instances'), false);
});

// ── END TO END: emit() and main(), the two paths that fail INVISIBLY ────────
//
// Added after a rotation read found the gap: every test above exercises a pure helper, and
// five mutations reachable only in emit()/main() broke the hook with the whole suite green —
// four of them into silence that looks healthy, which is verbatim the failure this hook was
// written to end. The tests below run the real file as a real subprocess against a fixture
// tree and read what a hook host would actually receive.
const { execFileSync } = require('child_process');
const HOOK = path.join(__dirname, 'dream-watch.js');

const TASK_FAILING = `TaskName:      \\Consonance Dream Cycle
Next Run Time: 2026-07-27 10:30:00 AM
Status:        Ready
Last Run Time: 2026-07-27 12:26:22 AM
Last Result:   -2147020576
`;
const TASK_OK = `TaskName:      \\Consonance Dream Cycle
Next Run Time: 2026-07-27 10:30:00 AM
Status:        Ready
Last Run Time: 2026-07-27 04:30:00 AM
Last Result:   0
`;

// A fixture bed: one instance, one dream of the given age, one log of the given age.
function bed(root, dreamAgeH, logAgeH) {
  const d = path.join(root, 'instances', 'sibling-fixture', 'dreams');
  fs.mkdirSync(d, { recursive: true });
  fs.mkdirSync(path.join(root, 'data'), { recursive: true });
  const md = path.join(d, '2026-07-14_0157.md');
  fs.writeFileSync(md, 'x');
  const t = (Date.now() - dreamAgeH * H) / 1000;
  fs.utimesSync(md, t, t);
  if (logAgeH != null) {
    const lg = path.join(d, 'dream.log');
    fs.writeFileSync(lg, 'x');
    const lt = (Date.now() - logAgeH * H) / 1000;
    fs.utimesSync(lg, lt, lt);
  }
  return { instances: path.join(root, 'instances'), data: path.join(root, 'data') };
}

// Run the hook exactly as a host does: JSON on stdin, read stdout.
function runHook(fx, taskFixture, cwd) {
  return execFileSync(process.execPath, [HOOK], {
    input: JSON.stringify({ cwd: cwd || path.join(fx.instances, 'sibling-fixture'), session_id: 'test' }),
    encoding: 'utf8',
    env: {
      ...process.env,
      CONSONANCE_DATA: fx.data,
      CONSONANCE_INSTANCES: fx.instances,
      CONSONANCE_DREAM_TASK_FIXTURE: taskFixture,
    },
  });
}

function withFixture(dreamAgeH, logAgeH, taskText, fn) {
  const root = require('../tools/scratch.js').mkdtemp('dreamwatch-e2e-');
  try {
    const fx = bed(root, dreamAgeH, logAgeH);
    let taskFixture = 'MISSING';
    if (taskText !== 'MISSING') {
      taskFixture = path.join(root, 'task.txt');
      fs.writeFileSync(taskFixture, taskText);
    }
    fn(fx, taskFixture);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

t('E2E: the host receives parseable JSON in the shape a UserPromptSubmit hook must return', () => {
  withFixture(13 * 24, 13 * 24, TASK_FAILING, (fx, tf) => {
    const out = runHook(fx, tf);
    const parsed = JSON.parse(out); // a wrong key or a truncated write dies here
    assert.strictEqual(parsed.hookSpecificOutput.hookEventName, 'UserPromptSubmit');
    assert.ok(
      typeof parsed.hookSpecificOutput.additionalContext === 'string' &&
        parsed.hookSpecificOutput.additionalContext.length > 0,
      'the line must arrive under hookSpecificOutput.additionalContext or the host delivers nothing'
    );
  });
});

t('E2E: the emitted line carries BOTH halves — the task verdict and the dream age', () => {
  withFixture(13 * 24, 13 * 24, TASK_FAILING, (fx, tf) => {
    const line = JSON.parse(runHook(fx, tf)).hookSpecificOutput.additionalContext;
    assert.ok(/0x800710E0/.test(line), `task verdict missing: ${line}`);
    assert.ok(/no dream in 13d/.test(line), `dream age missing: ${line}`);
  });
});

t('E2E: age is measured from the DREAM, not from the log — swapping them is invisible to unit tests', () => {
  // 13-day-old dream, 2-hour-old log: the runner is alive and its guards are eating the cycle.
  withFixture(13 * 24, 2, TASK_OK, (fx, tf) => {
    const line = JSON.parse(runHook(fx, tf)).hookSpecificOutput.additionalContext;
    assert.ok(/no dream in 13d/.test(line), `read the wrong file for age: ${line}`);
    assert.ok(/firing and skipping/.test(line), `the alive-but-skipping split was lost: ${line}`);
  });
});

t('E2E: a healthy bed produces NOTHING — no line, no stray output, exit 0', () => {
  withFixture(3, 3, TASK_OK, (fx, tf) => {
    assert.strictEqual(runHook(fx, tf).trim(), '');
  });
});

t('E2E: an unregistered task is reported even when the dreams are fresh', () => {
  withFixture(3, 3, 'MISSING', (fx, tf) => {
    const line = JSON.parse(runHook(fx, tf)).hookSpecificOutput.additionalContext;
    assert.ok(/no "Consonance Dream Cycle" task is registered/.test(line), line);
  });
});

t('E2E: the cooldown holds across processes — the second turn is silent', () => {
  withFixture(13 * 24, 13 * 24, TASK_FAILING, (fx, tf) => {
    assert.ok(runHook(fx, tf).trim().length > 0, 'first run must speak');
    assert.strictEqual(runHook(fx, tf).trim(), '', 'a stuck task must not stamp every turn');
  });
});

t('E2E: outside a Consonance instance the hook says nothing at all', () => {
  withFixture(13 * 24, 13 * 24, TASK_FAILING, (fx, tf) => {
    assert.strictEqual(runHook(fx, tf, os.tmpdir()).trim(), '');
  });
});

t('E2E: malformed stdin makes it fall back and stay quiet rather than crash', () => {
  withFixture(3, 3, TASK_OK, (fx, tf) => {
    const out = execFileSync(process.execPath, [HOOK], {
      input: '{not json at all',
      encoding: 'utf8',
      env: { ...process.env, CONSONANCE_DATA: fx.data, CONSONANCE_INSTANCES: fx.instances, CONSONANCE_DREAM_TASK_FIXTURE: tf },
    });
    assert.strictEqual(out.trim(), '');
  });
});

// ── report ──────────────────────────────────────────────────────────────────

// ── a deliberate skip is not a fault ──────────────────────────────────────────
// Added 2026-08-24. On this laptop 21 of 21 skips were "someone is here" — the guard doing
// exactly its job on a machine its keeper works at overnight — and the watcher reported it as
// "no dream in 5d 20h ... firing and skipping" at every session start. That line fed a false
// finding to the librarian: "the one consolidation organ is broken right now." The instrument
// was reporting hardware as deficiency, third recurrence of a class the record already names.
{
  const base = { newestDream: Date.now() - 6 * 24 * 3600e3, newestLog: Date.now(),
                 instances: 1, dreamAgeMs: 6 * 24 * 3600e3, thresholdMs: 24 * 3600e3,
                 taskMissing: false, resultText: null, lastRun: null };

  t('a deliberate skip — someone is here — is silent', () => {
    const line = W.buildLine({ ...base, lastEvent: 'skip', lastReason: 'someone is here (Consonance open, idle 0.0 min < 20)' });
    assert.strictEqual(line, null);
  });

  t('a deliberate skip — on battery — is silent', () => {
    assert.strictEqual(W.buildLine({ ...base, lastEvent: 'skip', lastReason: 'on battery' }), null);
  });

  t('a runner that stopped for NO stated reason still speaks', () => {
    // The alarm must survive. Silence about a genuine fault is the failure this watcher exists
    // to prevent, and exempting every skip would have bought quiet at that price.
    const line = W.buildLine({ ...base, lastEvent: 'cycle start', lastReason: '' });
    assert.ok(line && /no dream in/.test(line), 'a genuine stall must still be reported');
  });

  t('an unrecognised skip reason still speaks — the exemption is narrow, not a blanket', () => {
    const line = W.buildLine({ ...base, lastEvent: 'skip', lastReason: 'disk full' });
    assert.ok(line && /no dream in/.test(line), 'only the KNOWN-deliberate reasons are exempt');
  });
}

// Added 2026-12-03. The four rows above call buildLine directly, so they passed while the hook
// itself never handed buildLine the log's last event: the exemption existed and never ran live,
// and the watcher printed "no dream in 6d 23h ... firing and skipping" over a guard doing its job.
// These run the hook as the host does, on a log shaped like the runner's own (its lineage line
// says "skipped" too, before the real skip).
function withLog(lastLine, fn) {
  withFixture(6 * 24 + 23, 1, TASK_OK, (fx, tf) => {
    fs.writeFileSync(path.join(fx.instances, 'sibling-fixture', 'dreams', 'dream.log'), [
      '2026-12-03 00:32:35  skip: someone is here (Consonance open, idle 0.0 min < 20)',
      '2026-12-03 04:30:18  lineage: exit 0: lineage-rip: 310 transcripts, 421122 lines (0 empty, 0 malformed, skipped); 2 new',
      lastLine,
    ].join('\r\n') + '\r\n');
    fn(fx, tf);
  });
}

t('E2E: a log whose last act is the guard\'s "skip: someone is here" prints no stall line', () => {
  withLog('2026-12-03 04:30:19  skip: someone is here (Consonance open, idle 0.0 min < 20)', (fx, tf) => {
    assert.strictEqual(runHook(fx, tf).trim(), '', 'a guard that fired is not a stall');
  });
});

t('E2E: a lineage line that is the log\'s last line is not a skip: the skip before it is read, and nothing prints', () => {
  // The runner's lineage line says "skipped" ("(0 empty, 0 malformed, skipped)"); read as the event "skip" with the reason
  // "ped); ...", it is no deliberate reason, and the watcher printed a false stall. Every skip the runner logs is "skip: <why>".
  withLog('2026-12-03 04:30:18  lineage: exit 0: lineage-rip: 310 transcripts, 421122 lines (0 empty, 0 malformed, skipped); 2 new', (fx, tf) => {
    assert.strictEqual(runHook(fx, tf).trim(), '', 'the lineage line is not the runner\'s last act');
  });
});

t('E2E: the same bed whose last act is a cycle that started and made nothing still speaks', () => {
  withLog('2026-12-03 04:30:19  cycle start', (fx, tf) => {
    const out = runHook(fx, tf).trim();
    assert.ok(out && /no dream in 6d 23h/.test(JSON.parse(out).hookSpecificOutput.additionalContext), `a genuine stall must still be reported: ${out}`);
  });
});

// ── a skip explains a quiet cycle only while it is recent ─────────────────────
const SKIP = '2026-12-03 04:30:19  skip: someone is here (Consonance open, idle 0.0 min < 20)\n';
function skipBed(taskText, dreamAgeH, logAgeH, fn) {
  withFixture(dreamAgeH, logAgeH, taskText, (fx, tf) => {
    const log = path.join(fx.instances, 'sibling-fixture', 'dreams', 'dream.log'), at = (Date.now() - logAgeH * H) / 1000;
    fs.writeFileSync(log, SKIP); fs.utimesSync(log, at, at);
    fn(fx, tf);
  });
}
const textOf = (out) => (out.trim() ? JSON.parse(out).hookSpecificOutput.additionalContext : '');

t('E2E: a skip logged 20 days ago does not explain a cycle that has been silent since', () => {
  skipBed(TASK_OK, 21 * 24, 20 * 24, (fx, tf) => {
    const line = textOf(runHook(fx, tf));
    assert.ok(/no dream in 21d/.test(line), `a stopped cycle went unreported: ${JSON.stringify(line)}`);
    assert.ok(!/firing and skipping/.test(line), `a runner silent for 20 days is not firing: ${line}`);
  });
});

t('E2E: a Disabled task is reported, even while the last skip is recent', () => {
  skipBed(TASK_OK + 'Scheduled Task State: Disabled\n', 6 * 24, 1, (fx, tf) => {
    assert.ok(/task is Disabled/.test(textOf(runHook(fx, tf))), 'a task that will not run again was not reported');
  });
  skipBed(TASK_OK + 'Scheduled Task State: Enabled\n', 6 * 24, 1, (fx, tf) => assert.strictEqual(textOf(runHook(fx, tf)), ''));
});

// ── a machine where dreams were never set up ──────────────────────────────────
function neverDreamed(withFolder, fn) {
  const root = require('../tools/scratch.js').mkdtemp('dreamwatch-none-');
  try {
    const instances = path.join(root, 'instances');
    fs.mkdirSync(path.join(instances, 'sibling-fixture', ...(withFolder ? ['dreams'] : [])), { recursive: true });
    fn({ instances, data: path.join(root, 'data') });
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
}

t('E2E: no task and no trace of a dream says nothing: nothing is missing where nothing was set up', () => {
  neverDreamed(false, (fx) => assert.strictEqual(textOf(runHook(fx, 'MISSING')), ''));
  neverDreamed(true, (fx) => assert.strictEqual(textOf(runHook(fx, 'MISSING')), '', 'an empty dreams folder is no trace'));
});

t('E2E: a runner log without a dream is a trace: the missing task is still reported', () => {
  neverDreamed(true, (fx) => {
    fs.writeFileSync(path.join(fx.instances, 'sibling-fixture', 'dreams', 'dream.log'), 'x');
    assert.ok(/no "Consonance Dream Cycle" task is registered/.test(textOf(runHook(fx, 'MISSING'))));
  });
});

t('E2E: with no data folder yet the second prompt is quiet all the same', () => {
  withFixture(3, 3, 'MISSING', (fx, tf) => {
    fs.rmSync(fx.data, { recursive: true, force: true });
    assert.ok(textOf(runHook(fx, tf)), 'control: the first prompt speaks');
    assert.strictEqual(textOf(runHook(fx, tf)), '', 'the line repeated because its state had nowhere to go');
  });
});

console.log(`\ndream-watch: ${pass} passed, ${fails.length} failed`);
if (fails.length) {
  for (const f of fails) console.log('  FAIL  ' + f);
  process.exit(1);
}

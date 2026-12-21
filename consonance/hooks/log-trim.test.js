'use strict';
// log-trim.js: a PostToolUse hook on the two shell tools that keeps a committee pane's long build and test output out of its context.
// Each row runs the hook as Claude Code does: a child process, the PostToolUse payload on stdin, the seat in CONSONANCE_PANE.
const { test } = require('node:test');
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const HOOK = path.join(__dirname, 'log-trim.js');
const PANE_ID = '11111111-2222-3333-4444-555555555555';
const MAIN_SID = '0c0c0c0a-0000-4000-8000-000000000a01';
const LIBRARIAN_SID = '0c0c0c0b-0000-4000-8000-00000000115b';
const THIRD_PLACE_SID = '3d000000-0000-4000-8000-000000003d00';
const HARMONIA_SID = '4a000000-0000-4000-8000-0000004a4a01';
const NOT_A_LETTER = '77777777-0000-0000-0000-000000000000';   // a registry value that is not a letter
const NUMBERED = '88888888-0000-0000-0000-000000000000';       // a numbered letter, as the room's later panes carry

function world() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'log-trim-'));
  const root = path.join(base, 'scratch'), data = path.join(base, 'data');
  fs.mkdirSync(root); fs.mkdirSync(data);
  // The fixed seats carry letters too (letters.json is every mount's registry), so a letter alone is not a pane.
  fs.writeFileSync(path.join(data, 'letters.json'), JSON.stringify({
    [PANE_ID]: 'A', [MAIN_SID]: 'D', [LIBRARIAN_SID]: 'M', [THIRD_PLACE_SID]: 'N', [HARMONIA_SID]: 'R',
    [NOT_A_LETTER]: 'librarian', [NUMBERED]: 'A12',
  }));
  return { base, root, data };
}
const withWorld = (fn) => { const w = world(); try { return fn(w); } finally { fs.rmSync(w.base, { recursive: true, force: true }); } };

function payload({ command = 'cargo test --lib graph', stdout = '', stderr = '', extra = {}, event = 'PostToolUse', tool = 'Bash' } = {}) {
  return JSON.stringify({
    session_id: PANE_ID, hook_event_name: event, tool_name: tool, tool_use_id: 'toolu_01abc',
    tool_input: { command, description: 'x' },
    tool_response: { stdout, stderr, interrupted: false, isImage: false, noOutputExpected: false, ...extra },
  });
}
function run(w, { pane = PANE_ID, stdin, env = {} } = {}) {
  const e = { ...process.env, CONSONANCE_SCRATCH: w.root, CONSONANCE_DATA: w.data, CONSONANCE_PANE: pane, ...env };
  if (pane === null) delete e.CONSONANCE_PANE;
  const r = spawnSync(process.execPath, [HOOK], { input: stdin, env: e, encoding: 'utf8', timeout: 20000 });
  const hso = r.stdout ? JSON.parse(r.stdout).hookSpecificOutput : null;
  return { status: r.status, out: r.stdout, err: r.stderr, hso, shown: hso && hso.updatedToolOutput };
}
const lines = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/** A cargo test log: compile noise, `n` passing tests, the summary at the end. */
function cargoLog(n, { middle = null } = {}) {
  const out = ['   Compiling consonance v0.1.0 (C:\\x)', '    Finished `test` profile [unoptimized + debuginfo] target(s) in 41.20s',
    '     Running unittests src/main.rs (target\\debug\\deps\\consonance-abc.exe)', '', `running ${n} tests`];
  out.push(...lines(n, (i) => `test graph::tests::row_${i} ... ok`));
  if (middle) out.splice(Math.floor(out.length / 2), 0, ...middle);
  out.push('', `test result: ok. ${n} passed; 0 failed; 0 ignored; 0 measured; 2412 filtered out; finished in 3.21s`, '');
  return out.join('\n');
}

test('a 5,000-line cargo log keeps its one error[E0308] line, its context and the summary, and is far shorter', () => withWorld((w) => {
  const err = ['error[E0308]: mismatched types', '  --> src/graph.rs:812:17', '   |', '812 |     let x: u32 = "a";', '   |            ---   ^^^ expected `u32`, found `&str`'];
  const stdout = cargoLog(5000, { middle: err });
  const r = run(w, { stdin: payload({ stdout }) });
  assert.strictEqual(r.status, 0);
  const s = r.shown.stdout;
  for (const l of err) assert.ok(s.includes(l), `kept: ${l}`);
  assert.ok(s.includes('test result: ok. 5000 passed'), 'the summary stays');
  assert.ok(s.length < stdout.length / 10, `shorter: ${s.length} of ${stdout.length}`);
}));

test('the first line names the full log under the scratch root, and that file holds the whole output', () => withWorld((w) => {
  const stdout = cargoLog(400);
  const r = run(w, { stdin: payload({ stdout, stderr: 'warning: unused variable `y`' }) });
  const first = r.shown.stdout.split('\n')[0];
  const m = /full log: (.+\.log)/.exec(first);
  assert.ok(m, `first line names the log: ${first}`);
  const p = m[1];
  assert.ok(path.resolve(p).toLowerCase().startsWith(path.resolve(w.root).toLowerCase() + path.sep), `under the scratch root: ${p}`);
  const full = fs.readFileSync(p, 'utf8');
  assert.ok(full.includes(stdout), 'the whole stdout is in the log');
  assert.ok(full.includes('warning: unused variable `y`'), 'and the stderr');
}));

test('a passing run keeps every test result line, the head and the tail', () => withWorld((w) => {
  const two = cargoLog(800) + '\n' + cargoLog(700).replace('2412 filtered out', '9 filtered out');
  const r = run(w, { stdin: payload({ stdout: two }) });
  const s = r.shown.stdout;
  assert.strictEqual((s.match(/^test result: /gm) || []).length, 2, 'both summaries');
  assert.ok(s.includes('Compiling consonance'), 'the head');
  assert.ok(s.includes('test graph::tests::row_699 ... ok'), 'the tail');
  assert.ok(!s.includes('test graph::tests::row_400 ... ok'), 'a passing middle line is dropped');
  assert.ok(/\[log-trim\] \d+ lines? dropped/.test(s), 'the gap is marked with its count');
}));

test('short output is untouched: no output from the hook at all', () => withWorld((w) => {
  const r = run(w, { stdin: payload({ stdout: cargoLog(100) }) });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.out, '');
  assert.deepStrictEqual(fs.readdirSync(w.root), [], 'no log written');
}));

test('a seat that is not a lettered committee pane is untouched (MAIN, the librarian, the Third Place, Harmonia, no pane, an unknown pane)', () => withWorld((w) => {
  const stdin = payload({ stdout: cargoLog(2000) });
  for (const pane of [MAIN_SID, LIBRARIAN_SID, THIRD_PLACE_SID, HARMONIA_SID, NOT_A_LETTER, null, '99999999-0000-0000-0000-000000000000', '']) {
    const r = run(w, { pane, stdin });
    assert.strictEqual(r.status, 0);
    assert.strictEqual(r.out, '', `untouched for ${pane}`);
  }
  assert.ok(run(w, { stdin }).shown, 'the pane itself is trimmed, so the rows above are not vacuous');
  assert.ok(run(w, { pane: NUMBERED, stdin }).shown, 'a numbered letter is a pane too');
}));

// Amended at L395 (M3): this row said a command that is not a build or test runner is untouched. The rule changed: any shell output into a
// lettered pane over the cap is trimmed, a file read through the shell included, and its full text is in the log the first line names.
test('any command\'s long output is trimmed, not only a build or test runner\'s (a file read, a grep, git diff, Get-Content)', () => withWorld((w) => {
  for (const command of ['sed -n 1,3000p consonance/src-tauri/src/main.rs', 'grep -n cargo dev/shell/install.ps1', 'git diff', 'Get-Content big.log']) {
    const r = run(w, { stdin: payload({ command, stdout: cargoLog(2000) }) });
    assert.ok(r.shown && /full log: /.test(r.shown.stdout.split('\n')[0]), `trimmed, naming its log: ${command}`);
  }
}));

test('the first line says how many lines were cut, of how many', () => withWorld((w) => {
  const stdout = cargoLog(2000);
  const first = run(w, { stdin: payload({ command: 'git log -p', stdout }) }).shown.stdout.split('\n')[0];
  const m = /\[log-trim\] (\d+) of (\d+) lines cut/.exec(first);
  assert.ok(m, `names the cut: ${first}`);
  assert.strictEqual(Number(m[2]), stdout.split('\n').length, 'of the whole output');
  assert.ok(Number(m[1]) > 1500 && Number(m[1]) < Number(m[2]), `most of it cut: ${m[1]}`);
}));

test('a non-runner output that reports a failure count above zero is left whole too', () => withWorld((w) => {
  const stdout = cargoLog(2000).replace('0 failed;', '3 failed;');
  assert.strictEqual(run(w, { stdin: payload({ command: 'cat old-run.log', stdout }) }).out, '');
}));

test('the cap is one constant: 150 lines by default, and a token cap trims by estimated tokens instead', () => withWorld((w) => {
  const lt = require('./log-trim.js');
  assert.deepStrictEqual(lt.CAP, { lines: 150 }, 'the default is today\'s 150 lines until he names another figure');
  const saved = { ...process.env };
  Object.assign(process.env, { CONSONANCE_SCRATCH: w.root, CONSONANCE_DATA: w.data });
  try {
    const wide = lines(100, (i) => `row ${i} ${'x'.repeat(200)}`).join('\n');   // 100 lines, about 5,000 estimated tokens
    const p = JSON.parse(payload({ command: 'cat wide.txt', stdout: wide }));
    const env = { CONSONANCE_PANE: PANE_ID };
    assert.strictEqual(lt.decide(p, env, { lines: 150 }), null, 'under 150 lines: untouched');
    const shown = lt.decide(p, env, { tokens: 2000 });
    assert.ok(shown && shown.stdout.length < wide.length, 'over 2,000 estimated tokens: trimmed');
    const narrow = JSON.parse(payload({ command: 'cat narrow.txt', stdout: lines(300, (i) => `r${i}`).join('\n') }));
    assert.strictEqual(lt.decide(narrow, env, { tokens: 2000 }), null, '300 short lines under 2,000 estimated tokens: untouched');
  } finally { for (const k of ['CONSONANCE_SCRATCH', 'CONSONANCE_DATA']) { if (k in saved) process.env[k] = saved[k]; else delete process.env[k]; } }
}));

test('the runners it does trim, at the start of a command or after a separator', () => withWorld((w) => {
  const cmds = ['cd C:/x && cargo test --lib graph 2>&1', 'node --test consonance/hooks/log-trim.test.js', 'node consonance/hooks/seal-reminder.test.js',
    'node consonance/tools/heavy-run.js --run --priority belownormal --cmd "x" -- cargo test', 'npm test', 'cd x; npx vitest run', 'RUST_BACKTRACE=1 cargo build'];
  for (const command of cmds) assert.ok(run(w, { stdin: payload({ command, stdout: cargoLog(2000) }) }).shown, `trimmed: ${command}`);
}));

test('a pane reading its own full log through the shell gets it whole', () => withWorld((w) => {
  const first = run(w, { stdin: payload({ stdout: cargoLog(2000) }) }).shown.stdout.split('\n')[0];
  const p = /full log: (.+\.log)/.exec(first)[1];
  const r = run(w, { stdin: payload({ command: `node --test x; sed -n 1,2000p "${p}"`, stdout: cargoLog(2000) }) });
  assert.strictEqual(r.out, '');
}));

test('every failure word keeps its line: panicked, FAILED, an indented not ok, assertion diffs, linker and PowerShell errors', () => withWorld((w) => {
  const fails = [
    "thread 'graph::tests::row_9' panicked at src/graph.rs:900:9:",
    'test graph::tests::row_9 ... FAILED',
    '    not ok 3 - a subtest inside a suite',
    '  assertion `left == right` failed',
    '    left: 3',
    '   right: 4',
    "  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:",
    'error: linking with `link.exe` failed: exit code: 1120',
    'LINK : fatal error LNK1104: cannot open file',
    'Write-Error: the thing broke',
    'Error: Cannot find module \'express\'',
    // each of these carries one failure word and no other
    'FAIL src/graph.test.ts',
    'failures:',
    'fatal: not a git repository (or any of the parent directories): .git',
    'Exception in thread "main" java.lang.NullPointerException',
    'Traceback (most recent call last):',
    'graph.o: undefined reference to `row_count\'',
    '    + FullyQualifiedErrorId : NativeCommandFailed',
    '    expected: 2',
    "  TypeError: Cannot read properties of undefined (reading 'field3')",
    '✖ a widget renders its rows (1.2ms)',
    '  ✖ a nested subtest inside a describe (0.3ms)',
  ];
  // spread far apart, so the context window of one never carries another
  const body = lines(10000, (i) => `test graph::tests::row_${i} ... ok`);
  fails.forEach((f, k) => body.splice(300 + k * 450, 0, f));   // the last at line 8850 of 10,000+, still above the tail
  const r = run(w, { stdin: payload({ command: 'cargo test', stdout: body.join('\n') }) });
  for (const f of fails) assert.ok(r.shown.stdout.includes(f), `kept: ${f}`);
}));

test('a PowerShell error record keeps its message line, four lines above its CategoryInfo, which carries no failure word of its own', () => withWorld((w) => {
  const record = [
    "Get-Item : Cannot find path 'C:\\x' because it does not exist.",
    'At line:1 char:1',
    '+ Get-Item C:\\x',
    '+ ~~~~~~~~~~~~~',
    '    + CategoryInfo          : ObjectNotFound: (C:\\x:String) [Get-Item], ItemNotFoundException',
  ];
  const body = lines(3000, (i) => `step ${i} done`);
  body.splice(1500, 0, ...record);
  const r = run(w, { stdin: payload({ command: 'npm test', stdout: body.join('\n'), tool: 'PowerShell' }) });
  for (const l of record) assert.ok(r.shown.stdout.includes(l), `kept: ${l}`);
}));

test('every summary line is kept wherever it falls: libtest, node --test spec and TAP, N passed', () => withWorld((w) => {
  const sums = ['     Running unittests src/lib.rs (target\\debug\\deps\\x.exe)', '   Doc-tests consonance', '---- graph::tests::row_9 stdout ----',
    '# tests 17', '# pass 17', 'ℹ tests 17', 'ℹ pass 17', 'Tests:       5 passed, 5 total'];
  const body = lines(6000, (i) => `step ${i} done`);
  sums.forEach((s, k) => body.splice(300 + k * 600, 0, s));
  const r = run(w, { stdin: payload({ stdout: body.join('\n') }) });
  for (const s of sums) assert.ok(r.shown.stdout.includes(s), `kept: ${s}`);
  assert.ok(!r.shown.stdout.includes('step 3000 done'), 'and a plain middle line is not');
}));

// Every pane runs with FORCE_COLOR=1, so the hook sees the escape codes a terminal would hide.
const plainText = (s) => s.replace(/\u001b\[[0-9;]*[A-Za-z]/g, '');

test('a coloured node --test run with failures, its exit masked, shows the pane every failure and the fail count', () => withWorld((w) => {
  // A real run, as a pane gets it: FORCE_COLOR=1, node's spec reporter, eight TypeError failures among 280 passing rows, so the closing
  // "failing tests" section outgrows the tail. `; echo EXIT=$?` masks the exit, so the call reaches PostToolUse.
  const fx = path.join(w.base, 'many.test.js');
  fs.writeFileSync(fx, "'use strict';\nconst test = require('node:test');\nfor (let k = 0; k < 8; k++) {\n"
    + '  for (let i = 0; i < 35; i++) test(`passing row ${k}.${i}`, () => {});\n'
    + '  test(`failure number ${k} reads a missing field`, () => { const o = undefined; return o[`field${k}`]; });\n}\n');
  const env = { ...process.env, FORCE_COLOR: '1' }; delete env.NODE_TEST_CONTEXT; delete env.NO_COLOR;
  const child = spawnSync(process.execPath, ['--test', '--test-reporter=spec', fx], { env, encoding: 'utf8', timeout: 60000 });
  const stdout = child.stdout;
  assert.ok(stdout.includes('\u001b['), 'the run is coloured, so this row is not vacuous');
  const must = stdout.split('\n').filter((l) => /failure number \d|TypeError|ℹ fail \d/.test(plainText(l)));
  assert.ok(must.filter((l) => /ℹ fail 8/.test(plainText(l))).length === 1 && must.length >= 16, `the run failed as built: ${must.length}`);
  const r = run(w, { stdin: payload({ command: `node --test ${fx}; echo EXIT=$?`, stdout }) });
  assert.strictEqual(r.status, 0);
  const seen = r.shown ? r.shown.stdout : stdout;   // no replacement means the pane sees the output whole
  for (const l of must) assert.ok(seen.split('\n').includes(l), `the pane sees: ${JSON.stringify(plainText(l))}`);
}));

test('failure and summary lines are matched on the text a terminal shows: colour, cursor moves and OSC sequences removed', () => withWorld((w) => {
  const marked = [
    '\u001b[0m\u001b[1m\u001b[38;5;9merror[E0425]\u001b[0m\u001b[0m\u001b[1m: cannot find value `rows` in this scope\u001b[0m',   // cargo's coloured error
    '\u001b[31m✖ a widget renders its rows \u001b[90m(1.2ms)\u001b[39m\u001b[39m',                                               // node's coloured fail mark
    '\u001b[2K\u001b[1G\u001b[31m✖ a second widget\u001b[39m',                                                                // after a line erase and a column move
    '\u001b[31m  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:\u001b[39m',
    '\u001b[38;2;255;0;0mTypeError\u001b[0m: o is undefined',                                                            // 24-bit colour
    '\u001b]8;;file:///C:/x/graph.rs\u001b\\\u001b[31merror\u001b[0m\u001b]8;;\u001b\\: in a linked span',                     // an OSC 8 hyperlink
    '\u001b]0;cargo test\u0007\u001b[31mFAILED\u001b[0m graph::tests::row_9',                                             // an OSC title, BEL-ended
    '\u001b(B\u001b[mFAILED\u001b(B\u001b[m graph::tests::row_7',                                                         // tput's charset reset
    '\u009b31m✖ an 8-bit coloured widget\u009b39m',                                                                       // the one-byte CSI
    '\u001b[34mℹ pass 280\u001b[39m', '\u001b[34mℹ fail 0\u001b[39m', '\u001b[34mℹ tests 280\u001b[39m',                  // node's coloured summary
  ];
  const body = lines(10000, (i) => `test graph::tests::row_${i} ... ok`);
  marked.forEach((m, k) => body.splice(300 + k * 700, 0, m));   // the last near line 8000, well above the tail
  const r = run(w, { stdin: payload({ command: 'node --test; echo EXIT=$?', stdout: body.join('\n') }) });
  assert.ok(r.shown, 'a passing run (fail 0) is trimmed');
  for (const m of marked) assert.ok(r.shown.stdout.split('\n').includes(m), `kept: ${JSON.stringify(plainText(m))}`);
  assert.ok(!r.shown.stdout.includes('row_4000 ... ok'), 'and a plain middle line is not');
}));

test('a line a carriage return overwrote is matched on each of its segments, and a CRLF line on its text', () => withWorld((w) => {
  const marked = [
    'building 3/40\rbuilding 4/40\r    not ok 3 - a subtest inside a suite',
    '50%\r\u001b[31m✖ a third widget\u001b[39m',
    'progress\r---- graph::tests::row_9 stdout ----',
    '---- graph::tests::row_8 stdout ----\r',
    'step\r\u001b[34mℹ tests 17\u001b[39m',
  ];
  const body = lines(6000, (i) => `test graph::tests::row_${i} ... ok`);
  marked.forEach((m, k) => body.splice(300 + k * 900, 0, m));
  const r = run(w, { stdin: payload({ command: 'cargo test 2>&1 | tee x.log', stdout: body.join('\n') }) });
  for (const m of marked) assert.ok(r.shown.stdout.split('\n').includes(m), `kept: ${JSON.stringify(m)}`);
}));

test('a run that reports a failure count above zero is left whole, even when its failure lines match no pattern', () => withWorld((w) => {
  // jest's `●` mark and a custom message carry no failure word; the count line is what says the run failed.
  const unknown = ['  ● widget › renders its rows', '    Received: 3', '  ● widget › keeps its header', '    Received: "x"'];
  for (const count of ['Tests:       2 failed, 300 passed, 302 total', '\u001b[34mℹ fail 2\u001b[39m', '# fail 2', 'ℹ cancelled 1',
    'test result: FAILED. 300 passed; 2 failed; 0 ignored; 0 measured; 0 filtered out']) {
    const body = lines(3000, (i) => `step ${i} done`);
    body.splice(1500, 0, ...unknown);
    body.push(count);
    const r = run(w, { stdin: payload({ command: 'npx jest; echo EXIT=$?', stdout: body.join('\n') }) });
    assert.strictEqual(r.status, 0);
    assert.strictEqual(r.out, '', `left whole for: ${JSON.stringify(count)}`);
  }
  const onErr = run(w, { stdin: payload({ command: 'npx jest', stdout: lines(3000, (i) => `step ${i} done`).join('\n'), stderr: unknown.concat(['Tests: 2 failed']).join('\n') }) });
  assert.strictEqual(onErr.out, '', 'a count on stderr leaves the run whole too');
  const zero = lines(3000, (i) => `step ${i} done`).concat(['Tests:       0 failed, 300 passed, 300 total', 'ℹ fail 0', '# fail 0', 'ℹ cancelled 0']);
  assert.ok(run(w, { stdin: payload({ command: 'npx jest', stdout: zero.join('\n') }) }).shown, 'a zero count is a passing run, and it is trimmed');
}));

test('the first line does not claim every failure was kept: it says what the patterns kept and that the rest is in the full log', () => withWorld((w) => {
  const first = run(w, { stdin: payload({ stdout: cargoLog(2000) }) }).shown.stdout.split('\n')[0];
  assert.ok(!/every failure/i.test(first), first);
  assert.ok(/pattern/.test(first) && /full log: /.test(first), first);
}));

test('a test name that only contains a failure word as part of a name is not kept for it', () => withWorld((w) => {
  const body = lines(3000, (i) => (i === 1500 ? 'test hooks::error_handling_path ... ok' : `test graph::tests::row_${i} ... ok`));
  const r = run(w, { stdin: payload({ stdout: body.join('\n') }) });
  assert.ok(!r.shown.stdout.includes('error_handling_path'));
}));

test('long stderr is trimmed by the same rule and keeps its failure line', () => withWorld((w) => {
  const stderr = lines(3000, (i) => `   Compiling crate_${i} v1.0.0`);
  stderr.splice(1500, 0, 'error: could not compile `consonance` (bin "consonance") due to 1 previous error');
  const r = run(w, { stdin: payload({ stdout: 'short', stderr: stderr.join('\n') }) });
  assert.ok(r.shown.stderr.includes('error: could not compile `consonance`'));
  assert.ok(r.shown.stderr.length < stderr.join('\n').length / 10);
  assert.ok(/full log: /.test(r.shown.stdout.split('\n')[0]), 'the notice is still the first line of what the pane sees');
}));

test('a non-zero exit read as success keeps its exit meaning, its other fields and its tail, with no failure word in it', () => withWorld((w) => {
  const out = lines(1000, (i) => `line ${i} of a quiet tool`);
  const extra = { returnCodeInterpretation: 'Exit code 1: no matches', exitMeaning: 'no matches', noOutputExpected: false };
  const r = run(w, { stdin: payload({ command: 'npm run quiet', stdout: out.join('\n'), extra }) });
  assert.strictEqual(r.shown.returnCodeInterpretation, extra.returnCodeInterpretation);
  assert.strictEqual(r.shown.exitMeaning, extra.exitMeaning);
  assert.strictEqual(r.shown.interrupted, false);
  assert.strictEqual(r.shown.isImage, false);
  for (const l of out.slice(-40)) assert.ok(r.shown.stdout.includes(l), `tail kept: ${l}`);
}));

test('a failed call (PostToolUseFailure), an interrupted run, an image and a background start are untouched', () => withWorld((w) => {
  const stdout = cargoLog(2000);
  assert.strictEqual(run(w, { stdin: payload({ stdout, event: 'PostToolUseFailure' }) }).out, '');
  assert.strictEqual(run(w, { stdin: payload({ stdout, extra: { interrupted: true } }) }).out, '');
  assert.strictEqual(run(w, { stdin: payload({ stdout, extra: { isImage: true } }) }).out, '');
  assert.strictEqual(run(w, { stdin: payload({ stdout, extra: { backgroundTaskId: 'b1' } }) }).out, '');
}));

test('a tool response that is not the shell shape is passed through (a string, no stdout, another tool)', () => withWorld((w) => {
  const base = JSON.parse(payload({ stdout: cargoLog(2000) }));
  for (const tr of ['Exit code 1\nlots', { output: cargoLog(2000) }, null]) {
    assert.strictEqual(run(w, { stdin: JSON.stringify({ ...base, tool_response: tr }) }).out, '');
  }
  assert.strictEqual(run(w, { stdin: payload({ stdout: cargoLog(2000), tool: 'Read' }) }).out, '');
  assert.ok(run(w, { stdin: payload({ stdout: cargoLog(2000), tool: 'PowerShell' }) }).shown, 'PowerShell with the shell shape is trimmed');
}));

test('bad JSON in passes the call through untouched, exit 0', () => withWorld((w) => {
  for (const stdin of ['{not json', '', 'null', '[]']) {
    const r = run(w, { stdin });
    assert.strictEqual(r.status, 0);
    assert.strictEqual(r.out, '');
  }
}));

test('a hook error leaves the output whole and says so on stderr: the log cannot be written', () => withWorld((w) => {
  const blocked = path.join(w.base, 'a-file');
  fs.writeFileSync(blocked, 'x');   // the scratch root is a file, so no log folder can be made under it
  const r = run(w, { stdin: payload({ stdout: cargoLog(2000) }), env: { CONSONANCE_SCRATCH: blocked } });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.out, '', 'nothing replaces the output');
  assert.ok(/log-trim/.test(r.err) && /whole/.test(r.err), `stderr says so: ${r.err}`);
}));

test('each trim is recorded with its sizes before and after, for the measure', () => withWorld((w) => {
  const stdout = cargoLog(2000);
  const r = run(w, { stdin: payload({ stdout }) });
  const rows = fs.readFileSync(path.join(w.data, 'log-trim.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);
  assert.strictEqual(rows.length, 1);
  assert.strictEqual(rows[0].letter, 'A');
  assert.strictEqual(rows[0].before, Buffer.byteLength(stdout));
  assert.strictEqual(rows[0].after, Buffer.byteLength(r.shown.stdout) + Buffer.byteLength(r.shown.stderr));
}));

#!/usr/bin/env node
'use strict';
// test-gate.test.js: a builder's plain test run is refused at the call (D927). The hook as the app starts it, with its payload on stdin.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs'), path = require('node:path'), { spawnSync } = require('node:child_process');
const { world, also } = require('../tools/heavy-run-log.test.js'), G = require('./test-gate.js');
const ruled = (o) => { const w = world(o); fs.writeFileSync(path.join(w.data, 'heavy-run.jsonl'), JSON.stringify({ at: new Date(500).toISOString(), rule: 1 }) + '\n'); return w; };
const ask = (w, command, { letter = 'A', tool = 'Bash', env = {}, raw } = {}) => {
  const r = spawnSync(process.execPath, [path.join(__dirname, 'test-gate.js')], { input: raw === undefined ? JSON.stringify({ tool_name: tool, tool_input: { command } }) : raw, env: { ...w.env(letter), ...env }, encoding: 'utf8', windowsHide: true });
  assert.strictEqual(r.status, 0, r.stderr); return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput : null;
};

test('a check-it piece\'s plain test run is refused, with the way on, and written down', () => {
  const w = ruled(), d = ask(w, 'cd x && node --test a.test.js'); assert.strictEqual(d.permissionDecision, 'deny');
  assert.match(d.permissionDecisionReason, /D1 one is "check it".*\nHand on what you have.*BUG=/);
  assert.deepStrictEqual([w.log().at(-1).lane, w.log().at(-1).ended], ['plain', 'refused']);
});
test('it goes when the command names the fault, and the fault is written down', () => {
  const w = ruled(); assert.strictEqual(ask(w, 'BUG="the roof blinks" node --test a.test.js'), null); assert.strictEqual(w.log().at(-1).bug, 'the roof blinks');
  assert.strictEqual(ask(w, '$env:BUG = "the roof blinks"; node --test a.test.js', { tool: 'PowerShell' }), null);
  assert.ok(ask(w, 'BUG="" node --test a.test.js'), 'an empty name is no fault');
});
test('prove it, the lander, an unknown piece and a seat of no room go', () => {
  const t = 'node --test a.test.js';
  assert.strictEqual(ask(ruled({ tier: 'prove it' }), t), null); assert.strictEqual(ask(ruled({ pane: 'R' }), t, { letter: 'R' }), null);
  assert.strictEqual(ask(ruled({ delivered: false }), t), null); assert.strictEqual(ask(ruled(), t, { letter: null }), null);
});
test('a piece given before the rule goes, and so does everything when it is turned off', () => {
  assert.strictEqual(ask(world(), 'node --test a.test.js'), null);
  assert.strictEqual(ask(ruled(), 'node --test a.test.js', { env: { CONSONANCE_RUN_SIZE: 'off' } }), null);
});
test('a payload it cannot read goes', () => { const w = ruled(); assert.strictEqual(ask(w, '', { raw: '{' }), null); assert.strictEqual(ask(w, '', { raw: '{"tool_name":"Bash"}' }), null); });
test('what starts a test run', () => {
  for (const c of ['node --test', 'timeout 90 node --test a', 'X=1 node --test a | tail', '"C:\\Program Files\\nodejs\\node.exe" --test a', '& "C:\\Program Files\\nodejs\\node.exe" --test a', 'node tools/touched-tests.js', 'node consonance/tools/state-manifest.test.js', '~/.cargo/bin/cargo.exe test --bin x', 'cargo +stable test', '(node --test a) & wait', 'for f in a b; do node --test $f; done', 'cat <<E > x\nhi\nE\nnode --test a', 'node --import ./x.mjs --test "a b.test.js"'])
    assert.ok(G.parts(c).some(G.isTest), c);
});
test('what does not', () => {
  for (const c of ['grep -n "node --test" x.md', 'git commit -m "node --test; cargo test"', 'cat > x <<\'E\'\nnode --test a\nE', 'cargo build', 'cargo check --tests', 'node a.js', 'node --check a.test.js', 'cat a.test.js', 'node consonance/tools/heavy-run.js --run --on . --cmd "t" -- node --test a.test.js', 'echo node --test', 'node -e "x" && ls a.test.js', 'git commit -- a.test.js'])
    assert.ok(!G.parts(c).some(G.isTest), c);
});

test('a plain run may name its piece as the queue\'s runs do, and gets the queue\'s answer', () => {
  const w = also(ruled(), 'D2', { tier: 'prove it' }), t = 'node --test a.test.js';
  assert.strictEqual(ask(w, t), null, 'unnamed: the newest, prove it');
  assert.match(ask(w, `LAP=D1 ${t}`).permissionDecisionReason, /D1 one is "check it"/); assert.match(ask(w, `$env:LAP = "D1"; ${t}`, { tool: 'PowerShell' }).permissionDecisionReason, /D1 one/);
  const x = also(ruled({ tier: 'prove it' }), 'D2'); assert.ok(ask(x, t)); assert.strictEqual(ask(x, `LAP=D1 ${t}`), null); assert.ok(ask(x, `LAP=D9 ${t}`), 'no piece of this seat');
});

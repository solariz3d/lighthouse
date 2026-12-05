// fetch-foreground.test.js - node --test consonance/hooks/fetch-foreground.test.js
//
// The hook is run as it is installed: a child process, the payload on stdin, the decision on stdout.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { spawnSync } = require('child_process');

const HOOK = path.join(__dirname, 'fetch-foreground.js');
const REASON = "web-fetch runs in the foreground on this build. For a fetch you don't wait on, use a general-purpose agent with run_in_background.";

function runHook(payload, env = {}) {
  const r = spawnSync(process.execPath, [HOOK], { input: typeof payload === 'string' ? payload : JSON.stringify(payload), encoding: 'utf8', env: { ...process.env, CONSONANCE_DREAM: '', ...env } });
  const out = (r.stdout || '').trim(); let j = null; try { j = out ? JSON.parse(out) : null; } catch (_) { /* not JSON */ }
  const h = j && j.hookSpecificOutput;
  return { code: r.status, out, deny: !!(h && h.permissionDecision === 'deny'), reason: h && h.permissionDecisionReason, event: h && h.hookEventName };
}
const agent = (input) => ({ tool_name: 'Agent', tool_input: { description: 'fetch a page', prompt: 'read https://example.com', ...input }, session_id: 'test', cwd: process.cwd() });

test('refuses a web-fetch agent asked to run in the background (true), with the sentence that says what to do instead', () => {
  const r = runHook(agent({ subagent_type: 'web-fetch', run_in_background: true }));
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.deny, true, r.out);
  assert.strictEqual(r.event, 'PreToolUse');
  assert.strictEqual(r.reason, REASON);
});

test('refuses a web-fetch agent asked to run in the background as the string "true"', () => {
  const r = runHook(agent({ subagent_type: 'web-fetch', run_in_background: 'true' }));
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.deny, true, r.out);
  assert.strictEqual(r.reason, REASON);
});

test('passes a web-fetch agent in the foreground: no flag, false or "false", with no output', () => {
  for (const input of [{ subagent_type: 'web-fetch' }, { subagent_type: 'web-fetch', run_in_background: false }, { subagent_type: 'web-fetch', run_in_background: 'false' }]) {
    const r = runHook(agent(input));
    assert.strictEqual(r.code, 0);
    assert.strictEqual(r.out, '', JSON.stringify(input));
  }
});

test('passes a general-purpose agent in the background, with no output', () => {
  for (const bg of [true, 'true']) {
    const r = runHook(agent({ subagent_type: 'general-purpose', run_in_background: bg }));
    assert.strictEqual(r.code, 0);
    assert.strictEqual(r.out, '', String(bg));
  }
});

test('passes every other Agent call and every other tool untouched', () => {
  for (const p of [agent({ run_in_background: true }), agent({ subagent_type: 'Explore', run_in_background: true }), agent({ subagent_type: 'fork', run_in_background: 'true' }),
    { tool_name: 'Bash', tool_input: { command: 'echo web-fetch', run_in_background: true } }, { tool_name: 'WebFetch', tool_input: { url: 'https://example.com' } }]) {
    const r = runHook(p);
    assert.strictEqual(r.code, 0);
    assert.strictEqual(r.out, '', JSON.stringify(p));
  }
});

test('a malformed input fails OPEN, as the sibling gates do: exit 0 and no output', () => {
  for (const bad of ['not json at all', '', '{"tool_name":"Agent"', 'null', '[]', JSON.stringify({ tool_name: 'Agent' }), JSON.stringify({ tool_name: 'Agent', tool_input: 'web-fetch' })]) {
    const r = runHook(bad);
    assert.strictEqual(r.code, 0, bad);
    assert.strictEqual(r.out, '', bad);
  }
});

test('the dream gate: with CONSONANCE_DREAM set, even a refusable call gets no output', () => {
  const r = runHook(agent({ subagent_type: 'web-fetch', run_in_background: true }), { CONSONANCE_DREAM: '1' });
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.out, '');
});

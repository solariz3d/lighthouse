// sources-gate.test.js - node --test consonance/hooks/sources-gate.test.js   (D212; under the heavy-run lock, --test-concurrency=1)
//
// NO MODEL CALL AND NO REAL TRANSCRIPT IN THIS FILE. Every transcript is a mock JSONL built here (the shapes are the ones the second reader's worker already
// reads: assistant tool_use blocks, user tool_result blocks, a user message with text for a prompt). The data dir is a temp dir every time. Fake secrets are
// built at runtime by concatenation (this repo is public).
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawn, spawnSync } = require('child_process');

const HOOK = path.join(__dirname, 'sources-gate.js');
const SR_HOOK = path.join(__dirname, 'second-reader.js');
const INSTALL = path.join(__dirname, '..', '..', 'dev', 'shell', 'install.ps1');
const PLAN = path.join(__dirname, '..', '..', 'exo_memory', 'loop', 'plan_sources_gate_d212_2026-10-02.md');
const G = require('./sources-gate.js');
const W = require('./second-reader-worker.js');
const LIB = 'mcp__consonance__call_librarian', CHAIR = 'mcp__consonance__call_chair';
const OR_TOKEN = ['sk', 'or', 'v1', 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4'].join('-');
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

function tmpDir() { return require('../tools/scratch.js').mkdtemp('sg-test-'); }
const rows = (dir) => { try { return fs.readFileSync(path.join(dir, 'sources-gate.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)); } catch (_) { return []; } };

// mock transcript entries
const USER = (text) => ({ type: 'user', message: { role: 'user', content: text } });
const ASSIST = (...blocks) => ({ type: 'assistant', message: { role: 'assistant', content: blocks } });
const USE = (id, name, input) => ({ type: 'tool_use', id, name, input });
const RESULT = (id, text = 'ok', err = false) => ({ type: 'user', message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: id, content: text, ...(err ? { is_error: true } : {}) }] } });
// D214: the shapes Claude Code really writes (checked against this session's transcript): a background-task notification is a user entry with
// origin.kind "task-notification" and a content STRING that starts <task-notification>; a ring, a keep-warm and a typed keeper message carry origin.kind "human".
const NOTE_BODY = '<task-notification>\n<task-id>b1</task-id>\n<status>completed</status>\n<summary>Background command completed</summary>\n</task-notification>';
const NOTIF = (extra = {}) => ({ ...USER(NOTE_BODY), origin: { kind: 'task-notification', producer: 'session-task' }, ...extra });
const HUMAN = (text) => ({ ...USER(text), origin: { kind: 'human' }, promptSource: 'typed' });
const readCall = (id, p) => [ASSIST(USE(id, 'Read', { file_path: p })), RESULT(id, 'file text')];
const bashCall = (id, cmd, out = 'out', err = false) => [ASSIST(USE(id, 'Bash', { command: cmd })), RESULT(id, out, err)];
const writeTranscript = (dir, entries) => { const f = path.join(dir, 'transcript.jsonl'); fs.writeFileSync(f, entries.map((e) => JSON.stringify(e)).join('\n') + '\n'); return f; };

const RING_ID = 'toolu_ring';
const ring = (text, tool = LIB) => ({ tool, text });
const withSources = (line) => 'Pointer: exo_memory/handback/p-x_2026-10-02.md\n\n' + line + '\n\nNEXT: librarian collate when all are in';

function payloadOf(dir, entries, { tool = LIB, text, cwd = 'C:/work', extra = {} } = {}) {
  const tp = entries ? writeTranscript(dir, entries) : null;
  return JSON.stringify({ session_id: 's1', transcript_path: tp, cwd, hook_event_name: 'PreToolUse', tool_name: tool, tool_input: { text }, tool_use_id: RING_ID, ...extra });
}
// D287 (finding 2, loop/landing_suite_d287_2026-10-10.md): every child runs with a temp home, so the real ~/.consonance.json (its gates_mode,
// room_path, data_dir) never reaches a row; with light set there, four of these rows went red. STRICT_HOME holds no config, so the hook runs
// strict; a row that tests light passes homeWith({ gates_mode: 'light' }).
function homeWith(cfg) { const h = tmpDir(); if (cfg) fs.writeFileSync(path.join(h, '.consonance.json'), JSON.stringify(cfg)); return h; }
const STRICT_HOME = homeWith(null);
function envFor(dir, extra = {}) {
  const base = { ...process.env }; delete base.CONSONANCE_DREAM; delete base.CONSONANCE_SECOND_READER_RUN;
  return { ...base, CONSONANCE_DATA: dir, CONSONANCE_PANE: 'A', USERPROFILE: STRICT_HOME, HOME: STRICT_HOME, ...extra };
}
function runGate(dir, input, extra = {}) {
  const t0 = Date.now(), r = spawnSync(process.execPath, [HOOK], { input, env: envFor(dir, extra), encoding: 'utf8', timeout: 20000 });
  let out = null; try { out = r.stdout.trim() ? JSON.parse(r.stdout) : null; } catch (_) { out = 'UNPARSEABLE:' + r.stdout; }
  return { status: r.status, out, stderr: r.stderr, ms: Date.now() - t0 };
}
const isDeny = (r) => r.out && r.out.hookSpecificOutput && r.out.hookSpecificOutput.permissionDecision === 'deny';
const reasonOf = (r) => (r.out && r.out.hookSpecificOutput && r.out.hookSpecificOutput.permissionDecisionReason) || '';

// ------------------------------------------------------------------ the deny contract and the slot

test('DENY CONTRACT: a ring with no SOURCES line is denied with exit 0 and the documented JSON, naming the fix and the format', () => {
  const dir = tmpDir(), r = runGate(dir, payloadOf(dir, [USER('go'), ...readCall('t1', 'C:/work/a.md')], { text: 'Pointer: exo_memory/handback/p-x_2026-10-02.md\n\nNEXT: librarian collate' }));
  assert.strictEqual(r.status, 0);
  assert.ok(isDeny(r), JSON.stringify(r.out));
  assert.strictEqual(r.out.hookSpecificOutput.hookEventName, 'PreToolUse');
  assert.deepStrictEqual(Object.keys(r.out), ['hookSpecificOutput']);
  const why = reasonOf(r);
  assert.ok(/no SOURCES: line/.test(why) && /NOT delivered/.test(why) && /SOURCES: none \(no state claims\)/.test(why) && /re-send/.test(why), why);
});

test('MISSING: a ring with an empty SOURCES line is denied', () => {
  const dir = tmpDir(), r = runGate(dir, payloadOf(dir, [USER('go')], { text: withSources('SOURCES:') }));
  assert.ok(isDeny(r)); assert.ok(/empty/.test(reasonOf(r)), reasonOf(r));
});

test('UNMATCHED: an item that matches no call of the turn is denied, and the reason names exactly that item and no matched one', () => {
  const dir = tmpDir();
  const r = runGate(dir, payloadOf(dir, [USER('go'), ...readCall('t1', 'C:/work/a.md')], { text: withSources('SOURCES: C:/work/a.md · C:/work/never-opened.md') }));
  assert.ok(isDeny(r), JSON.stringify(r.out));
  const why = reasonOf(r);
  assert.ok(why.includes('never-opened.md'), why); assert.ok(!why.includes('"C:/work/a.md"'), 'a matched item was named as unmatched: ' + why);
  assert.ok(/1 of 2/.test(why), why);
});

test('ALLOW: a Read path of this turn matches; the hook prints nothing and exits 0', () => {
  const dir = tmpDir(), r = runGate(dir, payloadOf(dir, [USER('go'), ...readCall('t1', 'C:\\work\\a.md')], { text: withSources('SOURCES: C:/work/a.md') }));
  assert.strictEqual(r.status, 0); assert.strictEqual(r.out, null);
  const row = rows(dir).pop(); assert.strictEqual(row.decision, 'allow'); assert.strictEqual(row.kind, 'matched');
});

test('ALLOW: a relative item matches an absolute Read path by its tail, and the same item matches a Bash command that names it', () => {
  const dir = tmpDir();
  let r = runGate(dir, payloadOf(dir, [USER('go'), ...readCall('t1', 'C:/Users/n/lighthouse/exo_memory/loop/plan.md')], { text: withSources('SOURCES: exo_memory/loop/plan.md') }));
  assert.strictEqual(r.out, null, JSON.stringify(r.out));
  r = runGate(dir, payloadOf(dir, [USER('go'), ...bashCall('t1', 'cd /c/Users/n/lighthouse && sha256sum exo_memory/loop/plan.md')], { text: withSources('SOURCES: exo_memory/loop/plan.md · `sha256sum exo_memory/loop/plan.md`') }));
  assert.strictEqual(r.out, null, JSON.stringify(r.out));
});

test('ALLOW: an absolute item matches a Bash command that opened it by a shorter tail (after a cd), and a relative Read path resolves against the call\'s cwd', () => {
  const dir = tmpDir();
  let r = runGate(dir, payloadOf(dir, [USER('go'), ...bashCall('t1', 'cd /c/Users/n/lighthouse/exo_memory && cat loop/plan.md')], { text: withSources('SOURCES: C:/Users/n/lighthouse/exo_memory/loop/plan.md') }));
  assert.strictEqual(r.out, null, JSON.stringify(r.out));
  r = runGate(dir, payloadOf(dir, [USER('go'), ...readCall('t1', 'a.md')], { cwd: 'C:/work', text: withSources('SOURCES: C:/work/a.md') }));
  assert.strictEqual(r.out, null, JSON.stringify(r.out));
});

test('ALLOW: a WebFetch of the item URL counts; a different URL does not', () => {
  const dir = tmpDir(), t = [USER('go'), ASSIST(USE('t1', 'WebFetch', { url: 'https://code.claude.com/docs/en/hooks' })), RESULT('t1', 'page')];
  assert.strictEqual(runGate(dir, payloadOf(dir, t, { text: withSources('SOURCES: https://code.claude.com/docs/en/hooks') })).out, null);
  assert.ok(isDeny(runGate(dir, payloadOf(dir, t, { text: withSources('SOURCES: https://code.claude.com/docs/en/other') }))));
});

test('ALLOW: the allow row carries the items, redacted', () => {
  const dir = tmpDir(), cmd = 'cat C:/work/k.md ' + OR_TOKEN;
  const r = runGate(dir, payloadOf(dir, [USER('go'), ...bashCall('t1', cmd)], { text: withSources('SOURCES: `' + cmd + '`') }));
  assert.strictEqual(r.out, null, JSON.stringify(r.out));
  const raw = fs.readFileSync(path.join(dir, 'sources-gate.jsonl'), 'utf8'); assert.ok(!raw.includes(OR_TOKEN)); assert.ok(raw.includes('<redacted>'));
});

test('SCOPE: a tool that is not a hand-back verb or the dispatch verb is never gated, even with a text argument and no SOURCES line', () => {
  const dir = tmpDir();
  for (const tool of ['mcp__consonance__post_board', 'Bash', 'mcp__consonance__chair_phase']) {
    const r = runGate(dir, payloadOf(dir, [USER('go')], { tool, text: 'no sources here' }));
    assert.strictEqual(r.status, 0, tool); assert.strictEqual(r.out, null, tool + ' was gated');
  }
  assert.deepStrictEqual(rows(dir), [], 'a non-ring tool left a ledger row');
});

test('TURN: a tool-result message that carries a reminder text block is still a tool result, not a prompt', () => {
  const dir = tmpDir(), rem = { type: 'user', message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: 't2', content: 'ok' }, { type: 'text', text: '<system-reminder>carried with a result</system-reminder>' }] } };
  const t = [USER('go'), ...readCall('t1', 'C:/work/a.md'), ASSIST(USE('t2', 'Bash', { command: 'ls' })), rem, ...readCall('t3', 'C:/work/b.md')];
  assert.strictEqual(runGate(dir, payloadOf(dir, t, { text: withSources('SOURCES: C:/work/a.md · C:/work/b.md') })).out, null, 'a result carrying a reminder cut the turn');
});

const SRC_A = withSources('SOURCES: C:/work/a.md');
test('D214 NOTIFICATION: a task notification between the Read and the ring is NOT a boundary: the read still counts (the live false deny)', () => {
  const dir = tmpDir(), t = [USER('go'), ...readCall('t1', 'C:/work/a.md'), NOTIF(), NOTIF()];
  const r = runGate(dir, payloadOf(dir, t, { text: SRC_A }));
  assert.strictEqual(r.out, null, 'a notification cut the turn: ' + JSON.stringify(r.out));
  assert.strictEqual(rows(dir).pop().decision, 'allow');
});

test('D214 NOTIFICATION: a KEEPER message between the Read and the ring IS a boundary: the read is stale and the ring is denied', () => {
  const dir = tmpDir();
  for (const mk of [() => HUMAN('actually do the other thing'), () => USER('a keeper message with no origin recorded')]) {
    const r = runGate(dir, payloadOf(dir, [USER('go'), ...readCall('t1', 'C:/work/a.md'), NOTIF(), mk()], { text: SRC_A }));
    assert.ok(isDeny(r), 'a keeper message did not cut the turn'); assert.ok(reasonOf(r).includes('a.md'));
  }
});

test('D214 NOTIFICATION: a PANE or CHAIR ring between the Read and the ring IS a boundary, and so is a keep-warm', () => {
  const dir = tmpDir();
  for (const text of ['[pane:B] D210 hand-back is at exo_memory/handback/p-x.md', '\n\n<pasted_content id="e589">\n[chair:MAIN] D214 a 4th commit\n</pasted_content id="e589">', '[keep-warm, from the chair — not the keeper] Reply with exactly: ok']) {
    const r = runGate(dir, payloadOf(dir, [USER('go'), ...readCall('t1', 'C:/work/a.md'), NOTIF(), HUMAN(text)], { text: SRC_A }));
    assert.ok(isDeny(r), 'a ring or keep-warm did not cut the turn: ' + text.slice(0, 30));
  }
});

test('D214 NOTIFICATION: a message that MIXES a notification with keeper text is the keeper\'s, a boundary; an unterminated notification is too', () => {
  const dir = tmpDir();
  for (const text of [NOTE_BODY + '\nplease stop what you are doing', 'one word first ' + NOTE_BODY, '<task-notification>\n<task-id>b1</task-id>\n(never closed)']) {
    for (const origin of [{ kind: 'task-notification' }, undefined]) {
      const mixed = { ...USER(text), ...(origin ? { origin } : {}) };
      const r = runGate(dir, payloadOf(dir, [USER('go'), ...readCall('t1', 'C:/work/a.md'), mixed], { text: SRC_A }));
      assert.ok(isDeny(r), 'a mixed or unterminated message was read as machine-only: ' + JSON.stringify(text.slice(0, 40)) + ' origin ' + JSON.stringify(origin));
    }
  }
});

test('D214 NOTIFICATION: a message Claude Code records as typed by a human is a boundary even if it contains only a notification-shaped paste', () => {
  const dir = tmpDir(), pasted = { ...USER(NOTE_BODY), origin: { kind: 'human' } };
  assert.ok(isDeny(runGate(dir, payloadOf(dir, [USER('go'), ...readCall('t1', 'C:/work/a.md'), pasted], { text: SRC_A }))));
});

test('D214 NOTIFICATION: the recognised machine-only forms are not boundaries: a bare text notification, the reminder-wrapped system form, hook output beside one, and a banner line', () => {
  const dir = tmpDir();
  const forms = [
    USER(NOTE_BODY),                                                                                                   // text only, no origin recorded
    USER('<system-reminder>\n[SYSTEM NOTIFICATION - NOT USER INPUT]\nThis is an automated background-task event.\n<task-notification>\n<task-id>b1</task-id>\n</task-notification>\n</system-reminder>'),
    USER(NOTE_BODY + '\n<user-prompt-submit-hook>\n[pulse] Fri 2:19 PM\n</user-prompt-submit-hook>'),                  // hook output beside it
    USER('[SYSTEM NOTIFICATION - NOT USER INPUT]\n<system-reminder>queued</system-reminder>'),                          // the banner outside a reminder
    { ...USER([{ type: 'text', text: NOTE_BODY }]), origin: { kind: 'task-notification' } },                           // content as a block array
  ];
  for (const f of forms) {
    const r = runGate(dir, payloadOf(dir, [USER('go'), ...readCall('t1', 'C:/work/a.md'), f], { text: SRC_A }));
    assert.strictEqual(r.out, null, 'a machine-only notification cut the turn: ' + JSON.stringify(f.message.content).slice(0, 90));
  }
});

test('D214 NOTIFICATION: narrow on purpose: a message with no notification marker (a bare reminder) is still a boundary, while one the harness marks as a task notification and that holds only wrappers is not', () => {
  const dir = tmpDir();
  const bare = USER('<system-reminder>some reminder</system-reminder>');
  assert.ok(isDeny(runGate(dir, payloadOf(dir, [USER('go'), ...readCall('t1', 'C:/work/a.md'), bare], { text: SRC_A }))), 'a bare reminder was read as a notification');
  const marked = { ...USER('<system-reminder>queued</system-reminder>'), origin: { kind: 'task-notification' } };
  assert.strictEqual(runGate(dir, payloadOf(dir, [USER('go'), ...readCall('t1', 'C:/work/a.md'), marked], { text: SRC_A })).out, null);
});

test('D214 NOTIFICATION: a notification does not hide a stale source: read, then a keeper prompt, then a notification, then the ring is denied; read after the prompt and before the notification is allowed', () => {
  const dir = tmpDir(), t = [USER('first'), ...readCall('t1', 'C:/work/a.md'), HUMAN('second'), NOTIF()];
  assert.ok(isDeny(runGate(dir, payloadOf(dir, t, { text: SRC_A }))));
  assert.strictEqual(runGate(dir, payloadOf(dir, [USER('first'), HUMAN('second'), ...readCall('t1', 'C:/work/a.md'), NOTIF()], { text: SRC_A })).out, null);
});

test('D214 NOTIFICATION: a long notification-only tail does not stop the backward read early (the real prompt is further back than the first window)', () => {
  const dir = tmpDir(), big = 'x'.repeat(5 * 1024 * 1024);
  const t = [USER('go'), ...readCall('t1', 'C:/work/a.md'), ASSIST(USE('t2', 'Bash', { command: 'cat huge' })), RESULT('t2', big), NOTIF(), NOTIF()];
  assert.strictEqual(runGate(dir, payloadOf(dir, t, { text: SRC_A })).out, null, 'the read stopped at a notification');
});

test('TURN: a subagent (sidechain) read does not count, and a sidechain or meta user message does not start a new turn', () => {
  const dir = tmpDir(), side = (e) => ({ ...e, isSidechain: true });
  const sc = [USER('go'), ...readCall('t1', 'C:/work/a.md').map(side)];
  assert.ok(isDeny(runGate(dir, payloadOf(dir, sc, { text: withSources('SOURCES: C:/work/a.md') }))), 'a sidechain read counted');
  const t1 = [USER('go'), ...readCall('t1', 'C:/work/a.md'), side(USER('subagent prompt')), ...readCall('t2', 'C:/work/b.md')];
  assert.strictEqual(runGate(dir, payloadOf(dir, t1, { text: withSources('SOURCES: C:/work/a.md · C:/work/b.md') })).out, null, 'a sidechain prompt cut the turn');
  const t2 = [USER('go'), ...readCall('t1', 'C:/work/a.md'), { ...USER('caveat text'), isMeta: true }, ...readCall('t2', 'C:/work/b.md')];
  assert.strictEqual(runGate(dir, payloadOf(dir, t2, { text: withSources('SOURCES: C:/work/a.md · C:/work/b.md') })).out, null, 'a meta message cut the turn');
});

test('ALLOW: a quoted command item matches the Bash and the PowerShell call that ran it (case and spacing normalised)', () => {
  const dir = tmpDir();
  let r = runGate(dir, payloadOf(dir, [USER('go'), ...bashCall('t1', 'git   log -1 --format=%h')], { text: withSources('SOURCES: `git log -1 --format=%h`') }));
  assert.strictEqual(r.out, null, JSON.stringify(r.out));
  const ps = [USER('go'), ASSIST(USE('t2', 'PowerShell', { command: 'Get-Content C:\\work\\a.md | Select -First 3' })), RESULT('t2')];
  r = runGate(dir, payloadOf(dir, ps, { text: withSources('SOURCES: C:/work/a.md') }));
  assert.strictEqual(r.out, null, JSON.stringify(r.out));
});

test('ALLOW: "SOURCES: none (no state claims)" is allowed and logged as none', () => {
  const dir = tmpDir(), r = runGate(dir, payloadOf(dir, [USER('go')], { text: withSources('SOURCES: none (no state claims)') }));
  assert.strictEqual(r.out, null);
  const row = rows(dir).pop(); assert.strictEqual(row.decision, 'allow'); assert.strictEqual(row.kind, 'none'); assert.strictEqual(row.nItems, 0);
});

test('ALLOW: the same ring through call_chair is gated the same way', () => {
  const dir = tmpDir();
  assert.ok(isDeny(runGate(dir, payloadOf(dir, [USER('go')], { tool: CHAIR, text: 'no sources here' }))));
  assert.strictEqual(runGate(dir, payloadOf(dir, [USER('go')], { tool: CHAIR, text: withSources('SOURCES: none (no state claims)') })).out, null);
});

// ------------------------------------------------------------------ this turn only, and what counts as opened

test('TURN BOUNDARY: an item read in a PREVIOUS turn is denied; read again in this turn it is allowed', () => {
  const dir = tmpDir(), t = [USER('first prompt'), ...readCall('t1', 'C:/work/a.md'), ASSIST({ type: 'text', text: 'done' }), USER('second prompt')];
  const r = runGate(dir, payloadOf(dir, t, { text: withSources('SOURCES: C:/work/a.md') }));
  assert.ok(isDeny(r), JSON.stringify(r.out)); assert.ok(reasonOf(r).includes('a.md'));
  const again = runGate(dir, payloadOf(dir, [...t, ...readCall('t2', 'C:/work/a.md')], { text: withSources('SOURCES: C:/work/a.md') }));
  assert.strictEqual(again.out, null, JSON.stringify(again.out));
});

test('TURN BOUNDARY: a tool result is not a prompt, so a long turn keeps its early reads', () => {
  const dir = tmpDir(), t = [USER('go'), ...readCall('t1', 'C:/work/a.md'), ...bashCall('t2', 'ls'), ...bashCall('t3', 'pwd'), ...readCall('t4', 'C:/work/b.md')];
  assert.strictEqual(runGate(dir, payloadOf(dir, t, { text: withSources('SOURCES: C:/work/a.md · C:/work/b.md') })).out, null);
});

test('TURN BOUNDARY: a boundary further back than the first read window is still found (the tail doubles)', () => {
  const dir = tmpDir(), big = 'x'.repeat(5 * 1024 * 1024);
  const t = [USER('go'), ...readCall('t1', 'C:/work/a.md'), ASSIST(USE('t2', 'Bash', { command: 'cat huge' })), RESULT('t2', big), ...readCall('t3', 'C:/work/b.md')];
  const r = runGate(dir, payloadOf(dir, t, { text: withSources('SOURCES: C:/work/a.md · C:/work/b.md') }));
  assert.strictEqual(r.out, null, JSON.stringify(r.out).slice(0, 300));
});

test('GAMING: a path merely mentioned in a Bash echo does not count as opened; an echo of it before a real read in another segment does not hide the read', () => {
  const dir = tmpDir();
  let r = runGate(dir, payloadOf(dir, [USER('go'), ...bashCall('t1', 'echo C:/work/a.md')], { text: withSources('SOURCES: C:/work/a.md') }));
  assert.ok(isDeny(r), 'an echo counted as opened');
  r = runGate(dir, payloadOf(dir, [USER('go'), ...bashCall('t1', 'printf "%s" C:/work/a.md; Write-Host C:/work/a.md')], { text: withSources('SOURCES: C:/work/a.md') }));
  assert.ok(isDeny(r), 'printf/Write-Host counted as opened');
  r = runGate(dir, payloadOf(dir, [USER('go'), ...bashCall('t1', 'echo start && cat C:/work/a.md')], { text: withSources('SOURCES: C:/work/a.md') }));
  assert.strictEqual(r.out, null, 'a real cat after an echo was refused: ' + JSON.stringify(r.out));
});

test('D214 METADATA: every metadata-only leader (ls, stat, test, [, file, dir, Get-Item, Test-Path ...) is refused as having opened a path, leader by leader', () => {
  const dir = tmpDir();
  for (const lead of G.METADATA) {
    const cmd = lead === '[' ? '[ -f C:/work/a.md ]' : lead === '[[' ? '[[ -f C:/work/a.md ]]' : lead + ' C:/work/a.md';
    const r = runGate(dir, payloadOf(dir, [USER('go'), ...bashCall('t1', cmd)], { text: withSources('SOURCES: C:/work/a.md') }));
    assert.ok(isDeny(r), 'a metadata leader counted as opened: ' + cmd);
  }
  assert.deepStrictEqual([...G.METADATA].sort(), ['[', '[[', 'dir', 'du', 'file', 'get-childitem', 'get-item', 'gci', 'll', 'la', 'ls', 'resolve-path', 'stat', 'test', 'test-path', 'tree'].sort(), 'the explicit list changed');
});

test('D214 METADATA: an ls does not hide a real read in another segment, and wc (which reads the bytes) and a plain cat DO open', () => {
  const dir = tmpDir();
  let r = runGate(dir, payloadOf(dir, [USER('go'), ...bashCall('t1', 'ls -la C:/work/a.md && cat C:/work/a.md')], { text: withSources('SOURCES: C:/work/a.md') }));
  assert.strictEqual(r.out, null, 'a real cat after an ls was refused: ' + JSON.stringify(r.out));
  r = runGate(dir, payloadOf(dir, [USER('go'), ...bashCall('t1', 'wc -l C:/work/a.md')], { text: withSources('SOURCES: C:/work/a.md') }));
  assert.strictEqual(r.out, null, 'wc is listed as opening, deliberately');
  r = runGate(dir, payloadOf(dir, [USER('go'), ...bashCall('t1', 'ls -la C:/work/a.md | head -3')], { text: withSources('SOURCES: C:/work/a.md') }));
  assert.ok(isDeny(r), 'ls piped to head counted');
  r = runGate(dir, payloadOf(dir, [USER('go'), ASSIST(USE('t1', 'PowerShell', { command: 'Get-Item C:\\work\\a.md; Test-Path C:\\work\\a.md' })), RESULT('t1')], { text: withSources('SOURCES: C:/work/a.md') }));
  assert.ok(isDeny(r), 'PowerShell Get-Item / Test-Path counted');
});

test('D214 REASON: an unmatched deny names the same-message race, the later-message fix and the read-back after a write', () => {
  const dir = tmpDir(), r = runGate(dir, payloadOf(dir, [USER('go'), ASSIST(USE('t1', 'Read', { file_path: 'C:/work/a.md' }), USE(RING_ID, LIB, { text: 'x' }))], { text: withSources('SOURCES: C:/work/a.md') }));
  assert.ok(isDeny(r)); const why = reasonOf(r);
  assert.ok(/SAME message as this ring/.test(why), why); assert.ok(/LATER message, after its sources have returned/.test(why), why);
  assert.ok(/WROTE this turn needs a read-back/.test(why), why); assert.ok(/metadata-only command such as ls or stat/.test(why), why);
});

test('D214 SPELLING: the guidance says ONE thing (repo-relative or C:\\ for items, a repo-relative pointer), and a /c/ item still matches a call spelled either way', () => {
  const dir = tmpDir(), r = runGate(dir, payloadOf(dir, [USER('go')], { text: withSources('SOURCES: exo_memory/x.md') }));
  const why = reasonOf(r);
  assert.ok(/repo-relative or as a C:\\.* path, not \/c\//.test(why), why); assert.ok(/POINTER in the ring's prose is repo-relative/.test(why), why);
  assert.ok(/a \/c\/ spelling still matches here, but the running digest gate has refused it/.test(why), why);
  assert.strictEqual(runGate(dir, payloadOf(dir, [USER('go'), ...readCall('t1', 'C:\\Users\\n\\x.md')], { text: withSources('SOURCES: /c/Users/n/x.md') })).out, null, 'a /c/ item no longer matches a C:\\ Read');
  assert.strictEqual(runGate(dir, payloadOf(dir, [USER('go'), ...bashCall('t1', 'cat /c/Users/n/x.md')], { text: withSources('SOURCES: C:\\Users\\n\\x.md') })).out, null, 'a C:\\ item no longer matches a /c/ command');
});

test('GAMING: a comment line in a script does not count as opened', () => {
  const dir = tmpDir(), r = runGate(dir, payloadOf(dir, [USER('go'), ...bashCall('t1', '# C:/work/a.md\nls')], { text: withSources('SOURCES: C:/work/a.md') }));
  assert.ok(isDeny(r));
});

test('OPENED MEANS COMPLETED: an errored call, and a call with no recorded result, do not count', () => {
  const dir = tmpDir();
  let r = runGate(dir, payloadOf(dir, [USER('go'), ASSIST(USE('t1', 'Read', { file_path: 'C:/work/a.md' })), RESULT('t1', 'File does not exist', true)], { text: withSources('SOURCES: C:/work/a.md') }));
  assert.ok(isDeny(r), 'an errored Read counted');
  r = runGate(dir, payloadOf(dir, [USER('go'), ASSIST(USE('t1', 'Read', { file_path: 'C:/work/a.md' }), USE(RING_ID, LIB, { text: 'x' }))], { text: withSources('SOURCES: C:/work/a.md') }));
  assert.ok(isDeny(r), 'a Read issued in the SAME message as the ring (no result yet) counted');
  r = runGate(dir, payloadOf(dir, [USER('go'), ...bashCall('t1', 'cat C:/work/a.md', 'cat: no such file', true)], { text: withSources('SOURCES: C:/work/a.md') }));
  assert.ok(isDeny(r), 'a failed Bash counted');
});

test('GREP / GLOB: a Grep on the file counts; a Grep over a directory counts only when its result names the item; a Glob counts when its result names it', () => {
  const dir = tmpDir();
  const grepFile = [USER('go'), ASSIST(USE('t1', 'Grep', { pattern: 'x', path: 'C:/work/a.md' })), RESULT('t1', 'match')];
  assert.strictEqual(runGate(dir, payloadOf(dir, grepFile, { text: withSources('SOURCES: C:/work/a.md') })).out, null);
  const grepDirHit = [USER('go'), ASSIST(USE('t1', 'Grep', { pattern: 'x', path: 'C:/work' })), RESULT('t1', 'C:/work/a.md\nC:/work/z.md')];
  assert.strictEqual(runGate(dir, payloadOf(dir, grepDirHit, { text: withSources('SOURCES: C:/work/a.md') })).out, null);
  const grepDirMiss = [USER('go'), ASSIST(USE('t1', 'Grep', { pattern: 'x', path: 'C:/work' })), RESULT('t1', 'C:/work/z.md')];
  assert.ok(isDeny(runGate(dir, payloadOf(dir, grepDirMiss, { text: withSources('SOURCES: C:/work/a.md') }))));
  const glob = [USER('go'), ASSIST(USE('t1', 'Glob', { pattern: '**/*.md', path: 'C:/work' })), RESULT('t1', 'C:/work/a.md')];
  assert.strictEqual(runGate(dir, payloadOf(dir, glob, { text: withSources('SOURCES: C:/work/a.md') })).out, null);
});

test('ITEM FORMS: path:line, a trailing (annotation), markdown emphasis and a backticked path all parse to the path', () => {
  const dir = tmpDir(), t = [USER('go'), ...readCall('t1', 'C:/work/a.md'), ...readCall('t2', 'C:/work/b.md'), ...readCall('t3', 'C:/work/c.md'), ...readCall('t4', 'C:/work/d.md')];
  const r = runGate(dir, payloadOf(dir, t, { text: withSources('**SOURCES:** C:/work/a.md:12-40 · C:/work/b.md (the plan) · `C:/work/c.md` · C:/work/d.md#L10') }));
  assert.strictEqual(r.out, null, JSON.stringify(r.out));
});

// AMENDED (L307, ruled 06:4x on exo_memory/handback/p-l307-live-C_2026-12-06.md 1(a)): this row read "continuation lines belong to the slot
// until a blank line or NEXT:". That took a prose line or an `OUTPUT → NEXT:` trailer written under SOURCES as an item, and refused three
// rings on 2026-12-06. The slot is now its one line, as FORMAT says; the L307 rows below are those rings.
test('PARSE: the slot is its one line, and a `·` inside backticks does not split', () => {
  const s = G.parseSources('SOURCES: a.md · `echo a · b`\n- b.md\n- c.md\n\nNEXT: x');
  assert.deepStrictEqual(s.items, ['a.md', 'echo a · b']);
  assert.deepStrictEqual(G.parseSources('SOURCES: a.md\nNEXT: x').items, ['a.md']);
  assert.deepStrictEqual(G.parseSources('SOURCES: none').none, true);
  assert.deepStrictEqual(G.parseSources('SOURCES:\n\nNEXT: x').items, []);
  assert.strictEqual(G.parseSources('nothing here').present, false);
});

// ------------------------------------------------------------------ never loses a hand-back; fails open

test('LEDGER: a deny writes the seat, the pointer line and the pointer paths BEFORE it denies, and never the message', () => {
  const dir = tmpDir(), text = 'D212 hand-back is at exo_memory/handback/p-d212-A_2026-10-02.md\nsecret-ish body line that must not be logged\n\nNEXT: librarian x';
  const r = runGate(dir, payloadOf(dir, [USER('go')], { text }));
  assert.ok(isDeny(r));
  const row = rows(dir).pop();
  assert.strictEqual(row.decision, 'deny'); assert.strictEqual(row.seat, 'A'); assert.strictEqual(row.tool, LIB); assert.strictEqual(row.ringSha, sha(text)); assert.strictEqual(row.kind, 'missing');
  assert.strictEqual(row.pointer, 'D212 hand-back is at exo_memory/handback/p-d212-A_2026-10-02.md');
  assert.deepStrictEqual(row.pointerPaths, ['exo_memory/handback/p-d212-A_2026-10-02.md']);
  assert.ok(!JSON.stringify(row).includes('secret-ish body'), 'the message body was logged');
  assert.ok(reasonOf(r).includes(sha(text).slice(0, 12)), 'the reason does not name the ring it logged');
});

test('LEDGER: a key shape in the pointer line or an item is redacted in the row', () => {
  const dir = tmpDir(), text = 'pointer with ' + OR_TOKEN + ' in it\nSOURCES: `echo ' + OR_TOKEN + '`';
  runGate(dir, payloadOf(dir, [USER('go')], { text }));
  const raw = fs.readFileSync(path.join(dir, 'sources-gate.jsonl'), 'utf8');
  assert.ok(!raw.includes(OR_TOKEN), 'a key reached the ledger'); assert.ok(raw.includes('<redacted>'));
});

test('D418 LEDGER: in light, a key shape in an unmatched item is redacted in the warn row too', () => {
  const dir = tmpDir(), light = homeWith({ gates_mode: 'light' }), text = 'pointer\nSOURCES: `echo ' + OR_TOKEN + '`';
  const r = runGate(dir, payloadOf(dir, [USER('go')], { text }), { USERPROFILE: light, HOME: light });
  assert.ok(!isDeny(r), 'light delivers');
  const row = rows(dir).pop(); assert.strictEqual(row.decision, 'warn');
  const raw = fs.readFileSync(path.join(dir, 'sources-gate.jsonl'), 'utf8');
  assert.ok(!raw.includes(OR_TOKEN), 'a key reached the ledger through a warn row'); assert.ok(raw.includes('<redacted>'));
});

test('LEDGER: the secret shapes are the second reader worker\'s, byte for byte (drift guard)', () => {
  assert.deepStrictEqual(G.SECRET_SHAPES.map(String), W.SECRET_SHAPES.map(String));
});

test('NEVER LOSE A HAND-BACK: with no data dir, or a ledger that cannot be written, a ring that would be denied is ALLOWED', () => {
  const dir = tmpDir(), input = payloadOf(dir, [USER('go')], { text: 'no sources' });
  const home = tmpDir(), r1 = spawnSync(process.execPath, [HOOK], { input, env: { ...envFor(dir), CONSONANCE_DATA: '', USERPROFILE: home, HOME: home }, encoding: 'utf8' });
  assert.strictEqual(r1.status, 0); assert.strictEqual(r1.stdout.trim(), '', 'denied with nowhere to record the pointer');
  const blocked = path.join(dir, 'blocked'); fs.mkdirSync(path.join(blocked, 'sources-gate.jsonl'), { recursive: true });   // a directory where the ledger file should be
  const r2 = runGate(blocked, input);
  assert.strictEqual(r2.status, 0); assert.strictEqual(r2.out, null, 'denied although the pointer could not be recorded');
});

test('FAIL OPEN: a malformed transcript, a missing transcript path and a missing file allow, each with an error row', () => {
  const dir = tmpDir(), text = withSources('SOURCES: C:/work/a.md');
  const bad = path.join(dir, 'bad.jsonl'); fs.writeFileSync(bad, '{not json\n\u0000\u0001 garbage\n');
  let r = runGate(dir, JSON.stringify({ tool_name: LIB, tool_input: { text }, transcript_path: bad, tool_use_id: RING_ID, cwd: '.' }));
  assert.strictEqual(r.status, 0); assert.strictEqual(r.out, null, 'a transcript that could not be parsed denied a ring');
  assert.strictEqual(rows(dir).pop().decision, 'error'); assert.ok(/unparseable/.test(rows(dir).pop().error));
  r = runGate(dir, JSON.stringify({ tool_name: LIB, tool_input: { text }, transcript_path: path.join(dir, 'absent.jsonl'), tool_use_id: RING_ID, cwd: '.' }));
  assert.strictEqual(r.status, 0); assert.strictEqual(r.out, null);
  assert.strictEqual(rows(dir).pop().decision, 'error'); assert.ok(/transcript/.test(rows(dir).pop().error));
  r = runGate(dir, JSON.stringify({ tool_name: LIB, tool_input: { text }, tool_use_id: RING_ID, cwd: '.' }));
  assert.strictEqual(r.out, null); assert.strictEqual(rows(dir).pop().decision, 'error');
});

test('FAIL OPEN: unparseable stdin, a non-ring tool, a ring with no text, and the reentrancy and dream guards all exit 0 with no decision', () => {
  const dir = tmpDir();
  for (const input of ['not json', JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'x' } }), JSON.stringify({ tool_name: LIB, tool_input: {} }), '']) {
    const r = runGate(dir, input); assert.strictEqual(r.status, 0, input); assert.strictEqual(r.out, null, input);
  }
  const would = payloadOf(dir, [USER('go')], { text: 'no sources' });
  assert.strictEqual(runGate(dir, would, { CONSONANCE_SECOND_READER_RUN: '1' }).out, null);
  assert.strictEqual(runGate(dir, would, { CONSONANCE_DREAM: '1' }).out, null);
  assert.ok(isDeny(runGate(dir, would)), 'control: the same input without a guard is denied');
});

// ------------------------------------------------------------------ the loop: deny, fix, re-send; and the second reader

test('IN-TURN: a denied ring, then the read, then the re-send in the SAME turn is allowed (the deny came back as an errored tool result)', () => {
  const dir = tmpDir(), text = withSources('SOURCES: C:/work/a.md');
  const first = [USER('go'), ASSIST(USE('r1', LIB, { text }))];
  assert.ok(isDeny(runGate(dir, payloadOf(dir, first, { text, extra: { tool_use_id: 'r1' } }))));
  const second = [...first, RESULT('r1', 'SOURCES gate: ...', true), ...readCall('t2', 'C:/work/a.md'), ASSIST(USE('r2', LIB, { text }))];
  const r = runGate(dir, payloadOf(dir, second, { text, extra: { tool_use_id: 'r2' } }));
  assert.strictEqual(r.out, null, JSON.stringify(r.out));
  assert.deepStrictEqual(rows(dir).map((x) => x.decision), ['deny', 'allow']);
  assert.strictEqual(rows(dir)[0].ringSha, rows(dir)[1].ringSha);
});

test('THE SECOND READER STILL FIRES: both hooks run on the same denied ring in parallel; the gate denies and the second reader still starts its worker and prints nothing', async () => {
  // AMENDED 2026-11-03 (D631): the second reader now reads call_chair rings only, so this ring is a call_chair ring.
  const dir = tmpDir(), text = 'ring with no sources line';
  const stub = path.join(dir, 'stub-worker.js');
  fs.writeFileSync(stub, "const fs=require('fs'),path=require('path');let b='';process.stdin.on('data',c=>b+=c).on('end',()=>{const j=JSON.parse(b);fs.writeFileSync(path.join(j.dir,'stub-ran-'+j.ringSha.slice(0,8)),'1');try{fs.unlinkSync(path.join(j.dir,'second-reader.lock'));}catch(_){}process.exit(0);});");
  const input = payloadOf(dir, [USER('go')], { text, tool: CHAIR });
  const env = envFor(dir, { CONSONANCE_SECOND_READER_WORKER: stub });
  const run1 = (file) => new Promise((resolve) => { const c = spawn(process.execPath, [file], { env, stdio: ['pipe', 'pipe', 'pipe'] }); let out = ''; c.stdout.on('data', (d) => { out += d; }); c.on('close', (code) => resolve({ code, out })); c.stdin.end(input); });
  const [gate, sr] = await Promise.all([run1(HOOK), run1(SR_HOOK)]);
  assert.strictEqual(gate.code, 0); assert.ok(/"permissionDecision":"deny"/.test(gate.out), gate.out);
  assert.strictEqual(sr.code, 0); assert.strictEqual(sr.out.trim(), '', 'the second reader printed a decision');
  const end = Date.now() + 6000; while (Date.now() < end && !fs.existsSync(path.join(dir, 'stub-ran-' + sha(text).slice(0, 8)))) await new Promise((r) => setTimeout(r, 50));
  assert.ok(fs.existsSync(path.join(dir, 'stub-ran-' + sha(text).slice(0, 8))), 'the second reader did not start its worker on the denied ring');
});

// ------------------------------------------------------------------ registration

test('REGISTERED: install.ps1 registers the gate on the two hand-back verbs PLUS chair_inject (D215), the second reader\'s matcher is UNCHANGED, and the gate registers after it', () => {
  const src = fs.readFileSync(INSTALL, 'utf8').replace(/\r\n/g, '\n');
  // AMENDED R1 (2026-11-25, pane C): the second reader's entry now ends `; Excluded = 'R1 ...'` (install-only.test.js row R1); its matcher is still read here.
  const reg = (rel) => { const m = src.match(new RegExp("@\\{ Event = 'PreToolUse';\\s+Rel = '" + rel.replace(/[\\.]/g, '\\$&') + "';\\s+Runner = 'node';\\s*\\n\\s*Matcher = '([^']+)'(?:;\\s*Excluded = '[^']*')? \\}")); return m && { matcher: m[1], at: m.index }; };
  const sr = reg('hooks\\second-reader.js'), sg = reg('hooks\\sources-gate.js');
  assert.ok(sr && sg, 'a registration is missing');
  assert.strictEqual(sr.matcher, 'mcp__consonance__call_librarian|mcp__consonance__call_chair', 'the second reader\'s matcher changed');
  assert.strictEqual(sg.matcher, 'mcp__consonance__call_librarian|mcp__consonance__call_chair|mcp__consonance__chair_inject');
  assert.deepStrictEqual(sg.matcher.split('|').sort(), [...sr.matcher.split('|'), 'mcp__consonance__chair_inject'].sort());
  assert.ok(sg.at > sr.at, 'the gate must register after the second reader');
  assert.ok(/From = 'consonance\\hooks\\sources-gate\.js';\s+To = 'hooks\\sources-gate\.js'/.test(src), 'the file entry is missing');
});

// ------------------------------------------------------------------ D215: the chair's DISPATCHES (chair_inject: { target, text, token })
// The TOKEN is a secret. The tests carry a per-run value built at runtime and require that it never reaches the ledger, the reason, stdout or stderr.
const INJECT = 'mcp__consonance__chair_inject';
const TOKEN = ['tok', crypto.randomBytes(6).toString('hex'), crypto.randomBytes(6).toString('hex')].join('-');
function dispatchPayload(dir, entries, { text, token = TOKEN, target = 'A', cwd = 'C:/work' } = {}) {
  const tp = entries ? writeTranscript(dir, entries) : null;
  return JSON.stringify({ session_id: 's1', transcript_path: tp, cwd, hook_event_name: 'PreToolUse', tool_name: INJECT, tool_input: { target, text, token }, tool_use_id: RING_ID });
}
const ledgerRaw = (dir) => { try { return fs.readFileSync(path.join(dir, 'sources-gate.jsonl'), 'utf8'); } catch (_) { return ''; } };
const DISPATCH_OK = (line) => 'D215 packet for A: build the thing. Plan: exo_memory/loop/plan_x.md\n\n' + line + '\n\nNEXT: A reports when done';

test('D215 DISPATCH: chair_inject with no SOURCES line is denied, in-turn, and the reason says it is a DISPATCH that was not delivered', () => {
  const dir = tmpDir(), r = runGate(dir, dispatchPayload(dir, [USER('go'), ...readCall('t1', 'C:/work/a.md')], { text: 'Do the thing. NEXT: A reports' }));
  assert.strictEqual(r.status, 0); assert.ok(isDeny(r), JSON.stringify(r.out));
  const why = reasonOf(r); assert.ok(/the dispatch has no SOURCES: line/.test(why), why); assert.ok(/This dispatch was NOT delivered/.test(why) && /re-send the same dispatch/.test(why), why);
  const row = rows(dir).pop(); assert.strictEqual(row.tool, INJECT); assert.strictEqual(row.decision, 'deny'); assert.strictEqual(row.kind, 'missing'); assert.strictEqual(row.target, 'A');
});

test('D215 DISPATCH: chair_inject with matched items is allowed (a command and a path), and the ring-shaped form to a pane works the same', () => {
  const dir = tmpDir(), t = [USER('go'), ...readCall('t1', 'C:/work/plan_x.md'), ...bashCall('t2', 'git log -1 --format=%h')];
  const r = runGate(dir, dispatchPayload(dir, t, { text: DISPATCH_OK('SOURCES: C:/work/plan_x.md · `git log -1 --format=%h`') }));
  assert.strictEqual(r.status, 0); assert.strictEqual(r.out, null, JSON.stringify(r.out));
  const row = rows(dir).pop(); assert.strictEqual(row.decision, 'allow'); assert.strictEqual(row.kind, 'matched'); assert.strictEqual(row.tool, INJECT); assert.strictEqual(row.nItems, 2);
});

test('D215 DISPATCH: a pane\'s hand-back read in the same turn, then a dispatch citing it, is allowed; an unmatched item is denied naming exactly it', () => {
  const dir = tmpDir(), hb = 'C:/Users/n/lighthouse/exo_memory/handback/p-d210-B_2026-10-02.md';
  const t = [USER('go'), ...readCall('t1', hb)];
  assert.strictEqual(runGate(dir, dispatchPayload(dir, t, { text: DISPATCH_OK('SOURCES: exo_memory/handback/p-d210-B_2026-10-02.md') })).out, null);
  const r = runGate(dir, dispatchPayload(dir, t, { text: DISPATCH_OK('SOURCES: exo_memory/handback/p-d210-B_2026-10-02.md · exo_memory/handback/p-d210-C_2026-10-02.md') }));
  assert.ok(isDeny(r)); assert.ok(reasonOf(r).includes('p-d210-C_2026-10-02.md') && !reasonOf(r).includes('"exo_memory/handback/p-d210-B_2026-10-02.md"'), reasonOf(r));
});

test('D215 DISPATCH: "SOURCES: none (no state claims)" stays valid for a dispatch that only routes work, and is logged as none', () => {
  const dir = tmpDir(), r = runGate(dir, dispatchPayload(dir, [USER('go')], { text: DISPATCH_OK('SOURCES: none (no state claims)') }));
  assert.strictEqual(r.out, null); const row = rows(dir).pop(); assert.strictEqual(row.kind, 'none'); assert.strictEqual(row.tool, INJECT);
});

test('D215 DISPATCH: the dispatch obeys the turn rules: a source read before a KEEPER message is stale, and a notification between is not a boundary', () => {
  const dir = tmpDir(), text = DISPATCH_OK('SOURCES: C:/work/a.md');
  assert.ok(isDeny(runGate(dir, dispatchPayload(dir, [USER('go'), ...readCall('t1', 'C:/work/a.md'), HUMAN('a keeper message')], { text }))));
  assert.strictEqual(runGate(dir, dispatchPayload(dir, [USER('go'), ...readCall('t1', 'C:/work/a.md'), NOTIF()], { text })).out, null);
});

test('D215 SECOND READER: chair_inject does NOT trigger the second reader (its tool set and its registered matcher are unchanged); a hand-back ring still does', async () => {
  const dir = tmpDir(), stub = path.join(dir, 'stub-worker.js');
  fs.writeFileSync(stub, "const fs=require('fs'),path=require('path');let b='';process.stdin.on('data',c=>b+=c).on('end',()=>{const j=JSON.parse(b);fs.writeFileSync(path.join(j.dir,'stub-ran-'+j.tool),'1');try{fs.unlinkSync(path.join(j.dir,'second-reader.lock'));}catch(_){}process.exit(0);});");
  const SRH = require('./second-reader.js');
  assert.ok(!SRH.RING_TOOLS.has(INJECT), 'the second reader\'s tool set gained chair_inject'); assert.deepStrictEqual([...SRH.RING_TOOLS].sort(), [CHAIR, LIB].sort());
  const env = envFor(dir, { CONSONANCE_SECOND_READER_WORKER: stub });
  const r1 = spawnSync(process.execPath, [SR_HOOK], { input: dispatchPayload(dir, [USER('go')], { text: 'a dispatch' }), env, encoding: 'utf8', timeout: 15000 });
  assert.strictEqual(r1.status, 0); assert.strictEqual(r1.stdout.trim(), '');
  await new Promise((r) => setTimeout(r, 800));
  assert.ok(!fs.existsSync(path.join(dir, 'stub-ran-' + INJECT)), 'the second reader started a worker on a dispatch'); assert.ok(!fs.existsSync(path.join(dir, 'second-reader.jsonl')), 'the second reader logged a dispatch');
  // AMENDED 2026-11-03 (D631): a call_chair ring, since the second reader now reads call_chair rings only.
  spawnSync(process.execPath, [SR_HOOK], { input: payloadOf(dir, [USER('go')], { text: 'a hand-back ring', tool: CHAIR }), env, encoding: 'utf8', timeout: 15000 });
  const end = Date.now() + 6000; while (Date.now() < end && !fs.existsSync(path.join(dir, 'stub-ran-' + CHAIR))) await new Promise((r) => setTimeout(r, 50));
  assert.ok(fs.existsSync(path.join(dir, 'stub-ran-' + CHAIR)), 'control: the second reader no longer fires on a hand-back ring');
});

test('D215 TOKEN: the chair_inject token never appears in sources-gate.jsonl, in the deny reason, on stdout or on stderr: not on a deny, an allow, a none, an empty text or an error, nor when the token is pasted into the text or an item', () => {
  const dir = tmpDir(), seen = [];
  const cases = [
    { text: 'Do the thing, no sources line' },                                                        // deny: missing
    { text: DISPATCH_OK('SOURCES: C:/work/never-opened.md') },                                           // deny: unmatched
    { text: 'first line carries the token ' + TOKEN + ' by mistake\n\nSOURCES: `echo ' + TOKEN + '`\n\nNEXT: A x' },   // the token inside the pointer line AND an item
    { text: DISPATCH_OK('SOURCES: none (no state claims)') },                                            // allow: none
    { text: DISPATCH_OK('SOURCES: C:/work/a.md') },                                                      // allow: matched
    { text: DISPATCH_OK('SOURCES: `cat C:/work/k.md ' + TOKEN + '`') },                                  // allow: an item that carries the token (the call really ran with it)
    { text: DISPATCH_OK('SOURCES: none (no state claims)'), target: TOKEN },                              // the target field itself is the token
    { text: '   ' },                                                                                     // skipped: no text
  ];
  for (const c of cases) {
    const r = spawnSync(process.execPath, [HOOK], { input: dispatchPayload(dir, [USER('go'), ...readCall('t1', 'C:/work/a.md'), ...bashCall('t2', 'cat C:/work/k.md ' + TOKEN)], c), env: envFor(dir), encoding: 'utf8', timeout: 20000 });
    seen.push(r.stdout, r.stderr);
  }
  const bad = spawnSync(process.execPath, [HOOK], { input: dispatchPayload(dir, null, { text: DISPATCH_OK('SOURCES: C:/work/a.md') }), env: envFor(dir), encoding: 'utf8', timeout: 20000 });   // no transcript: an error row
  seen.push(bad.stdout, bad.stderr);
  assert.ok(rows(dir).some((x) => x.decision === 'error'), 'the error case did not run');
  assert.ok(!ledgerRaw(dir).includes(TOKEN), 'the token reached the ledger'); assert.ok(!seen.join('\n').includes(TOKEN), 'the token reached stdout or stderr');
  assert.ok(ledgerRaw(dir).includes('<redacted-token>'), 'control: the token pasted into the text was not even redacted');
  for (const row of rows(dir)) assert.ok(!('token' in row) && !JSON.stringify(row).includes('tok-'), 'a row carries a token-shaped field: ' + JSON.stringify(row));
});

test('D215 TOKEN: the ring sha is of the TEXT alone (the token is not in what is hashed), and the hook source never reads tool_input.token into a row', () => {
  const dir = tmpDir(), text = DISPATCH_OK('SOURCES: none (no state claims)');
  runGate(dir, dispatchPayload(dir, [USER('go')], { text, token: 'one-token-aaaa' })); runGate(dir, dispatchPayload(dir, [USER('go')], { text, token: 'another-token-bbbb' }));
  const rs = rows(dir); assert.strictEqual(rs[0].ringSha, sha(text)); assert.strictEqual(rs[1].ringSha, sha(text));
  const src = fs.readFileSync(HOOK, 'utf8').split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
  assert.strictEqual(src.split('\n').filter((l) => /tool_input\.token/.test(l)).length, 1, 'tool_input.token is read on exactly one line (the redaction setup)');
});

test('D215 TOKEN: redactToken takes every occurrence out, leaves short or absent tokens alone, and a missing token is a no-op', () => {
  assert.strictEqual(G.redactToken('a ' + TOKEN + ' b ' + TOKEN, TOKEN), 'a <redacted-token> b <redacted-token>');
  assert.strictEqual(G.redactToken('abc', 'abc'), 'abc', 'a token under 4 characters would redact ordinary text'); assert.strictEqual(G.redactToken('x', ''), 'x'); assert.strictEqual(G.redactToken('x', undefined), 'x');
});

test('PLAN: the plan the hook cites exists', () => { assert.ok(fs.existsSync(PLAN)); });

test('HOOK SOURCE: it never writes the message text anywhere, never spawns a process, and never calls the network', () => {
  const src = fs.readFileSync(HOOK, 'utf8').split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
  assert.ok(!/child_process|spawn\(|exec\(|https?\.request|fetch\(/.test(src), 'the gate must be inert beyond reading the transcript and writing its ledger');
});

// D273 (the consumer): every SOURCES refusal names GATES.md, at the path it has on this machine.
test('D273: each deny names GATES.md section 1, at the path it is given; an allow carries no pointer', () => {
  const p = 'C:/repo/consonance/GATES.md';
  for (const text of ['no sources line here', 'x\nSOURCES:\nNEXT: librarian x when y', 'x\nSOURCES: C:/never/opened.md\nNEXT: librarian x when y']) {
    const d = G.decide(text, [], 'C:/work', 'L.jsonl', 'abc', 'ring', p);
    assert.strictEqual(d.decision, 'deny', text);
    assert.ok(d.reason.includes('How this gate works and why: ' + p + ', section 1 (SOURCES).'), d.reason);
  }
  assert.ok(G.decide('no sources line here', [], 'C:/work').reason.includes(G.GATES_REL), 'the default names the repo-relative file');
  assert.strictEqual(G.decide('x\nSOURCES: none (no state claims)', [], 'C:/work', 'L', 'a', 'ring', p).reason, '');
});
test('D273: gatesDocFrom resolves <repo>/consonance/GATES.md from room_path when the file is there, and names it relative otherwise', () => {
  const room = path.join('C:', 'r', 'exo_memory', 'BOOT.md'), want = path.join('C:', 'r', 'consonance', 'GATES.md');
  assert.strictEqual(G.gatesDocFrom(room, (p) => p === want), want);
  assert.strictEqual(G.gatesDocFrom(room, () => false), G.GATES_REL + ' (in the Consonance repository)', 'a missing file is not named as if it were there');
  assert.strictEqual(G.gatesDocFrom(path.join('C:', 'rooms', 'mine', 'CLAUDE.md'), () => true), G.GATES_REL + ' (in the Consonance repository)', 'a room outside a repo');
  assert.strictEqual(G.gatesDocFrom('', () => true), G.GATES_REL + ' (in the Consonance repository)');
  assert.strictEqual(G.gatesDocFrom(room, () => { throw new Error('EACCES'); }), G.GATES_REL + ' (in the Consonance repository)', 'an error checking the file falls back, never throws');
});

test('D287 LIGHT: with gates_mode light in the home, the hook allows a quoted cd-chain that ran (strict denies it), marks the row light, and still denies an item nothing touched', () => {
  const dir = tmpDir(), light = homeWith({ gates_mode: 'light' });
  const turn = [USER('go'), ...bashCall('t1', 'cd /c/Users/x/repo && git log --oneline -1 main')];
  const chain = withSources('SOURCES: `cd /c/Users/x/repo && git log --oneline -1 main`');
  assert.ok(isDeny(runGate(dir, payloadOf(dir, turn, { text: chain }))), 'strict (the pinned home) must deny the quoted chain, or this row tests nothing');
  assert.strictEqual(rows(dir).pop().mode, undefined, 'a strict row carries no mode field');
  const r = runGate(dir, payloadOf(dir, turn, { text: chain }), { USERPROFILE: light, HOME: light });
  assert.strictEqual(r.out, null, JSON.stringify(r.out));
  const row = rows(dir).pop(); assert.strictEqual(row.decision, 'allow'); assert.strictEqual(row.mode, 'light');
  // AMENDED by name (D418 part 5, the keeper 2026-10-19 "just do what we need to do to make it work"): light no longer REFUSES an item nothing touched;
  // it delivers the ring and records a 'warn' row naming the item. The check stays, the bounce goes. Strict still refuses (the row above).
  const w = runGate(dir, payloadOf(dir, turn, { text: withSources('SOURCES: exo_memory/handback/never-opened.md') }), { USERPROFILE: light, HOME: light });
  assert.ok(!isDeny(w), 'light must deliver, not refuse: ' + JSON.stringify(w.out));
  const wr = rows(dir).pop(); assert.strictEqual(wr.decision, 'warn'); assert.strictEqual(wr.mode, 'light');
  assert.deepStrictEqual(wr.unmatched, ['exo_memory/handback/never-opened.md'], 'the warn row names what was missing');
});

test('D418 part 5 WARN: in light, a ring with NO SOURCES line is delivered and logged as warn; in strict it is still refused', () => {
  const dir = tmpDir(), light = homeWith({ gates_mode: 'light' });
  const turn = [USER('go'), ...readCall('t1', 'C:/work/a.md')];
  const bare = 'a hand-back with no sources line\nNEXT: librarian read it when it lands';
  assert.ok(isDeny(runGate(dir, payloadOf(dir, turn, { text: bare }))), 'strict must still refuse a ring with no SOURCES line');
  const r = runGate(dir, payloadOf(dir, turn, { text: bare }), { USERPROFILE: light, HOME: light });
  assert.ok(!isDeny(r), 'light must deliver: ' + JSON.stringify(r.out));
  const row = rows(dir).pop(); assert.strictEqual(row.decision, 'warn'); assert.strictEqual(row.kind, 'missing');
});

// ------------------------------------------------------------------ D288 F1: light matches what a command OPENED, not the command's text
// (exo_memory/handback/p-hermetichooks-B_2026-10-10.md F1). In-process: decide() with the mode given, so these rows test the matcher, not the home.
const callsOf = (...entries) => G.turnCalls([USER('go'), ...entries.flat()]);
const decideIn = (mode, line, ...entries) => G.decide(withSources(line), callsOf(...entries), 'C:/work', 'L.jsonl', 'abc', 'ring', 'GATES.md', mode);

test('D288 F1 TOO LOOSE: in light, a path that was only echoed, printed, ls\'d, stat\'d or in a comment is refused, as in strict', () => {
  for (const cmd of ['echo C:/work/a.md', 'printf "%s" C:/work/a.md', 'ls -la C:/work/a.md', 'stat C:/work/a.md', '# C:/work/a.md\nls', 'Write-Host C:\\work\\a.md']) {
    for (const mode of ['strict', 'light']) assert.strictEqual(decideIn(mode, 'SOURCES: C:/work/a.md', bashCall('t1', cmd)).decision, 'deny', `${mode} counted "${cmd}" as opening the path`);
  }
});

test('D288 F1 TOO LOOSE: in light, a COMMAND item is matched only by a segment that ran it, never by an echo of its text', () => {
  assert.strictEqual(decideIn('light', 'SOURCES: `git log -1 --format=%h`', bashCall('t1', 'git log -1 --format=%h')).decision, 'allow', 'the command that ran');
  assert.strictEqual(decideIn('light', 'SOURCES: `git log -1 --format=%h`', bashCall('t1', 'echo "git log -1 --format=%h"')).decision, 'deny', 'an echo of the command\'s text');
  assert.strictEqual(decideIn('light', 'SOURCES: `git log -1 --format=%h`', bashCall('t1', '# git log -1 --format=%h\npwd')).decision, 'deny', 'the command only in a comment');
  // the whole-chain rule: a cited command that ran IS what was run, even an ls (light only; strict never counts a metadata command)
  assert.strictEqual(decideIn('light', 'SOURCES: `ls -la C:/work/dir`', bashCall('t1', 'ls -la C:/work/dir')).decision, 'allow', 'light: the cited ls that ran');
  assert.strictEqual(decideIn('strict', 'SOURCES: `ls -la C:/work/dir`', bashCall('t1', 'ls -la C:/work/dir')).decision, 'deny', 'strict: unchanged');
  assert.strictEqual(decideIn('light', 'SOURCES: `cd /c/Users/x/repo && git log --oneline -1 main`', bashCall('t1', 'cd /c/Users/x/repo && git log --oneline -1 main')).decision, 'allow', 'the quoted cd-chain (D277) still matches');
});

test('D288 F1 TOO STRICT (the librarian\'s ring 2eb8b2bdd226): a relative grep after a cd matches the absolute item in BOTH modes, when the call completed', () => {
  const cmd = 'cd /c/Users/n/lighthouse && grep -n "_evidence\\|SKIP" consonance/tools/js-suite.js | head -30';
  for (const mode of ['strict', 'light']) assert.strictEqual(decideIn(mode, 'SOURCES: C:\\Users\\n\\lighthouse\\consonance\\tools\\js-suite.js', bashCall('t1', cmd)).decision, 'allow', mode);
});

test('D288 F1 THE REAL CAUSE of ring 2eb8b2bdd226: the same read inside a Bash call that ended non-zero (is_error) is refused in both modes, by the failed-call rule', () => {
  const cmd = 'cd /c/Users/n/lighthouse && grep -n "SKIP" consonance/tools/js-suite.js | head -30; git check-ignore -v x';
  for (const mode of ['strict', 'light']) {
    const d = decideIn(mode, 'SOURCES: C:\\Users\\n\\lighthouse\\consonance\\tools\\js-suite.js', bashCall('t1', cmd, 'out', true));
    assert.strictEqual(d.decision, 'deny', mode); assert.match(d.reason, /a failed call/);
  }
});

test('D288 strict is unchanged: a bare path is still matched by any opening segment that names it, after a cd, by its tail', () => {
  assert.strictEqual(decideIn('strict', 'SOURCES: C:/Users/n/lighthouse/exo_memory/loop/plan.md', bashCall('t1', 'cd /c/Users/n/lighthouse/exo_memory && cat loop/plan.md')).decision, 'allow');
  assert.strictEqual(decideIn('strict', 'SOURCES: C:/work/a.md', bashCall('t1', 'node tools/x.js C:/work/a.md')).decision, 'allow', 'a program that is not a read verb still opens the path it is given');
  assert.strictEqual(decideIn('strict', 'SOURCES: `cd /c/Users/x/repo && git log --oneline -1 main`', bashCall('t1', 'cd /c/Users/x/repo && git log --oneline -1 main')).decision, 'deny', 'strict never accepted a quoted chain');
});

// D309 (seat A): a ring that ends on the app's send line is still a ring (a boundary of the turn) and is not read as keeper text.
test('D309 STAMP: a PANE or CHAIR ring that ends on the send line is still a boundary between the Read and the ring', () => {
  const dir = tmpDir();
  const SENT = '\n[sent 2026-10-12T07:25:51Z · Oct 12, 1:25 AM local]';
  for (const text of ['[pane:B] D210 hand-back is at exo_memory/handback/p-x.md' + SENT, '\n\n<pasted_content id="e589">\n[chair:MAIN] D214 a 4th commit' + SENT + '\n</pasted_content id="e589">']) {
    const r = runGate(dir, payloadOf(dir, [USER('go'), ...readCall('t1', ['C', ':/work/a.md'].join('')), NOTIF(), HUMAN(text)], { text: SRC_A }));   // the path is joined, so this row adds no drive literal to the portable-paths scan
    assert.ok(isDeny(r), 'a stamped ring did not cut the turn: ' + text.slice(0, 30));
  }
});

// D454 part 3 (pane E): the data dir by the app's rule (main.rs data_dir: data_dir from ~/.consonance.json when set, else %USERPROFILE%\.consonance).
// A new user who keeps the default Data folder saves data_dir "" (ui/app.js), and the app gives panes no CONSONANCE_DATA, so without the third step
// this gate had no ledger and allowed every ring.
test('APP RULE (D454): with CONSONANCE_DATA unset and data_dir empty or absent, the ledger is USERPROFILE/.consonance and a ring with no SOURCES line is denied', () => {
  for (const cfg of [{ data_dir: '' }, null]) {
    const h = homeWith(cfg), data = path.join(h, '.consonance'); fs.mkdirSync(data);
    const dir = tmpDir(), input = payloadOf(dir, [USER('go')], { text: 'no sources' });
    const r = spawnSync(process.execPath, [HOOK], { input, env: { ...envFor(dir), CONSONANCE_DATA: '', USERPROFILE: h, HOME: h }, encoding: 'utf8', timeout: 20000 });
    assert.strictEqual(r.status, 0, r.stderr);
    assert.match(r.stdout, /"permissionDecision":"deny"/, JSON.stringify(cfg) + ': ' + r.stdout);
    assert.ok(fs.existsSync(path.join(data, 'sources-gate.jsonl')), 'the refusal is recorded under the default data dir');
  }
});

// ---- L307 (exo_memory/handback/p-l307-live-C_2026-12-06.md, ruled 06:4x): the slot is one line; a piped item is matched by its opening command

// 1(a): the three rings of 2026-12-06 that the line under SOURCES refused, their slots as sent (find-rings.js, by the ledger's ringSha)
const RING_C77F = 'SOURCES: exo_memory/librarian/2026-12-06.laptop.md\nOUTPUT → NEXT: changed — no new dispatch at all until the in-flight three land\nNEXT: chair holds every pane, gives no new orders, when you read this';
const OWED_P = 'C:\\Consonance\\lighthouse\\exo_memory\\loop\\OWED.md', LAPTOP_P = 'C:\\Consonance\\lighthouse\\exo_memory\\librarian\\2026-12-06.laptop.md';
const RING_331A = 'SOURCES: ' + OWED_P + ' · ' + LAPTOP_P + '\nThe restart is verified by handoff-check: the exe was built 09:31Z, newer than 03939d65a, and hooks show DRIFT 0.\nNEXT: MAIN push main when this lands, then ring done';
const RING_9A3C = RING_331A.replace(' · ', ', ');
test('L307 1(a): the trailer and the prose line under SOURCES are not items (rings c77f89228392, 331aa5729e09, 9a3c5cd29c41)', () => {
  assert.deepStrictEqual(G.parseSources(RING_C77F).items, ['exo_memory/librarian/2026-12-06.laptop.md']);
  assert.deepStrictEqual(G.parseSources(RING_331A).items, [OWED_P, LAPTOP_P]);
  // 9a3c's comma is the author's separator and stays one item; the prose line is gone
  assert.deepStrictEqual(G.parseSources(RING_9A3C).items.length, 1);
});
test('L307 1(a): the 331aa5729e09 ring, both paths read, is delivered; a one-line list is still checked item by item', () => {
  const dir = tmpDir();
  const t = [USER('go'), ...readCall('t1', OWED_P), ...readCall('t2', LAPTOP_P)];
  assert.strictEqual(runGate(dir, payloadOf(dir, t, { tool: CHAIR, text: 'Pointer.\n\n' + RING_331A })).out, null);
  const r = runGate(dir, payloadOf(dir, t.slice(0, 3), { tool: CHAIR, text: 'Pointer.\n\n' + RING_331A }));
  assert.ok(isDeny(r) && /2026-12-06\.laptop\.md/.test(reasonOf(r)), 'the unread path on the one line is still refused');
});

// 1(b): the chair's two dispatches of 12:19:49Z and 12:19:52Z (fc40a2a55841, 7c58cfdb9c32), its item and the command it really ran
const PIPED = 'git show c-l306-reader:consonance/tools/lap-open.js | grep -n ledgerFaults';
const CHAIR_RAN = "cd /c/Consonance/lighthouse && git rev-parse --short=9 c-l306-reader; git show c-l306-reader:consonance/tools/lap-open.js | grep -n 'ledgerFaults' | head -4; node consonance/tools/lap-row.js --stage L306 working --holder chair";
test('L307 1(b): under strict a piped item matches when its opening command ran (fc40a2a55841, 7c58cfdb9c32), and verbatim', () => {
  assert.strictEqual(G.itemMatches(PIPED, [{ name: 'Bash', input: { command: CHAIR_RAN }, result: '' }], '', 'strict'), 'bash');
  assert.strictEqual(G.itemMatches(PIPED, [{ name: 'Bash', input: { command: PIPED }, result: '' }], '', 'strict'), 'bash');
  // a quoted pipe is cut the same way on both sides (reply-slot 08:44:31Z)
  const q = 'grep -nE "reply-slot|sources-gate" ~/.claude/settings.json';
  assert.strictEqual(G.itemMatches(q, [{ name: 'Bash', input: { command: q + ' | cut -c1-160' }, result: '' }], '', 'strict'), 'bash');
  const dir = tmpDir();
  assert.strictEqual(runGate(dir, payloadOf(dir, [USER('go'), ...bashCall('t1', CHAIR_RAN)], { text: withSources('SOURCES: `' + PIPED + '`') })).out, null);
});
test('L307 1(b): a piped item is still refused when its opening command did not run, or opens nothing', () => {
  const m = (item, command) => G.itemMatches(item, [{ name: 'Bash', input: { command }, result: '' }], '', 'strict');
  assert.strictEqual(m(PIPED, 'git show other-branch:consonance/tools/lap-open.js | grep -n ledgerFaults'), null, 'another ref');
  assert.strictEqual(m(PIPED, 'grep -n ledgerFaults consonance/tools/lap-open.js'), null, 'only a later segment ran');
  assert.strictEqual(m('ls exo_memory/loop | wc -l', 'ls exo_memory/loop | wc -l'), null, 'an opening ls opens nothing');
  // D288: strict never accepts a quoted cd-chain; a piped one is no exception, even when its cd and command ran exactly
  assert.strictEqual(m('cd /c/x && cat a.md | head', 'cd /c/x && cat a.md | head'), null, 'a piped cd-chain stays refused under strict');
  assert.strictEqual(m('git log -1 && cat a.md', 'git log -1 && cat a.md'), null, 'only a piped item is cut: an unpiped chain stays whole, as D288');
  assert.strictEqual(m('cat a.md | head -3', 'cat b.md | head -3'), null, 'the opening command names another file');
  const dir = tmpDir();
  assert.ok(isDeny(runGate(dir, payloadOf(dir, [USER('go'), ...bashCall('t1', 'git log -1')], { text: withSources('SOURCES: `' + PIPED + '`') }))));
});

test('a note after a closed backtick is dropped, so the command matches as it ran (the keeper, 2026-12-14: blocked replies came twice)', () => {
  const G = require('./sources-gate.js');
  assert.deepStrictEqual(G.parseSources('SOURCES: a.md · `py -3 -c "x"` (the burn rate)').items, ['a.md', 'py -3 -c "x"']);
});

test('text after a closed backtick that is not a whole (note) stays with the item', () => {
  const G = require('./sources-gate.js');
  assert.deepStrictEqual(G.parseSources('SOURCES: `git log` and more').items, ['git log and more']);
});

// D745 (OWED: a read through node -e "require('./x')" after a cd counted as no read). A ring's full-path item matches the file named relative to
// the directory a cd in the SAME command left the shell in, in a segment that opens something; the reply slot has matched this since L316.
test('a full-path item matches node -e require of the file by its path relative to a cd in the same command', () => {
  const item = 'C:\\Consonance\\data\\panes.json';
  const ran = (command) => [{ name: 'Bash', input: { command }, result: '' }];
  assert.strictEqual(G.itemMatches(item, ran(`cd /c/Consonance/data && node -e "const p=require('./panes.json');console.log(Object.keys(p))"`), '', 'strict'), 'cd-relative');
  assert.strictEqual(G.itemMatches(item, ran('Set-Location C:\\Consonance\\data; node -e "require(\'./panes.json\')"'), '', 'strict'), 'cd-relative');
  assert.strictEqual(G.decide(`ring\nSOURCES: ${item}`, ran(`cd /c/Consonance/data && node -e "require('./panes.json')"`), '').decision, 'allow');
});

test('GUARD: the cd-relative match needs the cd in the same command, a file of that exact name, and a segment that opens it', () => {
  const item = 'C:\\Consonance\\data\\panes.json';
  const ran = (command) => [{ name: 'Bash', input: { command }, result: '' }];
  assert.strictEqual(G.itemMatches(item, ran(`node -e "require('./panes.json')"`), '', 'strict'), null, 'no cd: the directory is not known');
  assert.strictEqual(G.itemMatches(item, ran(`cd /c/Consonance/other && node -e "require('./panes.json')"`), '', 'strict'), null, 'another directory');
  assert.strictEqual(G.itemMatches(item, ran(`cd /c/Consonance/data && node -e "require('./panes.json.bak')"`), '', 'strict'), null, 'another file');
  assert.strictEqual(G.itemMatches(item, ran('cd /c/Consonance/data && echo ./panes.json'), '', 'strict'), null, 'an echo opens nothing');
  assert.strictEqual(G.itemMatches(item, ran('cd /c/Consonance/data && ls panes.json'), '', 'strict'), null, 'a listing opens nothing');
});

// The cd-relative match's shapes and edges for a ring, pinned in this suite (reply-slot.js takes the match from this file): a later cd moves the base, a relative cd
// resolves against it, flags, redirections and quotes around the directory are not the directory, a PowerShell call is read, and popd, a subfolder, ../ or a cd -
// leave the file unknown.
test('the cd-relative match reads the directory a cd chain left the shell in: a relative cd, a flag, a redirection, a quoted directory, a PowerShell call', () => {
  const D = 'C' + ':';
  const ran = (command, name = 'Bash') => [{ name, input: { command }, result: '' }];
  const at = (item, calls) => G.itemMatches(item, calls, '', 'strict');
  assert.strictEqual(at(D + '\\scratch\\c-l315\\rerun.log', ran('cd /c/scratch && cd c-l315 && cat rerun.log')), 'cd-relative', 'a relative cd after an absolute one');
  assert.strictEqual(at(D + '\\scratch\\c-l315\\rerun.log', ran('cd /c/elsewhere && cd /c/scratch/c-l315 && cat rerun.log')), 'cd-relative', 'the later cd is the base');
  assert.strictEqual(at(D + '\\work\\logs\\rerun.log', ran('Set-Location -Path ' + D + '\\work\\logs; Get-Content rerun.log -Tail 5', 'PowerShell')), 'cd-relative', 'a PowerShell call with -Path');
  assert.strictEqual(at(D + '\\scratch\\b-l311\\rerun.log', ran('cd /c/scratch/b-l311 2>/dev/null && grep -c x rerun.log')), 'cd-relative', 'a redirection after the directory');
  assert.strictEqual(at(D + '\\scratch\\c-l315\\rerun.log', ran('cd 2>/dev/null /c/scratch/c-l315 && grep -c x rerun.log')), 'cd-relative', 'a redirection before the directory');
  assert.strictEqual(at(D + '\\Program Files (x86)\\x y\\rerun.log', ran('cd "/c/Program Files (x86)/x y" && cat rerun.log')), 'cd-relative', 'a quoted directory');
});

test('GUARD: the cd-relative match leaves the file unknown after a later cd elsewhere, cd -, popd, under a subfolder, or by ../', () => {
  const item = 'C' + ':\\scratch\\c-l315\\rerun.log';
  const ran = (command) => [{ name: 'Bash', input: { command }, result: '' }];
  for (const cmd of [
    'cd /c/scratch/c-l315 && cd /c/elsewhere && cat rerun.log',   // a later cd moved the base
    'cd /c/scratch/c-l315 && cd - && cat rerun.log',             // a cd to an unknown place
    'pushd /c/scratch/c-l315 && popd && cat rerun.log',          // after popd the directory is not known
    'cd /c/scratch/c-l315 && cat old/rerun.log',                 // a different file under the cd
    'cd /c/scratch/c-l315/sub && cat ../rerun.log',              // a ../ name is not resolved
  ]) assert.strictEqual(G.itemMatches(item, ran(cmd), '', 'strict'), null, cmd);
});

// A file a shell command only WROTE was never opened: the refusal's own text asks for a read-back. Each row is [item, command], run in both modes, since light
// matches a bare path only where strict does.
const rowsAre = (want, list) => { for (const [item, cmd] of list) for (const mode of ['strict', 'light']) assert.strictEqual(decideIn(mode, 'SOURCES: ' + item, bashCall('t1', cmd)).decision, want, `${mode}: ${item} by ${JSON.stringify(cmd)}`); };
const AT = 'C' + ':/work/sub/a.md', BT = 'C' + ':/work/sub/b.md';

test('WRITE: a file that is only the target of a redirection is not opened', () => rowsAre('deny', [
  [AT, `cat > ${AT} <<'EOF'\nsome text, don't mind the quote\nEOF`],
  [AT, `cat > "${AT}" <<EOF\nx\nEOF`],
  [BT, `cat ${AT} > ${BT}`], [BT, `cat ${AT} >> ${BT}`], [BT, `cat ${AT} >${BT} 2>&1`], [BT, `node tool.js 2> ${BT}`], [BT, `node tool.js &> ${BT}`], [BT, `node tool.js >| ${BT}`],
  [AT, 'cd /c/work/sub && node x.js > a.md'],
]));

test('WRITE: a written file whose own text names it is not opened by that text', () => rowsAre('deny', [
  [AT, `cat > ${AT} <<'EOF'\n# ${AT}: a file that names itself\nEOF\necho done`],
  [AT, `cd /c/work && cat > sub/a.md <<'EOF'\nrun: node sub/a.md\nEOF`],
]));

test('WRITE: a command that only makes, stages, fills or removes a file does not open it', () => rowsAre('deny', [
  [AT, `git add ${AT}`], [AT, `git -C /c/work add -- ${AT}`], [AT, `git rm --cached ${AT}`],
  [AT, `touch ${AT}`], [AT, `rm -f ${AT}`], [AT, `mkdir -p ${AT}`], [AT, `true && rm ${AT}; pwd`],
  [AT, 'cd /c/work/sub && touch a.md'], [AT, 'cd /c/work && git add sub/a.md'],
  [AT, `Set-Content -Path ${AT} -Value x`], [AT, `New-Item ${AT}`], [AT, `Get-Date | Out-File ${AT}`], [AT, `Remove-Item ${AT}`],
]));

test('WRITE: a real read still opens the file: beside a write, inside quotes, in a script body, or after its own write', () => rowsAre('allow', [
  [AT, `cat ${AT}`], [AT, `sed -n 1,5p ${AT}`], [AT, `node tool.js ${AT}`], [AT, `cat ${AT} > ${BT}`], [AT, `cat < ${AT} > ${BT}`], [AT, `> ${BT} cat ${AT}`],
  [AT, `cat > ${AT} <<'EOF'\nit's text\nEOF\ncat ${AT}`], [AT, `node x.js > ${AT}; tail -5 ${AT}`], [AT, `touch ${AT} && cat ${AT}`], [AT, `rm ${BT} & cat ${AT}`], [AT, `cat ${AT} && rm ${AT}`],
  [AT, `rm ${BT}\ncat ${AT}`], [AT, `git add ${BT} && git diff --cached ${AT}`], [AT, `git log --oneline -- ${AT}`],
  [AT, `node -e "[1].map(x => require('fs').readFileSync('${AT}'))"`], [AT, `node -e "const y=1; [1].map(x => '${AT}')"`], [AT, `awk '$1 > 5' ${AT}`], [AT, `grep -c "> ${AT}" ${AT}`],
  [AT, `grep -E 'mkdir x|rm y' ${AT}`], [AT, `grep "touch|rm " ${AT}`], [AT, `diff <(sort ${AT}) ${BT}`], [AT, `node x.js > >(grep y ${AT})`],
  [AT, `python - <<'EOF'\nprint(open('${AT}').read())\nEOF`], [AT, `python - <<'EOF' > ${BT}\nprint(1 > 0, open('${AT}').read())\nEOF`],
  [AT, `cat > ${BT} <<'EOF'\nconsole.log(require('fs').readFileSync('${AT}'))\nEOF\nnode ${BT}`],
  [AT, `# don't write it\ncat ${AT} > ${BT}`], [AT, `rm $(cat ${AT})`], [AT, `Set-Content ${BT} (Get-Content ${AT})`], [AT, `Get-Content ${AT} | Set-Content ${BT}`],
  [AT, `Remove-Item .\\old\\; Get-Content ${AT}`], [AT, `node x.js | tee ${AT}`],
  [AT, `cd /c/work/sub && cat > b.md <<'EOF'\nx\nEOF\ncat ${AT}`],
]));

test('WRITE: the cd-relative match still finds a read after a write in the same command', () => {
  const m = (command) => G.itemMatches(AT, [{ name: 'Bash', input: { command }, result: '' }], '', 'strict');
  for (const cmd of ['cd /c/work/sub && rm b.md; cat a.md', "cd /c/work/sub && cat > b.md <<'EOF'\nx\nEOF\ncat a.md", "cd /c/work/sub && cat > a.md <<'EOF'\nx\nEOF\ncat a.md", 'cd /c/work/sub && cat a.md > b.md']) assert.strictEqual(m(cmd), 'cd-relative', cmd);
});

test('WRITE: a quoted command that ran is still matched as it ran, its writes included', () => rowsAre('allow',
  [`node tool.js > ${AT}`, `git add ${AT}`, `touch ${AT}`, `rm -f ${AT}`, `mkdir -p ${AT}`].map((cmd) => ['`' + cmd + '`', cmd])));

// ------------------------------------------------------------------ the way round (2026-12-28): in a lap the chair does not ring the librarian
test('WAY ROUND: with a lap open the chair cannot ring the librarian, in light mode too; a pane, Harmonia, or no open lap pass', () => {
  const repo = tmpDir(), tools = path.join(repo, 'consonance', 'tools');
  fs.mkdirSync(tools, { recursive: true }); fs.mkdirSync(path.join(repo, 'exo_memory'));
  const laps = (set) => fs.writeFileSync(path.join(tools, 'lap-open.js'), 'exports.openSet = () => (' + JSON.stringify(set) + ');');
  const home = homeWith({ gates_mode: 'light', room_path: path.join(repo, 'exo_memory', 'BOOT.md'), machine_tag: 'L' });
  const send = (target) => { const d = tmpDir(); return JSON.stringify(runGate(d, payloadOf(d, [USER('go')], { tool: INJECT, text: 'a figure is wrong', extra: { tool_input: { target, text: 'a figure is wrong', token: 'tok-1234' } } }), { USERPROFILE: home, HOME: home })); };
  laps([{ id: 'L900' }]);
  for (const to of ['LIB', 'lib', 'librarian']) assert.match(send(to), /WAY ROUND: L900 is open/, to);
  for (const to of ['A', 'harmonia']) assert.doesNotMatch(send(to), /WAY ROUND/, to);
  laps([]);
  assert.doesNotMatch(send('LIB'), /WAY ROUND/);
});

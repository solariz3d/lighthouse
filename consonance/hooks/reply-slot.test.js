// reply-slot.test.js - node --test consonance/hooks/reply-slot.test.js   (D218; under the heavy-run lock, --test-concurrency=1)
//
// NO MODEL CALL AND NO REAL TRANSCRIPT. Every transcript is a mock JSONL built here, in the shapes the SOURCES gate's tests use (and checked against real entries: a typed
// message carries origin.kind "human", a notification origin.kind "task-notification"). The data dir is a temp dir every time. Fake secrets are built at runtime.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const HOOK = path.join(__dirname, 'reply-slot.js');
const INSTALL = path.join(__dirname, '..', '..', 'dev', 'shell', 'install.ps1');
const MAIN_RS = path.join(__dirname, '..', 'src-tauri', 'src', 'main.rs');
const PLAN = path.join(__dirname, '..', '..', 'exo_memory', 'loop', 'plan_finish_retrieval_2026-10-03.md');
const R = require('./reply-slot.js');
const MAIN_ID = '0c0c0c0a-0000-4000-8000-000000000a01', LIB_ID = '0c0c0c0b-0000-4000-8000-00000000115b', PANE_ID = '12fb81f6-f4c0-4ef8-aad8-f0cdce091925';
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const OR_TOKEN = ['sk', 'or', 'v1', 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4'].join('-');

const tmpDir = () => require('../tools/scratch.js').mkdtemp('rs-test-');
const rows = (dir) => { try { return fs.readFileSync(path.join(dir, 'reply-slot.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)); } catch (_) { return []; } };
const USER = (text, extra = {}) => ({ type: 'user', message: { role: 'user', content: text }, ...extra });
const HUMAN = (text) => USER(text, { origin: { kind: 'human' }, promptSource: 'typed' });
const NOTIF = () => USER('<task-notification>\n<task-id>b1</task-id>\n</task-notification>', { origin: { kind: 'task-notification' } });
const ASSIST = (...blocks) => ({ type: 'assistant', message: { role: 'assistant', content: blocks } });
const USE = (id, name, input) => ({ type: 'tool_use', id, name, input });
const RESULT = (id, text = 'ok', err = false) => ({ type: 'user', message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: id, content: text, ...(err ? { is_error: true } : {}) }] } });
const readCall = (id, p) => [ASSIST(USE(id, 'Read', { file_path: p })), RESULT(id, 'file text')];
const bashCall = (id, cmd) => [ASSIST(USE(id, 'Bash', { command: cmd })), RESULT(id, 'out')];
const writeTranscript = (dir, entries) => { const f = path.join(dir, 'transcript.jsonl'); fs.writeFileSync(f, entries.map((e) => JSON.stringify(e)).join('\n') + '\n'); return f; };

// D287 (finding 2, loop/landing_suite_d287_2026-10-10.md): every child runs with a temp home, so the real ~/.consonance.json (its gates_mode,
// room_path, data_dir) never reaches a row; with light set there, six of these rows went red. STRICT_HOME holds no config, so the hook runs
// strict; a row that tests light passes homeWith({ gates_mode: 'light' }).
function homeWith(cfg) { const h = tmpDir(); if (cfg) fs.writeFileSync(path.join(h, '.consonance.json'), JSON.stringify(cfg)); return h; }
const STRICT_HOME = homeWith(null);
function envFor(dir, extra = {}) {
  const base = { ...process.env }; delete base.CONSONANCE_DREAM; delete base.CONSONANCE_PANE;
  return { ...base, CONSONANCE_DATA: dir, CONSONANCE_PANE: LIB_ID, USERPROFILE: STRICT_HOME, HOME: STRICT_HOME, ...extra };
}
function stopPayload(dir, entries, reply, extra = {}) {
  return JSON.stringify({ session_id: 'abcdef012345', transcript_path: entries ? writeTranscript(dir, entries) : null, cwd: 'C:/Consonance/instances/librarian', hook_event_name: 'Stop', stop_hook_active: false, last_assistant_message: reply, ...extra });
}
// The slot is in SHADOW (SHADOW = true): the hook as installed never blocks. The block is still built, and turning it back on is the one constant, so the
// process-level rows below run a LIVE BUILD: the hook's own source with only that constant set to false, beside the same sources-gate.js. Built from the file
// on disk at load, so a change to the hook (or a mutant of it) reaches the live build too. runInstalled() runs the hook file itself, as installed.
const LIVE_HOOK = (() => {
  const src = fs.readFileSync(HOOK, 'utf8'), re = /const SHADOW = (?:true|false);/g, hits = (src.match(re) || []).length;
  if (hits !== 1) throw new Error('the live build needs exactly one SHADOW constant in reply-slot.js, found ' + hits);
  const d = tmpDir(); fs.writeFileSync(path.join(d, 'reply-slot.js'), src.replace(re, 'const SHADOW = false;'));
  fs.copyFileSync(path.join(__dirname, 'sources-gate.js'), path.join(d, 'sources-gate.js'));
  return path.join(d, 'reply-slot.js');
})();
function spawnHook(file, dir, input, env) {
  const r = spawnSync(process.execPath, [file], { input, env: envFor(dir, env), encoding: 'utf8', timeout: 20000 });
  return { status: r.status, stdout: r.stdout, stderr: r.stderr };
}
const run = (dir, input, env = {}) => spawnHook(LIVE_HOOK, dir, input, env);
const runInstalled = (dir, input, env = {}) => spawnHook(HOOK, dir, input, env);
const KEEPER_TURN = (...more) => [USER('earlier'), HUMAN('how are we doing with the retrieval work?'), ...more];
const last = (dir) => rows(dir).pop();

// ------------------------------------------------------------------ the tokens

test('TOKENS: a reply naming a path, a sha, a commit, a count N/M, "N of M", a percentage or a version is flagged, each by its kind', () => {
  const cases = {
    path: ['The plan is at exo_memory/loop/plan_x.md now.', 'See C:\\Users\\n\\notes.txt for it.', 'in consonance/hooks/reply-slot.js'],
    sha: ['It is at 9649ff6 on the branch.', 'the blob is 0a1b2c3d4e5f60718293a4b5c6d7e8f901234567'],
    commit: ['That went in with commit 9649ff6c.', 'landed as commit 3062377.'],
    count: ['47/47 tests pass.', 'Scored 3 of 60 so far.'],
    percentage: ['Followed 94% of the time.', 'up 12.5 %'],
    version: ['Claude Code v2.1.196 or later.', 'built on 1.96.0'],
  };
  for (const [kind, replies] of Object.entries(cases)) for (const t of replies) assert.ok(R.tokensIn(t).some((x) => x.kind === kind), kind + ' was not flagged in: ' + t);
});

test('TOKENS: plain prose, a bare number, a decimal, a word of hex-like letters, a lap id and a URL are not flagged', () => {
  assert.deepStrictEqual(R.tokensIn('Friday 10/03/2026 was long').filter((x) => x.kind === 'count'), [], 'a date with a year was read as a count');
  for (const t of ['Yes, go ahead and start with the second one.', 'I counted 12 of them earlier and it is fine', 'kappa came in at 0.868', 'a face, a bad decade, a feed', 'D218 and L123 are lap ids', 'which is why it matters']) {
    const tk = R.tokensIn(t).filter((x) => !(x.kind === 'count' && /of/.test(x.text)));   // "12 of them" is not "N of M"
    assert.deepStrictEqual(tk, [], 'flagged: ' + t + ' -> ' + JSON.stringify(tk));
  }
});

test('TOKENS: a sentence-final full stop, comma or closing bracket is not part of the token', () => {
  assert.deepStrictEqual(R.tokensIn('Filed at exo_memory/loop/x.md.').map((t) => t.text), ['exo_memory/loop/x.md']);
  assert.deepStrictEqual(R.tokensIn('(see consonance/hooks/a.js), then more').filter((t) => t.kind === 'path').map((t) => t.text), ['consonance/hooks/a.js']);
});

test('TOKENS: a flagged token is clipped, redacted of key shapes, deduplicated and capped at 12; no surrounding text is kept', () => {
  const many = Array.from({ length: 30 }, (_, i) => `exo_memory/loop/f${i}.md`).join(' ');
  assert.strictEqual(R.tokensIn(many).length, 12);
  assert.deepStrictEqual(R.tokensIn('exo_memory/loop/a.md and again exo_memory/loop/a.md').filter((x) => x.kind === 'path').length, 1);
  const tk = R.tokensIn('see exo_memory/' + OR_TOKEN + '.md please'); assert.ok(!JSON.stringify(tk).includes(OR_TOKEN), JSON.stringify(tk));
  for (const t of R.tokensIn('The sentence around 47/47 should not travel with the token.')) assert.ok(t.text.length <= 81 && !/sentence/.test(t.text));
});

// ------------------------------------------------------------------ the verdicts, matched vs unmatched

const REPLY_OK = 'The plan is at C:/work/a.md and 3 of 5 are done.\n\nSources: C:/work/a.md';
test('VERDICT: a Sources line whose items match calls of the turn is pass-matched', () => {
  const dir = tmpDir(), r = run(dir, stopPayload(dir, KEEPER_TURN(...readCall('t1', 'C:/work/a.md')), REPLY_OK));
  assert.strictEqual(r.status, 0); assert.strictEqual(r.stdout, '');
  const row = last(dir); assert.strictEqual(row.kind, 'pass-matched'); assert.strictEqual(row.wouldBlock, false); assert.strictEqual(row.seat, 'librarian'); assert.strictEqual(row.nSources, 1);
});
test('VERDICT: an unmatched Sources item is would-block-unmatched and the row names exactly that item', () => {
  const dir = tmpDir(), reply = 'Done: C:/work/a.md and C:/work/b.md, 4 of 5.\n\nSources: C:/work/a.md · C:/work/b.md';
  run(dir, stopPayload(dir, KEEPER_TURN(...readCall('t1', 'C:/work/a.md')), reply));
  const row = last(dir); assert.strictEqual(row.kind, 'would-block-unmatched'); assert.strictEqual(row.wouldBlock, true); assert.deepStrictEqual(row.unmatched, ['C:/work/b.md']);
});
test('VERDICT: a reply with a token and NO Sources line is would-block-missing; a Sources line that is not the FINAL line (a blank line and prose after it) is too', () => {
  const dir = tmpDir(), t = KEEPER_TURN(...readCall('t1', 'C:/work/a.md'));
  run(dir, stopPayload(dir, t, 'It is 47/47 green.')); assert.strictEqual(last(dir).kind, 'would-block-missing');
  run(dir, stopPayload(dir, t, 'It is 47/47 green.\n\nSources: C:/work/a.md\n\nAnd one more paragraph of prose.')); assert.strictEqual(last(dir).kind, 'would-block-missing');
});
test('VERDICT: "Sources: none" passes but is recorded as none; an empty Sources line is would-block-empty; "sources:" in any case and markdown emphasis count', () => {
  const dir = tmpDir(), t = KEEPER_TURN(...readCall('t1', 'C:/work/a.md'));
  run(dir, stopPayload(dir, t, 'Total 47/47.\n\nSources: none')); let row = last(dir); assert.strictEqual(row.kind, 'pass-none'); assert.strictEqual(row.none, true);
  run(dir, stopPayload(dir, t, 'Total 47/47.\n\nSources:')); assert.strictEqual(last(dir).kind, 'would-block-empty');
  run(dir, stopPayload(dir, t, 'At C:/work/a.md, 3 of 5.\n\n**sources:** C:/work/a.md')); assert.strictEqual(last(dir).kind, 'pass-matched');
});
test('VERDICT: the matcher is the SOURCES gate\'s: a command item matches a Bash call, an ls does not open, a read before the keeper\'s message is stale, a notification between is not a boundary', () => {
  const dir = tmpDir(), reply = 'Head is 3062377, 47/47.\n\nSources: `git log -1`';
  run(dir, stopPayload(dir, KEEPER_TURN(...bashCall('t1', 'git log -1')), reply)); assert.strictEqual(last(dir).kind, 'pass-matched');
  run(dir, stopPayload(dir, KEEPER_TURN(...bashCall('t1', 'ls -la C:/work/a.md')), 'At C:/work/a.md, 3 of 5.\n\nSources: C:/work/a.md')); assert.strictEqual(last(dir).kind, 'would-block-unmatched');
  run(dir, stopPayload(dir, [USER('x'), ...readCall('t1', 'C:/work/a.md'), HUMAN('a keeper message')], REPLY_OK)); assert.strictEqual(last(dir).kind, 'would-block-unmatched');
  run(dir, stopPayload(dir, KEEPER_TURN(...readCall('t1', 'C:/work/a.md'), NOTIF()), REPLY_OK)); assert.strictEqual(last(dir).kind, 'pass-matched');
});

test('D288 F1: in light the reply slot uses the same fixed matcher: a path only ls\'d or echoed still warns as unmatched; a command that ran still passes', () => {
  const v = (cmd, reply) => R.verdict({ reply, entries: KEEPER_TURN(...bashCall('t1', cmd)), stopHookActive: false, live: true, seat: 'librarian', mode: 'light' });
  for (const cmd of ['ls -la C:/work/a.md', 'echo C:/work/a.md']) {
    const r = v(cmd, 'At C:/work/a.md, 3 of 5.\n\nSources: C:/work/a.md');
    assert.strictEqual(r.kind, 'would-block-unmatched', cmd); assert.ok(r.warn && !r.output, 'light warns, never blocks: ' + cmd);
  }
  assert.strictEqual(v('git log -1', 'Head is 3062377, 47/47.\n\nSources: `git log -1`').kind, 'pass-matched');
});

// ------------------------------------------------------------------ what passes untouched

test('PASSES: no token is pass-notoken; the keep-warm "ok" and a keep-warm turn are skipped; a reply to a ring or a notification is not a reply to the keeper', () => {
  const dir = tmpDir();
  run(dir, stopPayload(dir, KEEPER_TURN(), 'Yes, go ahead.')); assert.strictEqual(last(dir).kind, 'pass-notoken'); assert.strictEqual(last(dir).wouldBlock, false);
  run(dir, stopPayload(dir, [USER('x'), HUMAN('[keep-warm, from the chair — not the keeper] Reply with exactly: ok')], 'ok')); assert.strictEqual(last(dir).kind, 'skip-keepwarm');
  run(dir, stopPayload(dir, [USER('x'), HUMAN('[keep-warm, from the chair — not the keeper] Reply with exactly: ok')], 'ok, and 47/47 at exo_memory/x.md')); assert.strictEqual(last(dir).kind, 'skip-keepwarm', 'a keep-warm TURN is skipped whatever the reply says');
  run(dir, stopPayload(dir, [USER('x'), HUMAN('[pane:B] D210 hand-back at exo_memory/handback/p.md')], 'Read it: 47/47 at exo_memory/handback/p.md'), { CONSONANCE_PANE: MAIN_ID }); assert.strictEqual(last(dir).kind, 'skip-not-keeper-ring', 'in the CHAIR session a pane ring stays skipped');
  run(dir, stopPayload(dir, [USER('x'), HUMAN('\n\n<pasted_content id="e1">\n[chair:MAIN] D218 go\n</pasted_content id="e1">')], '47/47')); assert.strictEqual(last(dir).kind, 'skip-not-keeper-ring');
  run(dir, stopPayload(dir, [USER('x'), HUMAN('keeper words'), ASSIST({ type: 'text', text: 'an earlier reply that ended the turn' }), NOTIF()], '47/47 at exo_memory/x.md')); assert.strictEqual(last(dir).kind, 'skip-not-keeper-machine', 'a turn a notification started while the seat was idle is not a reply to the keeper');
  run(dir, stopPayload(dir, [USER('x'), HUMAN('keeper words'), ...readCall('t1', 'C:/work/a.md'), NOTIF()], '47/47 at exo_memory/x.md')); assert.strictEqual(last(dir).kind, 'would-block-missing', 'a notification that arrived MID-WORK must not turn the keeper\'s turn into a machine one');
  run(dir, stopPayload(dir, [USER('x'), HUMAN('/compact')], '47/47')); assert.strictEqual(last(dir).kind, 'skip-not-keeper-machine');
  for (const row of rows(dir).filter((x) => /^(skip|pass)/.test(x.kind))) assert.strictEqual(row.wouldBlock, false);
});
test('PASSES: a bare "ok" reply, whatever the prompt, and an empty reply are skipped', () => {
  const dir = tmpDir();
  for (const reply of ['ok', 'OK.', '  ok\n', '']) { run(dir, stopPayload(dir, KEEPER_TURN(), reply)); assert.strictEqual(last(dir).kind, 'skip-keepwarm', JSON.stringify(reply)); }
});

// ------------------------------------------------------------------ D218 scope fix: a pane ring's reply is keeper-facing in the LIBRARIAN session only

const PANE_RING_TURN = (...more) => [USER('earlier'), HUMAN('[pane:B] D210 hand-back is at exo_memory/handback/p-x.md, 47/47'), ...more];
const PASTED_PANE_RING = '\n\n<pasted_content id="d7d4">\n[pane:B] D210 hand-back is at exo_memory/handback/p-x.md\n</pasted_content id="d7d4">';
test('D218 SCOPE: in the LIBRARIAN session a reply to a [pane: ring is EVALUATED (plain and pasted), and the row says it was a pane ring', () => {
  const dir = tmpDir();
  run(dir, stopPayload(dir, PANE_RING_TURN(), 'B is at 47/47, filed at exo_memory/handback/p-x.md.')); let row = last(dir);
  assert.strictEqual(row.kind, 'would-block-missing'); assert.strictEqual(row.prompt, 'pane-ring'); assert.strictEqual(row.seat, 'librarian'); assert.strictEqual(row.wouldBlock, true);
  run(dir, stopPayload(dir, [USER('x'), HUMAN(PASTED_PANE_RING)], 'B is at 47/47.')); assert.strictEqual(last(dir).kind, 'would-block-missing'); assert.strictEqual(last(dir).prompt, 'pane-ring');
  run(dir, stopPayload(dir, PANE_RING_TURN(), 'Understood, I will collate.')); assert.strictEqual(last(dir).kind, 'pass-notoken'); assert.strictEqual(last(dir).prompt, 'pane-ring');
});
test('D218 SCOPE: a pane-ring reply in the librarian session is judged on its Sources line exactly like a keeper reply (matched, unmatched, none)', () => {
  const dir = tmpDir(), t = PANE_RING_TURN(...readCall('t1', 'C:/work/a.md'));
  run(dir, stopPayload(dir, t, 'At C:/work/a.md, 3 of 5.\n\nSources: C:/work/a.md')); assert.strictEqual(last(dir).kind, 'pass-matched');
  run(dir, stopPayload(dir, t, 'At C:/work/a.md and C:/work/b.md, 3 of 5.\n\nSources: C:/work/a.md · C:/work/b.md')); assert.strictEqual(last(dir).kind, 'would-block-unmatched'); assert.deepStrictEqual(last(dir).unmatched, ['C:/work/b.md']);
  run(dir, stopPayload(dir, t, 'Total 47/47.\n\nSources: none')); assert.strictEqual(last(dir).kind, 'pass-none');
});
test('D218 SCOPE: in the CHAIR session a [pane: ring (plain or pasted) stays skipped, and so does every other ring; and in the librarian session a chair ring is still skipped', () => {
  const dir = tmpDir();
  run(dir, stopPayload(dir, PANE_RING_TURN(), 'B is at 47/47 at exo_memory/handback/p-x.md.'), { CONSONANCE_PANE: MAIN_ID }); assert.strictEqual(last(dir).kind, 'skip-not-keeper-ring'); assert.strictEqual(last(dir).seat, 'chair'); assert.strictEqual(last(dir).prompt, 'pane-ring');
  run(dir, stopPayload(dir, [USER('x'), HUMAN(PASTED_PANE_RING)], '47/47'), { CONSONANCE_PANE: MAIN_ID }); assert.strictEqual(last(dir).kind, 'skip-not-keeper-ring');
  run(dir, stopPayload(dir, [USER('x'), HUMAN('\n\n<pasted_content id="e1">\n[chair:MAIN] D218 go\n</pasted_content id="e1">')], '47/47 at exo_memory/x.md')); assert.strictEqual(last(dir).kind, 'skip-not-keeper-ring', 'a CHAIR ring in the librarian session is not keeper-facing');
  for (const lead of ['[librarian: x]', '[sync] x', '[lap D1] x', '[orchestrator] x']) { run(dir, stopPayload(dir, [USER('x'), HUMAN(lead)], '47/47 at exo_memory/x.md')); assert.strictEqual(last(dir).kind, 'skip-not-keeper-ring', lead); }
});
// L370: graph.rs labels a graph delivery `[graph:<lap> <from>→<to>]`, and its red ring into MAIN is `[graph:<lap> <from>→MAIN] RED ...`; main.rs names Harmonia's ring `[harmonia:HAR]`.
test('L370 RING: a [graph: ring (plain or pasted) is not a keeper turn, in the chair session and the librarian session', () => {
  const dir = tmpDir(), plain = '[graph:L370 n2→MAIN] RED n2 failed its gate: exo_memory/handback/p-x.md', pasted = '\n\n<pasted_content id="g1">\n' + plain + '\n</pasted_content id="g1">';
  for (const [env, seat] of [[{ CONSONANCE_PANE: MAIN_ID }, 'chair'], [{}, 'librarian']]) for (const lead of [plain, pasted]) {
    run(dir, stopPayload(dir, [USER('x'), HUMAN(lead)], '47/47 at exo_memory/x.md'), env); const row = last(dir);
    assert.strictEqual(row.kind, 'skip-not-keeper-ring', seat + ' ' + JSON.stringify(lead)); assert.strictEqual(row.seat, seat); assert.strictEqual(row.prompt, 'ring');
  }
});
test('L370 RING: a [harmonia: ring (plain or pasted) is not a keeper turn, in the librarian session and the chair session', () => {
  const dir = tmpDir(), plain = '[harmonia:HAR] the hub piece is at exo_memory/handback/p-x.md', pasted = '\n\n<pasted_content id="h1">\n' + plain + '\n</pasted_content id="h1">';
  for (const [env, seat] of [[{}, 'librarian'], [{ CONSONANCE_PANE: MAIN_ID }, 'chair']]) for (const lead of [plain, pasted]) {
    run(dir, stopPayload(dir, [USER('x'), HUMAN(lead)], '47/47 at exo_memory/x.md'), env); const row = last(dir);
    assert.strictEqual(row.kind, 'skip-not-keeper-ring', seat + ' ' + JSON.stringify(lead)); assert.strictEqual(row.seat, seat); assert.strictEqual(row.prompt, 'ring');
  }
});
test('D218 SCOPE: keep-warm and machine prompts stay skipped in BOTH sessions, and a turn a notification started while the seat was idle is still not keeper-facing after a pane ring', () => {
  const dir = tmpDir(), kw = HUMAN('[keep-warm, from the chair — not the keeper] Reply with exactly: ok');
  for (const pane of [LIB_ID, MAIN_ID]) {
    run(dir, stopPayload(dir, [USER('x'), kw], 'ok'), { CONSONANCE_PANE: pane }); assert.strictEqual(last(dir).kind, 'skip-keepwarm');
    run(dir, stopPayload(dir, [USER('x'), kw], '47/47 at exo_memory/x.md'), { CONSONANCE_PANE: pane }); assert.strictEqual(last(dir).kind, 'skip-keepwarm');
    run(dir, stopPayload(dir, [USER('x'), HUMAN('/compact')], '47/47'), { CONSONANCE_PANE: pane }); assert.strictEqual(last(dir).kind, 'skip-not-keeper-machine');
    run(dir, stopPayload(dir, [USER('x'), HUMAN('keeper words'), ASSIST({ type: 'text', text: 'an earlier reply that ended the turn' }), NOTIF()], '47/47'), { CONSONANCE_PANE: pane }); assert.strictEqual(last(dir).kind, 'skip-not-keeper-machine', 'a turn a notification started while idle');
  }
  run(dir, stopPayload(dir, [USER('x'), HUMAN('[pane:B] hand-back'), ASSIST({ type: 'text', text: 'an earlier reply that ended the turn' }), NOTIF()], '47/47 at exo_memory/x.md')); assert.strictEqual(last(dir).kind, 'skip-not-keeper-machine');
  run(dir, stopPayload(dir, [USER('x'), HUMAN('[pane:B] hand-back'), ...readCall('t1', 'C:/work/a.md'), NOTIF()], '47/47 at C:/work/a.md.')); assert.strictEqual(last(dir).kind, 'would-block-missing', 'a notification that arrived mid-work must not hide a pane-ring turn');
});
test('D218 SCOPE (LIVE since D220): a pane-ring would-block in the librarian session prints the block; the block is produced only for the librarian seat, and never for the chair or with no seat named', () => {
  const dir = tmpDir(), r = run(dir, stopPayload(dir, PANE_RING_TURN(), 'B is at 47/47.')); assert.strictEqual(r.status, 0); assert.strictEqual(r.stderr, ''); assert.strictEqual(JSON.parse(r.stdout).decision, 'block', 'a librarian pane-ring would-block must block');
  const rc = run(dir, stopPayload(dir, PANE_RING_TURN(), 'B is at 47/47.'), { CONSONANCE_PANE: MAIN_ID }); assert.strictEqual(rc.status, 0); assert.strictEqual(rc.stdout, '', 'a chair-session pane ring must stay skipped');
  const entries = PANE_RING_TURN(), reply = 'B is at 47/47 at exo_memory/handback/p-x.md.';
  const live = R.verdict({ reply, entries, stopHookActive: false, live: true, seat: 'librarian' }); assert.ok(live.output && live.output.decision === 'block', JSON.stringify(live.output));
  assert.strictEqual(R.verdict({ reply, entries, stopHookActive: false, live: true, seat: 'chair' }).output, null); assert.strictEqual(R.verdict({ reply, entries, stopHookActive: false, live: true }).output, null, 'no seat named must not evaluate a ring');
  assert.strictEqual(R.verdict({ reply, entries, stopHookActive: true, live: true, seat: 'librarian' }).output, null, 'the loop guard must hold for a pane ring too');
  assert.strictEqual(R.promptKind(entries), 'pane-ring');
});

// ------------------------------------------------------------------ who

test('WHO: the librarian and the chair are identified by pane id, or by instance directory when there is no pane id; a committee pane and any other session are ignored with NO row', () => {
  const dir = tmpDir(), input = (cwd) => stopPayload(dir, KEEPER_TURN(), 'It is 47/47 at exo_memory/x.md.', { cwd });
  run(dir, input('C:/anywhere'), { CONSONANCE_PANE: MAIN_ID }); assert.strictEqual(last(dir).seat, 'chair');
  run(dir, input('C:/anywhere'), { CONSONANCE_PANE: LIB_ID.toUpperCase() }); assert.strictEqual(last(dir).seat, 'librarian');
  run(dir, input('C:\\Consonance\\instances\\main'), { CONSONANCE_PANE: '' }); assert.strictEqual(last(dir).seat, 'chair');
  run(dir, input('C:/Consonance/instances/librarian/'), { CONSONANCE_PANE: '' }); assert.strictEqual(last(dir).seat, 'librarian');
  const n = rows(dir).length;
  for (const [pane, cwd] of [[PANE_ID, 'C:/Consonance/instances/sibling-3d57124e'], [PANE_ID, 'C:/Consonance/instances/librarian'], ['', 'C:/Consonance/instances/sibling-3d57124e'], ['', 'C:/Consonance/instances/main/sub'], ['', 'C:/work']]) {
    const r = run(dir, input(cwd), { CONSONANCE_PANE: pane }); assert.strictEqual(r.status, 0); assert.strictEqual(r.stdout, '');
  }
  assert.strictEqual(rows(dir).length, n, 'a pane or other session left a row');
});
test('WHO: the two fixed ids are the ones main.rs declares', () => {
  const src = fs.readFileSync(MAIN_RS, 'utf8');
  assert.ok(new RegExp('const MAIN_SID: &str = "' + R.SEAT_IDS.MAIN + '"').test(src)); assert.ok(new RegExp('const LIBRARIAN_SID: &str = "' + R.SEAT_IDS.LIBRARIAN + '"').test(src));
});

// ------------------------------------------------------------------ never blocks in shadow (as installed); the guard; live is built (the live build)

test('SHADOW PIN: the hook as installed is in shadow; a reply to him naming a path with no Sources: line is not blocked (nothing printed, exit 0), and the would-block is still written down', () => {
  assert.strictEqual(R.SHADOW, true, 'the slot must be in SHADOW (the keeper\'s ruling, GATES.md section 2)');
  const dir = tmpDir(), reply = 'It is at C:/work/zzz.md, 3 of 5.';
  const r = runInstalled(dir, stopPayload(dir, KEEPER_TURN(), reply));
  assert.strictEqual(r.status, 0); assert.strictEqual(r.stdout, '', 'the installed hook blocked or warned'); assert.strictEqual(r.stderr, '');
  const row = last(dir); assert.strictEqual(row.kind, 'would-block-missing'); assert.strictEqual(row.wouldBlock, true); assert.strictEqual(row.blocked, false); assert.strictEqual(row.shadow, true); assert.strictEqual(row.seat, 'librarian');
  assert.strictEqual(runInstalled(dir, stopPayload(dir, KEEPER_TURN(), reply), { CONSONANCE_PANE: MAIN_ID }).stdout, '', 'the chair session blocked'); assert.strictEqual(last(dir).seat, 'chair'); assert.strictEqual(last(dir).wouldBlock, true);
  assert.strictEqual(runInstalled(dir, stopPayload(dir, PANE_RING_TURN(), 'B is at 47/47.')).stdout, '', 'a librarian pane-ring reply blocked'); assert.strictEqual(last(dir).wouldBlock, true);
  const light = homeWith({ gates_mode: 'light' }); assert.strictEqual(runInstalled(dir, stopPayload(dir, KEEPER_TURN(), reply), { USERPROFILE: light, HOME: light }).stdout, '', 'light mode warned while in shadow'); assert.strictEqual(last(dir).wouldBlock, true);
});
test('LIVE PIN (D220, now the live build): with SHADOW false every would-block prints the Stop block JSON and exits 0 with nothing on stderr; a matched reply, "Sources: none", a no-claim reply and a keep-warm print nothing', () => {
  const dir = tmpDir(), t = KEEPER_TURN(...readCall('t1', 'C:/work/a.md'));
  for (const reply of ['It is 47/47 green.', 'Done at C:/work/zzz.md, 3 of 5.\n\nSources: C:/work/zzz.md', 'Total 47/47.\n\nSources:']) {
    const r = run(dir, stopPayload(dir, t, reply)); assert.strictEqual(r.status, 0, reply); assert.strictEqual(r.stderr, '', reply);
    const out = JSON.parse(r.stdout); assert.strictEqual(out.decision, 'block', reply); assert.deepStrictEqual(Object.keys(out).sort(), ['decision', 'reason']);
  }
  for (const reply of [REPLY_OK, 'Total 47/47.\n\nSources: none', 'Yes.', 'ok']) { const r = run(dir, stopPayload(dir, t, reply)); assert.strictEqual(r.status, 0, reply); assert.strictEqual(r.stdout, '', 'blocked a reply that should pass: ' + reply); assert.strictEqual(r.stderr, '', reply); }
  assert.ok(rows(dir).some((x) => x.wouldBlock && x.blocked === true), 'the row must say it blocked'); assert.ok(rows(dir).every((x) => x.shadow === false));
});
test('LIVE REASON (D220): the block names the unbacked tokens, says what was and was not opened, and gives both ways out: open the source then end with a Sources: line, or drop the claim / Sources: none; and says it blocks once', () => {
  const t = KEEPER_TURN(...readCall('t1', 'C:/work/a.md')), v = R.verdict({ reply: 'Done at C:/work/zzz.md, 3 of 5, 94%.\n\nSources: C:/work/zzz.md', entries: t, stopHookActive: false, live: true, seat: 'librarian' }), why = v.output.reason;
  assert.ok(/path C:\/work\/zzz\.md/.test(why) && /count 3 of 5/.test(why) && /percentage 94%/.test(why), 'the tokens are not named: ' + why);
  assert.ok(/C:\/work\/zzz\.md/.test(why) && /did not open or run/.test(why), 'the unmatched item is not named'); assert.ok(/OPEN the source first/.test(why) && /Sources: <path>/.test(why) && /LAST|final line/i.test(why), 'the fix is not spelled out');
  assert.ok(/Sources: none/.test(why) && /drop the claim/.test(why), 'the way out without a source is missing'); assert.ok(/once per turn/.test(why) && /THIS turn/.test(why) && /earlier turn/.test(why));
  const longReply = 'a/b.md c/d.md e/f.md g/h.md i/j.md k/l.md m/n.md o/p.md', toks = R.tokensIn(longReply); assert.ok(toks.length >= 7, 'control: need 7 or more tokens, got ' + toks.length);
  const many = R.verdict({ reply: longReply, entries: t, stopHookActive: false, live: true, seat: 'librarian' }).output.reason; assert.ok(/and \d+ more/.test(many), 'a long token list is not marked as cut'); assert.ok(many.includes(toks[5].text), 'the 6th token is not shown'); assert.ok(!many.includes(toks[6].text), 'a long token list is not capped at 6');
  const nokey = R.verdict({ reply: 'see ' + OR_TOKEN + ' at C:/work/q.md', entries: t, stopHookActive: false, live: true, seat: 'librarian' }).output.reason; assert.ok(!nokey.includes(OR_TOKEN), 'a key shape reached the block reason');
});
test('LIVE FIXABLE (D220): a blocked reply can always be fixed in the same turn: opening the source and ending with a matching Sources: line passes, "Sources: none" passes, and a SECOND Stop in the turn (stop_hook_active) never blocks even when still unbacked', () => {
  const dir = tmpDir(), first = run(dir, stopPayload(dir, KEEPER_TURN(), 'Done at C:/work/zzz.md.')); assert.strictEqual(JSON.parse(first.stdout).decision, 'block');
  const turn = KEEPER_TURN(ASSIST({ type: 'text', text: 'Done at C:/work/zzz.md.' }), ...readCall('t2', 'C:/work/zzz.md'));
  const fixed = run(dir, stopPayload(dir, turn, 'Done at C:/work/zzz.md.\n\nSources: C:/work/zzz.md')); assert.strictEqual(fixed.stdout, ''); assert.strictEqual(last(dir).kind, 'pass-matched');
  const none = run(dir, stopPayload(dir, turn, 'Done at C:/work/zzz.md.\n\nSources: none')); assert.strictEqual(none.stdout, ''); assert.strictEqual(last(dir).kind, 'pass-none');
  const again = run(dir, stopPayload(dir, KEEPER_TURN(), 'Still at C:/work/zzz.md, 47/47.', { stop_hook_active: true })); assert.strictEqual(again.status, 0); assert.strictEqual(again.stdout, '', 'THE LOOP GUARD: a second Stop in the turn blocked'); assert.strictEqual(last(dir).kind, 'skip-active');
});
test('LIVE CHAIR (D220): the chair session blocks a keeper-message would-block too, and skips its pane-ring replies, keep-warm, and machine prompts', () => {
  const dir = tmpDir(), env = { CONSONANCE_PANE: MAIN_ID };
  assert.strictEqual(JSON.parse(run(dir, stopPayload(dir, KEEPER_TURN(), 'It is 47/47 at exo_memory/x.md.'), env).stdout).decision, 'block'); assert.strictEqual(last(dir).seat, 'chair');
  for (const t of [[USER('x'), HUMAN('[pane:B] hand-back at exo_memory/x.md')], [USER('x'), HUMAN('[keep-warm, from the chair — not the keeper] Reply with exactly: ok')], [USER('x'), HUMAN('/compact')]]) assert.strictEqual(run(dir, stopPayload(dir, t, 'It is 47/47 at exo_memory/x.md.'), env).stdout, '');
});
test('LIVE (verdict level): with live true a would-block returns the Stop block JSON naming the kinds and the unmatched items; stop_hook_active true returns nothing', () => {
  const entries = KEEPER_TURN(...readCall('t1', 'C:/work/a.md')), reply = 'Done at C:/work/zzz.md, 3 of 5.\n\nSources: C:/work/zzz.md';
  const v = R.verdict({ reply, entries, stopHookActive: false, live: true });
  assert.ok(v.output && v.output.decision === 'block', JSON.stringify(v.output)); assert.ok(/path/.test(v.output.reason) && /count/.test(v.output.reason) && /C:\/work\/zzz\.md/.test(v.output.reason), v.output.reason);
  assert.deepStrictEqual(Object.keys(v.output).sort(), ['decision', 'reason']);
  assert.strictEqual(R.verdict({ reply, entries, stopHookActive: true, live: true }).output, null, 'THE LOOP GUARD did not hold when live');
  assert.strictEqual(R.verdict({ reply, entries, stopHookActive: true, live: true }).kind, 'skip-active');
  assert.strictEqual(R.verdict({ reply, entries, stopHookActive: false, live: false }).output, null, 'shadow produced a block');
  assert.strictEqual(R.verdict({ reply: REPLY_OK, entries, stopHookActive: false, live: true }).output, null, 'a matched reply was blocked');
  assert.strictEqual(R.verdict({ reply: 'plain words', entries, stopHookActive: false, live: true }).output, null);
});
test('GUARD: stop_hook_active true is skip-active even with NO readable transcript (the transcript is not even read), and a notification issued between a tool call and its result is still the keeper\'s turn', () => {
  const d2 = tmpDir(); run(d2, stopPayload(d2, null, 'It is 47/47.', { stop_hook_active: true })); assert.strictEqual(last(d2).kind, 'skip-active', 'the guard read the transcript');
  run(d2, stopPayload(d2, [USER('x'), HUMAN('keeper words'), ASSIST(USE('t1', 'Read', { file_path: 'C:/work/a.md' })), NOTIF(), RESULT('t1')], '47/47 at exo_memory/x.md')); assert.strictEqual(last(d2).kind, 'would-block-missing');
});
test('GUARD: stop_hook_active true in a real run logs skip-active, evaluates nothing, prints nothing', () => {
  const dir = tmpDir(), r = run(dir, stopPayload(dir, KEEPER_TURN(), 'It is 47/47 at exo_memory/x.md.', { stop_hook_active: true }));
  assert.strictEqual(r.status, 0); assert.strictEqual(r.stdout, ''); const row = last(dir); assert.strictEqual(row.kind, 'skip-active'); assert.strictEqual(row.wouldBlock, false); assert.deepStrictEqual(row.tokens, []);
});

// ------------------------------------------------------------------ the ledger: no message text

test('LEDGER: a row carries a sha of the reply, its length and the flagged tokens, and NOT the reply text; the shadow flag and the session prefix are there', () => {
  const dir = tmpDir(), reply = 'An unmistakable sentence that must not be stored anywhere. It is 47/47 at C:/work/q.md.\n\nSources: C:/work/q.md';
  run(dir, stopPayload(dir, KEEPER_TURN(), reply));
  const row = last(dir), raw = fs.readFileSync(path.join(dir, 'reply-slot.jsonl'), 'utf8');
  assert.ok(!raw.includes('unmistakable') && !raw.includes('stored anywhere'), 'reply text reached the ledger'); assert.strictEqual(row.replySha, sha(reply)); assert.strictEqual(row.replyChars, reply.length);
  assert.strictEqual(row.shadow, false); assert.strictEqual(row.session, 'abcdef01'); assert.strictEqual(row.v, 1); assert.ok(row.tokenKinds.includes('count') && row.tokenKinds.includes('path'));
  assert.ok(Array.isArray(row.tokens) && row.tokens.every((t) => typeof t.kind === 'string' && typeof t.text === 'string'));
});
test('LEDGER: a key shape in an unmatched Sources item is redacted', () => {
  const dir = tmpDir(); run(dir, stopPayload(dir, KEEPER_TURN(), 'It is 47/47.\n\nSources: `echo ' + OR_TOKEN + '`'));
  const raw = fs.readFileSync(path.join(dir, 'reply-slot.jsonl'), 'utf8'); assert.ok(!raw.includes(OR_TOKEN)); assert.ok(raw.includes('<redacted>'));
});

// ------------------------------------------------------------------ fail open

test('FAIL OPEN: garbage or empty stdin, a non-object payload, and a missing last_assistant_message exit 0 with nothing printed', () => {
  const dir = tmpDir();
  for (const input of ['', 'not json', '[1,2]', 'null']) { const r = run(dir, input); assert.strictEqual(r.status, 0, input); assert.strictEqual(r.stdout, ''); }
  const r = run(dir, JSON.stringify({ session_id: 's', cwd: 'C:/Consonance/instances/librarian', stop_hook_active: false })); assert.strictEqual(r.status, 0); assert.strictEqual(r.stdout, '');
  assert.strictEqual(last(dir).kind, 'error'); assert.ok(/last_assistant_message/.test(last(dir).error));
});
test('FAIL OPEN: a missing or unparseable transcript logs an error row and never blocks, even for a reply that would block', () => {
  const dir = tmpDir(), reply = 'It is 47/47.';
  let r = run(dir, stopPayload(dir, null, reply)); assert.strictEqual(r.status, 0); assert.strictEqual(r.stdout, ''); assert.strictEqual(last(dir).kind, 'error'); assert.ok(/transcript/.test(last(dir).error));
  const bad = path.join(dir, 'bad.jsonl'); fs.writeFileSync(bad, '{not json\n\u0000 garbage\n');
  r = run(dir, JSON.stringify({ session_id: 's', transcript_path: bad, cwd: 'C:/x', stop_hook_active: false, last_assistant_message: reply })); assert.strictEqual(r.stdout, ''); assert.strictEqual(last(dir).kind, 'error');
});
test('FAIL OPEN: with no data dir, or a ledger that cannot be written, it still prints nothing and exits 0', () => {
  const dir = tmpDir(), home = tmpDir(), input = stopPayload(dir, KEEPER_TURN(), 'It is 47/47.');
  const r1 = spawnSync(process.execPath, [LIVE_HOOK], { input, env: { ...envFor(dir), CONSONANCE_DATA: '', USERPROFILE: home, HOME: home }, encoding: 'utf8' }); assert.strictEqual(r1.status, 0); assert.strictEqual(r1.stdout, '');
  const blocked = path.join(dir, 'blocked'); fs.mkdirSync(path.join(blocked, 'reply-slot.jsonl'), { recursive: true });
  const r2 = run(blocked, input); assert.strictEqual(r2.status, 0); assert.strictEqual(r2.stdout, '');
});
test('FAIL OPEN: alone in a directory (sources-gate.js not beside it) it logs an error row and exits 0', () => {
  const dir = tmpDir(), solo = tmpDir(); fs.copyFileSync(HOOK, path.join(solo, 'reply-slot.js'));
  const r = spawnSync(process.execPath, [path.join(solo, 'reply-slot.js')], { input: stopPayload(dir, KEEPER_TURN(), 'It is 47/47.'), env: envFor(dir), encoding: 'utf8' });
  assert.strictEqual(r.status, 0); assert.strictEqual(r.stdout, ''); assert.strictEqual(last(dir).kind, 'error'); assert.ok(/sources-gate/.test(last(dir).error));
});
test('GUARDS: the dream gate and the second-reader environment do not get a row', () => {
  const dir = tmpDir(), input = stopPayload(dir, KEEPER_TURN(), 'It is 47/47.');
  const r = run(dir, input, { CONSONANCE_DREAM: '1' }); assert.strictEqual(r.status, 0); assert.strictEqual(rows(dir).length, 0);
  // the hook's OWN dream gate, not only the one in the sources-gate it requires (which exits on require): alone in a directory, a dream session still gets no row and no output
  const solo = tmpDir(); fs.copyFileSync(HOOK, path.join(solo, 'reply-slot.js'));
  const r2 = spawnSync(process.execPath, [path.join(solo, 'reply-slot.js')], { input, env: envFor(dir, { CONSONANCE_DREAM: '1' }), encoding: 'utf8' });
  assert.strictEqual(r2.status, 0); assert.strictEqual(r2.stdout, ''); assert.strictEqual(rows(dir).length, 0, 'the hook\'s own dream gate is missing');
});

// ------------------------------------------------------------------ registration

test('REGISTERED: install.ps1 copies reply-slot.js beside sources-gate.js and registers it on Stop with no matcher; every other Stop entry is still there', () => {
  const src = fs.readFileSync(INSTALL, 'utf8').replace(/\r\n/g, '\n');
  assert.ok(/From = 'consonance\\hooks\\reply-slot\.js';\s+To = 'hooks\\reply-slot\.js'/.test(src), 'the file entry is missing');
  assert.ok(/From = 'consonance\\hooks\\sources-gate\.js';\s+To = 'hooks\\sources-gate\.js'/.test(src), 'sources-gate.js must install into the same directory');
  const m = src.match(/@\{ Event = 'Stop';\s+Rel = 'hooks\\reply-slot\.js';\s+Runner = 'node'\s*\}/); assert.ok(m, 'the Stop registration is missing or has a matcher');
  for (const other of ['hooks\\stop.js', 'sourced-stop.js', 'hooks\\ready-stop.js', 'carrier-drift-watch.js']) assert.ok(src.includes("Event = 'Stop';") && src.includes(other), other + ' vanished');
});
test('PLAN: the plan the hook cites exists', () => { assert.ok(fs.existsSync(PLAN)); });
test('HOOK SOURCE: no process is spawned, no network is called, and nothing but the ledger is written', () => {
  const src = fs.readFileSync(HOOK, 'utf8').split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
  assert.ok(!/child_process|spawn\(|exec\(|https?\.request|fetch\(/.test(src)); assert.strictEqual((src.match(/appendFileSync|writeFileSync/g) || []).length, 1, 'writes more than the ledger');
});

// D273 (the consumer): the reply slot's block names GATES.md section 2, at the path the hook resolved.
test('D273: the block reason names GATES.md section 2 at the path it is given, and the default when none is', () => {
  const t = KEEPER_TURN(...readCall('t1', 'C:/work/a.md'));
  const given = R.verdict({ reply: 'Done at C:/work/zzz.md, 3 of 5.', entries: t, stopHookActive: false, live: true, seat: 'librarian', gates: 'C:/repo/consonance/GATES.md' });
  assert.ok(given.output && given.output.reason.endsWith('How this works and why: C:/repo/consonance/GATES.md, section 2 (the reply slot).'), given.output && given.output.reason);
  const dflt = R.verdict({ reply: 'Done at C:/work/zzz.md, 3 of 5.', entries: t, stopHookActive: false, live: true, seat: 'librarian' });
  assert.ok(dflt.output.reason.includes('consonance/GATES.md, section 2'), dflt.output.reason);
});

test('D287 LIGHT: with gates_mode light in the home, a would-block reply WARNS instead of blocking (strict blocks it), exits 0, and its row says light', () => {
  const dir = tmpDir(), light = homeWith({ gates_mode: 'light' }), input = stopPayload(dir, KEEPER_TURN(), 'It is 47/47 at exo_memory/x.md.');
  const strict = run(dir, input);
  assert.strictEqual(JSON.parse(strict.stdout).decision, 'block', 'strict (the pinned home) must block, or this row tests nothing'); assert.strictEqual(last(dir).mode, undefined);
  const r = run(dir, input, { USERPROFILE: light, HOME: light });
  assert.strictEqual(r.status, 0); assert.strictEqual(r.stderr, '');
  const out = JSON.parse(r.stdout);
  assert.strictEqual(out.decision, undefined, 'light blocked');
  assert.ok(out.systemMessage.startsWith('REPLY SLOT (warning only, gates_mode light)'), out.systemMessage);
  const row = last(dir); assert.strictEqual(row.wouldBlock, true); assert.strictEqual(row.blocked, false); assert.strictEqual(row.mode, 'light');
  assert.strictEqual(run(dir, stopPayload(dir, KEEPER_TURN(), 'Sources: none'), { USERPROFILE: light, HOME: light }).stdout, '', 'light warned on a reply that needs nothing');
});

// D309 (seat A): the app now ends a ring on a send-time line ("[sent <UTC> · <local> local]", and, once a queued ring is written,
// "... · HELD <n> s · delivered <UTC> · <local> local]"). It is a LAST line, so the head-anchored ring classes must not move.
test('D309 STAMP: a pane ring and a chair ring that end on the send line (sent, or sent and held) are classed exactly as before', () => {
  const dir = tmpDir();
  const SENT = '\n[sent 2026-10-12T07:25:51Z · Oct 12, 1:25 AM local]';
  const HELD = '\n[sent 2026-10-12T07:25:51Z · Oct 12, 1:25 AM local · HELD 312 s · delivered 2026-10-12T07:31:03Z · Oct 12, 1:31 AM local]';
  for (const s of [SENT, HELD]) {
    run(dir, stopPayload(dir, [USER('earlier'), HUMAN('[pane:B] D210 hand-back is at exo_memory/handback/p-x.md, 47/47' + s)], 'B is at 47/47.'));
    assert.strictEqual(last(dir).prompt, 'pane-ring'); assert.strictEqual(last(dir).kind, 'would-block-missing');
    run(dir, stopPayload(dir, [USER('x'), HUMAN('\n\n<pasted_content id="e1">\n[chair:MAIN] D218 go' + s + '\n</pasted_content id="e1">')], '47/47'));
    assert.strictEqual(last(dir).kind, 'skip-not-keeper-ring');
  }
});

// ------------------------------------------------------------------ L316: the false blocks of 2026-12-09 (C:\Consonance\data\reply-slot.jsonl; classes at
// exo_memory/librarian/2026-12-09.laptop.md :134-139). Accept classes 1-3, keep blocking class 4. Shapes are the logged cases', with hosts and names replaced.
const slotVerdict = (entries, items) => R.verdict({ reply: 'It is there, 3 of 5.\n\nSources: ' + items, entries, stopHookActive: false, live: true, seat: 'librarian' });
const ranThisTurn = (...cmds) => KEEPER_TURN(...cmds.flatMap((c, i) => bashCall('t' + i, c)));
// The drive is built at run time, so these fixture paths are not machine paths to the portable-paths ratchet (L316 follow-up, item 3; P's landing §6).
const DRV = 'C' + ':';

test('L316 CLASS 1: a file read by a relative name after a cd in the same command matches its full drive path (08:53, 09:48)', () => {
  const v1 = slotVerdict(ranThisTurn("cd /c/work/repo/research && grep -n -E '^#|risk' notes_2026-12-09.md | head -40; grep -c '' a_2026-12-09.md b_2026-12-09.md"),
    DRV + '\\work\\repo\\research\\notes_2026-12-09.md');
  assert.strictEqual(v1.kind, 'pass-matched', JSON.stringify(v1.unmatched));
  const v2 = slotVerdict(ranThisTurn("cd /c/scratch/c-l315 && grep '✖' rerun.log | head -4 | cut -c1-200; tail -n 12 rerun.log | cut -c1-200"), DRV + '\\scratch\\c-l315\\rerun.log');
  assert.strictEqual(v2.kind, 'pass-matched', JSON.stringify(v2.unmatched));
  const v3 = slotVerdict(ranThisTurn('Set-Location ' + DRV + '\\work\\logs; Get-Content rerun.log -Tail 5'), DRV + '\\work\\logs\\rerun.log');
  assert.strictEqual(v3.kind, 'pass-matched', 'PowerShell: ' + JSON.stringify(v3.unmatched));
  const v4 = slotVerdict(ranThisTurn('cd "/c/Program Files (x86)/x y" && cat rerun.log'), DRV + '\\Program Files (x86)\\x y\\rerun.log');
  assert.strictEqual(v4.kind, 'pass-matched', 'a quoted cd: ' + JSON.stringify(v4.unmatched));
});

test('L316 CLASS 1 EDGES: the same name in another directory, only listed, under a subfolder, with a suffix, or after a later cd still blocks', () => {
  const item = DRV + '\\scratch\\c-l315\\rerun.log';
  for (const cmd of [
    'cd /c/scratch/other && grep x rerun.log',            // another directory
    'cd /c/scratch/c-l315 && ls -l rerun.log',           // only listed: ls opens nothing
    'cd /c/scratch/c-l315 && echo rerun.log',            // only printed
    'cd /c/scratch/c-l315 && cat old/rerun.log',         // a different file under the cd
    'cd /c/scratch/c-l315 && cat rerun.log.bak',         // a different file by its suffix
    'cd /c/scratch/c-l315 && cd /c/elsewhere && cat rerun.log',   // a later cd moved the base
    'cd /c/scratch/c-l315 && cd - && cat rerun.log',     // a cd to an unknown place
    'cat rerun.log',                                                // no cd at all: the base is unknown
  ]) assert.strictEqual(slotVerdict(ranThisTurn(cmd), item).kind, 'would-block-unmatched', cmd);
  assert.strictEqual(slotVerdict(ranThisTurn('cd /c/scratch && cd c-l315 && cat rerun.log'), item).kind, 'pass-matched', 'a relative cd after an absolute one');
  assert.strictEqual(slotVerdict(ranThisTurn('cd /c/scratch/c-l315/sub && cat ../rerun.log'), item).kind, 'would-block-unmatched', 'a ../ name is not resolved');
});

test('L316 CLASS 2: a whole sub-command cited from inside a ; && || chain matches, pipes and all (09:00, 09:22)', () => {
  const v1 = slotVerdict(ranThisTurn("cd /c/repo && git log -1 --format=%h origin/main | cut -c1-50; cd /c/other && git ls-tree --name-only origin/main app/themes/tex/ | head -8"),
    '`git ls-tree --name-only origin/main app/themes/tex/ | head -8`');
  assert.strictEqual(v1.kind, 'pass-matched', JSON.stringify(v1.unmatched));
  const v2 = slotVerdict(ranThisTurn('cd /c/repo && git push -q origin HEAD:main && git log -1; ls exo_memory/handback/ | grep -i l315 ; tail -n 3 /c/s/c-l315/*.log 2>/dev/null | tail -5'),
    '`ls exo_memory/handback/ | grep -i l315`');
  assert.strictEqual(v2.kind, 'pass-matched', 'an ls pipeline cited whole: ' + JSON.stringify(v2.unmatched));
  const v3 = slotVerdict(ranThisTurn('false || git status --short | head -3'), '`git status --short | head -3`');
  assert.strictEqual(v3.kind, 'pass-matched', 'after ||: ' + JSON.stringify(v3.unmatched));
  const v4 = slotVerdict(ranThisTurn('curl -s -m 8 -D - -o /dev/null "http://example.invalid:8086/INFO"; curl -s -m 8 -D - -o /dev/null "http://example.invalid:8086/api/details"'),
    '`curl -s -m 8 -D - -o /dev/null "http://example.invalid:8086/INFO"; curl -s -m 8 -D - -o /dev/null "http://example.invalid:8086/api/details"`');
  assert.strictEqual(v4.kind, 'pass-matched', 'the whole command, run of whole sub-commands: ' + JSON.stringify(v4.unmatched));
});

test('L316 CLASS 2 EDGES: a shortened or changed sub-command and a printer alone still block', () => {
  const block = (cmd, item, why) => assert.strictEqual(slotVerdict(ranThisTurn(cmd), item).kind, 'would-block-unmatched', why + ': ' + cmd);
  block("cd /c/s && grep -m3 -i 'landing' b/out/gears-csp.log; grep -c x b/out/gears-csp.log", '`grep gears-csp.log`', 'a shortened sub-command (07:06)');
  block('git ls-tree --name-only origin/main app/ | head -8; git log -1', '`git ls-tree --name-only origin/main app/ | head -8; git log -2`', 'a run with one sub-command changed');
  block('cd /c/repo && echo 42/50; git log -1', '`echo 42/50`', 'a printer cited alone');
});

// These five pieces the sources gate's strict matcher ALREADY accepts (it cuts at every ; and newline, quoted or not: pre-existing, reported in the L316 hand-back,
// not changed here). The rows hold the NEW matcher to never accepting them, so L316 adds no fragment of its own.
test('L316 CLASS 2 EDGES, the new matcher alone: a cut inside quotes, a heredoc line, a ; in a comment, a cd alone and an escaped \\; are never a whole sub-command', () => {
  const none = (cmd, item, why) => assert.strictEqual(R.subcommandMatch(item, [{ name: 'Bash', input: { command: cmd } }]), null, why + ': ' + cmd);
  none("node -e 'a(); b()'", "b()'", 'a piece cut at a ; inside single quotes');
  none('node -e "a(\'x\'); b(\'y\')"', 'b(\'y\')"', 'a piece cut at a ; inside double quotes');
  none("cat > f.md <<'EOF'\ngit log -1 --format=%h origin/main\nEOF\nwc -l f.md", 'git log -1 --format=%h origin/main', 'a line of a heredoc body');
  none('git status # then; git log -1', 'git log -1', 'a ; inside a comment');
  none('cd /c/repo && git log -1', 'cd /c/repo', 'a cd cited alone');
  none('find . -name x -exec grep -l y {} \\; ; git log -1', 'grep -l y {}', 'an escaped \\; does not cut');
  assert.strictEqual(R.subcommandMatch('wc -l f.md', [{ name: 'Bash', input: { command: "cat > f.md <<'EOF'\ngit log -1\nEOF\nwc -l f.md" } }]), 'subcommand', 'the command after a heredoc is still found');
});

test('L316 CLASS 3: an item whose last character is a quote just before the closing backtick keeps that quote (09:18, 09:22); a wrapped pair is still taken off', () => {
  const items = (line) => R.slotOf('x\n\n' + line).items;
  assert.deepStrictEqual(items("Sources: `ls exo_memory/handback/ | grep -i 'l315'` · `tail -n 3 x.log`"), ["ls exo_memory/handback/ | grep -i 'l315'", 'tail -n 3 x.log']);
  assert.deepStrictEqual(items('Sources: `curl -s "http://example.invalid/api/details"`'), ['curl -s "http://example.invalid/api/details"']);
  assert.deepStrictEqual(items('Sources: `"' + DRV + '\\work\\a b.md"` · `\'' + DRV + '/work/c.md\'` · **`git log -1 "x"`**'), [DRV + '\\work\\a b.md', DRV + '/work/c.md', 'git log -1 "x"'], 'a pair around the whole item, and emphasis outside the backticks, are still taken off');
  assert.deepStrictEqual(items('Sources: "exo_memory/a.md" · \'exo_memory/b.md\''), ['exo_memory/a.md', 'exo_memory/b.md'], 'an unquoted item is unchanged');
});

test('L316 CLASS 3 end to end: the 09:22 and 09:18 shapes, cited whole, pass', () => {
  const v1 = slotVerdict(ranThisTurn("cd /c/repo && git log -1 --format=%h origin/main; ls exo_memory/handback/ | grep -i 'l315' ; tail -n 3 /c/s/c-l315/*.log 2>/dev/null | tail -5"),
    "`ls exo_memory/handback/ | grep -i 'l315'` · `tail -n 3 /c/s/c-l315/*.log 2>/dev/null | tail -5`");
  assert.strictEqual(v1.kind, 'pass-matched', JSON.stringify(v1.unmatched));
  const A = 'curl -s -m 8 "http://example.invalid:8086/INFO" | head -c 1500; echo; echo ---; curl -s -m 8 -o /dev/null -w \'%{http_code}\\n\' "http://example.invalid:8086/api/details"';
  const B = 'curl -s -m 8 -D - -o /dev/null "http://example.invalid:8086/INFO"; curl -s -m 8 -D - -o /dev/null "http://example.invalid:8086/api/details"';
  const v2 = slotVerdict(ranThisTurn(A, 'curl -s -m 8 "http://example.invalid:8086/api/details" | node -e "1"', B), '`' + A + '` · `' + B + '`');
  assert.strictEqual(v2.kind, 'pass-matched', JSON.stringify(v2.unmatched));
});

test('L316 CLASS 4 still blocks: a command or file from an earlier turn, and a shortened citation (06:44-07:42)', () => {
  const earlier = [USER('x'), HUMAN('first question'), ...bashCall('t0', "cd /c/scratch/c-l315 && grep '✖' rerun.log; git ls-tree --name-only origin/main app/ | head -8"), ASSIST({ type: 'text', text: 'answered' }), HUMAN('and now?')];
  for (const item of [DRV + '\\scratch\\c-l315\\rerun.log', '`git ls-tree --name-only origin/main app/ | head -8`'])
    assert.strictEqual(slotVerdict(earlier, item).kind, 'would-block-unmatched', 'an earlier turn: ' + item);
  const block = (cmd, item, why) => assert.strictEqual(slotVerdict(ranThisTurn(cmd), item).kind, 'would-block-unmatched', why);
  block('cd "/c/games/tracks/track_x" && ls -d */ ; ls ui', '`ls track_x`', 'a shortened ls (06:44)');
  block('gh api "repos/o/r/contents/a/B.xaml" --jq \'.content\' | base64 -d | grep -c x', '`gh api repos/o/r/contents/a/B.xaml`', 'a gh api call without its quotes and flags (07:33, 07:42)');
  block('r=$(git remote get-url origin); gh release list --repo $r --limit 4', '`gh release list --repo o/track-builder`', 'a variable expanded by hand (07:16)');
  block('cd /c/repo/exo_memory && for b in a_brief b_brief; do grep -n x briefs/$b.md; done', 'exo_memory/briefs/b_brief.md', 'a file named through a loop variable (07:16)');
});

test('L316 CLASS 1 SHAPES: a PowerShell call, a cd with a flag or a redirection, and a popd', () => {
  const ps = (id, cmd) => [ASSIST(USE(id, 'PowerShell', { command: cmd })), RESULT(id, 'out')];
  assert.strictEqual(slotVerdict(KEEPER_TURN(...ps('p1', 'Set-Location -Path ' + DRV + '\\work\\logs; Get-Content rerun.log -Tail 5')), DRV + '\\work\\logs\\rerun.log').kind, 'pass-matched', 'a PowerShell call with -Path');
  assert.strictEqual(slotVerdict(ranThisTurn('cd /c/scratch/b-l311 2>/dev/null && grep -c x rerun.log'), DRV + '\\scratch\\b-l311\\rerun.log').kind, 'pass-matched', 'a cd with 2>/dev/null (07:06 shape)');
  assert.strictEqual(slotVerdict(ranThisTurn('cd 2>/dev/null /c/scratch/c-l315 && grep -c x rerun.log'), DRV + '\\scratch\\c-l315\\rerun.log').kind, 'pass-matched', 'a redirection before the directory');
  assert.strictEqual(slotVerdict(ranThisTurn('pushd /c/y && popd && cat rerun.log'), DRV + '\\y\\rerun.log').kind, 'would-block-unmatched', 'after popd the directory is not known');
});

test('L316 SPLIT: a continued line is one command, a here-string opens no body, and a find cited whole with its \\; matches', () => {
  const call = (cmd) => [{ name: 'Bash', input: { command: cmd } }];
  assert.strictEqual(R.subcommandMatch('git log -1', call('git log \\\n  -1; git status')), 'subcommand', 'a continued line');
  assert.strictEqual(R.subcommandMatch('git log -1', call('grep -c x <<< "a"\ngit log -1')), 'subcommand', 'a here-string');
  assert.strictEqual(R.subcommandMatch('find . -name x -exec grep -l y {} \\;', call('find . -name x -exec grep -l y {} \\; ; git log -1')), 'subcommand', 'a find with its escaped ;');
  assert.strictEqual(R.subcommandMatch('find . -name x -exec grep -l y {}', call('find . -name x -exec grep -l y {} \\; ; git log -1')), null, 'the same find without its \;');
  assert.strictEqual(R.subcommandMatch('git status --short | head -3', call('false || git status --short | head -3')), 'subcommand', 'a whole sub-command after ||, by the new matcher alone');
  assert.strictEqual(R.subcommandMatch('find . -name x -exec grep -l y {} \\', call('find . -name x -exec grep -l y {} \\; ; git log -1')), null, 'the same find cut before its ;');
});

// ------------------------------------------------------------------ L316 follow-up (the chair's order of 12:06Z): O's F1 and the web-search shape
test('L316 F1: a path written with bash-doubled backslashes in the command matches the same path cited with single ones (10:27:48)', () => {
  const doubled = 'start "" "' + DRV + '\\\\work\\\\shots\\\\01_drive.png"; start "" "' + DRV + '\\\\work\\\\shots\\\\02_drive.png"';
  const v = slotVerdict(ranThisTurn(doubled), DRV + '\\work\\shots\\01_drive.png · ' + DRV + '\\work\\shots\\02_drive.png');
  assert.strictEqual(v.kind, 'pass-matched', JSON.stringify(v.unmatched));
  assert.strictEqual(slotVerdict(ranThisTurn("cat '" + DRV + "\\\\work\\\\a.md'"), DRV + '\\work\\a.md').kind, 'pass-matched', 'doubled inside single quotes: Windows reads the same file');
});

test('L316 F1 EDGES: a doubled path to another file, only printed or listed, or from an earlier turn still blocks', () => {
  const item = DRV + '\\work\\shots\\01_drive.png';
  for (const cmd of ['start "" "' + DRV + '\\\\work\\\\shots\\\\02_drive.png"', 'echo "' + DRV + '\\\\work\\\\shots\\\\01_drive.png"', 'ls -l "' + DRV + '\\\\work\\\\shots\\\\01_drive.png"'])   // (a .bak suffix is not here: strict matches a path inside a longer one already, single backslashes or not; pre-existing, in the hand-back)
    assert.strictEqual(slotVerdict(ranThisTurn(cmd), item).kind, 'would-block-unmatched', cmd);
  const earlier = [USER('x'), HUMAN('first'), ...bashCall('t0', 'start "" "' + DRV + '\\\\work\\\\shots\\\\01_drive.png"'), ASSIST({ type: 'text', text: 'done' }), HUMAN('and now?')];
  assert.strictEqual(slotVerdict(earlier, item).kind, 'would-block-unmatched', 'an earlier turn');
});

const SEARCH_RESULT = 'Web search results for query: "essay of 1969"\n\nLinks: [{"title":"A","url":"https://archive.example.org/1999/0822/the-essay"},{"title":"B","url":"https://www.example.com/en/article/the-author"}]\n\nSome summary text.';
const searchCall = (id, query, result = SEARCH_RESULT, err = false) => [ASSIST(USE(id, 'WebSearch', { query })), RESULT(id, result, err)];
const replyWith = (slot) => 'He did, in 1969; 3 of 5 sources agree.\n\n' + slot;
const webVerdict = (entries, slot) => R.verdict({ reply: replyWith(slot), entries, stopHookActive: false, live: true, seat: 'librarian' });

test('L316 WEB: a reply backed by a WebSearch made this turn passes, cited by its result URLs as a bulleted list of links (the 10:54 shape)', () => {
  const t = KEEPER_TURN(...searchCall('w1', 'essay of 1969'));
  const v = webVerdict(t, 'Sources:\n- [A: the essay (1999)](https://archive.example.org/1999/0822/the-essay)\n- [B: the author](https://www.example.com/en/article/the-author)');
  assert.strictEqual(v.kind, 'pass-matched', JSON.stringify({ items: v.items, unmatched: v.unmatched }));
  assert.deepStrictEqual(v.items, ['https://archive.example.org/1999/0822/the-essay', 'https://www.example.com/en/article/the-author']);
});

test('L316 WEB: the result URLs on one Sources line, and the search itself (WebSearch: <query>), pass', () => {
  const t = KEEPER_TURN(...searchCall('w1', 'essay of 1969'));
  assert.strictEqual(webVerdict(t, 'Sources: https://archive.example.org/1999/0822/the-essay · example.com/en/article/the-author/').kind, 'pass-matched', 'one line; no scheme, www or trailing slash');
  assert.strictEqual(webVerdict(t, 'Sources: WebSearch: essay of 1969').kind, 'pass-matched', 'the search, by its query');
  assert.strictEqual(webVerdict(t, 'Sources: `WebSearch("essay of 1969")`').kind, 'pass-matched', 'the search, as a call');
  assert.strictEqual(webVerdict(t, 'Sources: https://archive.example.org/1999/0822/the-essay\n- [x](https://not.example.net/y)').kind, 'pass-matched', 'a bullet under a FILLED head is not read, as before');
});

test('L316 WEB EDGES: a URL no search returned, a shortened URL, another query, an earlier turn\'s or a failed search still blocks', () => {
  const t = KEEPER_TURN(...searchCall('w1', 'essay of 1969'));
  for (const slot of ['Sources: https://archive.example.org/1999/0822/other-page', 'Sources: https://archive.example.org', 'Sources: archive.example.org/1999', 'Sources: WebSearch: essay of', 'Sources:\n- [A](https://not.example.net/x)'])
    assert.strictEqual(webVerdict(t, slot).kind, 'would-block-unmatched', slot);
  const earlier = [USER('x'), HUMAN('first'), ...searchCall('w0', 'essay of 1969'), ASSIST({ type: 'text', text: 'done' }), HUMAN('and now?')];
  assert.strictEqual(webVerdict(earlier, 'Sources: https://archive.example.org/1999/0822/the-essay').kind, 'would-block-unmatched', 'an earlier turn');
  assert.strictEqual(webVerdict(KEEPER_TURN(...searchCall('w1', 'essay of 1969', 'error', true)), 'Sources: WebSearch: essay of 1969').kind, 'would-block-unmatched', 'a failed search');
  assert.strictEqual(webVerdict(t, 'Sources:\n- [A](https://archive.example.org/1999/0822/the-essay)\nand that is all').kind, 'would-block-empty', 'a prose line under the list: the slot is its head line alone, as before');
});

test('the block asks for only the corrected Sources line, never the reply again (the keeper, 2026-12-14: every blocked reply showed twice)', () => {
  const t = KEEPER_TURN(...readCall('t1', 'C:/work/a.md'));
  const why = R.verdict({ reply: 'Done at C:/work/zzz.md, 3 of 5, 94%.\n\nSources: C:/work/zzz.md', entries: t, stopHookActive: false, live: true, seat: 'librarian' }).output.reason;
  assert.ok(/send ONLY the corrected final line/.test(why) && /Do not send the reply again/.test(why), why);
});

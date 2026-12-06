// ring-status.test.js - node --test consonance/hooks/ring-status.test.js   (L304, item 3, the small form)
//
// No model call and no real transcript. The data dir, the home and every hand-back file are temp dirs. Each child runs with a temp
// home, so the real ~/.consonance.json (its gates_mode, room_path, data_dir) never reaches a row (the D287 lesson in sources-gate.test.js).
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const HOOK = path.join(__dirname, 'ring-status.js');
const INSTALL = path.join(__dirname, '..', '..', 'dev', 'shell', 'install.ps1');
const S = require('./ring-status.js');
const LIB = 'mcp__consonance__call_librarian';

const tmpDir = (p = 'rs-test-') => require('../tools/scratch.js').mkdtemp(p);
const rows = (dir) => { try { return fs.readFileSync(path.join(dir, 'ring-status.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)); } catch (_) { return []; } };
function homeWith(cfg) { const h = tmpDir('rs-home-'); if (cfg) fs.writeFileSync(path.join(h, '.consonance.json'), JSON.stringify(cfg)); return h; }
/** A checkout with one hand-back file in it: { repo, rel } */
function checkoutWith(name = 'p-x-A_2026-12-06.md') {
  const repo = tmpDir('rs-repo-'), rel = 'exo_memory/handback/' + name;
  fs.mkdirSync(path.join(repo, 'exo_memory', 'handback'), { recursive: true });
  fs.writeFileSync(path.join(repo, rel), '# hand-back\n');
  return { repo, rel };
}
function runHook({ text, tool = LIB, cwd = tmpDir('rs-cwd-'), home = homeWith(null), data = tmpDir('rs-data-'), raw = null }) {
  const input = raw != null ? raw : JSON.stringify({ session_id: 's1', cwd, hook_event_name: 'PreToolUse', tool_name: tool, tool_input: { text }, tool_use_id: 'toolu_ring' });
  const base = { ...process.env }; delete base.CONSONANCE_DREAM; delete base.CONSONANCE_SECOND_READER_RUN;
  const r = spawnSync(process.execPath, [HOOK], { input, env: { ...base, CONSONANCE_DATA: data, CONSONANCE_PANE: 'A', USERPROFILE: home, HOME: home }, encoding: 'utf8', timeout: 20000 });
  let out = null; try { out = r.stdout.trim() ? JSON.parse(r.stdout) : null; } catch (_) { out = 'UNPARSEABLE:' + r.stdout; }
  return { status: r.status, out, data };
}
const isDeny = (r) => !!(r.out && r.out.hookSpecificOutput && r.out.hookSpecificOutput.permissionDecision === 'deny');
const reasonOf = (r) => (r.out && r.out.hookSpecificOutput && r.out.hookSpecificOutput.permissionDecisionReason) || '';
const ringText = ({ status = 'STATUS: done', pointer = 'exo_memory/handback/p-x-A_2026-12-06.md', base = '' } = {}) =>
  [`Hand-back for L304: ${pointer}`, '', status, base, 'SOURCES: none (no state claims)', 'NEXT: librarian reads it'].filter((l) => l !== '').join('\n');

// ------------------------------------------------------------------ the line (pure)

test('PARSE: each of the four values is read, in any case, with markdown emphasis and a trailing note', () => {
  for (const [line, want] of [['STATUS: done', 'done'], ['STATUS: partial (2 of 3)', 'partial'], ['**STATUS:** Blocked on D', 'blocked'], ['STATUS: not-run', 'not-run'], ['- STATUS: not run', 'not-run']]) {
    assert.strictEqual(S.parseStatus('x\n' + line + '\nNEXT: y').value, want, line);
  }
});

test('PARSE: a value outside the four is present but not valid; no line is not present', () => {
  assert.deepStrictEqual([S.parseStatus('STATUS: finished').present, S.parseStatus('STATUS: finished').value], [true, null]);
  assert.strictEqual(S.parseStatus('STATUS:').value, null);
  assert.strictEqual(S.parseStatus('the status: done, in prose').present, false);
});

test('PATHS: hand-back paths are found relative, absolute, with backslashes, in backticks and with a :line suffix; a non-hand-back path is not', () => {
  const t = 'see `exo_memory/handback/p-a_2026-12-06.md` and C:\\Consonance\\lighthouse\\exo_memory\\handback\\p-b_2026-12-06.md:12, not exo_memory/loop/plan.md';
  assert.deepStrictEqual(S.handbackPaths(t), ['exo_memory/handback/p-a_2026-12-06.md', 'C:\\Consonance\\lighthouse\\exo_memory\\handback\\p-b_2026-12-06.md']);
});

test('BASE: the checkout on each BASE: line is a root, a path with spaces included', () => {
  assert.deepStrictEqual(S.baseRoots('BASE: C:\\Consonance\\lighthouse 17d5f1c6b\nBASE: C:/My Work/repo abcdef1234\nBASE: no-sha-here main'), ['C:\\Consonance\\lighthouse', 'C:/My Work/repo']);
});

// ------------------------------------------------------------------ the hook, end to end

test('DENY: a ring with no STATUS line is refused with exit 0, the documented JSON and the format', () => {
  const r = runHook({ text: ringText({ status: '' }) });
  assert.strictEqual(r.status, 0); assert.ok(isDeny(r), JSON.stringify(r.out));
  assert.ok(/no STATUS: line/.test(reasonOf(r)) && /done\|partial\|blocked\|not-run/.test(reasonOf(r)) && /NOT delivered/.test(reasonOf(r)), reasonOf(r));
  assert.strictEqual(rows(r.data).pop().kind, 'missing');
});

test('DENY: a STATUS value outside the four is refused and the reason quotes it', () => {
  const r = runHook({ text: ringText({ status: 'STATUS: finished' }) });
  assert.ok(isDeny(r)); assert.ok(/"finished"/.test(reasonOf(r)), reasonOf(r));
});

test('DENY: a named hand-back that exists under no root is refused, and the reason names it', () => {
  const r = runHook({ text: ringText({ pointer: 'exo_memory/handback/p-never-written_2026-12-06.md' }) });
  assert.ok(isDeny(r)); assert.ok(reasonOf(r).includes('p-never-written_2026-12-06.md'), reasonOf(r));
  assert.deepStrictEqual(rows(r.data).pop().missing, ['exo_memory/handback/p-never-written_2026-12-06.md']);
});

test('ALLOW: the hand-back exists under the BASE: checkout; the hook prints nothing and logs the status', () => {
  const { repo, rel } = checkoutWith();
  const r = runHook({ text: ringText({ pointer: rel, base: `BASE: ${repo} 17d5f1c6b` }) });
  assert.strictEqual(r.status, 0); assert.strictEqual(r.out, null, JSON.stringify(r.out));
  const row = rows(r.data).pop(); assert.strictEqual(row.decision, 'allow'); assert.strictEqual(row.status, 'done'); assert.strictEqual(row.kind, 'ok');
});

test('ALLOW: the hand-back exists under the room repository named by room_path, with no BASE line', () => {
  const { repo, rel } = checkoutWith();
  const r = runHook({ text: ringText({ pointer: rel }), home: homeWith({ room_path: path.join(repo, 'exo_memory', 'BOOT.md') }) });
  assert.strictEqual(r.out, null, JSON.stringify(r.out));
});

test('ALLOW: an absolute pointer to a file that exists; and a /c/-style spelling of it on Windows', () => {
  const { repo, rel } = checkoutWith();
  const abs = path.join(repo, rel);
  assert.strictEqual(runHook({ text: ringText({ pointer: abs }) }).out, null);
  if (process.platform === 'win32') {
    const msys = '/' + abs[0].toLowerCase() + abs.slice(2).replace(/\\/g, '/');
    assert.strictEqual(runHook({ text: ringText({ pointer: msys }) }).out, null, msys);
  }
});

test('ALLOW: a blocked ring that names no hand-back file passes, logged as ok-no-path', () => {
  const r = runHook({ text: 'L304 (A): blocked on his yes.\n\nSTATUS: blocked\nSOURCES: none (no state claims)\nNEXT: chair' });
  assert.strictEqual(r.out, null); assert.strictEqual(rows(r.data).pop().kind, 'ok-no-path');
});

test('LIGHT: under gates_mode light a ring with no STATUS line is delivered and a warn row is written', () => {
  const r = runHook({ text: ringText({ status: '' }), home: homeWith({ gates_mode: 'light' }) });
  assert.strictEqual(r.out, null); const row = rows(r.data).pop(); assert.strictEqual(row.decision, 'warn'); assert.strictEqual(row.mode, 'light');
});

test('SCOPE: call_chair, chair_inject and other tools are never gated and leave no row', () => {
  const data = tmpDir('rs-data-');
  for (const tool of ['mcp__consonance__call_chair', 'mcp__consonance__chair_inject', 'Bash']) assert.strictEqual(runHook({ text: 'no status', tool, data }).out, null, tool);
  assert.deepStrictEqual(rows(data), []);
});

test('FAIL OPEN: an unparseable payload, an empty text and an unwritable ledger all allow', () => {
  assert.strictEqual(runHook({ raw: '{not json' }).out, null);
  assert.strictEqual(runHook({ text: '   ' }).out, null);
  const notADir = path.join(tmpDir('rs-data-'), 'a-file'); fs.writeFileSync(notADir, 'x');
  const r = runHook({ text: ringText({ status: '' }), data: notADir });
  assert.strictEqual(r.status, 0); assert.strictEqual(r.out, null, 'a deny it could not record was given');
});

test('DREAM: with CONSONANCE_DREAM set the hook is silent on a ring it would refuse', () => {
  const home = homeWith(null), data = tmpDir('rs-data-');
  const input = JSON.stringify({ cwd: data, tool_name: LIB, tool_input: { text: 'no status' } });
  const r = spawnSync(process.execPath, [HOOK], { input, env: { ...process.env, CONSONANCE_DREAM: '1', CONSONANCE_DATA: data, USERPROFILE: home, HOME: home }, encoding: 'utf8' });
  assert.strictEqual(r.stdout, ''); assert.strictEqual(r.status, 0);
});

// ------------------------------------------------------------------ the installer

test('INSTALL: install.ps1 copies ring-status.js beside sources-gate.js and registers it on PreToolUse, call_librarian only', () => {
  const src = fs.readFileSync(INSTALL, 'utf8').replace(/\r\n/g, '\n');
  assert.ok(/From = 'consonance\\hooks\\ring-status\.js';\s+To = 'hooks\\ring-status\.js'/.test(src), 'no $files row');
  assert.ok(/Event = 'PreToolUse';\s+Rel = 'hooks\\ring-status\.js';\s+Runner = 'node';\s*\n\s+Matcher = 'mcp__consonance__call_librarian' \}/.test(src), 'no $register row on call_librarian alone');
});

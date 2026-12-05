// native-inbox.test.js - node --test consonance/hooks/native-inbox.test.js
//
// The hook is run as it is installed: spawned with the environment Claude Code and the app give it, its stdout read as Claude Code reads it.
// Every folder is a temp folder; nothing live is touched.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const HOOK = path.join(__dirname, 'native-inbox.js');
const TOKEN = 'tok-0123456789abcdef0123456789abcd';
const SOCKET = 'uds:\\\\.\\pipe\\LOCAL\\cc-msg-00000000000000000000000000000000';

function runHook(extra) {
  const env = { ...process.env };
  for (const k of ['CONSONANCE_PANE', 'CONSONANCE_READY_DIR', 'CLAUDE_CODE_MESSAGING_SOCKET', 'CLAUDE_CODE_MESSAGING_TOKEN']) delete env[k];
  return spawnSync(process.execPath, [HOOK], { input: '{"hook_event_name":"SessionStart"}', env: { ...env, ...extra }, encoding: 'utf8' });
}
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'native-inbox-'));

test('an app-spawned seat writes its socket and token beside its ready stamp, and prints nothing', () => {
  const dir = tmp();
  const r = runHook({ CONSONANCE_PANE: 'sibling-abcd-p1', CONSONANCE_READY_DIR: dir, CLAUDE_CODE_MESSAGING_SOCKET: SOCKET, CLAUDE_CODE_MESSAGING_TOKEN: TOKEN });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '', 'nothing printed: stdout becomes the session context');
  assert.strictEqual(r.stderr, '');
  assert.deepStrictEqual(JSON.parse(fs.readFileSync(path.join(dir, 'sibling-abcd-p1.inbox.json'), 'utf8')), { socket: SOCKET, token: TOKEN });
  assert.deepStrictEqual(fs.readdirSync(dir), ['sibling-abcd-p1.inbox.json'], 'no temp file left');
});

test('a session the app did not spawn writes nothing', () => {
  const dir = tmp();
  const r = runHook({ CONSONANCE_READY_DIR: dir, CLAUDE_CODE_MESSAGING_SOCKET: SOCKET, CLAUDE_CODE_MESSAGING_TOKEN: TOKEN });
  assert.strictEqual(r.status, 0);
  assert.deepStrictEqual(fs.readdirSync(dir), []);
});

test('a session with no token removes the old file, so the app pastes rather than post to a dead pipe', () => {
  const dir = tmp();
  const f = path.join(dir, 'sibling-abcd-p1.inbox.json');
  fs.writeFileSync(f, JSON.stringify({ socket: SOCKET, token: 'old' }));
  const r = runHook({ CONSONANCE_PANE: 'sibling-abcd-p1', CONSONANCE_READY_DIR: dir, CLAUDE_CODE_MESSAGING_SOCKET: SOCKET });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(fs.existsSync(f), false);
});

test('a pane id that is a path is refused, and nothing is written outside the ready dir', () => {
  const dir = tmp();
  const r = runHook({ CONSONANCE_PANE: '..\\escape', CONSONANCE_READY_DIR: dir, CLAUDE_CODE_MESSAGING_SOCKET: SOCKET, CLAUDE_CODE_MESSAGING_TOKEN: TOKEN });
  assert.strictEqual(r.status, 0);
  assert.deepStrictEqual(fs.readdirSync(dir), []);
  assert.strictEqual(fs.existsSync(path.join(path.dirname(dir), 'escape.inbox.json')), false);
});

test('it fails open: an unwritable ready dir still exits 0 and prints nothing', () => {
  const dir = tmp();
  const blocker = path.join(dir, 'not-a-dir');
  fs.writeFileSync(blocker, 'x');
  const r = runHook({ CONSONANCE_PANE: 'sibling-abcd-p1', CONSONANCE_READY_DIR: blocker, CLAUDE_CODE_MESSAGING_SOCKET: SOCKET, CLAUDE_CODE_MESSAGING_TOKEN: TOKEN });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout + r.stderr, '');
});

test('the name the hook writes is the name the app reads', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'src-tauri', 'src', 'main.rs'), 'utf8');
  assert.ok(src.includes('ready_dir().join(format!("{pane}.inbox.json"))'), 'main.rs native_inbox_path reads <ready dir>/<pane>.inbox.json');
  const { inboxFile } = require('./native-inbox.js');
  assert.strictEqual(inboxFile({ CONSONANCE_PANE: 'p', CONSONANCE_READY_DIR: 'D' }), path.join('D', 'p.inbox.json'));
});

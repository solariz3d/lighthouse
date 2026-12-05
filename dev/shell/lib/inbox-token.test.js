'use strict';
// inbox-token.test.js — the native door's token file (D694, pane B). Every case runs against a scratch folder; nothing here may
// touch the live data folder, and no case prints a token (the fixtures are fake, and the assertions name lengths).
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const { write, remove, ENV } = require('./inbox-token.js');

const SOCK = '\\\\.\\pipe\\cc-msg-test0001';
const TOKEN = 'f'.repeat(32);
const VARS = [ENV, 'CONSONANCE_DREAM', 'CLAUDE_OVERSEER_RUN', 'CLAUDE_CODE_MESSAGING_SOCKET', 'CLAUDE_CODE_MESSAGING_TOKEN', 'CONSONANCE_PANE'];

let pass = 0, fail = 0;
function check(name, fn) {
  const root = require('../../../consonance/tools/scratch.js').mkdtemp('inbox-token-test-');
  const saved = { ...process.env };
  try {
    for (const k of VARS) delete process.env[k];
    const file = path.join(root, 'inbox-token', 'pane-b.json');
    fn(file, root);
    pass++;
    console.log('  ok   ' + name);
  } catch (e) {
    fail++;
    console.log('  FAIL ' + name + '\n       ' + e.message);
  } finally {
    process.env = saved;
    fs.rmSync(root, { recursive: true, force: true });
  }
}
function seat(file, sock = SOCK, token = TOKEN) {
  process.env[ENV] = file;
  process.env.CLAUDE_CODE_MESSAGING_SOCKET = sock;
  process.env.CLAUDE_CODE_MESSAGING_TOKEN = token;
  process.env.CONSONANCE_PANE = 'pane-b';
}
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

console.log('inbox token');

check('a native door writes its pipe and token where the app reads them', (file) => {
  seat(file);
  assert.strictEqual(write({ session_id: 's-seat' }), 'written');
  const t = read(file);
  assert.strictEqual(t.socket, SOCK, 'the pipe');
  assert.strictEqual(t.token.length, 32, 'the token');
  assert.strictEqual(t.session_id, 's-seat');
});

check('a seat the app gave no path writes nothing (every seat but the door)', (file, root) => {
  process.env.CLAUDE_CODE_MESSAGING_SOCKET = SOCK;
  process.env.CLAUDE_CODE_MESSAGING_TOKEN = TOKEN;
  assert.strictEqual(write({ session_id: 's-seat' }), 'off');
  assert.deepStrictEqual(fs.readdirSync(root), [], 'a file was written');
});

check('a child session cannot take the door: the seat\'s file is kept', (file) => {
  seat(file);
  assert.strictEqual(write({ session_id: 's-seat' }), 'written');
  seat(file, '\\\\.\\pipe\\cc-msg-child', 'c'.repeat(32));
  assert.strictEqual(write({ session_id: 's-child' }), 'kept');
  assert.strictEqual(read(file).socket, SOCK, 'the child\'s pipe replaced the seat\'s');
  assert.strictEqual(read(file).session_id, 's-seat');
});

check('the same session rewrites its own file (a compaction, a resume)', (file) => {
  seat(file);
  write({ session_id: 's-seat' });
  seat(file, '\\\\.\\pipe\\cc-msg-again');
  assert.strictEqual(write({ session_id: 's-seat' }), 'rewritten');
  assert.strictEqual(read(file).socket, '\\\\.\\pipe\\cc-msg-again');
  assert.deepStrictEqual(fs.readdirSync(path.dirname(file)), ['pane-b.json'], 'a temp file was left');
});

check('an overseer child and a dream write nothing', (file) => {
  seat(file);
  process.env.CLAUDE_OVERSEER_RUN = '1';
  assert.strictEqual(write({ session_id: 's-judge' }), 'off');
  delete process.env.CLAUDE_OVERSEER_RUN;
  process.env.CONSONANCE_DREAM = '1';
  assert.strictEqual(write({ session_id: 's-dream' }), 'off');
  assert.ok(!fs.existsSync(file), 'a file was written');
});

check('no pipe, no token or no session id: nothing is written (the app pastes)', (file) => {
  seat(file);
  delete process.env.CLAUDE_CODE_MESSAGING_TOKEN;
  assert.strictEqual(write({ session_id: 's' }), 'no-inbox');
  seat(file);
  delete process.env.CLAUDE_CODE_MESSAGING_SOCKET;
  assert.strictEqual(write({ session_id: 's' }), 'no-inbox');
  seat(file);
  assert.strictEqual(write({}), 'no-inbox');
  assert.ok(!fs.existsSync(file));
});

check('a path that is not an inbox-token .json is not written to', (file, root) => {
  for (const p of [path.join(root, 'elsewhere', 'pane-b.json'), path.join(root, 'inbox-token', 'pane-b.txt'), 'inbox-token\\pane-b.json']) {
    seat(file);
    process.env[ENV] = p;
    assert.strictEqual(write({ session_id: 's' }), 'off', p);
  }
  assert.deepStrictEqual(fs.readdirSync(root), []);
});

check('the session\'s end removes its own file, and a child\'s end does not', (file) => {
  seat(file);
  write({ session_id: 's-seat' });
  assert.strictEqual(remove({ session_id: 's-child' }), 'kept');
  assert.ok(fs.existsSync(file), 'a child\'s end removed the seat\'s door');
  assert.strictEqual(remove({ session_id: 's-seat' }), 'removed');
  assert.ok(!fs.existsSync(file), 'the token stayed at rest after its session ended');
});

check('the token is never printed', (file) => {
  const out = [];
  const [log, err, wr] = [console.log, console.error, process.stdout.write];
  console.log = console.error = (...a) => out.push(a.join(' '));
  process.stdout.write = (s) => { out.push(String(s)); return true; };
  try {
    seat(file);
    write({ session_id: 's-seat' });
    write({ session_id: 's-child' });
    remove({ session_id: 's-seat' });
  } finally {
    console.log = log; console.error = err; process.stdout.write = wr;
  }
  assert.ok(!out.join('\n').includes(TOKEN), 'the token reached the output');
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

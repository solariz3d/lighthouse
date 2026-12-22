// install-failclosed.test.js — L215 (pane A): install.ps1 -FailClosed <leaf,...> and -GatesOpen. Every room gate fails OPEN by design; nothing is switched by a bare run.
// -FailClosed sets onFailure:"block" and a timeout on the NAMED PreToolUse gates only; -GatesOpen is the way out (takes onFailure off every managed hook). Each row runs the
// installer with USERPROFILE pointed at a scratch folder: nothing of the machine's own ~/.claude is touched. Windows only (PowerShell).
// Run: node --test dev/shell/install-failclosed.test.js
'use strict';
const { test, describe } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const SCRIPT = path.join(__dirname, 'install.ps1');
const skip = process.platform !== 'win32' ? 'install.ps1 is PowerShell on Windows' : false;
const run = (home, ...args) => new Promise((resolve, reject) => {
  const c = spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', SCRIPT, ...args], { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true, env: { ...process.env, USERPROFILE: home, HOME: home }, timeout: 240000 });
  let stdout = '', stderr = '';
  c.stdout.setEncoding('utf8').on('data', (d) => { stdout += d; });
  c.stderr.setEncoding('utf8').on('data', (d) => { stderr += d; });
  c.on('error', reject);
  // A run that was killed has no exit code, and "not 0" must not read that as the installer refusing.
  c.on('close', (status, signal) => (status === null ? reject(new Error(`install.ps1 did not finish (${signal})\n` + stdout + stderr)) : resolve({ status, stdout, stderr })));
});
const settingsOf = (home) => JSON.parse(fs.readFileSync(path.join(home, '.claude', 'settings.json'), 'utf8'));
const entries = (s) => Object.entries(s.hooks || {}).flatMap(([ev, gs]) => gs.flatMap((g) => (g.hooks || []).map((h) => ({ ev, h }))));
const leafOf = (h) => { const q = [...String(h.command).matchAll(/"([^"]*)"/g)]; return path.basename(q.length ? q[q.length - 1][1] : h.command).toLowerCase(); };
// A hook the installer does not manage, under the test's own home (derived, not one machine's drive); only its leaf, own-hook.js, is read.
const ownHook = (home) => '"' + path.join(home, 'mine', 'own-hook.js').replace(/\\/g, '/') + '"';
const withHome = async (fn) => { const home = require('../../consonance/tools/scratch.js').mkdtemp('failclosed-'); try { await fn(home); } finally { fs.rmSync(home, { recursive: true, force: true }); } };

// The rows spend their time waiting for PowerShell, so several run at once: each has its own home, the one place the installer writes to, and all of
// them only read this repo. Within a row the runs stay in order.
describe('install.ps1 -FailClosed and -GatesOpen', { concurrency: Math.max(1, Math.min(6, os.availableParallelism())) }, () => {
test('row 1 (control): a bare install registers the gates and sets no onFailure anywhere: they fail open', { skip }, () => withHome(async (home) => {
  const r = await run(home); assert.strictEqual(r.status, 0, (r.stdout + r.stderr).slice(-1500));
  const all = entries(settingsOf(home));
  assert.ok(all.some((e) => e.ev === 'PreToolUse' && leafOf(e.h) === 'push-gate.js'), 'push-gate is registered');
  assert.deepStrictEqual(all.filter((e) => 'onFailure' in e.h), []);
}));

test('row 2: -FailClosed push-gate.js sets onFailure block and a timeout on that PreToolUse entry and on nothing else', { skip }, () => withHome(async (home) => {
  assert.strictEqual((await run(home)).status, 0);
  const r = await run(home, '-FailClosed', 'push-gate.js'); assert.strictEqual(r.status, 0, (r.stdout + r.stderr).slice(-1500));
  assert.match(r.stdout, /CLOSED\s+PreToolUse\s+push-gate\.js/);
  const closed = entries(settingsOf(home)).filter((e) => 'onFailure' in e.h);
  assert.deepStrictEqual(closed.map((e) => [e.ev, leafOf(e.h), e.h.onFailure]), [['PreToolUse', 'push-gate.js', 'block']]);
  assert.ok(Number(closed[0].h.timeout) > 0, 'an explicit timeout');
}));

test('row 3 (the way out): -GatesOpen takes onFailure off every managed hook and changes nothing else', { skip }, () => withHome(async (home) => {
  assert.strictEqual((await run(home)).status, 0);
  const before = JSON.stringify(settingsOf(home));
  assert.strictEqual((await run(home, '-FailClosed', 'push-gate.js,delete-gate.js')).status, 0);
  assert.strictEqual(entries(settingsOf(home)).filter((e) => 'onFailure' in e.h).length, 2);
  const r = await run(home, '-GatesOpen'); assert.strictEqual(r.status, 0, (r.stdout + r.stderr).slice(-1500));
  assert.match(r.stdout, /OPEN\s+PreToolUse\s+(push|delete)-gate\.js/);
  assert.deepStrictEqual(entries(settingsOf(home)).filter((e) => 'onFailure' in e.h), []);
  const strip = (s) => JSON.stringify(JSON.parse(s), (k, v) => (k === 'timeout' ? undefined : v));
  assert.strictEqual(strip(JSON.stringify(settingsOf(home))), strip(before), 'only onFailure (and the timeout it set) differ from the bare install');
}));

test('row 4: -FailClosed refuses a name it does not manage and a hook that is not a PreToolUse gate; a bare run afterwards keeps what was set', { skip }, () => withHome(async (home) => {
  assert.strictEqual((await run(home)).status, 0);
  const r = await run(home, '-FailClosed', 'no-such-gate.js,usage-ledger.js');
  assert.match(r.stdout, /UNKNOWN.*no-such-gate\.js/);
  assert.deepStrictEqual(entries(settingsOf(home)).filter((e) => 'onFailure' in e.h), [], 'usage-ledger.js is a SessionStart hook: not switched');
  assert.strictEqual((await run(home, '-FailClosed', 'delete-gate.js')).status, 0);
  assert.strictEqual((await run(home)).status, 0, 'a bare re-run');
  assert.deepStrictEqual(entries(settingsOf(home)).filter((e) => 'onFailure' in e.h).map((e) => leafOf(e.h)), ['delete-gate.js'], 'a bare run does not strip it');
}));

test('row 5: the two switches write settings.json, so they are refused with -Check and -NoRegister, and with each other', { skip }, () => withHome(async (home) => {
  assert.notStrictEqual((await run(home, '-Check', '-GatesOpen')).status, 0);
  assert.notStrictEqual((await run(home, '-NoRegister', '-FailClosed', 'push-gate.js')).status, 0);
  assert.notStrictEqual((await run(home, '-FailClosed', 'push-gate.js', '-GatesOpen')).status, 0);
}));

test('row 6: -GatesOpen leaves a hook the script does not manage alone, even one carrying onFailure; -FailClosed gives a gate with no timeout one', { skip }, () => withHome(async (home) => {
  assert.strictEqual((await run(home)).status, 0);
  const sf = path.join(home, '.claude', 'settings.json'), s = settingsOf(home);
  s.hooks.PreToolUse.push({ matcher: 'Bash', hooks: [{ type: 'command', command: ownHook(home), onFailure: 'block', timeout: 7 }] });
  for (const g of s.hooks.PreToolUse) for (const h of g.hooks || []) if (leafOf(h) === 'push-gate.js') delete h.timeout;   // a gate with no timeout waits the harness's 600 s
  fs.writeFileSync(sf, JSON.stringify(s));
  assert.strictEqual((await run(home, '-FailClosed', 'push-gate.js')).status, 0);
  const gate = entries(settingsOf(home)).find((e) => leafOf(e.h) === 'push-gate.js');
  assert.ok(Number(gate.h.timeout) > 0 && Number(gate.h.timeout) <= 30, 'an explicit, short timeout was set: ' + gate.h.timeout);
  assert.strictEqual((await run(home, '-GatesOpen')).status, 0);
  const mine = entries(settingsOf(home)).find((e) => leafOf(e.h) === 'own-hook.js');
  assert.strictEqual(mine.h.onFailure, 'block', 'the own hook keeps its key');
}));

// L215 fix (pane B's finding): -GatesOpen given ALONE ran a full install (41 files, 26 registrations, the status line and env). The way out takes the key off and does nothing else.
test('row 7 (the way out is ONLY the way out): -GatesOpen alone on a home with settings and no installed files copies nothing and registers nothing', { skip }, () => withHome(async (home) => {
  const sf = path.join(home, '.claude', 'settings.json'); fs.mkdirSync(path.dirname(sf), { recursive: true });
  const seed = JSON.stringify({ hooks: { PreToolUse: [{ matcher: 'Bash', hooks: [{ type: 'command', command: ownHook(home), onFailure: 'block' }] }] } });
  fs.writeFileSync(sf, seed);
  const r = await run(home, '-GatesOpen'); assert.strictEqual(r.status, 0, (r.stdout + r.stderr).slice(-1500));
  assert.strictEqual(fs.readFileSync(sf, 'utf8'), seed, 'settings.json is byte-equal: nothing registered, no status line, no env');
  assert.ok(!fs.existsSync(path.join(home, '.claude', 'shell')), 'no file was copied');
}));

test('row 8: -GatesOpen with -Only is refused (the old way to scope it is gone: it never scopes the opening)', { skip }, () => withHome(async (home) => {
  assert.strictEqual((await run(home)).status, 0);
  const r = await run(home, '-GatesOpen', '-Only', 'push-gate.js'); assert.notStrictEqual(r.status, 0);
  assert.match(r.stdout + r.stderr, /-GatesOpen/);
}));
});

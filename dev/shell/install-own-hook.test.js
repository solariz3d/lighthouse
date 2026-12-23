// install-own-hook.test.js - a person's own hook that happens to have the file name of one of the room's: dev/shell/install.ps1 leaves it alone, and still
// knows its own hooks wherever an earlier install or another checkout put them. Made-up homes only. Run: node --test dev/shell/install-own-hook.test.js
'use strict';
const { test, describe, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const skip = process.platform !== 'win32' ? 'install.ps1 is PowerShell on Windows' : false;
const root = require('../../consonance/tools/scratch.js').mkdtemp('install-own-hook-');
after(() => fs.rmSync(root, { recursive: true, force: true }));
let seq = 0;
function home(settings) {
  const h = path.join(root, 'h' + (++seq)); fs.mkdirSync(path.join(h, '.claude'), { recursive: true });
  fs.writeFileSync(path.join(h, '.claude', 'settings.json'), JSON.stringify(settings, null, 2));
  return h;
}
const install = (h, args = []) => new Promise((done, fail) => {
  const c = spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'install.ps1'), ...args], { env: { ...process.env, USERPROFILE: h, HOME: h, CONSONANCE_MACHINE: 'STRANGER' }, windowsHide: true, timeout: 180000 }); let out = '';
  c.stdout.on('data', (d) => { out += d; }); c.stderr.on('data', (d) => { out += d; }); c.on('error', fail); c.on('close', (code) => done({ code, out }));
});
const settings = (h) => JSON.parse(fs.readFileSync(path.join(h, '.claude', 'settings.json'), 'utf8'));
const commands = (h, event) => (settings(h).hooks[event] || []).flatMap((g) => g.hooks || []).map((x) => x.command);
const hook = (command) => ({ type: 'command', command, timeout: 10 });
const room = (h, leaf) => (c) => c.startsWith('"') && c.includes(path.join(h, '.claude', 'shell') + '\\') && c.endsWith(`\\${leaf}"`);

describe('install.ps1 and a person\'s own hook', { skip, concurrency: 4 }, () => {
  test('a person\'s own session-start.js in another folder stays as it was, and the room\'s is added beside it', async () => {
    const own = '"node" "D:\\mine\\session-start.js"', h = home({ hooks: { SessionStart: [{ hooks: [hook(own)] }] } });
    const r = await install(h), now = commands(h, 'SessionStart');
    assert.strictEqual(now.filter((c) => c === own).length, 1, JSON.stringify(now) + r.out.slice(-1500));
    assert.strictEqual(now.filter(room(h, 'session-start.js')).length, 1, JSON.stringify(now));
  });
  test('a person\'s own hook on a matcher is not moved to the room\'s group', async () => {
    const own = 'node /home/me/hooks/push-gate.js', h = home({ hooks: { PreToolUse: [{ matcher: 'Write', hooks: [hook(own)] }] } });
    await install(h);
    assert.deepStrictEqual(settings(h).hooks.PreToolUse.find((g) => g.matcher === 'Write').hooks.map((x) => x.command), [own]);
  });
  test('a person\'s own status line called usage-ledger.js is left alone', async () => {
    const own = 'node "D:\\mine\\usage-ledger.js"', h = home({ statusLine: { type: 'command', command: own } });
    await install(h);
    assert.strictEqual(settings(h).statusLine.command, own);
  });
  test('the room\'s own hook is still pointed at this install, not added again, from every place it has been registered', async () => {
    for (const was of ['X:\\old\\dev\\shell\\hooks\\session-start.js', 'X:/old/dev/shell/hooks/session-start.js', 'X:\\Users\\before\\.claude\\shell\\session-start.js', '~/.claude/shell/hooks/session-start.js']) {
      const h = home({ hooks: { SessionStart: [{ hooks: [hook(`"node" "${was}"`)] }] } });
      const r = await install(h), now = commands(h, 'SessionStart').filter((c) => /session-start\.js/.test(c));
      assert.deepStrictEqual([now.length, now.filter(room(h, 'session-start.js')).length], [1, 1], was + ' -> ' + JSON.stringify(now) + r.out.slice(-800));
    }
  });
  test('-Check says the room\'s hook is not registered when only a person\'s own one of that name is', async () => {
    const h = home({}); await install(h);
    const s = settings(h);
    for (const g of s.hooks.SessionStart) for (const x of g.hooks || []) if (room(h, 'session-start.js')(x.command)) x.command = '"node" "D:\\mine\\session-start.js"';
    fs.writeFileSync(path.join(h, '.claude', 'settings.json'), JSON.stringify(s));
    const r = await install(h, ['-Check']);
    assert.strictEqual(r.code, 1, r.out.slice(-2500));
    assert.match(r.out, /SessionStart\s+hooks\\session-start\.js/, r.out.slice(-2500));
  });
});

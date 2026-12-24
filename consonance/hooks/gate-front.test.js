'use strict';
// The push and delete gates hold when they fail. install.ps1 registers each of the two with a guard in the command line itself (Get-GateGuard): a push
// or a recursive delete is stopped when the gate cannot start or is too slow, and no other command is. The rows run the registered command as Claude
// Code runs it, `bash -c <command>` with the call on stdin, out of a made-up home; nothing of the machine's own ~/.claude is touched. Windows only.
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawn, spawnSync } = require('child_process');

const SCRIPT = path.join(__dirname, '..', '..', 'dev', 'shell', 'install.ps1');
const BASH = [process.env.ProgramFiles, process.env.ProgramW6432].filter(Boolean).map((d) => path.join(d, 'Git', 'bin', 'bash.exe')).find((f) => fs.existsSync(f));
const skip = process.platform !== 'win32' ? 'install.ps1 is PowerShell on Windows' : !BASH ? 'no Git Bash here' : false;
const SLOW = 'setTimeout(() => {}, 60000);';
let home, dir; const rows = {};

before(() => {
  if (skip) return;
  home = require('../tools/scratch.js').mkdtemp('gate-front-');
  const file = path.join(home, '.claude', 'settings.json');
  fs.mkdirSync(path.dirname(file)); fs.writeFileSync(file, '{}');
  const r = spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', SCRIPT, '-Only', 'push-gate.js,delete-gate.js,scratch.js'], { encoding: 'utf8', timeout: 100000, env: { ...process.env, USERPROFILE: home, HOME: home } });
  assert.strictEqual(r.status, 0, (r.stdout + r.stderr).slice(-2000));
  for (const g of JSON.parse(fs.readFileSync(file, 'utf8')).hooks.PreToolUse) for (const h of g.hooks) rows[/push-gate/.test(h.command) ? 'push' : 'delete'] = h;
  dir = path.join(home, '.claude', 'shell', 'hooks');
});
after(() => { if (home) fs.rmSync(home, { recursive: true, force: true }); });

/** What becomes of one call: 'stopped' (exit 2, or a deny on stdout) or 'goes'. A hook killed at its own time limit lets the call go, as Claude Code does. */
function call(gate, command, { broken, seconds, tool = 'Bash' } = {}) {
  let line = rows[gate].command, limit = rows[gate].timeout * 1000;
  if (broken) { const f = path.join(dir, broken === SLOW ? 'slow' : 'gone', `${gate}-gate.js`); if (broken === SLOW) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, SLOW); } line = line.split(path.join(dir, `${gate}-gate.js`)).join(f); }
  if (seconds) { line = line.replace(/-k 2 \d+/, `-k 2 ${seconds}`); limit = Math.min(limit, (seconds + 5) * 1000); }   // a shorter clock, so the row does not take the real one
  return new Promise((done) => {
    const p = spawn(BASH, ['-c', line], { env: { ...process.env, CONSONANCE_DATA: path.join(home, 'data'), CONSONANCE_DREAM: '' }, windowsHide: true });
    let out = '', err = ''; p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { err += d; });
    const t = setTimeout(() => { spawnSync('taskkill', ['/T', '/F', '/PID', String(p.pid)]); done({ what: 'goes', why: 'killed at the time limit', err }); }, limit);
    p.on('exit', (code) => { clearTimeout(t); done({ what: code === 2 || /"permissionDecision":"deny"/.test(out) ? 'stopped' : 'goes', why: `exit ${code}`, err }); });
    p.stdin.on('error', () => {}); p.stdin.end(JSON.stringify({ session_id: 's', cwd: home, hook_event_name: 'PreToolUse', tool_name: tool, tool_input: { command, description: 'git push, rm -rf' }, tool_use_id: 't' }));
  });
}
const all = async (gate, commands, opts) => Object.fromEntries(await Promise.all(commands.map(async (c) => [c, (await call(gate, c, opts)).what])));
const want = (commands, what) => Object.fromEntries(commands.map((c) => [c, what]));

const PUSH = ['git push', 'git -C /c/x push origin main', 'cd /c/x && git push 2>&1 | tail -3', 'A=1 git push', 'if true; then git push; fi', '(cd x; git push)', 'echo "$(cd "a b" && git push)"', "cat > a <<'EOF'\nit's\nEOF\ngit push", 'git -c a.b="c d" push', "echo 'C:\\'; git push origin 'a b'", "# don't\ngit push 'a b'", 'timeout 60 git push'];
const DELETE = ['rm -rf build', 'cd /c/x && rm -r -f build', 'rm build -R', 'git worktree remove ../w', 'git -C /c/x worktree remove --force w', "echo \"it's\"; rm -fr 'a b'"];
const ORDINARY = ['ls -la', 'git status', 'echo $HOME $(date)', 'git log --oneline | head', 'node x.js', 'grep -n "Push\\|git push" x.md', 'git commit -m "say why; git push is refused"', "git commit -m 'rm -rf is refused'", "cat > a.md <<'EOF'\ngit push\nrm -rf x\nit's\nEOF", 'git stash push', 'git worktree list', 'rm a.txt', 'echo "a" # git push; rm -rf x', "git commit -m \"$(cat <<'EOF'\ngit push\nrm -rf x\nEOF\n)\""];
const PS_ORDINARY = ["git commit -m @'\nit's\ngit push\nRemove-Item -Recurse x\n'@", 'Write-Output "git push; Remove-Item -Recurse x"', 'Remove-Item -Force a.txt'];

for (const [how, opts] of [['cannot start', { broken: 'gone' }], ['is too slow', { broken: SLOW, seconds: 2 }]]) {
  test(`a push is stopped when its gate ${how}`, { skip }, async () => assert.deepStrictEqual(await all('push', how === 'is too slow' ? PUSH.slice(0, 3) : PUSH, opts), want(how === 'is too slow' ? PUSH.slice(0, 3) : PUSH, 'stopped')));
  test(`a delete is stopped when its gate ${how}`, { skip }, async () => assert.deepStrictEqual(await all('delete', how === 'is too slow' ? DELETE.slice(0, 3) : DELETE, opts), want(how === 'is too slow' ? DELETE.slice(0, 3) : DELETE, 'stopped')));
  test(`no other command is stopped when a gate ${how}`, { skip }, async () => {
    const some = how === 'is too slow' ? ORDINARY.slice(0, 7) : ORDINARY;
    for (const gate of ['push', 'delete']) assert.deepStrictEqual(await all(gate, some, opts), want(some, 'goes'), gate);
  });
}
test('PowerShell: a push and a delete are stopped when the gate cannot start, and nothing else', { skip }, async () => {
  const o = { broken: 'gone', tool: 'PowerShell' };
  assert.deepStrictEqual(await all('push', ['git add .; if ($?) { git push }', 'Set-Location "C:\\a\\"; git push origin "a b"'], o), want(['git add .; if ($?) { git push }', 'Set-Location "C:\\a\\"; git push origin "a b"'], 'stopped'));
  assert.deepStrictEqual(await all('delete', ['Remove-Item -Recurse -Force "C:\\a\\"', 'ri x -r'], o), want(['Remove-Item -Recurse -Force "C:\\a\\"', 'ri x -r'], 'stopped'));
  for (const gate of ['push', 'delete']) assert.deepStrictEqual(await all(gate, PS_ORDINARY, o), want(PS_ORDINARY, 'goes'), gate);
});
test('a gate that works still decides: its deny comes through, and its yes lets the call go', { skip }, async () => {
  const link = path.join(home, 'tree', 'link'); fs.mkdirSync(path.join(home, 'tree')); fs.mkdirSync(path.join(home, 'plain')); fs.symlinkSync(dir, link, 'junction');
  assert.deepStrictEqual(await all('delete', ['rm -rf tree', 'rm -rf plain'], {}), { 'rm -rf tree': 'stopped', 'rm -rf plain': 'goes' });
  assert.deepStrictEqual(await all('push', ['git push', 'git status'], {}), { 'git push': 'stopped', 'git status': 'goes' });   // the made-up home is no repository: the gate refuses the push itself
  fs.rmdirSync(link);
});

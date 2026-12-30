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
function call(gate, command, { broken, seconds, tool = 'Bash', about = 'one step', data = path.join(home, 'data') } = {}) {
  let line = rows[gate].command, limit = rows[gate].timeout * 1000;
  if (broken) { const f = path.join(dir, broken === SLOW ? 'slow' : broken, `${gate}-gate.js`); if (broken === SLOW) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, SLOW); } line = line.split(path.join(dir, `${gate}-gate.js`)).join(f); }
  if (seconds) { line = line.replace(/-k 2 \d+/, `-k 2 ${seconds}`); limit = Math.min(limit, (seconds + 5) * 1000); }   // a shorter clock, so the row does not take the real one
  return new Promise((done) => {
    const p = spawn(BASH, ['-c', line], { env: { ...process.env, CONSONANCE_DATA: data, CONSONANCE_DREAM: '' }, windowsHide: true });
    let out = '', err = ''; p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { err += d; });
    const t = setTimeout(() => { spawnSync('taskkill', ['/T', '/F', '/PID', String(p.pid)]); done({ what: 'goes', why: 'killed at the time limit', err }); }, limit);
    p.on('exit', (code) => { clearTimeout(t); done({ what: code === 2 || /"permissionDecision":"deny"/.test(out) ? 'stopped' : 'goes', why: `exit ${code}`, err }); });
    p.stdin.on('error', () => {}); p.stdin.end(JSON.stringify({ session_id: 's', cwd: home, hook_event_name: 'PreToolUse', tool_name: tool, tool_input: { command, description: about }, tool_use_id: 't' }));
  });
}
// `about` is the call's description. It stands after the command in the JSON and the guard's first look reads it too: words of a push in it made every row
// here pass while no push on a second line was seen (D991). So it speaks of one only where nothing may be stopped.
const SPEAKS = 'git push, rm -rf';
const all = async (gate, commands, opts) => Object.fromEntries(await Promise.all(commands.map(async (c) => [c, (await call(gate, c, opts)).what])));
const want = (commands, what) => Object.fromEntries(commands.map((c) => [c, what]));

const PUSH = ['git push', 'git -C /c/x push origin main', 'cd /c/x && git push 2>&1 | tail -3', 'A=1 git push', 'if true; then git push; fi', '(cd x; git push)', 'echo "$(cd "a b" && git push)"', "cat > a <<'EOF'\nit's\nEOF\ngit push", 'git -c a.b="c d" push', "echo 'C:\\'; git push origin 'a b'", "# don't\ngit push 'a b'", 'timeout 60 git push', 'echo hold\rgit push', 'echo hold\r\ngit push', 'git \\\n push'];
const DELETE = ['rm -rf build', 'cd /c/x && rm -r -f build', 'rm build -R', 'git worktree remove ../w', 'git -C /c/x worktree remove --force w', "echo \"it's\"; rm -fr 'a b'"];
const ORDINARY = ['ls -la', 'git status', 'echo $HOME $(date)', 'git log --oneline | head', 'node x.js', 'grep -n "Push\\|git push" x.md', 'git commit -m "say why; git push is refused"', "git commit -m 'rm -rf is refused'", "cat > a.md <<'EOF'\ngit push\nrm -rf x\nit's\nEOF", 'git stash push', 'git worktree list', 'rm a.txt', 'echo "a" # git push; rm -rf x', "git commit -m \"$(cat <<'EOF'\ngit push\nrm -rf x\nEOF\n)\""];
const PS_ORDINARY = ["git commit -m @'\nit's\ngit push\nRemove-Item -Recurse x\n'@", 'Write-Output "git push; Remove-Item -Recurse x"', 'Remove-Item -Force a.txt'];

for (const [how, opts] of [['cannot start', { broken: 'gone' }], ['is too slow', { broken: SLOW, seconds: 2 }]]) {
  test(`a push is stopped when its gate ${how}`, { skip }, async () => assert.deepStrictEqual(await all('push', how === 'is too slow' ? PUSH.slice(0, 3) : PUSH, opts), want(how === 'is too slow' ? PUSH.slice(0, 3) : PUSH, 'stopped')));
  test(`a delete is stopped when its gate ${how}`, { skip }, async () => assert.deepStrictEqual(await all('delete', how === 'is too slow' ? DELETE.slice(0, 3) : DELETE, opts), want(how === 'is too slow' ? DELETE.slice(0, 3) : DELETE, 'stopped')));
  test(`no other command is stopped when a gate ${how}`, { skip }, async () => {
    const some = how === 'is too slow' ? ORDINARY.slice(0, 7) : ORDINARY;
    for (const gate of ['push', 'delete']) assert.deepStrictEqual(await all(gate, some, { ...opts, about: SPEAKS }), want(some, 'goes'), gate);
  });
}
test('PowerShell: a push and a delete are stopped when the gate cannot start, and nothing else', { skip }, async () => {
  const o = { broken: 'gone', tool: 'PowerShell' };
  assert.deepStrictEqual(await all('push', ['git add .; if ($?) { git push }', 'Set-Location "C:\\a\\"; git push origin "a b"'], o), want(['git add .; if ($?) { git push }', 'Set-Location "C:\\a\\"; git push origin "a b"'], 'stopped'));
  assert.deepStrictEqual(await all('delete', ['Remove-Item -Recurse -Force "C:\\a\\"', 'ri x -r'], o), want(['Remove-Item -Recurse -Force "C:\\a\\"', 'ri x -r'], 'stopped'));
  for (const gate of ['push', 'delete']) assert.deepStrictEqual(await all(gate, PS_ORDINARY, { ...o, about: SPEAKS }), want(PS_ORDINARY, 'goes'), gate);
});
test('a gate that works still decides: its deny comes through, and its yes lets the call go', { skip }, async () => {
  const link = path.join(home, 'tree', 'link'); fs.mkdirSync(path.join(home, 'tree')); fs.mkdirSync(path.join(home, 'plain')); fs.symlinkSync(dir, link, 'junction');
  assert.deepStrictEqual(await all('delete', ['rm -rf tree', 'rm -rf plain'], {}), { 'rm -rf tree': 'stopped', 'rm -rf plain': 'goes' });
  assert.deepStrictEqual(await all('push', ['git push', 'git status'], {}), { 'git push': 'stopped', 'git status': 'goes' });   // the made-up home is no repository: the gate refuses the push itself
  fs.rmdirSync(link);
});

// A command on any line reaches a gate that works. Each row of the gate's own record is one push or delete it looked at.
const BREAKS = { 'a line feed': '\n', 'CR and LF': '\r\n', 'a carriage return': '\r', 'a line feed and a tab': '\n\t' };
let calls = 0;
const seen = async (gate, command, tool) => {
  const data = path.join(home, 'seen-' + (++calls)); await call(gate, command, { tool, data });
  try { return fs.readFileSync(path.join(data, gate + '-gate.jsonl'), 'utf8').trim().split('\n').length; } catch (_) { return 0; }
};
const NEXT = [['Bash', 'push', 'git push origin main'], ['Bash', 'delete', 'rm -rf no-such'], ['PowerShell', 'push', 'git push origin main'], ['PowerShell', 'delete', 'Remove-Item -Recurse no-such']];
for (const [tool, gate, command] of NEXT) test(`${tool}: a ${gate} on a second line reaches its gate, after any line break`, { skip }, async () => {
  const got = await Promise.all(Object.entries(BREAKS).map(async ([n, b]) => [n, await seen(gate, 'echo hold' + b + command, tool)]));
  assert.deepStrictEqual(Object.fromEntries(got), Object.fromEntries(Object.keys(BREAKS).map((n) => [n, 1])));
});
test('a push and a delete whose words are parted by a continued line, or by a tab, reach their gate', { skip }, async () => {
  const rows = [['Bash', 'push', 'git -C . \\\n  push'], ['Bash', 'delete', 'rm \\\n  -rf \\\n  no-such'], ['PowerShell', 'push', 'git `\r\n  push'], ['PowerShell', 'delete', 'Remove-Item `\n  -Recurse no-such'], ['Bash', 'push', 'git\tpush'], ['Bash', 'delete', 'rm\t-rf\tno-such']];
  assert.deepStrictEqual(await Promise.all(rows.map(async ([tool, gate, c]) => [c, await seen(gate, c, tool)])), rows.map(([, , c]) => [c, 1]));
});
test('a command on many lines with no word of a push or a delete does not start its gate', { skip }, async () => {
  const some = ['ls', 'ls -la\ngit status\n\tgit log', 'cd x\r\nnode a.js', 'echo a \\\n  b'], stub = path.join(dir, 'started'); fs.mkdirSync(stub, { recursive: true });
  for (const gate of ['push', 'delete']) {
    fs.writeFileSync(path.join(stub, `${gate}-gate.js`), "require('fs').writeFileSync(process.env.CONSONANCE_DATA, 'x');");
    const started = async (c) => { const data = path.join(home, 'started-' + (++calls)); await call(gate, c, { broken: 'started', data }); return fs.existsSync(data); };
    assert.deepStrictEqual(await Promise.all([...some, NEXT[gate === 'push' ? 0 : 1][2]].map(started)), [...some.map(() => false), true], gate);
  }
});
test('a commit message or a heredoc on many lines that speaks of a push or a delete goes, and leaves no row', { skip }, async () => {
  const some = ORDINARY.filter((c) => /\n/.test(c));
  for (const gate of ['push', 'delete']) {
    assert.deepStrictEqual(await all(gate, some, { about: SPEAKS }), want(some, 'goes'), gate);
    assert.deepStrictEqual(await Promise.all(some.filter((c) => c.startsWith('cat')).map((c) => seen(gate, c, 'Bash'))), [0], gate);
  }
});
test('the registered command arrives in bash as it was written', { skip }, () => {
  for (const gate of ['push', 'delete']) {   // on the way from Windows a pair of backslashes becomes one, unless a double quote follows it
    const sent = 'printf %s "$BASH_EXECUTION_STRING"; exit 0\n' + rows[gate].command;
    assert.strictEqual(spawnSync(BASH, ['-c', sent], { encoding: 'utf8', windowsHide: true }).stdout, sent);
  }
});

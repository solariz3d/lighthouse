// delete-gate.test.js - node --test consonance/hooks/delete-gate.test.js   (D248, G2; under the heavy-run lock, --test-concurrency=1)
//
// Real junctions, in temp dirs only (fs.symlinkSync with type 'junction': no admin rights needed on Windows). The hook is run as it is installed. It never
// deletes anything; every test also checks the junction's TARGET is untouched.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const HOOK = path.join(__dirname, 'delete-gate.js');
const G = require('./delete-gate.js');
// D287: OS_TMP is the machine's REAL temp dir (js-suite hands each file a redirected TEMP and passes the real one as CONSONANCE_OS_TMP), ON PURPOSE (the MSYS /tmp/... row below needs the folder where Git Bash maps /tmp); still removed at exit.
const OS_TMP = process.env.CONSONANCE_OS_TMP || os.tmpdir();
const tmp = (p) => require('../tools/scratch.js').mkdtemp(p, OS_TMP);
// D454 (B, from E's stranger run): ENV-ONLY for the /tmp/... form. Git Bash maps /tmp from the ACCOUNT's profile, not from %TEMP%; in a real account
// (and under js-suite, which passes the real one as CONSONANCE_OS_TMP) the two agree. A contained run that moves TEMP off the profile separates
// them, and then the /tmp form names a different folder. Said, not failed; the /c/... form still runs everywhere.
const GIT_BASH_TMP = (() => { if (process.platform !== 'win32') return null; const r = spawnSync('cygpath', ['-w', '/tmp'], { encoding: 'utf8' }); return r.status === 0 && r.stdout.trim() ? r.stdout.trim() : null; })();
const TMP_APART = (() => { try { return GIT_BASH_TMP && fs.realpathSync(GIT_BASH_TMP).toLowerCase() !== fs.realpathSync(OS_TMP).toLowerCase() && `needs a set-up account: Git Bash maps /tmp to ${GIT_BASH_TMP}, not to this run's temp dir ${OS_TMP}; they agree in a real account, and a run that moves TEMP off the profile separates them`; } catch (_) { return false; } })();
/** A tree to delete with a junction inside it, pointing at a precious directory outside it. */
function tree({ link = true } = {}) {
  const root = tmp('dg-'), wt = path.join(root, 'worktree'), precious = path.join(root, 'precious');
  fs.mkdirSync(path.join(wt, 'src'), { recursive: true }); fs.writeFileSync(path.join(wt, 'src', 'a.js'), 'x');
  fs.mkdirSync(precious); fs.writeFileSync(path.join(precious, 'keep.txt'), 'irreplaceable');
  if (link) fs.symlinkSync(precious, path.join(wt, 'reads'), 'junction');
  return { root, wt, precious, link: path.join(wt, 'reads') };
}
function runHook(payload, dataDir) {
  const r = spawnSync(process.execPath, [HOOK], { input: typeof payload === 'string' ? payload : JSON.stringify(payload), encoding: 'utf8', env: { ...process.env, CONSONANCE_DATA: dataDir, CONSONANCE_DREAM: '' } });
  const out = r.stdout.trim(); let j = null; try { j = out ? JSON.parse(out) : null; } catch (_) { /* not JSON */ }
  return { code: r.status, out, deny: !!(j && j.hookSpecificOutput && j.hookSpecificOutput.permissionDecision === 'deny'), reason: j && j.hookSpecificOutput && j.hookSpecificOutput.permissionDecisionReason };
}
const cmd = (command, cwd, tool = 'Bash') => ({ tool_name: tool, tool_input: { command }, cwd, session_id: 'test' });

test('RED: every packet form of a recursive delete of a tree holding a junction is refused, naming the junction and where it points', () => {
  const t = tree(), data = tmp('dgd-');
  for (const [c, tool] of [[`git worktree remove --force "${t.wt}"`, 'Bash'], [`rm -rf "${t.wt}"`, 'Bash'], [`rm -r ${t.wt.replace(/\\/g, '/')}`, 'Bash'],
    [`Remove-Item -Recurse -Force "${t.wt}"`, 'PowerShell'], [`Remove-Item -LiteralPath "${t.wt}" -Recurse`, 'PowerShell'], [`rm -Recurse "${t.wt}"`, 'PowerShell'], [`ri -rec "${t.wt}"`, 'PowerShell']]) {
    const r = runHook(cmd(c, t.root, tool), data);
    assert.equal(r.deny, true, `${c}\n${r.out}`); assert.ok(r.reason.includes(t.link), `names the junction: ${r.reason}`); assert.ok(r.reason.includes('precious'), 'and where it points');
  }
  assert.equal(fs.readFileSync(path.join(t.precious, 'keep.txt'), 'utf8'), 'irreplaceable', 'the hook deletes nothing');
});
test('RED: a relative target is read from the cwd, and from `git -C <dir>`; a wildcard is checked at its parent', () => {
  const t = tree(), data = tmp('dgd-');
  assert.equal(runHook(cmd('rm -rf worktree', t.root), data).deny, true);
  assert.equal(runHook(cmd(`git -C "${t.root}" worktree remove worktree`, os.tmpdir()), data).deny, true);
  assert.equal(runHook(cmd(`rm -rf "${t.wt}"/*`, t.root), data).deny, true);
});
test('RED: the Bash tool\'s MSYS paths are read as Git Bash means them: /c/Users/... and /tmp/... (the push gate\'s live failure, 2026-10-06)', { skip: process.platform !== 'win32' && 'MSYS paths are a Windows matter' }, (tc) => {
  const t = tree(), data = tmp('dgd-');
  const msys = t.wt.replace(/^([A-Za-z]):/, (_, d) => `/${d.toLowerCase()}`).replace(/\\/g, '/');
  assert.equal(runHook(cmd(`rm -rf ${msys}`, os.homedir()), data).deny, true, 'the /c/... form');
  if (TMP_APART) return tc.skip(TMP_APART);
  const viaTmp = '/tmp/' + path.relative(fs.realpathSync(OS_TMP), fs.realpathSync(t.wt)).replace(/\\/g, '/');
  assert.equal(runHook(cmd(`git worktree remove ${viaTmp}`, os.homedir()), data).deny, true, 'the /tmp/... form');
});
test('RED: an environment variable in the target is expanded ($env:NAME, ${NAME}, $NAME) (found live: "$env:TEMP\\x" was read as a literal path)', () => {
  const t = tree(), data = tmp('dgd-');
  const r = spawnSync(process.execPath, [HOOK], { input: JSON.stringify(cmd(`Remove-Item -Recurse -Force "$env:E_GATE_ROOT\\${path.basename(t.wt)}"`, os.homedir(), 'PowerShell')), encoding: 'utf8', env: { ...process.env, CONSONANCE_DATA: data, E_GATE_ROOT: t.root } });
  assert.match(r.stdout, /"permissionDecision":"deny"/, r.stdout);
  process.env.E_GATE_ROOT = t.root;
  try { for (const form of ['$env:E_GATE_ROOT', '${E_GATE_ROOT}', '$E_GATE_ROOT']) assert.equal(G.expandEnv(`${form}/worktree`), `${t.root}/worktree`, form); }
  finally { delete process.env.E_GATE_ROOT; }
  assert.equal(G.expandEnv('$NO_SUCH_VAR_E_GATE/x'), '$NO_SUCH_VAR_E_GATE/x', 'an unknown variable stays as written');
});
// ── the fix lap, from A's look (exo_memory/handback/p-gates-A_2026-10-06.md) ──
test('RED (A F1): a relative target after `cd <dir> &&` is read against the cd, not the session cwd', () => {
  const t = tree(), data = tmp('dgd-'), elsewhere = tmp('dge-');
  assert.equal(runHook(cmd(`cd "${t.root}" && rm -rf worktree`, elsewhere), data).deny, true, 'bash cd');
  assert.equal(runHook(cmd(`Set-Location "${t.root}"; Remove-Item -Recurse worktree`, elsewhere, 'PowerShell'), data).deny, true, 'PowerShell Set-Location');
  fs.mkdirSync(path.join(elsewhere, 'worktree'));   // the false-positive side: a same-named, link-free dir in the session cwd must not be what is read
  const clean = tree({ link: false });
  assert.equal(runHook(cmd(`cd "${clean.root}" && rm -rf worktree`, t.root), data).out, '', 'the cd\'s worktree (clean) is checked, not the session cwd\'s (linked)');
});
test('pass (A F2): a wildcard checks the entries it MATCHES, not the whole folder', () => {
  const t = tree(), data = tmp('dgd-');
  fs.writeFileSync(path.join(t.wt, 'a.log'), 'x'); fs.writeFileSync(path.join(t.wt, 'b.log'), 'y');
  assert.equal(runHook(cmd(`rm -rf "${t.wt}"/*.log`, t.root), data).out, '', '*.log matches two files; the junction "reads" is not matched');
  assert.equal(runHook(cmd(`rm -rf "${t.wt}"/rea*`, t.root), data).deny, true, 'a glob that matches the junction is refused');
  assert.equal(runHook(cmd(`rm -rf "${t.wt}"/*`, t.root), data).deny, true, '* matches everything, the junction included');
});
test('pass (A F3): a heredoc BODY is text being written, not a command', () => {
  const t = tree(), data = tmp('dgd-');
  assert.equal(runHook(cmd(`cat > clean.sh <<'EOF'\nrm -rf "${t.wt}"\nEOF\necho done`, t.root), data).out, '', 'bash heredoc');
  assert.equal(runHook(cmd(`@'\nRemove-Item -Recurse "${t.wt}"\n'@ | Set-Content clean.ps1`, t.root, 'PowerShell'), data).out, '', 'PowerShell here-string');
  assert.equal(runHook(cmd(`cat > a <<'EOF'\nx\nEOF\nrm -rf "${t.wt}"`, t.root), data).deny, true, 'a delete AFTER the heredoc is still a command');
});
// D752 gates2 (E's review): the gate does not trust quotes. A quoted string can be a search pattern or a `bash -c` / `pwsh -c` script, and PowerShell, Bash
// and a `#` comment pair quotes differently; reading quotes let real deletes through that the quote-blind split refused. So a delete spelled inside quotes is
// refused, as it was before D752: the cost is a grep whose pattern spells a delete of a tree holding a junction.
test('a delete spelled inside a quoted argument (a search pattern) is refused, as before D752: the gate cannot tell a pattern from a script', () => {
  const t = tree(), data = tmp('dgd-');
  for (const [c, tool] of [['grep -n "x; rm -rf worktree" notes.md', 'Bash'], ['grep -n "Remove\\|rm -rf worktree" notes.md', 'Bash'], ["grep -n 'a && rm -r worktree' notes.md", 'Bash'], ['grep "a\\" ; rm -rf worktree ; \\"" notes.md', 'Bash'],
    ["Select-String -Path notes.md -Pattern 'x; Remove-Item -Recurse worktree'", 'PowerShell'], ['Select-String -Path notes.md -Pattern "a`" ; Remove-Item -Recurse worktree ; `""', 'PowerShell']]) {
    const r = runHook(cmd(c, t.root, tool), data);
    assert.equal(r.deny, true, `${c}\n${r.out}`);
  }
});
test('RED (E, D752 review): a delete inside a -c string, after an apostrophe in text or a comment, or after a PowerShell path ending in \\" is refused', () => {
  const t = tree(), data = tmp('dgd-');
  for (const [c, tool] of [
    ['bash -c "cd .; rm -rf worktree"', 'Bash'], ["sh -c 'true && rm -rf worktree'", 'Bash'], ["bash -lc 'ls; rm -r worktree'", 'Bash'],
    ["echo start # don't\nrm -rf worktree\necho end # it's done", 'Bash'], ["echo it's\nrm -r worktree\necho that's", 'Bash'],
    ['Get-ChildItem "C:\\Temp\\"; Remove-Item -Recurse worktree; Test-Path "C:\\Users\\"', 'PowerShell'], ['Resolve-Path "D:\\x\\"; Remove-Item worktree -Recurse; "y\\"', 'PowerShell'],
    ["Write-Output a # don't\nRemove-Item -Recurse worktree\nWrite-Output b # it's done", 'PowerShell'],
    ['powershell -Command "Get-Date; Remove-Item -Recurse worktree"', 'PowerShell'], ['pwsh -c "Get-Location; Remove-Item worktree -Recurse -Force"', 'PowerShell']]) {
    const r = runHook(cmd(c, t.root, tool), data);
    assert.equal(r.deny, true, `${c}\n${r.out}`); assert.ok(r.reason.includes(t.link), `names the junction: ${r.reason}`);
  }
  assert.equal(fs.readFileSync(path.join(t.precious, 'keep.txt'), 'utf8'), 'irreplaceable', 'the hook deletes nothing');
});
test('RED (E, D752 review): a delete inside $( ) or backticks, in or out of double quotes, is refused, read from the cd before it', () => {
  const t = tree(), data = tmp('dgd-');
  for (const [c, tool] of [['echo "$(true; rm -rf worktree)"', 'Bash'], ['echo "`true; rm -rf worktree`"', 'Bash'], ['echo "$(rm -rf worktree)"', 'Bash'], ['x=`rm -rf worktree`', 'Bash'],
    ['Write-Output "$(Remove-Item -Recurse worktree)"', 'PowerShell'], ['cd precious && echo "$(rm -rf ../worktree)"', 'Bash']]) {
    const r = runHook(cmd(c, t.root, tool), data);
    assert.equal(r.deny, true, `${c}\n${r.out}`); assert.ok(r.reason.includes(t.link), `names the junction: ${r.reason}`);
  }
});
test('RED (R, D752 land2): a delete that opens a quoted -c / -Command string, single- or double-quoted, is refused', () => {
  const t = tree(), data = tmp('dgd-');
  for (const [c, tool] of [["powershell -NoProfile -Command 'Remove-Item -Recurse -Force worktree'", 'PowerShell'], ["powershell -Command 'Get-Date; Remove-Item -Recurse worktree'", 'PowerShell'],
    ["pwsh -c 'Remove-Item -Recurse worktree'", 'PowerShell'], ['pwsh -c "Remove-Item worktree -Recurse"', 'PowerShell'], ["bash -c 'rm -rf worktree'", 'Bash'], ['sh -c "rm -r worktree"', 'Bash']]) {
    const r = runHook(cmd(c, t.root, tool), data);
    assert.equal(r.deny, true, `${c}\n${r.out}`); assert.ok(r.reason.includes(t.link), `names the junction: ${r.reason}`);
  }
});
test('RED (base\'s older holes): a delete after a lone & (Bash background, PowerShell call) or inside { } is refused', () => {
  const t = tree(), data = tmp('dgd-');
  for (const [c, tool] of [['sleep 1 & rm -rf worktree', 'Bash'], ['{ rm -rf worktree; }', 'Bash'], ['& Remove-Item -Recurse worktree', 'PowerShell'],
    ['Invoke-Command -ScriptBlock {Remove-Item -Recurse worktree}', 'PowerShell']]) {
    const r = runHook(cmd(c, t.root, tool), data);
    assert.equal(r.deny, true, `${c}\n${r.out}`); assert.ok(r.reason.includes(t.link), `names the junction: ${r.reason}`);
  }
});
test('a delete inside a -c string whose target is a quoted path with a space is refused (only the quote-blind first reading reads that path whole)', () => {
  const root = tmp('dg-'), wt = path.join(root, 'work tree'), precious = path.join(root, 'precious');
  fs.mkdirSync(wt); fs.mkdirSync(precious); fs.writeFileSync(path.join(precious, 'keep.txt'), 'irreplaceable');
  fs.symlinkSync(precious, path.join(wt, 'reads'), 'junction');
  const data = tmp('dgd-');
  for (const [c, tool] of [['bash -c \'true; rm -rf "work tree"\'', 'Bash'], ['powershell -Command \'Get-Date; Remove-Item -Recurse "work tree"\'', 'PowerShell']]) {
    const r = runHook(cmd(c, root, tool), data);
    assert.equal(r.deny, true, `${c}\n${r.out}`); assert.ok(r.reason.includes(path.join(wt, 'reads')), `names the junction: ${r.reason}`);
  }
  assert.equal(fs.readFileSync(path.join(precious, 'keep.txt'), 'utf8'), 'irreplaceable');
});
// E's review2 row (home-row.test.cjs), lifted: the second reading cut `cd "<dir>"` to a bare cd, moved to HOME, and refused a clean `rm -rf *` for the
// home folder's junctions, telling the seat to rmdir them. Every Windows profile holds junctions, so a fixture home with one stands in for it.
test('RED (E, D752 review2): a delete inside a clean folder reached by a quoted cd is allowed, never refused for the home folder\'s junctions', () => {
  const root = tmp('dghr-'), home = path.join(root, 'home'), keep = path.join(root, 'keep'), clean = path.join(root, 'clean').replace(/\\/g, '/');
  for (const d of [home, keep, path.join(clean, 'build')]) fs.mkdirSync(d, { recursive: true });
  fs.symlinkSync(keep, path.join(home, 'Application Data'), 'junction');
  const env = { ...process.env, CONSONANCE_DATA: path.join(root, 'data'), CONSONANCE_DREAM: '', USERPROFILE: home, HOME: home };
  for (const [tool, c] of [['Bash', `cd "${clean}" && rm -rf *`], ['Bash', `cd "${clean}" && rm -rf .`], ['Bash', `cd '${clean}' && rm -rf ./*`], ['PowerShell', `Set-Location "${clean}"; Remove-Item -Recurse -Force *`],
    ['PowerShell', `Set-Location -Path "${clean}"; Remove-Item -Recurse -Force *`]]) {
    const r = spawnSync(process.execPath, [HOOK], { input: JSON.stringify(cmd(c, root, tool)), encoding: 'utf8', env, timeout: 20000 });
    assert.equal(/"permissionDecision"\s*:\s*"deny"/.test(r.stdout), false, `${c}\n${r.stdout}`);
  }
});
test('RED (O, home property): a `cd -` hidden in a -c string or $( ) never reads as home, so a home junction is not named for a delete it does not reach', () => {
  const root = tmp('dghr-'), home = path.join(root, 'home'), keep = path.join(root, 'keep'), cwd = path.join(root, 'cwd');
  fs.mkdirSync(path.join(home, 'wt'), { recursive: true }); fs.mkdirSync(keep); fs.mkdirSync(cwd);
  fs.symlinkSync(keep, path.join(home, 'wt', 'reads'), 'junction');
  const env = { ...process.env, CONSONANCE_DATA: path.join(root, 'data'), CONSONANCE_DREAM: '', USERPROFILE: home, HOME: home };
  for (const [tool, c] of [['PowerShell', "pwsh -c 'cd - ; rm -rf wt'"], ['Bash', 'bash -c "cd - ; rm -rf wt"'], ['Bash', 'echo "$(cd - ; rm -rf wt)"']]) {
    const r = spawnSync(process.execPath, [HOOK], { input: JSON.stringify(cmd(c, cwd, tool)), encoding: 'utf8', env, timeout: 20000 });
    assert.equal(/"permissionDecision"\s*:\s*"deny"/.test(r.stdout), false, `${c}\n${r.stdout}`);
  }
});
test('a bare cd still reads as home in both readings: a delete after it that reaches a home junction is refused', () => {
  const root = tmp('dghr-'), home = path.join(root, 'home'), keep = path.join(root, 'keep');
  fs.mkdirSync(path.join(home, 'wt'), { recursive: true }); fs.mkdirSync(keep);
  fs.symlinkSync(keep, path.join(home, 'wt', 'reads'), 'junction');
  const env = { ...process.env, CONSONANCE_DATA: path.join(root, 'data'), CONSONANCE_DREAM: '', USERPROFILE: home, HOME: home };
  for (const c of ['cd && rm -rf wt', 'cd && echo "$(rm -rf wt)"']) {
    const r = spawnSync(process.execPath, [HOOK], { input: JSON.stringify(cmd(c, root)), encoding: 'utf8', env, timeout: 20000 });
    assert.equal(/"permissionDecision"\s*:\s*"deny"/.test(r.stdout), true, `${c}\n${r.stdout}`);
  }
});
test('a target named in both readings of a command (as written, and with ( ) { } & quotes and backticks as breaks) is checked once', () => {
  const t = tree({ link: false });
  const d = G.decide('echo "(x)" && rm -rf worktree', t.root);
  assert.equal(d.decision, 'allow');
  assert.equal(d.checked.length, 1, JSON.stringify(d.checked));
});
test('RED (edge): a real delete AFTER a quoted segment holding ; | or && is still refused', () => {
  const t = tree(), data = tmp('dgd-');
  for (const [c, tool] of [['grep -n "a; b|c && d" notes.md && rm -rf worktree', 'Bash'], ["echo 'x; y' | rm -r worktree", 'Bash'], ['grep "a\\" ; b" notes.md; rm -rf worktree', 'Bash'], ["echo \\' ; rm -rf worktree ; echo \\'", 'Bash'],
    ["Select-String -Pattern 'a; b' notes.md; Remove-Item -Recurse worktree", 'PowerShell']]) {
    const r = runHook(cmd(c, t.root, tool), data);
    assert.equal(r.deny, true, `${c}\n${r.out}`); assert.ok(r.reason.includes(t.link), `names the junction: ${r.reason}`);
  }
});
test('fails CLOSED on a quote it cannot close: the command is split everywhere, as before, so a delete after the open quote is still refused', () => {
  const t = tree(), data = tmp('dgd-');
  assert.equal(runHook(cmd('echo "unterminated; rm -rf worktree', t.root), data).deny, true);
});
test('RED: the target itself being a junction is refused (a recursive delete of the link can empty what it points to)', () => {
  const t = tree(), data = tmp('dgd-');
  assert.equal(runHook(cmd(`Remove-Item -Recurse "${t.link}"`, t.root, 'PowerShell'), data).deny, true);
});
test('pass: the same deletes of a tree with no junction are allowed, silently', () => {
  const t = tree({ link: false }), data = tmp('dgd-');
  for (const c of [`rm -rf "${t.wt}"`, `git worktree remove "${t.wt}"`, `Remove-Item -Recurse -Force "${t.wt}"`]) assert.equal(runHook(cmd(c, t.root), data).out, '', c);
  assert.match(fs.readFileSync(path.join(data, G.LEDGER), 'utf8'), /"decision":"allow"/);
});
test('pass: removing the LINK itself without recursing is what the reason asks for, and is allowed', () => {
  const t = tree(), data = tmp('dgd-');
  for (const [c, tool] of [[`Remove-Item "${t.link}"`, 'PowerShell'], [`cmd /c rmdir "${t.link}"`, 'Bash'], [`rm "${t.link}"`, 'Bash']]) assert.equal(runHook(cmd(c, t.root, tool), data).out, '', c);
});
test('fails OPEN: a missing target, a malformed payload, another tool, a non-delete command: allowed with no output', () => {
  const data = tmp('dgd-');
  assert.equal(runHook(cmd('rm -rf /no/such/dir/anywhere', os.tmpdir()), data).out, '');
  assert.equal(runHook('{nope', data).out, '');
  assert.equal(runHook({ tool_name: 'Read', tool_input: { file_path: 'rm -rf x' } }, data).out, '');
  assert.equal(runHook(cmd('git status', os.tmpdir()), data).out, '');
});
test('the parser: recursive deletes are found, non-recursive ones are not', () => {
  const kinds = (c) => G.deleteTargets(c).map((x) => `${x.how}:${x.target}`);
  assert.deepEqual(kinds('rm -rf a b'), ['rm -r:a', 'rm -r:b']);
  assert.deepEqual(kinds('rm a.txt'), []);
  assert.deepEqual(kinds('Remove-Item x'), []);
  assert.deepEqual(kinds('Remove-Item -Path a,b -Recurse'), ['Remove-Item -Recurse:a', 'Remove-Item -Recurse:b']);
  assert.deepEqual(kinds('git worktree remove -f wt'), ['git worktree remove:wt']);
  assert.deepEqual(kinds('cd x && rm -fr y'), ['rm -r:y']);
  assert.deepEqual(G.words('rm -rf "C:/a b"/* \'q r\''), ['rm', '-rf', 'C:/a b/*', 'q r'], 'a quoted piece and the glob after it are ONE word');
});

// D273 devreds: portable-paths.js flagged the two literal `C:/Program Files...` cygpath fallbacks (REVIEW). They are now read from the variables Windows sets.
test('cygpath is looked for on PATH, then under this machine\'s own Program Files folders, never a drive letter written into the hook', () => {
  assert.deepEqual(G.cygpathCandidates({ ProgramFiles: 'D:\\Prog', 'ProgramFiles(x86)': 'D:\\Prog86' }),
    ['cygpath', 'D:\\Prog\\Git\\usr\\bin\\cygpath.exe', 'D:\\Prog86\\Git\\usr\\bin\\cygpath.exe'], 'a Program Files on another drive is found');
  assert.deepEqual(G.cygpathCandidates({ ProgramFiles: 'E:\\P', ProgramW6432: 'E:\\P' }), ['cygpath', 'E:\\P\\Git\\usr\\bin\\cygpath.exe'], 'the same folder named twice is looked in once');
  assert.deepEqual(G.cygpathCandidates({}), ['cygpath'], 'no variable set: PATH only, no invented drive');
  const here = G.cygpathCandidates();
  assert.strictEqual(here[0], 'cygpath', 'PATH first');
  if (process.platform === 'win32' && process.env.ProgramFiles) assert.ok(here.includes(path.win32.join(process.env.ProgramFiles, 'Git', 'usr', 'bin', 'cygpath.exe')), 'and this machine\'s own Program Files after it');
});

// D454 part 3 (pane E): the data dir by the app's rule (main.rs data_dir: data_dir from ~/.consonance.json when set, else %USERPROFILE%\.consonance).
// A new user who keeps the default Data folder saves data_dir "" and panes get no CONSONANCE_DATA, so this gate denied but kept no ledger: a refusal with no record.
test('APP RULE (D454): with CONSONANCE_DATA unset and data_dir empty, a delete through a junction is still refused and recorded under USERPROFILE/.consonance', () => {
  const h = require('../tools/scratch.js').mkdtemp('app-rule-home-'), def = path.join(h, '.consonance'); fs.mkdirSync(def); fs.writeFileSync(path.join(h, '.consonance.json'), JSON.stringify({ data_dir: '' }));
  const strangerEnv = (extra = {}) => { const e = { ...process.env, USERPROFILE: h, HOME: h, CONSONANCE_DREAM: '', ...extra }; delete e.CONSONANCE_DATA; return e; };
  const t = tree();
  const r = spawnSync(process.execPath, [HOOK], { input: JSON.stringify(cmd(`rm -rf "${t.wt}"`, t.root)), encoding: 'utf8', env: strangerEnv() });
  const j = r.stdout.trim() ? JSON.parse(r.stdout) : null;
  assert.equal(r.status, 0); assert.equal(j && j.hookSpecificOutput.permissionDecision, 'deny', r.stdout);
  const lp = path.join(def, G.LEDGER);
  assert.ok(fs.existsSync(lp) && fs.readFileSync(lp, 'utf8').includes('"decision":"deny"'), 'the deny is recorded under the default data dir');
  assert.equal(fs.readFileSync(path.join(t.precious, 'keep.txt'), 'utf8'), 'irreplaceable', 'the hook deletes nothing');
});

// ---- L363 part C (D714): a HAND-TYPED recursive delete of a held folder is refused (exo_memory/third_place/plan_sealed_scratch_2026-12-13.md
// §6: today's loss came through a hand pass, not a tool). The hold is scratch.js's LAP.json; holdOf() decides. No junction is in these trees,
// so a refusal here is the hold's alone.
const scratchJs = require('../tools/scratch.js');
/** A lap tree with a file inside: { root, lap, deep }. */
function lapTree() {
  const root = tmp('dgh-'), lap = path.join(root, 'e-d693'), deep = path.join(lap, 'p4', 'run1', 'before');
  fs.mkdirSync(deep, { recursive: true }); fs.writeFileSync(path.join(deep, 'race.ini'), 'x');
  return { root, lap, deep };
}

test('RED (L363): a recursive delete of a HELD folder is refused, in every packet form, naming the reason and the LAP.json', () => {
  const t = lapTree(), data = tmp('dgd-');
  scratchJs.hold(t.lap, 'restore read NOT THE SAME');
  for (const [c, tool] of [[`rm -rf "${t.lap}"`, 'Bash'], [`Remove-Item -Recurse -Force "${t.lap}"`, 'PowerShell'], [`git worktree remove "${t.lap}"`, 'Bash']]) {
    const r = runHook(cmd(c, t.root, tool), data);
    assert.equal(r.deny, true, `${c}\n${r.out}`);
    assert.ok(r.reason.includes('restore read NOT THE SAME'), 'names the reason: ' + r.reason);
    assert.ok(r.reason.includes(path.join(t.lap, 'LAP.json')), 'names the LAP.json');
  }
  assert.equal(fs.existsSync(path.join(t.deep, 'race.ini')), true, 'the hook deletes nothing');
});

test('RED (L363): a held PARENT refuses the delete of a folder inside it', () => {
  const t = lapTree(), data = tmp('dgd-');
  scratchJs.hold(t.lap, 'the whole lap is evidence');
  const r = runHook(cmd(`rm -rf "${t.deep}"`, t.root), data);
  assert.equal(r.deny, true, r.out); assert.ok(r.reason.includes('the whole lap is evidence'));
});

test('RED (L363): a NESTED hold refuses the delete of the folder holding it', () => {
  const t = lapTree(), data = tmp('dgd-');
  scratchJs.hold(t.deep, 'the one kept snapshot');
  const r = runHook(cmd(`rm -rf "${t.root}"`, os.tmpdir()), data);
  assert.equal(r.deny, true, r.out); assert.ok(r.reason.includes('the one kept snapshot'));
});

test('RED (L363): a LAP.json that is not valid fails CLOSED: the delete is refused and says the file is not valid', () => {
  const t = lapTree(), data = tmp('dgd-');
  fs.writeFileSync(path.join(t.deep, 'LAP.json'), '{ broken');
  const r = runHook(cmd(`rm -rf "${t.lap}"`, t.root), data);
  assert.equal(r.deny, true, r.out); assert.match(r.reason, /LAP\.json is not valid/);
});

test('pass (L363): a lap with no hold, and a held folder\'s unheld SIBLING, are deleted as before (allowed, no output); the refusal is recorded', () => {
  const t = lapTree(), data = tmp('dgd-');
  const free = scratchJs.lap('O', 'l999', { root: t.root }).dir;
  assert.equal(runHook(cmd(`rm -rf "${free}"`, t.root), data).out, '');
  const sib = path.join(t.lap, 'p5'); fs.mkdirSync(sib); scratchJs.hold(t.deep, 'kept');
  assert.equal(runHook(cmd(`rm -rf "${sib}"`, t.root), data).out, '');
  assert.equal(runHook(cmd(`rm -rf "${t.deep}"`, t.root), data).deny, true);
  const rows = fs.readFileSync(path.join(data, 'delete-gate.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);
  const denied = rows.filter((x) => x.decision === 'deny');
  assert.equal(denied.length, 1); assert.equal(denied[0].holds[0].why, 'kept'); assert.equal(denied[0].holds[0].target, t.deep);
});

test('pass (L369): a worktree holding picture data named lap.json (not a LAP.json) is removed as before; a real bad LAP.json beside it still refuses', () => {
  const t = lapTree(), data = tmp('dgd-');
  const ev = path.join(t.root, 'wt', 'exo_memory', 'handback', 'p-x_evidence'); fs.mkdirSync(ev, { recursive: true });
  fs.writeFileSync(path.join(ev, 'lap.json'), '{\n  "lead": "two moments from a drive",\n  "frames": []\n}\n');
  for (const [c, tool] of [[`git worktree remove "${path.join(t.root, 'wt')}"`, 'Bash'], [`Remove-Item -Recurse -Force "${path.join(t.root, 'wt')}"`, 'PowerShell']]) {
    const r = runHook(cmd(c, t.root, tool), data);
    assert.equal(r.out, '', c + '\n' + r.out);
  }
  fs.writeFileSync(path.join(t.deep, 'LAP.json'), JSON.stringify({ schema: 1, hold: 'yes' }));
  const r = runHook(cmd(`rm -rf "${t.lap}"`, t.root), data);
  assert.equal(r.deny, true, r.out); assert.match(r.reason, /hold is not a list/);
});

test('L363: a hold walk past its limit is UNFINISHED, allowed and recorded as such, as G2\'s own walk is (the gate fails open on its own limits)', () => {
  const t = lapTree();
  for (let i = 0; i < 6; i++) fs.mkdirSync(path.join(t.lap, 'd' + i));
  const d = G.decide(`rm -rf "${t.lap}"`, t.root, { holdCap: 2 });
  assert.equal(d.decision, 'allow-unfinished');
  assert.match(d.checked[0].holdUnfinished, /too large to check for holds/);
  assert.equal(G.decide(`rm -rf "${t.lap}"`, t.root).decision, 'allow', 'with the real limits the same tree finishes, unheld');
});

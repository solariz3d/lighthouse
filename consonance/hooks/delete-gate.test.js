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
// From E's review: the gate does not trust quotes. A quoted string can be a search pattern or a `bash -c` / `pwsh -c` script, and PowerShell, Bash
// and a `#` comment pair quotes differently; reading quotes let real deletes through that the quote-blind split refused. So a delete spelled inside quotes is
// refused, as the installed gate always did: the cost is a grep whose pattern spells a delete of a tree holding a junction.
test('a delete spelled inside a quoted argument (a search pattern) is refused, as the installed gate always did: the gate cannot tell a pattern from a script', () => {
  const t = tree(), data = tmp('dgd-');
  for (const [c, tool] of [['grep -n "x; rm -rf worktree" notes.md', 'Bash'], ['grep -n "Remove\\|rm -rf worktree" notes.md', 'Bash'], ["grep -n 'a && rm -r worktree' notes.md", 'Bash'], ['grep "a\\" ; rm -rf worktree ; \\"" notes.md', 'Bash'],
    ["Select-String -Path notes.md -Pattern 'x; Remove-Item -Recurse worktree'", 'PowerShell'], ['Select-String -Path notes.md -Pattern "a`" ; Remove-Item -Recurse worktree ; `""', 'PowerShell']]) {
    const r = runHook(cmd(c, t.root, tool), data);
    assert.equal(r.deny, true, `${c}\n${r.out}`);
  }
});
test('RED (E): a delete inside a -c string, after an apostrophe in text or a comment, or after a PowerShell path ending in \\" is refused', () => {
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
test('RED (E): a delete inside $( ) or backticks, in or out of double quotes, is refused, read from the cd before it', () => {
  const t = tree(), data = tmp('dgd-');
  for (const [c, tool] of [['echo "$(true; rm -rf worktree)"', 'Bash'], ['echo "`true; rm -rf worktree`"', 'Bash'], ['echo "$(rm -rf worktree)"', 'Bash'], ['x=`rm -rf worktree`', 'Bash'],
    ['Write-Output "$(Remove-Item -Recurse worktree)"', 'PowerShell'], ['cd precious && echo "$(rm -rf ../worktree)"', 'Bash']]) {
    const r = runHook(cmd(c, t.root, tool), data);
    assert.equal(r.deny, true, `${c}\n${r.out}`); assert.ok(r.reason.includes(t.link), `names the junction: ${r.reason}`);
  }
});
test('RED (R): a delete that opens a quoted -c / -Command string, single- or double-quoted, is refused', () => {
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
// E's row from the second review, lifted: the second reading cut `cd "<dir>"` to a bare cd, moved to HOME, and refused a clean `rm -rf *` for the
// home folder's junctions, telling the seat to rmdir them. Every Windows profile holds junctions, so a fixture home with one stands in for it.
test('RED (E): a delete inside a clean folder reached by a quoted cd is allowed, never refused for the home folder\'s junctions', () => {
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
// The second reading reads each command's words WHOLE. It used to cut a word at every quote, brace and bracket and keep what stood before the cut, so a
// target or a cd argument written partly quoted named the folder above it. E's red row (a target quoted only in its last part) is lifted here with its
// guard; the rows after it ask the same of each other kind of word.
/** A fixture home holding a junction, as every Windows profile does, and the hook's answer with it as the home folder. */
function homeFixture() {
  const root = tmp('dgpr-'), home = path.join(root, 'home'), keep = path.join(root, 'keep');
  fs.mkdirSync(home); fs.mkdirSync(keep); fs.writeFileSync(path.join(keep, 'k.txt'), 'irreplaceable');
  fs.symlinkSync(keep, path.join(home, 'Application Data'), 'junction');
  // The gate's decision, asked in this process with the fixture's home (and any other variable given) in place of this machine's: one row asks many
  // commands, and a hook start for each is most of a row's time. The hook's own start, input, output and record have their rows above.
  const ask = (c, cwd, tool = 'Bash', extra = {}) => {
    const set = { USERPROFILE: home, HOME: home, ...extra }, old = {};
    for (const k of Object.keys(set)) { old[k] = process.env[k]; process.env[k] = set[k]; }
    try {
      const d = G.decide(c, cwd), reason = d.decision !== 'deny' ? '' : [d.holds && d.holds.length ? G.holdReasonOf(d.holds) : null, d.hits && d.hits.length ? G.reasonOf(d.hits) : null].filter(Boolean).join('\n\n');
      return { deny: d.decision === 'deny', reason, out: reason };
    } finally { for (const k of Object.keys(set)) { if (old[k] === undefined) delete process.env[k]; else process.env[k] = old[k]; } }
  };
  return { root, home, keep, ask };
}
test('RED (E): a delete of one folder under home, quoted only in its last part, is not refused for the home folder\'s junctions', () => {
  const f = homeFixture(); fs.mkdirSync(path.join(f.home, 'a b', 'build'), { recursive: true });
  for (const [tool, c] of [['Bash', 'rm -rf ~/"a b"'], ['Bash', "rm -rf ~/'a b'"], ['Bash', 'rm -rf $HOME/"a b"'], ['PowerShell', 'Remove-Item -Recurse -Force ~/"a b"']]) {
    const r = f.ask(c, f.root, tool); assert.equal(r.deny, false, `${c}\n${r.out}`);
  }
});
test('the same delete is still refused when the quoted folder itself holds a junction, and names that junction only', () => {
  const f = homeFixture(), link = path.join(f.home, 'a b', 'reads'); fs.mkdirSync(path.join(f.home, 'a b')); fs.symlinkSync(f.keep, link, 'junction');
  for (const [tool, c] of [['Bash', 'rm -rf ~/"a b"'], ['PowerShell', 'Remove-Item -Recurse -Force ~/"a b"'], ['Bash', 'bash -c \'rm -rf ~/"a b"\'']]) {
    const r = f.ask(c, f.root, tool);
    assert.equal(r.deny, true, `${c}\n${r.out}`); assert.ok(r.reason.includes(link), r.reason); assert.ok(!r.reason.includes('Application Data'), `names a junction the delete does not reach: ${r.reason}`);
  }
});
test('RED: a partly quoted target of any kind (after -Path, in a list, of git worktree remove, inside a -c string) never names the folder above it', () => {
  const f = homeFixture(), cwd = path.join(f.root, 'cwd'); fs.mkdirSync(path.join(cwd, 'a b', 'build'), { recursive: true }); fs.mkdirSync(path.join(f.home, 'a b'));
  fs.symlinkSync(f.keep, path.join(cwd, 'links'), 'junction');
  const abs = cwd.replace(/\\/g, '/');
  for (const [tool, c] of [['Bash', 'rm -rf ./"a b"'], ['Bash', `rm -rf ${abs}/"a b"`], ['Bash', `rm -rf ${abs}/'a b'/build`], ['PowerShell', 'Remove-Item -Recurse -Path ./"a b"'],
    ['PowerShell', 'Remove-Item -Recurse ./"a b",./"a b"/build'], ['Bash', 'git worktree remove ./"a b"'], ['Bash', `git -C ${abs}/"a b" worktree remove build`],
    ['Bash', 'bash -c \'rm -rf ~/"a b"\''], ['PowerShell', 'pwsh -c "Remove-Item -Recurse ./\'a b\'"'], ['Bash', 'echo "$(rm -rf ./\'a b\')"'], ['Bash', 'bash -c \'rm -rf ./\'"a b" links']]) {
    const r = f.ask(c, cwd, tool); assert.equal(r.deny, false, `${c}\n${r.out}`);
  }
});
test('RED: a target holding { } ( ) or backticks is read as written, never cut to the folder its first part names', () => {
  const f = homeFixture(), cwd = path.join(f.root, 'cwd'); fs.mkdirSync(path.join(cwd, 'x'), { recursive: true }); fs.symlinkSync(f.keep, path.join(cwd, 'links'), 'junction');
  for (const [tool, c] of [['Bash', 'rm -rf ./{x,y}'], ['Bash', 'rm -rf ~/{x,y}'], ['Bash', 'rm -rf ./`basename x`'], ['Bash', 'rm -rf ./$(basename x)'], ['Bash', 'rm -rf ./build-$(cat links)'], ['PowerShell', 'Remove-Item -Recurse ./(old)'],
    ['Bash', 'bash -c "rm -rf ./{x,y}"'], ['Bash', 'cd ./$(basename x) && rm -rf .']]) {
    const r = f.ask(c, cwd, tool); assert.equal(r.deny, false, `${c}\n${r.out}`);
  }
});
test('RED: a delete inside a -c string, $( ) or { } whose target is quoted there is refused, naming the junction in that target', () => {
  const f = homeFixture(), wt = path.join(f.root, 'work tree'), link = path.join(wt, 'reads'); fs.mkdirSync(wt); fs.symlinkSync(f.keep, link, 'junction');
  for (const [tool, c] of [['PowerShell', 'pwsh -c "Remove-Item -Recurse \'work tree\'"'], ['PowerShell', 'powershell -Command "Remove-Item -Recurse -Force -Path \'work tree\'"'], ['Bash', 'bash -c \'rm -rf "work tree"\''],
    ['Bash', 'echo "$(rm -rf \'work tree\')"'], ['PowerShell', '& { Remove-Item -Recurse "work tree" }'], ['Bash', 'bash -c "git worktree remove \'work tree\'"']]) {
    const r = f.ask(c, f.root, tool);
    assert.equal(r.deny, true, `${c}\n${r.out}`); assert.ok(r.reason.includes(link), r.reason);
  }
  assert.equal(fs.readFileSync(path.join(f.keep, 'k.txt'), 'utf8'), 'irreplaceable', 'the hook deletes nothing');
});
test('a command\'s own closing quote, backtick or & ends it, whatever follows on the line: the delete before it is still refused', () => {
  const t = tree(), data = tmp('dgd-');
  for (const [c, tool] of [["bash -c 'rm -rf worktree' 'arg one'", 'Bash'], ['sh -c "rm -r worktree" "x y"', 'Bash'], ['echo "`rm -rf worktree`" "`date`"', 'Bash'], ["bash -c 'rm -rf worktree'>out.log", 'Bash'],
    ['rm -rf worktree& echo done', 'Bash'], ["pwsh -c 'Remove-Item -Recurse worktree' -WorkingDirectory 'C:\\zz no such'", 'PowerShell']]) {
    const r = runHook(cmd(c, t.root, tool), data);
    assert.equal(r.deny, true, `${c}\n${r.out}`); assert.ok(r.reason.includes(t.link), `names the junction: ${r.reason}`);
  }
});
test('RED (E): a quoted cd inside ( ), { } or a -c string moves the delete after it: the junction it reaches is refused', () => {
  const f = homeFixture(), cwd = path.join(f.root, 'cwd'), link = path.join(f.root, 'wt', 'reads'); fs.mkdirSync(cwd); fs.mkdirSync(path.join(f.root, 'wt')); fs.symlinkSync(f.keep, link, 'junction');
  for (const [tool, c] of [['Bash', '(cd "../wt" && rm -rf .)'], ['Bash', '{ cd "../wt"; rm -rf .; }'], ['Bash', 'bash -c "cd \'../wt\' && rm -rf ."'],
    ['PowerShell', 'pwsh -c "Set-Location \'../wt\'; Remove-Item -Recurse -Force ."'], ['Bash', 'echo "$(cd ../"wt" && rm -rf .)"']]) {
    const r = f.ask(c, cwd, tool);
    assert.equal(r.deny, true, `${c}\n${r.out}`); assert.ok(r.reason.includes(link), r.reason);
  }
});
test('RED (E): a quoted cd inside ( ), { } or a -c string into a clean folder is followed: the session folder\'s own junction is not named', () => {
  const f = homeFixture(), cwd = path.join(f.root, 'cwd'); fs.mkdirSync(path.join(cwd, 'clean2', 'build'), { recursive: true }); fs.symlinkSync(f.keep, path.join(cwd, 'links'), 'junction');
  for (const [tool, c] of [['Bash', '(cd "clean2" && rm -rf .)'], ['Bash', 'echo "$(cd "clean2" && rm -rf .)"'], ['Bash', 'bash -c "cd \'clean2\' && rm -rf build"'], ['Bash', '{ cd "clean2"; rm -rf build; }'],
    ['PowerShell', 'pwsh -c "Set-Location -Path \'clean2\'; Remove-Item -Recurse build"']]) {
    const r = f.ask(c, cwd, tool); assert.equal(r.deny, false, `${c}\n${r.out}`);
  }
});
test('RED: an escaped quote inside a -c string does not cut a target or a cd argument: the folder named is the one checked', () => {
  const f = homeFixture(), wt = path.join(f.root, 'work tree'), link = path.join(wt, 'reads'); fs.mkdirSync(wt); fs.symlinkSync(f.keep, link, 'junction');
  const where = (c) => G.deleteTargets(c, f.root).map((t) => path.resolve(t.base, t.target));
  for (const c of ['bash -c "rm -rf \\"work tree\\""', 'pwsh -c "Remove-Item -Recurse `"work tree`""', 'bash -c "cd \\"work tree\\" && rm -rf reads"', 'bash -c "rm -rf ./\\"work tree\\"/reads"']) {
    const w = where(c);
    assert.ok(w.some((p) => p === wt || p === link), `${c}\n${JSON.stringify(w)}`); assert.ok(w.every((p) => p.startsWith(f.root + path.sep)), `a target above the fixture: ${c}\n${JSON.stringify(w)}`);
  }
  assert.deepEqual(where('pwsh -c "Remove-Item -Recurse C:\\zz-no-such\\wt\\"'), ['C:\\zz-no-such\\wt'], 'a path ending in a backslash at the closing quote stays a target');
});
test('a bare cd that a quote or bracket closes moves nothing; a bare cd inside a -c string that ends its command still reads as home', () => {
  const f = homeFixture(), cwd = path.join(f.root, 'cwd'); fs.mkdirSync(path.join(cwd, 'wt'), { recursive: true }); fs.mkdirSync(path.join(f.home, 'wt')); fs.symlinkSync(f.keep, path.join(f.home, 'wt', 'reads'), 'junction');
  for (const c of ['echo "cd"; rm -rf wt', 'echo "cd " ; rm -rf wt', 'echo \'cd \' && rm -rf *', '( cd ) ; rm -rf wt', 'echo "$(cd )" ; rm -rf wt']) { const r = f.ask(c, cwd); assert.equal(r.deny, false, `${c}\n${r.out}`); }
  for (const c of ['bash -c "cd; rm -rf wt"', '(cd && rm -rf wt)']) { const r = f.ask(c, cwd); assert.equal(r.deny, true, `${c}\n${r.out}`); }
});
test('RED: a cd inside ( ), $( ), backticks or a quoted string moves nothing once that closes: the delete after it is read in the session\'s folder', () => {
  const f = homeFixture(), cwd = path.join(f.root, 'cwd'), sib = path.join(f.root, 'sib');
  for (const d of [path.join(cwd, 'node_modules'), path.join(cwd, 'dist'), path.join(sib, 'node_modules'), path.join(sib, 'dist'), path.join(f.home, 'dist')]) fs.mkdirSync(d, { recursive: true });
  for (const d of [path.join(sib, 'node_modules', 'pkg'), path.join(sib, 'dist', 'ln'), path.join(f.home, 'dist', 'ln')]) fs.symlinkSync(f.keep, d, 'junction');
  for (const [c, tool] of [['(cd ../sib && npm run build) && rm -rf node_modules', 'Bash'], ['ROOT=$(cd ../sib && pwd); rm -rf dist', 'Bash'], ["bash -c 'cd ../sib && npm test'; rm -rf dist", 'Bash'],
    ['OLD=`cd ../sib && pwd`; rm -rf dist', 'Bash'], ['(cd; ls); rm -rf dist', 'Bash'], ['(cd "$HOME" && ls); rm -rf dist', 'Bash'], ['echo "$(cd "../sib" && pwd)"; rm -rf dist', 'Bash'],
    ['grep -rn "cd ../sib" . ; rm -rf dist', 'Bash'], ['grep -nE "cd|pushd" run.sh; rm -rf dist', 'Bash'], ['grep -n "cd \\|pushd" run.sh; rm -rf dist', 'Bash'], ['(make; cd ../sib); rm -rf dist', 'Bash'], ['git commit -m "run (cd ../sib) first"; rm -rf dist', 'Bash'], ['# (cd ../sib)\nrm -rf dist', 'Bash'],
    ['Write-Host "cd ~ to start"; Remove-Item dist -Recurse -Force', 'PowerShell'], ["pwsh -c 'cd ..\\sib; ls'; Remove-Item node_modules -Recurse", 'PowerShell']]) {
    const r = f.ask(c, cwd, tool); assert.equal(r.deny, false, `${c}\n${r.reason}`);
  }
});
test('RED: a delete in ( ) or a -c string, after an earlier ( ) or $( ) that held a cd, is read in the session\'s folder and refused for the junction there', () => {
  const f = homeFixture(), cwd = path.join(f.root, 'cwd'), link = path.join(cwd, 'wt', 'reads');
  fs.mkdirSync(path.join(cwd, 'clean'), { recursive: true }); fs.mkdirSync(path.join(cwd, 'wt')); fs.symlinkSync(f.keep, link, 'junction');
  for (const c of ['(cd clean && ls); (rm -rf wt)', '(cd "clean" && ls); (rm -rf wt)', '(ls; cd clean); (rm -rf wt)', "x=$(cd clean && pwd); bash -c 'rm -rf wt'"]) {
    const r = f.ask(c, cwd); assert.equal(r.deny, true, c); assert.ok(r.reason.includes(link), r.reason);
  }
});
test('a cd inside { } stays in force after the brace, as it does in both shells: the delete after it is refused for the junction it reaches', () => {
  const f = homeFixture(), cwd = path.join(f.root, 'cwd'), link = path.join(f.root, 'sib', 'dist', 'ln');
  fs.mkdirSync(path.join(cwd, 'dist'), { recursive: true }); fs.mkdirSync(path.dirname(link), { recursive: true }); fs.symlinkSync(f.keep, link, 'junction');
  for (const [c, tool] of [['{ cd ../sib; }; rm -rf dist', 'Bash'], ['& { Set-Location ..\\sib }; Remove-Item -Recurse dist', 'PowerShell']]) {
    const r = f.ask(c, cwd, tool); assert.equal(r.deny, true, c); assert.ok(r.reason.includes(link), r.reason);
  }
});
test('RED: `cd -` in the second reading goes back to the folder before the last cd, in the open and inside ( )', () => {
  const f = homeFixture(), cwd = path.join(f.root, 'cwd'), sub = path.join(cwd, 'sub'), link = path.join(sub, 'node_modules', 'pkg');
  fs.mkdirSync(path.join(cwd, 'node_modules'), { recursive: true }); fs.mkdirSync(path.join(sub, 'node_modules'), { recursive: true }); fs.symlinkSync(f.keep, link, 'junction');
  const open = f.ask('cd sub && npm test && cd - && rm -rf node_modules', cwd); assert.equal(open.deny, false, open.reason);
  const inner = f.ask('(cd .. && make && cd - && rm -rf sub/node_modules)', cwd); assert.equal(inner.deny, true); assert.ok(inner.reason.includes(link), inner.reason);
});
test('RED: a variable the command sets itself is not read from the environment, though Windows holds one of that name in another case', () => {
  const f = homeFixture(), cwd = path.join(f.root, 'cwd'), temp = path.join(f.root, 'temp'), link = path.join(temp, 'other', 'ln'), env = { TMP: temp, TEMP: temp };
  fs.mkdirSync(cwd); fs.mkdirSync(path.dirname(link), { recursive: true }); fs.symlinkSync(f.keep, link, 'junction');
  for (const [c, tool] of [['tmp=$(mktemp -d); trap \'rm -rf "$tmp"\' EXIT; cp x "$tmp"', 'Bash'], ['cleanup() { rm -rf "$tmp"; }; tmp=$(mktemp -d); cleanup', 'Bash'], ['tmp=$(mktemp -d); rm -rf "$tmp"', 'Bash'],
    ['$tmp = Join-Path $env:TEMP "probe"; try { mkdir $tmp } finally { Remove-Item -Recurse -Force $tmp }', 'PowerShell']]) {
    const r = f.ask(c, cwd, tool, env); assert.equal(r.deny, false, `${c}\n${r.reason}`);
  }
  for (const [c, tool] of [['rm -rf "$TMP"', 'Bash'], ['tmp=x; rm -rf "$TMP"', 'Bash'], ['$tmp = 1; Remove-Item -Recurse "$env:TEMP"', 'PowerShell']]) {
    const r = f.ask(c, cwd, tool, env); assert.equal(r.deny, true, c); assert.ok(r.reason.includes(link), r.reason);
  }
});
test('RED: `-Path a, b` names a and b, never the session folder: an empty list item is no target', () => {
  const f = homeFixture(), cwd = path.join(f.root, 'cwd'), link = path.join(cwd, 'b2', 'reads');
  for (const d of ['a', 'b', 'b2']) fs.mkdirSync(path.join(cwd, d), { recursive: true });
  fs.symlinkSync(f.keep, path.join(cwd, 'links'), 'junction'); fs.symlinkSync(f.keep, link, 'junction');
  for (const c of ['Remove-Item -Recurse -Force -Path a, b', 'if (Test-Path a) { Remove-Item -Recurse -Force -Path a, b }', 'try { Remove-Item -LiteralPath "a", "b" -Recurse } catch { Write-Warning $_ }']) {
    const r = f.ask(c, cwd, 'PowerShell'); assert.equal(r.deny, false, `${c}\n${r.reason}`);
  }
  const r = f.ask('if (Test-Path a) { Remove-Item -Recurse -Path a, b2 }', cwd, 'PowerShell'); assert.equal(r.deny, true); assert.ok(r.reason.includes(link) && !r.reason.includes(path.join(cwd, 'links')), r.reason);
});
test('RED: a quoted string after ssh, docker, podman or kubectl runs elsewhere: it is not checked against this machine\'s folders, and reading goes on after it', () => {
  const f = homeFixture(), cwd = path.join(f.root, 'cwd'), link = path.join(cwd, 'app', 'ln');
  fs.mkdirSync(path.join(cwd, 'app'), { recursive: true }); fs.symlinkSync(f.keep, link, 'junction'); fs.mkdirSync(path.join(f.home, 'dproj')); fs.symlinkSync(f.keep, path.join(f.home, 'dproj', 'ln'), 'junction');
  for (const c of ["docker exec web sh -c 'rm -rf app'", "ssh host 'rm -rf ~/dproj'", 'ssh host "rm -rf ~/*"', 'kubectl exec pod -- sh -c "rm -rf app"', "podman exec web sh -c 'rm -rf app'"]) {
    const r = f.ask(c, cwd); assert.equal(r.deny, false, `${c}\n${r.reason}`);
  }
  for (const c of ["ssh host 'ls'; (rm -rf app)", "bash -c 'rm -rf app'", "ssh host 'uptime' && bash -c 'rm -rf app'"]) {
    const r = f.ask(c, cwd); assert.equal(r.deny, true, c); assert.ok(r.reason.includes(link), r.reason);
  }
});
test('RED: ${NAME} in a target inside ( ) or a -c string is read whole and expanded; the ? of ${NAME:?} is the shell\'s guard, not a wildcard', () => {
  const f = homeFixture(), cwd = path.join(f.root, 'cwd'), link = path.join(f.home, 'hw', 'reads');
  fs.mkdirSync(cwd); fs.symlinkSync(f.keep, path.join(cwd, 'links'), 'junction'); fs.mkdirSync(path.join(f.home, 'hw')); fs.symlinkSync(f.keep, link, 'junction');
  for (const c of ['(rm -rf ${HOME}/hw)', "bash -c 'rm -rf ${HOME}/hw'", 'x=$(rm -rf ${HOME}/hw)']) {
    const r = f.ask(c, cwd); assert.equal(r.deny, true, c); assert.ok(r.reason.includes(link), r.reason);
  }
  for (const c of ['(rm -rf "${OUT:?}"/*)', 'cleanup() { rm -rf "${OUT:?}"/*; }; cleanup', 'rm -rf "${OUT:?}"/*', '(rm -rf "${OUT:?}/tmp")']) {
    const r = f.ask(c, cwd); assert.equal(r.deny, false, `${c}\n${r.reason}`);
  }
});
test('RED: an escaped & or ), or a PowerShell backtick, inside a word does not cut it: the folder above is never named', () => {
  const f = homeFixture(), cwd = path.join(f.root, 'cwd');
  for (const d of ['routes', 'R']) { fs.mkdirSync(path.join(cwd, d), { recursive: true }); fs.symlinkSync(f.keep, path.join(cwd, d, 'ln'), 'junction'); }
  for (const [c, tool] of [['Remove-Item -Recurse -Force .\\routes\\`$id', 'PowerShell'], ['Remove-Item -Recurse ~\\`$old', 'PowerShell'], ['rm -rf R\\&D', 'Bash'], ['rm -rf ~/\\&old', 'Bash'], ['rm -rf R\\)x', 'Bash']]) {
    const r = f.ask(c, cwd, tool); assert.equal(r.deny, false, `${c}\n${r.reason}`);
  }
});
test('RED: an escaped character in a search pattern, or the \\ that ends a continued line, is never read as the drive\'s root; a continued line\'s targets are read', () => {
  const t = (c) => G.deleteTargets(c, 'C:\\zz-no-such').map((x) => x.target);
  for (const c of ['grep -n "rm -rf \\|Remove-Item" run.sh', 'grep -rn "rm -rf \\." hooks', 'grep -n "rm -rf \\*" run.sh']) assert.deepEqual(t(c), [], c);
  assert.deepEqual(t('bash -c "rm -rf \\\n  build"'), ['build']);
  assert.deepEqual(t('(rm -rf \\\n  build \\\n  dist)'), ['build', 'dist']);
  assert.ok(t('rm -rf \\\n  build dist').includes('build'), 'the open form: its targets are read too');
});
test('RED: two quoted names after .\\ in a PowerShell list are two targets, not one escaped string', () => {
  assert.deepEqual(G.deleteTargets('Remove-Item -Recurse .\\"clean dir", .\\"clean wt"', 'C:\\zz-no-such').map((x) => x.target), ['.\\clean dir', '.\\clean wt']);
});
test('RED: a target with [ in it and a wildcard does not stop the gate: a delete beside it is still refused', () => {
  const t = tree(), data = tmp('dgd-');
  for (const c of ["rm -rf 'logs[1'* worktree", 'rm -rf worktree; bash -c "rm -rf \'logs[1\'*"']) {
    const r = runHook(cmd(c, t.root), data); assert.equal(r.deny, true, `${c}\n${r.out}`); assert.ok(r.reason.includes(t.link), r.reason);
  }
});
test('RED: a command whose name is quoted is still read where it starts: & "Remove-Item" in PowerShell, "rm" inside a -c string', () => {
  const t = tree(), data = tmp('dgd-');
  for (const [c, tool] of [['& "Remove-Item" -Recurse worktree', 'PowerShell'], ["bash -c '\"rm\" -rf worktree'", 'Bash']]) {
    const r = runHook(cmd(c, t.root, tool), data); assert.equal(r.deny, true, `${c}\n${r.out}`); assert.ok(r.reason.includes(t.link), r.reason);
  }
});
test('a line of 100,000 characters is read without a long wait: an ordinary one in full, one built to be slow up to the limit on what the second reading reads', () => {
  const json = '{' + Array.from({ length: 6000 }, (_, i) => `"k${i}":"v${i}"`).join(',') + ',"del":"x"}';
  let t0 = Date.now();
  assert.deepEqual(G.deleteTargets(`curl -s -d '${json}' http://localhost:1/x && rm -rf wt`, os.tmpdir()).map((t) => t.target), ['wt'], 'the delete after the long text is found');
  assert.ok(Date.now() - t0 < 2000, `an ordinary long line took ${Date.now() - t0} ms`);
  t0 = Date.now();
  const found = G.deleteTargets('echo ' + '"rm -r a"'.repeat(11000) + ' && rm -rf wt', os.tmpdir()).map((t) => t.target);
  assert.ok(Date.now() - t0 < 5000, `a line built to be slow took ${Date.now() - t0} ms`);
  assert.ok(found.includes('wt'), 'what the first reading finds stands when the second runs out of time');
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

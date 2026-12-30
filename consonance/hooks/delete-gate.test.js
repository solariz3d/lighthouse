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
test('nothing to gate: a missing target, a malformed payload, another tool, a non-delete command: allowed with no output', () => {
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

test('a hold walk past its limit is refused, saying the tree was not looked at whole', () => {
  const t = lapTree();
  for (let i = 0; i < 6; i++) fs.mkdirSync(path.join(t.lap, 'd' + i));
  const d = G.decide(`rm -rf "${t.lap}"`, t.root, { holdCap: 2 });
  assert.equal(d.decision, 'deny-unfinished');
  assert.match(d.checked[0].holdUnfinished, /too large to check for holds/);
  assert.equal(G.decide(`rm -rf "${t.lap}"`, t.root).decision, 'allow', 'with the real limits the same tree finishes, unheld');
});

// Three faults of the flat reading, each shown here before its fix.
test('a PowerShell list written with a space after the comma names its own items, not the folder the command runs in', () => {
  const t = tree(), data = tmp('dgd-');
  for (const d of ['a', 'b']) fs.mkdirSync(path.join(t.root, d));
  const kinds = (c) => G.deleteTargets(c, t.root).map((x) => x.target);
  assert.deepEqual(kinds('Remove-Item -Recurse -Path a, b'), ['a', 'b']);
  assert.deepEqual(kinds('Remove-Item -Recurse -LiteralPath a,'), ['a']);
  assert.equal(runHook(cmd('Remove-Item -Recurse -Path a, b', t.root, 'PowerShell'), data).out, '', 'two clean folders beside a junction-holding tree are deleted without a refusal');
  assert.equal(runHook(cmd('Remove-Item -Recurse -Path a, worktree', t.root, 'PowerShell'), data).deny, true, 'a list that does name the tree is still refused');
});
test('Remove-Item -r is a recursive delete: PowerShell reads -r and -re as -Recurse', () => {
  const t = tree(), data = tmp('dgd-');
  for (const c of ['Remove-Item -r worktree', 'Remove-Item worktree -r -Force', 'ri -re worktree', 'rd -R worktree', 'rmdir worktree -r']) {
    const r = runHook(cmd(c, t.root, 'PowerShell'), data);
    assert.equal(r.deny, true, c); assert.ok(r.reason.includes(t.link), `${c} names the junction`);
  }
  const kinds = (c) => G.deleteTargets(c).map((x) => `${x.how}:${x.target}`);
  assert.deepEqual(kinds('Remove-Item -rf x'), [], '-rf is no parameter of Remove-Item');
  assert.deepEqual(kinds('Remove-Item -Force x'), [], 'and a delete without it is still not recursive');
});
test('a target whose wildcard is no valid pattern does not let the whole command through', () => {
  const t = tree(), data = tmp('dgd-');
  for (const c of ['rm -rf worktree "x["*', 'rm -rf logs/[z-a]* worktree', 'rm -rf "x["* && rm -rf worktree']) {
    const r = runHook(cmd(c, t.root), data);
    assert.equal(r.deny, true, c); assert.ok(r.reason.includes(t.link), `${c} names the junction`);
  }
  fs.mkdirSync(path.join(t.root, 'x[1')); fs.mkdirSync(path.join(t.root, 'x[2')); fs.symlinkSync(t.precious, path.join(t.root, 'x[2', 'ln'), 'junction');
  assert.deepEqual(G.expandTarget('x[*', t.root).map((p) => path.basename(p)).sort(), ['x[1', 'x[2'], 'a bracket that opens no class is read as itself');
  assert.equal(runHook(cmd('rm -rf "x["*', t.root), data).deny, true, 'and what it matches is checked');
  fs.mkdirSync(path.join(t.root, '[z-a]q')); fs.symlinkSync(t.precious, path.join(t.root, '[z-a]q', 'ln'), 'junction');
  assert.deepEqual(G.expandTarget('[z-a]*', t.root), [], 'a class with its range the wrong way round matches nothing, as in Bash');
  assert.equal(runHook(cmd('rm -rf [z-a]*', t.root), data).out, '', 'so a folder that only looks like the pattern is not a target');
  assert.ok(!fs.readFileSync(path.join(data, G.LEDGER), 'utf8').includes('"decision":"error"'), 'no decision was lost to an error');
});

// ── a delete it cannot check is refused ──
test('git worktree remove is seen after an option of git that takes its value as the next word', () => {
  const t = tree(), data = tmp('dgd-');
  for (const c of [`git -c core.longpaths=true worktree remove "${t.wt}"`, `git --git-dir .git worktree remove --force "${t.wt}"`, `git -c a=b -C "${t.root}" worktree remove worktree`]) assert.equal(runHook(cmd(c, t.root), data).deny, true, c);
});
test('a tree it cannot walk to the end is refused, naming it', () => {
  const t = tree({ link: false }); for (let i = 0; i < 6; i++) fs.mkdirSync(path.join(t.wt, 'd' + i));
  const d = G.decide(`rm -rf "${t.wt}"`, t.root, { walkMax: 2 });
  assert.equal(d.decision, 'deny-unfinished'); assert.match(G.unfinishedReasonOf(d.checked), /worktree/);
  assert.equal(G.decide(`rm -rf "${t.wt}"`, t.root).decision, 'allow', 'within the real limits the same tree is allowed');
});
test('an error of its own on a delete is refused, saying the gate failed; on a command that deletes nothing it is not', () => {
  const data = tmp('dgd-'), r = runHook({ ...cmd('rm -rf build'), cwd: 7 }, data);
  assert.equal(r.deny, true, r.out); assert.match(r.reason, /the gate itself failed/);
  assert.equal(runHook({ ...cmd('echo rm'), cwd: 7 }, data).out, '');
});
test('with no scratch.js beside it, holds cannot be asked: a delete of something that is there is refused, one of nothing is not', () => {
  const dir = tmp('dg-alone-'), alone = path.join(dir, 'hooks', 'delete-gate.js'); fs.mkdirSync(path.dirname(alone)); fs.copyFileSync(HOOK, alone);
  const t = tree({ link: false }), ask = (command) => spawnSync(process.execPath, [alone], { input: JSON.stringify(cmd(command, t.root)), encoding: 'utf8', env: { ...process.env, CONSONANCE_DATA: tmp('dgd-'), CONSONANCE_DREAM: '' } }).stdout;
  assert.match(ask('rm -rf worktree'), /"deny".*scratch\.js/); assert.equal(ask('rm -rf not-there'), '');
});

test('deleteTargets: a line is joined to the next only where its shell joins it, so no command is hidden behind one that ends in the other shell\'s sign', () => {
  const n = (command, tool) => G.deleteTargets(command, os.tmpdir(), tool).length;
  for (const c of ['rm \\\n -rf x', 'echo a \\\\\nrm -rf x', 'x=`date`\nrm -rf x', '# a note \\\nrm -rf x', "cat <<'EOF'\na \\\nEOF\nrm -rf x", 'echo "a # b" && rm \\\n -rf x']) assert.strictEqual(n(c, 'Bash'), 1, 'Bash: ' + JSON.stringify(c));
  for (const c of ['Remove-Item `\n -Recurse x', 'Remove-Item `\r\n -Recurse x', 'cd C:\\x\\\nRemove-Item -Recurse x', 'cd C:\\x\\\r\nRemove-Item -Recurse x', 'echo a\rRemove-Item -Recurse x', '# a note `\nRemove-Item -Recurse x']) assert.strictEqual(n(c, 'PowerShell'), 1, 'PowerShell: ' + JSON.stringify(c));
  assert.strictEqual(n('echo rm \\\n -rf x', 'Bash'), 0);
});

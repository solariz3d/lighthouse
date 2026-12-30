// push-gate.test.js - node --test consonance/hooks/push-gate.test.js   (D248, G1; under the heavy-run lock, --test-concurrency=1)
//
// Real git, in temp dirs only: a bare "origin", a clone, commits, a real push to the bare repo to set the upstream. The hook is run as it is installed (a child
// process reading the payload on stdin). Fake secrets are built at runtime by concatenation (this repo is public), and every test checks the secret never
// reaches the deny reason or the ledger.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const HOOK = path.join(__dirname, 'push-gate.js');
const G = require('./push-gate.js');
const FAKE_VCK = ['vck', 'a1B2c3D4e5F6g7H8i9J0k1L2'].join('_');
const FAKE_SKANT = ['sk', 'ant', 'api03', 'Zx9Yw8Vu7Ts6Rq5Po4Nm3Lk2'].join('-');

// D287: OS_TMP is the machine's REAL temp dir (js-suite hands each file a redirected TEMP and passes the real one as CONSONANCE_OS_TMP), ON PURPOSE (the MSYS /tmp/... row needs the folder where Git Bash maps /tmp); still removed at exit.
const OS_TMP = process.env.CONSONANCE_OS_TMP || os.tmpdir();
const tmp = (p) => require('../tools/scratch.js').mkdtemp(p, OS_TMP);
// D454 (B, from E's stranger run): ENV-ONLY for the /tmp/... form, as in delete-gate.test.js. Git Bash maps /tmp from the ACCOUNT's profile, not
// from %TEMP%; in a real account (and under js-suite) the two agree, and a contained run that moves TEMP off the profile separates them.
const GIT_BASH_TMP = (() => { if (process.platform !== 'win32') return null; const r = spawnSync('cygpath', ['-w', '/tmp'], { encoding: 'utf8' }); return r.status === 0 && r.stdout.trim() ? r.stdout.trim() : null; })();
const TMP_APART = (() => { try { return GIT_BASH_TMP && fs.realpathSync(GIT_BASH_TMP).toLowerCase() !== fs.realpathSync(OS_TMP).toLowerCase() && `needs a set-up account: Git Bash maps /tmp to ${GIT_BASH_TMP}, not to this run's temp dir ${OS_TMP}; they agree in a real account, and a run that moves TEMP off the profile separates them`; } catch (_) { return false; } })();
const git = (cwd, ...args) => { const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'init.defaultBranch=main', '-c', 'core.autocrlf=false', ...args], { cwd, encoding: 'utf8' }); assert.equal(r.status, 0, `git ${args.join(' ')}: ${r.stderr}`); return r.stdout; };
/** A bare origin, a clone with one pushed commit (so @{upstream} exists and origin/HEAD is set). */
function repo() {
  const root = tmp('pg-'), origin = path.join(root, 'origin.git'), work = path.join(root, 'work');
  git(root, 'init', '--bare', '-q', origin);
  git(root, 'clone', '-q', origin, work);
  fs.writeFileSync(path.join(work, 'README.md'), 'hello\n'); git(work, 'add', 'README.md'); git(work, 'commit', '-q', '-m', 'first'); git(work, 'push', '-q', '-u', 'origin', 'HEAD:main');
  git(work, 'remote', 'set-head', 'origin', 'main');
  return { root, work };
}
function runHook(payload, dataDir) {
  const r = spawnSync(process.execPath, [HOOK], { input: typeof payload === 'string' ? payload : JSON.stringify(payload), encoding: 'utf8', env: { ...process.env, CONSONANCE_DATA: dataDir, CONSONANCE_DREAM: '' } });
  const out = r.stdout.trim(); let j = null; try { j = out ? JSON.parse(out) : null; } catch (_) { /* not JSON */ }
  const ledgerPath = path.join(dataDir, G.LEDGER), ledger = fs.existsSync(ledgerPath) ? fs.readFileSync(ledgerPath, 'utf8') : '';
  return { code: r.status, out, deny: j && j.hookSpecificOutput && j.hookSpecificOutput.permissionDecision === 'deny', reason: j && j.hookSpecificOutput && j.hookSpecificOutput.permissionDecisionReason, ledger };
}
const push = (cwd, command = 'git push') => ({ tool_name: 'Bash', tool_input: { command }, cwd, session_id: 'test' });

test('RED: a push whose diff ADDS a line with a key is refused, naming the file and line and the kind, never the secret', () => {
  const { work } = repo(), data = tmp('pgd-');
  fs.writeFileSync(path.join(work, 'config.txt'), `a = 1\nkey = ${FAKE_VCK}\n`); git(work, 'add', 'config.txt'); git(work, 'commit', '-q', '-m', 'oops');
  const r = runHook(push(work), data);
  assert.equal(r.code, 0); assert.equal(r.deny, true, r.out);
  assert.match(r.reason, /config\.txt:2/); assert.match(r.reason, /gateway key \(vck_\)/);
  assert.ok(!r.reason.includes(FAKE_VCK), 'the deny reason never carries the secret');
  assert.ok(r.ledger.includes('"decision":"deny"') && !r.ledger.includes(FAKE_VCK), 'the ledger records the deny and never the secret');
});
test('RED: every packet shape is caught (sk-ant-, ghp_, AKIA, a private-key header), each by its kind', () => {
  const { work } = repo(), data = tmp('pgd-');
  const ghp = ['ghp', 'A'.repeat(36)].join('_'), akia = ['AKIA', 'ABCDEFGHIJKLMNOP'].join(''), pk = ['-----BEGIN', 'RSA PRIVATE KEY-----'].join(' ');
  fs.writeFileSync(path.join(work, 'many.txt'), [FAKE_SKANT, ghp, akia, pk].join('\n') + '\n'); git(work, 'add', 'many.txt'); git(work, 'commit', '-q', '-m', 'many');
  const r = runHook(push(work), data);
  assert.equal(r.deny, true);
  for (const [n, kind] of [[1, 'sk-ant-'], [2, 'ghp_'], [3, 'AKIA'], [4, 'private key header']]) assert.ok(r.reason.includes(`many.txt:${n}`) && r.reason.includes(kind), `line ${n}: ${kind}\n${r.reason}`);
  for (const s of [FAKE_SKANT, ghp, akia]) assert.ok(!r.reason.includes(s) && !r.ledger.includes(s));
});
test('pass: a clean push is allowed, silently (no output), and logged as allow', () => {
  const { work } = repo(), data = tmp('pgd-');
  fs.writeFileSync(path.join(work, 'ok.txt'), 'the word vck_ in prose is not a key\n'); git(work, 'add', 'ok.txt'); git(work, 'commit', '-q', '-m', 'clean');
  const r = runHook(push(work), data);
  assert.equal(r.code, 0); assert.equal(r.out, ''); assert.match(r.ledger, /"decision":"allow"/);
});
test('pass: a key the push REMOVES is leaving, not arriving: allowed', () => {
  const { work } = repo(), data = tmp('pgd-');
  fs.writeFileSync(path.join(work, 'k.txt'), `${FAKE_VCK}\n`); git(work, 'add', 'k.txt'); git(work, 'commit', '-q', '-m', 'add'); git(work, 'push', '-q');
  fs.writeFileSync(path.join(work, 'k.txt'), 'gone\n'); git(work, 'add', 'k.txt'); git(work, 'commit', '-q', '-m', 'remove');
  assert.equal(runHook(push(work), data).out, '');
});
test('RED, no upstream: a new branch is scanned from its merge base with origin\'s default branch', () => {
  const { work } = repo(), data = tmp('pgd-');
  git(work, 'checkout', '-q', '-b', 'topic'); fs.writeFileSync(path.join(work, 't.txt'), `${FAKE_VCK}\n`); git(work, 'add', 't.txt'); git(work, 'commit', '-q', '-m', 'topic');
  const r = runHook(push(work, 'git push -u origin topic'), data);
  assert.equal(r.deny, true, r.out); assert.match(r.reason, /t\.txt:1/); assert.match(r.reason, /every commit origin does not have/);   // fix lap: scanned as every commit the remote lacks (was: the merge base)
});
test('RED: `git -C <repo> push` from another directory scans that repo; a push after && in a chain is seen', () => {
  const { root, work } = repo(), data = tmp('pgd-');
  fs.writeFileSync(path.join(work, 'c.txt'), `${FAKE_VCK}\n`); git(work, 'add', 'c.txt'); git(work, 'commit', '-q', '-m', 'c');
  assert.equal(runHook(push(root, `git -C "${work}" push`), data).deny, true);
  assert.equal(runHook(push(work, 'git status && git push origin HEAD'), data).deny, true);
});
// Found LIVE on 2026-10-06, the first push after install: `git -C /tmp/x push` from the Bash tool was read as C:\tmp\x ("not a git repo") and the gate failed
// open. A native hook must convert Git Bash's MSYS paths itself.
const msysDrive = (p) => p.replace(/^([A-Za-z]):/, (_, d) => `/${d.toLowerCase()}`).replace(/\\/g, '/');
test('RED: the Bash tool\'s MSYS paths are read as Git Bash means them: /c/Users/... and /tmp/...', { skip: process.platform !== 'win32' && 'MSYS paths are a Windows matter' }, (tc) => {
  const { root, work } = repo(), data = tmp('pgd-');
  fs.writeFileSync(path.join(work, 'm.txt'), `${FAKE_VCK}\n`); git(work, 'add', 'm.txt'); git(work, 'commit', '-q', '-m', 'm');
  assert.equal(runHook(push(os.homedir(), `git -C ${msysDrive(work)} push`), data).deny, true, 'the /c/... form');
  if (TMP_APART) return tc.skip(TMP_APART);
  const viaTmp = '/tmp/' + path.relative(fs.realpathSync(OS_TMP), fs.realpathSync(work)).replace(/\\/g, '/');
  assert.equal(G.nativePath(viaTmp).toLowerCase().replace(/\\/g, '/'), fs.realpathSync(work).toLowerCase().replace(/\\/g, '/'), `cygpath maps ${viaTmp}`);
  assert.equal(runHook(push(root, `git -C ${viaTmp} push`), data).deny, true, 'the /tmp/... form');
  assert.equal(G.nativePath('C:/already/native'), 'C:/already/native');
});
// ── the fix lap, from A's look (exo_memory/handback/p-gates-A_2026-10-06.md) ──
test('RED (A H3): a key ADDED in one unpushed commit and REMOVED in the next is in the pushed history: refused, naming the commit', () => {
  const { work } = repo(), data = tmp('pgd-');
  fs.writeFileSync(path.join(work, 'h.txt'), `k = ${FAKE_VCK}\n`); git(work, 'add', 'h.txt'); git(work, 'commit', '-q', '-m', 'add');
  const added = git(work, 'rev-parse', '--short', 'HEAD').trim();
  fs.writeFileSync(path.join(work, 'h.txt'), 'k = gone\n'); git(work, 'add', 'h.txt'); git(work, 'commit', '-q', '-m', 'remove');
  const r = runHook(push(work), data);
  assert.equal(r.deny, true, 'the net diff is clean but the history is not'); assert.match(r.reason, /h\.txt:1/); assert.ok(r.reason.includes(added), `names the commit ${added}`);
  assert.ok(!r.reason.includes(FAKE_VCK) && !r.ledger.includes(FAKE_VCK));
});
test('RED (A H1): the FIRST push to an EMPTY remote scans the whole history', () => {
  const root = tmp('pg1-'), work = path.join(root, 'w'), data = tmp('pgd-');
  git(root, 'init', '--bare', '-q', path.join(root, 'empty.git')); fs.mkdirSync(work); git(work, 'init', '-q'); git(work, 'remote', 'add', 'origin', path.join(root, 'empty.git'));
  fs.writeFileSync(path.join(work, '.env'), `KEY=${FAKE_VCK}\n`); git(work, 'add', '.env'); git(work, 'commit', '-q', '-m', 'first');
  const r = runHook(push(work, 'git push -u origin main'), data);
  assert.equal(r.deny, true, r.out); assert.match(r.reason, /\.env:1/);
});
test('RED (A H2): a remote NOT called origin, no upstream: what it lacks is scanned', () => {
  const { root, work } = repo(), data = tmp('pgd-');
  git(root, 'init', '--bare', '-q', path.join(root, 'other.git')); git(work, 'remote', 'add', 'backup', path.join(root, 'other.git'));
  git(work, 'checkout', '-q', '-b', 'side'); fs.writeFileSync(path.join(work, 's.txt'), `${FAKE_VCK}\n`); git(work, 'add', 's.txt'); git(work, 'commit', '-q', '-m', 's');
  git(work, 'update-ref', '-d', 'refs/remotes/origin/HEAD'); git(work, 'update-ref', '-d', 'refs/remotes/origin/main');   // nothing on origin either: the old gate found no base
  const r = runHook(push(work, 'git push backup side'), data);
  assert.equal(r.deny, true, r.out); assert.match(r.reason, /s\.txt:1/);
});
test('RED (A §4): `cd <repo> && git push` from a session in ANOTHER directory scans the cd\'s repo', () => {
  const { work } = repo(), data = tmp('pgd-'), elsewhere = tmp('pge-');
  fs.writeFileSync(path.join(work, 'cd.txt'), `${FAKE_VCK}\n`); git(work, 'add', 'cd.txt'); git(work, 'commit', '-q', '-m', 'cd');
  assert.equal(runHook(push(elsewhere, `cd "${work}" && git push`), data).deny, true, 'bash cd');
  assert.equal(runHook({ ...push(elsewhere, `Set-Location "${work}"; git push`), tool_name: 'PowerShell' }, data).deny, true, 'PowerShell Set-Location');
  assert.equal(runHook(push(path.dirname(work), `cd ${path.basename(work)} && git push`), data).deny, true, 'a relative cd');
});
test('pass: a heredoc that only MENTIONS git push is not a push', () => {
  const { work } = repo(), data = tmp('pgd-');
  fs.writeFileSync(path.join(work, 'x.txt'), `${FAKE_VCK}\n`); git(work, 'add', 'x.txt'); git(work, 'commit', '-q', '-m', 'x');
  assert.equal(runHook(push(work, "cat > notes.md <<'EOF'\nthen git push\nEOF"), data).out, '', 'the heredoc body is text, not a command');
});
// D745 (O): a search whose QUOTED pattern spells a push was read as one. The segments were split at | ; && || and newlines inside quotes, so
// `grep -n "Push\|git push" x.md` gave a segment `git push" x.md`, a push to a remote named x.md; with no refs for it the scan was the whole
// history, git log passed its timeout, and the gate refused a grep (fail closed, as built). The split now honours quotes.
test('pass (D745): a read command whose quoted pattern spells a push is not a push (grep, rg, git log, git grep, a commit message)', () => {
  for (const c of [String.raw`grep -n "Push\|git push" x.md`, 'grep -nE "fetch|git push" x.md', 'grep -n "a && git push" f', 'rg "x; git push origin main" .',
    'git log --grep="b|git push" --oneline', "git grep -n 'a;git push'", "git log -S 'x || git push' --oneline", 'git commit -m "one\ngit push later"',
    String.raw`echo "a\" ; git push"`, 'Write-Output "a`" ; git push"']) {   // an escaped quote inside a string does not close it (bash \", PowerShell `")
    assert.deepEqual(G.pushTargets(c, 'C:/x'), [], c);
  }
  const { work } = repo(), data = tmp('pgd-');
  fs.writeFileSync(path.join(work, 'x.txt'), `${FAKE_VCK}\n`); git(work, 'add', 'x.txt'); git(work, 'commit', '-q', '-m', 'x');
  assert.equal(runHook(push(work, String.raw`grep -n "Push\|git push" notes.md`), data).out, '', 'the hook passes the grep, silently');
  assert.ok(!fs.existsSync(path.join(data, G.LEDGER)), 'and writes no row: it was not a push');
});
test('FAILS CLOSED (D745): a real push beside a quoted pattern, after an escaped quote, or after a quote left open is still a push', () => {
  const one = (c) => G.pushTargets(c, 'C:/x').length;
  assert.equal(one('grep -c "git push" x.md && git push'), 1, 'a grep, then a real push');
  assert.equal(one(String.raw`echo \" && git push && echo \"`), 1, 'an escaped quote opens nothing (bash)');
  assert.equal(one(String.raw`echo \' ; git push ; echo \'`), 1, 'two escaped single quotes open nothing: read as a pair, they would hide the push');
  assert.equal(one(String.raw`echo "a\"" ; git push`), 1, 'an escaped quote inside a string does not close it');
  assert.equal(one('echo "a`"" ; git push'), 1, 'a PowerShell backtick escape inside a string');
  assert.equal(one("Write-Host 'it''s'; git push"), 1, "PowerShell's doubled single quote");
  assert.equal(one('echo "never closed && git push'), 1, 'a quote the reading cannot close: read as before, unquoted');
  const { work } = repo(), data = tmp('pgd-');
  fs.writeFileSync(path.join(work, 'k.txt'), `${FAKE_VCK}\n`); git(work, 'add', 'k.txt'); git(work, 'commit', '-q', '-m', 'k');
  assert.equal(runHook(push(work, 'grep -c "git push" k.txt && git push'), data).deny, true, 'the hook still refuses the push that follows the grep');
});
// AMENDED 2026-11-15 (P, D677, the chair's order of 13:43Z): this row read "fails OPEN: not a git repo …". The gate let pane O's push
// through UNSCANNED on that error; a push gate FAILS CLOSED. A push it cannot scan is now refused with the reason; what is not a push (a
// malformed payload, another tool) still passes, since there is nothing to gate.
test('FAILS CLOSED (RED FIRST): a push the gate cannot scan (not a git repo) is REFUSED, saying why; a malformed payload and another tool still pass', () => {
  const data = tmp('pgd-'), plain = tmp('pgp-');
  const r = runHook(push(plain), data);
  assert.ok(r.deny, 'a push from a directory that is not a repository is refused: ' + r.out);
  assert.match(r.reason, /could not scan this push \(not a git repo/);
  assert.match(r.reason, /a gate that cannot look does not pass it/);
  assert.match(fs.readFileSync(path.join(data, G.LEDGER), 'utf8'), /"decision":"deny-error"/, 'the ledger says the refusal was for an error');
  assert.equal(runHook('{not json', data).out, '', 'a malformed payload is not a push');
  assert.equal(runHook({ tool_name: 'Read', tool_input: { file_path: 'git push' } }, data).out, '', 'another tool is not a push');
  assert.ok(!fs.readFileSync(path.join(data, G.LEDGER), 'utf8').includes(FAKE_VCK));
});
test('FAILS CLOSED: a throw inside the gate on a push (a cwd that is not a path) refuses the push, saying the gate itself failed', () => {
  const data = tmp('pgd-');
  const r = runHook({ tool_name: 'Bash', tool_input: { command: 'git push' }, cwd: 42, session_id: 'test' }, data);
  assert.ok(r.deny, 'refused: ' + r.out);
  assert.match(r.reason, /could not scan this push \(the gate itself failed: /);
});
test('FAILS CLOSED: a git call that fails inside the scan (the remote-tracking refs unreadable) refuses the push, saying why', () => {
  const { work } = repo(), data = tmp('pgd-');
  fs.writeFileSync(path.join(work, 'notes.md'), 'x\n'); git(work, 'add', 'notes.md'); git(work, 'commit', '-q', '-m', 'notes');
  const r = runHook(push(work, 'git push origin no-such-branch-or-ref:main'), data);
  assert.ok(r.deny || r.out === '', 'a source that does not resolve falls back to HEAD and is scanned, or refused: never passed unscanned');
  // the gate's own error path, forced: a repository whose objects cannot be read
  const broken = tmp('pgb-'); git(broken, 'init', '-q'); fs.writeFileSync(path.join(broken, '.git', 'HEAD'), 'ref: refs/heads/main\n');
  fs.writeFileSync(path.join(broken, '.git', 'refs', 'heads', 'main'), '0123456789abcdef0123456789abcdef01234567\n');
  const b = runHook(push(broken), data);
  assert.ok(b.deny, 'a scan that cannot read the history is refused: ' + b.out);
  assert.match(b.reason, /could not scan this push \(git (log|rev-list) failed/);
});
test('a command that is not a push is ignored: no scan, no row', () => {
  const { work } = repo(), data = tmp('pgd-');
  assert.equal(runHook(push(work, 'git status'), data).out, '');
  assert.ok(!fs.existsSync(path.join(data, G.LEDGER)), 'no row for a command that is not a push');
  assert.deepEqual(G.pushTargets('git -C "C:/a b" push origin main', 'C:/x'), [{ dir: path.resolve('C:/a b'), remote: 'origin', src: 'main', deleting: false }]);
  assert.deepEqual(G.pushTargets('echo done; git -c core.x=1 push', 'C:/x'), [{ dir: path.resolve('C:/x'), remote: null, src: null, deleting: false }]);
  assert.deepEqual(G.pushTargets('git push backup +topic:main', 'C:/x').map((t) => [t.remote, t.src]), [['backup', 'topic']]);
  assert.equal(G.pushTargets('git push origin :old', 'C:/x')[0].deleting, true, 'a delete of a remote ref sends nothing of ours');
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
test('APP RULE (D454): with CONSONANCE_DATA unset and data_dir empty, a push with a key is still refused and the refusal is recorded under USERPROFILE/.consonance', () => {
  const h = require('../tools/scratch.js').mkdtemp('app-rule-home-'), def = path.join(h, '.consonance'); fs.mkdirSync(def); fs.writeFileSync(path.join(h, '.consonance.json'), JSON.stringify({ data_dir: '' }));
  const strangerEnv = (extra = {}) => { const e = { ...process.env, USERPROFILE: h, HOME: h, CONSONANCE_DREAM: '', ...extra }; delete e.CONSONANCE_DATA; return e; };
  const { work } = repo();
  fs.writeFileSync(path.join(work, 'config.txt'), `a = 1\nkey = ${FAKE_VCK}\n`); git(work, 'add', 'config.txt'); git(work, 'commit', '-q', '-m', 'oops');
  const r = spawnSync(process.execPath, [HOOK], { input: JSON.stringify(push(work)), encoding: 'utf8', env: strangerEnv() });
  const j = r.stdout.trim() ? JSON.parse(r.stdout) : null;
  assert.equal(r.status, 0); assert.equal(j && j.hookSpecificOutput.permissionDecision, 'deny', r.stdout);
  const lp = path.join(def, G.LEDGER), ledger = fs.existsSync(lp) ? fs.readFileSync(lp, 'utf8') : '';
  assert.ok(ledger.includes('"decision":"deny"'), 'the deny is recorded under the default data dir'); assert.ok(!ledger.includes(FAKE_VCK), 'and never the secret');
});

// ── Lap W ruling 6 (exo_memory/loop/plan_room_stretch_2026-11-13.md:96, the librarian at his word of 12:05): "From here no single file over 10 MB
// goes into this repository: the push gate refuses one, red first on the commit that carried it (3de92e53)." That commit carried an 85 MB encrypted
// transcript; it stays where it is (ruled), and the next one is refused before it leaves the machine. (Pane P, 2026-11-13.)
const MB10 = 10 * 1000 * 1000;
test('RED (ruling 6) on the recorded commit: the gate\'s range scan over 3de92e53 finds its one file over 10 MB, by path and size', { skip: spawnSync('git', ['-C', path.join(__dirname, '..', '..'), 'cat-file', '-e', '3de92e53^{commit}']).status !== 0 && 'this checkout does not carry 3de92e53' }, () => {
  const big = G.largeFiles(path.join(__dirname, '..', '..'), '3de92e53', ['3de92e53^']);
  assert.deepStrictEqual(big.map((b) => [b.file, b.bytes]), [['future_experiments/librarian_0c0c0c0b_2026-11-13_0650L.jsonl.gz.enc', 85189536]]);
});
test('RED (ruling 6): a push carrying a file over 10 MB is refused, naming the file and its size; the ledger records it', () => {
  const { work } = repo(), data = tmp('pgd-');
  fs.writeFileSync(path.join(work, 'big.bin'), Buffer.alloc(MB10 + 1, 7)); git(work, 'add', 'big.bin'); git(work, 'commit', '-q', '-m', 'big');
  const r = runHook(push(work), data);
  assert.equal(r.code, 0); assert.equal(r.deny, true, r.out);
  assert.match(r.reason, /big\.bin/); assert.match(r.reason, /10,000,001 bytes/); assert.match(r.reason, /over 10 MB/);
  assert.match(r.ledger, /"decision":"deny"/); assert.match(r.ledger, /"large":\[\{"file":"big\.bin","bytes":10000001/);
});
test('pass (ruling 6): exactly 10 MB is not over it; a big file the remote already has is not sent again, so it is not refused', () => {
  const { work } = repo(), data = tmp('pgd-');
  fs.writeFileSync(path.join(work, 'edge.bin'), Buffer.alloc(MB10, 7)); git(work, 'add', 'edge.bin'); git(work, 'commit', '-q', '-m', 'edge');
  assert.equal(runHook(push(work), data).out, '', 'exactly 10,000,000 bytes passes');
  // a file OVER the limit that the remote already holds (pushed past the gate, as 3de92e53 was): a later push does not send it again
  fs.writeFileSync(path.join(work, 'old-big.bin'), Buffer.alloc(MB10 + 1, 3)); git(work, 'add', 'old-big.bin'); git(work, 'commit', '-q', '-m', 'old big');
  git(work, 'push', '-q');
  fs.writeFileSync(path.join(work, 'small.txt'), 'x\n'); git(work, 'add', 'small.txt'); git(work, 'commit', '-q', '-m', 'small');
  assert.equal(runHook(push(work), data).out, '', 'the remote has old-big.bin already; only small.txt is sent');
});
test('RED (ruling 6): a key and a large file in one push are both named; the key refusal keeps its own text', () => {
  const { work } = repo(), data = tmp('pgd-');
  fs.writeFileSync(path.join(work, 'big.bin'), Buffer.alloc(MB10 + 5, 1)); fs.writeFileSync(path.join(work, 'k.txt'), `${FAKE_VCK}\n`);
  git(work, 'add', 'big.bin', 'k.txt'); git(work, 'commit', '-q', '-m', 'both');
  const r = runHook(push(work), data);
  assert.equal(r.deny, true);
  assert.match(r.reason, /push refused \(G1, credentials before a push\)/); assert.match(r.reason, /k\.txt:1/);
  assert.match(r.reason, /big\.bin/); assert.ok(!r.reason.includes(FAKE_VCK));
});

// ── Pushes the reading did not see. The first two rows failed on the gate as installed before their fix; the third holds on both, on purpose: a push that
// was read before is read exactly as it was, known misreads included. ──
const shape = (c) => G.pushTargets(c, 'C:/x').map((t) => `${t.remote}/${t.src}`);

test('a push is seen after what can stand before a command: a keyword, a bracket, a call operator, timeout, env, nohup', () => {
  for (const c of ['timeout 60 git push', 'timeout -k 5 100s git push', 'env GIT_TRACE=1 git push', 'nohup git push', 'time git push', '! git push', 'for i in 1; do git push; done', 'if true; then git push; fi',
    'if false; then :; else git push; fi', 'if git push; then echo ok; fi', 'while git push; do sleep 1; done', '& git push', '{ git push; }', '( git push )', 'if ($LASTEXITCODE -eq 0) { git push }',
    'git status; if ($?) { git push }', 'while ($true) { git push }', 'X=1 timeout 60 env Y=2 git push']) {
    assert.deepEqual(shape(c), ['null/null'], c);
  }
  assert.deepEqual(shape('for i in 1; do git push origin main --force; done'), ['origin/main']);
  assert.deepEqual(shape('if ($?) { git push origin main }'), ['origin/main'], 'the bracket that closes the block is no ref');
  const { work } = repo(), data = tmp('pgd-');
  fs.writeFileSync(path.join(work, 'k.txt'), `${FAKE_VCK}\n`); git(work, 'add', 'k.txt'); git(work, 'commit', '-q', '-m', 'k');
  for (const [c, tool] of [['timeout 60 git push'], ['for i in 1; do git push origin main; done'], ['git status; if ($?) { git push }', 'PowerShell'], ['if git push origin; then echo ok; fi']]) {
    const r = runHook({ ...push(work, c), tool_name: tool || 'Bash' }, data);
    assert.equal(r.deny, true, c); assert.match(r.reason, /k\.txt:1/, c); assert.ok(!r.reason.includes(FAKE_VCK));
  }
});
test('an option of git that takes its value as the next word does not hide the push', () => {
  for (const c of ['git --git-dir .git push', 'git --work-tree . --git-dir .git push', 'git --namespace ns push']) assert.deepEqual(shape(c), ['null/null'], c);
  assert.deepEqual(shape('git --git-dir .git push origin main'), ['origin/main']);
  const { work } = repo(), data = tmp('pgd-');
  fs.writeFileSync(path.join(work, 'k.txt'), `${FAKE_VCK}\n`); git(work, 'add', 'k.txt'); git(work, 'commit', '-q', '-m', 'k');
  assert.equal(runHook(push(work, 'git --git-dir .git push'), data).deny, true);
});
test('a redirection, a lone & or a comment is never the remote, so the scan stays on what the remote does not have', () => {
  for (const [c, want] of [['git push 2>&1 | tail -3', 'null/null'], ['git push > log', 'null/null'], ['git push 2> err.txt origin wip', 'origin/wip'], ['git push >& log origin wip', 'origin/wip'], ['git push origin >>log 2>&1 wip', 'origin/wip'],
    ['git push *> log.txt', 'null/null'], ['git push *>&1', 'null/null'], ['git push &> log', 'null/null'], ['git push < /dev/null', 'null/null'], ['git push & wait', 'null/null'], ['git push # later', 'null/null'], ["git push origin '#12'", 'origin/#12']]) assert.deepEqual(shape(c), [want], c);
  const { work } = repo(), data = tmp('pgd-');   // an old key the remote already has, then a clean commit
  fs.writeFileSync(path.join(work, 'old.txt'), `${FAKE_VCK}\n`); git(work, 'add', 'old.txt'); git(work, 'commit', '-q', '-m', 'old'); git(work, 'push', '-q', 'origin', 'HEAD:main');
  fs.writeFileSync(path.join(work, 'new.txt'), 'clean\n'); git(work, 'add', 'new.txt'); git(work, 'commit', '-q', '-m', 'new');
  assert.equal(runHook(push(work, 'git push 2>&1 | tail -3'), data).out, '');
  fs.writeFileSync(path.join(work, 'bad.txt'), `${FAKE_SKANT}\n`); git(work, 'add', 'bad.txt'); git(work, 'commit', '-q', '-m', 'bad');
  assert.match(runHook(push(work, 'git push 2>&1 | tail -3'), data).reason, /bad\.txt:1/);
});
test('a push is read with every ref it names, and words that only spell a push are still no push', () => {
  for (const [c, want] of [['git push', 'null/null'], ['git push origin', 'origin/null'], ['git push origin wip', 'origin/wip'], ['GIT_SSH=x git push origin wip', 'origin/wip'], ['git push -u origin HEAD:refs/heads/new', 'origin/HEAD'],
    ['git push --force-with-lease origin +topic:main', 'origin/topic'], ['git push origin main other', ['origin/main', 'origin/other']], ['git push --all', 'null/--branches'], ['git push --tags --no-tags', ['null/--tags', 'null/null']], ['git push --help', 'null/null'],
    ['git push -o "" origin leak', 'origin/leak'], ["git push origin 'solo)'", 'origin/solo)'], ["git push origin '}'", 'origin/}'], ["git push origin ')' x", ['origin/)', 'origin/x']], ['git push origin --delete gone leak', ['origin/gone', 'origin/leak']],
    ['git push origin wip & df -h', 'origin/wip'], ['git push origin wip -h', 'origin/wip'], ['git push origin main 2>&1 | tail -3', 'origin/main'], ['git push origin 2>&1 main wip', ['origin/main', 'origin/wip']]]) {
    assert.deepEqual(shape(c), [].concat(want), c);
  }
  assert.equal(G.pushTargets('git -C "(" push', 'C:/x')[0].dir, path.resolve('C:/x', '('), 'a folder named with a bracket is still the folder');
  for (const c of [String.raw`git commit -m "docs: \"git push origin main\" is gated"`, String.raw`curl -s localhost -d "{\"cmd\":\"git push origin main\"}"`, String.raw`grep -n "\"git push origin" notes.md`, 'man git push', 'ssh box git push',
    'echo next: git push origin main', 'echo then git push', 'Write-Host Done, now run git push', 'gp() { git push; }', 'function gp { git push }', 'command -v git push', 'time -p git push', 'timeout 60 echo git push', 'env | grep git push',
    'timeout -s KILL 60 git push', "# don't push yet\ngit commit -m \"docs\n\nrun git push origin main afterwards\"", '<#\nlater we git push\n#>\nGet-Date', 'git stash push -m x', 'git log --grep push',
    'bash -c "echo git push"', 'if grep -q "git push" n.md; then echo y; fi'])
    assert.deepEqual(G.pushTargets(c, 'C:/x'), [], `not read as a push: ${c}`);
});

// ── A command inside brackets is a command: a subshell, a substitution, a block, each with the directory it runs in. ──
const ROOT_X = path.resolve('/x');   // a folder that need not exist
const at = (c) => G.pushTargets(c, ROOT_X).map((t) => `${path.basename(t.dir)}:${t.remote}/${t.src}`);
test('a push inside brackets is read, with no space needed beside them', () => {
  for (const c of ['(git push)', 'echo "$(git push)"', 'x=$(git push)', 'if ($?) {git push}', '{git push;}', '&{git push}', 'echo a;(git push);echo b', '((git push))', 'echo `git push`', 'echo "out: `git push`"', '$r = (git push)',
    'if (git push) { echo ok }', 'if ($?) {if ($x) {git push}}', 'true && (sleep 1; git push) | tail -3', 'cat <(git push)', '(git push 2>&1)', 'try {git push} catch {echo no}']) assert.deepEqual(shape(c), ['null/null'], c);
  assert.deepEqual(shape('(git push origin main)'), ['origin/main'], 'the closing bracket is no part of the ref');
  assert.deepEqual(shape('(git push origin a) ; {git push origin b}'), ['origin/a', 'origin/b']);
});
test('a cd inside a subshell moves the push beside it and nothing after the bracket', () => {
  assert.deepEqual(at('(cd r && git push)'), ['r:null/null']);
  assert.deepEqual(at('(cd r && git push origin main) && git push'), ['r:origin/main', 'x:null/null']);
  assert.deepEqual(at('cd r && (git push)'), ['r:null/null']);
  assert.deepEqual(at('if ($?) {cd r; git push}'), ['r:null/null']);
  assert.deepEqual(at('if ($?) {cd r}; git push'), ['r:null/null'], 'a block is no subshell: its cd stays');
});
test('brackets that hold no command, or only text, are no push, and do not change one beside them', () => {
  for (const c of ["echo '(git push)'", "echo '$(git push)'", 'git commit -m "docs (git push) is gated"', 'gp() {git push;}', 'gp(){ git push; }', 'function gp {git push}', 'function gp() {git push}', 'ls # (git push)', 'echo \\(git push\\)', '(git stash push)',
    'Write-Host "a`tb"; (git status)', 'echo "${push}" (git log)']) assert.deepEqual(G.pushTargets(c, ROOT_X), [], `not read as a push: ${c}`);
  for (const [c, want] of [['git push origin HEAD@{upstream}', 'origin/HEAD@{upstream}'], ['(git status) && git push origin wip', 'origin/wip'], ['echo $(date) && git push origin wip', 'origin/wip'], ['git push origin wip # (later)', 'origin/wip']]) assert.deepEqual(shape(c), [want], c);
});
test('FAILS CLOSED: a bracket or a quote left open can only make the gate see more pushes, never fewer', () => {
  for (const c of ['echo ( ; git push', 'echo "$( ; git push', 'echo { ; git push', ') ; git push', 'echo "(; git push', '(git push', 'echo ` ; git push']) assert.ok(G.pushTargets(c, ROOT_X).length >= 1, c);
  assert.deepEqual(at('(cd r; git push origin main'), ['x:origin/main', 'r:origin/main'], 'with a bracket left open, both readings are scanned');
  assert.deepEqual(shape('echo #1 ; if ($?) { git push origin main }'), ['origin/main'], 'what one reading takes for a comment, the other still reads');
  assert.deepEqual(shape('echo #1 ; if ($?) { git push }'), ['null/null'], 'and there too the closing bracket is no remote');
});
test('a key is refused through the hook when the push stands in brackets, and a clean one still passes', () => {
  const { root, work } = repo(), data = tmp('pgd-'), name = path.basename(work);
  assert.equal(runHook(push(root, `(cd ${name} && git push)`), data).out, '');
  fs.writeFileSync(path.join(work, 'k.txt'), `${FAKE_VCK}\n`); git(work, 'add', 'k.txt'); git(work, 'commit', '-q', '-m', 'k');
  for (const [c, tool] of [[`(cd ${name} && git push)`, 'Bash'], [`cd ${name}; if ($?) {git push}`, 'PowerShell']]) assert.match(runHook({ ...push(root, c), tool_name: tool }, data).reason, /k\.txt:1/, c);
});

// ── Every file is read, whatever git takes it for. ──
const commitFile = (work, name, body) => { fs.writeFileSync(path.join(work, name), body); git(work, 'add', '-A'); git(work, 'commit', '-q', '-m', name); };
test('a key in a file git takes as binary is refused, naming the file: a zero byte in it, or marked binary', () => {
  for (const [body, attrs] of [[Buffer.concat([Buffer.from([1, 0, 2, 10]), Buffer.from(FAKE_VCK), Buffer.from([0, 10])]), null], [`${FAKE_VCK}\n`, '*.bin binary\n'], [`${FAKE_VCK}\n`, '*.bin -diff\n']]) {
    const { work } = repo(), data = tmp('pgd-');
    if (attrs) commitFile(work, '.gitattributes', attrs);
    commitFile(work, 'blob.bin', body);
    const r = runHook(push(work), data);
    assert.equal(r.deny, true, String(attrs)); assert.match(r.reason, /blob\.bin:\d+/); assert.ok(!r.reason.includes(FAKE_VCK) && !r.ledger.includes(FAKE_VCK));
  }
});
test('a key in a UTF-16 file (what Windows PowerShell writes) is refused, either byte order', () => {
  for (const swap of [false, true]) {
    const { work } = repo(), data = tmp('pgd-'), b = Buffer.from(`\ufeffa = 1\r\nkey = ${FAKE_VCK}\r\n`, 'utf16le');
    commitFile(work, 'conf.txt', swap ? b.swap16() : b);
    assert.match(runHook(push(work), data).reason || '', /conf\.txt:2/, swap ? 'big-endian' : 'little-endian');
  }
});
test('an added line that itself starts with ++ is read as a line, not as a file name', () => {
  const { work } = repo(), data = tmp('pgd-');
  commitFile(work, 'notes.diff', `++ ${FAKE_VCK}\nplain\n`);
  assert.match(runHook(push(work), data).reason || '', /notes\.diff:1/);
});
test('a file name outside ASCII is still named as it is, and pictures with no key pass', () => {
  const { work } = repo(), data = tmp('pgd-');
  git(work, 'config', 'core.quotePath', 'false');
  commitFile(work, 'pic.png', require('crypto').randomBytes(3e6));
  assert.equal(runHook(push(work), data).out, '');
  commitFile(work, 'clé.txt', `${FAKE_VCK}\n`);
  assert.match(runHook(push(work), data).reason, /clé\.txt:1/);
});

// ── every ref a push names, and a push handed to another shell ──
const secretOn = (work, branch) => { git(work, 'checkout', '-q', '-b', branch); fs.writeFileSync(path.join(work, branch + '.txt'), `k = ${FAKE_VCK}\n`); git(work, 'add', branch + '.txt'); git(work, 'commit', '-q', '-m', branch); git(work, 'checkout', '-q', '-'); };
test('RED: every branch a push names is scanned, not only the first, and so is what --all, --mirror and a pattern send', () => {
  const { work } = repo(), data = tmp('pgd-'); git(work, 'branch', 'clean'); secretOn(work, 'dirty');
  for (const c of ['git push origin clean dirty', 'git push origin clean dirty:other', 'git push --all', 'git push --branches origin', 'git push --mirror', "git push origin 'refs/heads/*:refs/heads/*'", 'git push origin :']) {
    const r = runHook(push(work, c), data); assert.equal(r.deny, true, c); assert.match(r.reason, /dirty\.txt:1/, c);
  }
  for (const c of ['git push', 'git push origin clean', 'git push origin :gone clean']) assert.equal(runHook(push(work, c), data).out, '', c);
});
test('RED: what only a tag holds is scanned when tags are pushed', () => {
  const { work } = repo(), data = tmp('pgd-'); secretOn(work, 'dirty'); git(work, 'tag', 'v1', 'dirty'); git(work, 'branch', '-q', '-D', 'dirty');
  for (const c of ['git push --tags', 'git push origin --tags', 'git push origin tag v1']) assert.equal(runHook(push(work, c), data).deny, true, c);
  assert.equal(runHook(push(work), data).out, '');
});
test('RED: a push handed to another shell, or run by a path to git, is seen, in the folder it runs in', () => {
  const { root, work } = repo(), data = tmp('pgd-'), at = work.replace(/\\/g, '/'); fs.writeFileSync(path.join(work, 'k.txt'), `k = ${FAKE_VCK}\n`); git(work, 'add', 'k.txt'); git(work, 'commit', '-q', '-m', 'k');
  for (const c of [`bash -c "cd '${at}' && git push"`, `cd '${at}' && sh -lc 'git push'`, `powershell -NoProfile -Command "git -C '${at}' push"`, `cmd /c git -C ${at} push`, `/usr/bin/git -C '${at}' push`, `eval "git -C '${at}' push"`]) assert.equal(runHook(push(root, c), data).deny, true, c);
  for (const c of ['bash -c "echo git push"', "bash -c 'grep -n \"git push\" x.md'", 'bash push.sh']) assert.deepEqual(G.pushTargets(c, root), [], c);
});

test('pushTargets: a line is joined to the next only where its shell joins it, so no command is hidden behind one that ends in the other shell\'s sign', () => {
  const n = (command, tool) => G.pushTargets(command, os.tmpdir(), tool).length;
  for (const c of ['git \\\n push', 'echo a \\\\\ngit push', 'x=`date`\ngit push', '# a note \\\ngit push', "cat <<'EOF'\na \\\nEOF\ngit push", 'echo "a # b" && git \\\n push']) assert.strictEqual(n(c, 'Bash'), 1, 'Bash: ' + JSON.stringify(c));
  for (const c of ['git `\n push', 'git `\r\n push', 'cd C:\\x\\\ngit push', 'cd C:\\x\\\r\ngit push', 'echo a\rgit push', '# a note `\ngit push']) assert.strictEqual(n(c, 'PowerShell'), 1, 'PowerShell: ' + JSON.stringify(c));
  assert.strictEqual(n('echo git \\\n push', 'Bash'), 0);
});

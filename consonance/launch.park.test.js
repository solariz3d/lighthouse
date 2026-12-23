// launch.park.test.js — node --test consonance/launch.park.test.js
//
// L073: PARK uncommitted work at launch instead of refusing the pull. launch.ps1 cannot be run whole in a test (it takes
// the launcher mutex, rebuilds and starts the app), so this parses it with PowerShell's OWN parser and lifts ONLY the
// function definitions it needs — the real Update-FromOrigin and its park helpers — then stubs Notify (to a log file)
// and Resolve-ConsonanceHolder (nothing running), and drives the real function against a scripted origin + clone.
'use strict';
const { describe, test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');

const LAUNCH = path.join(__dirname, 'launch.ps1');
// Runs a program without blocking this process, so other tests go on meanwhile. Never rejects: like spawnSync it hands back the
// exit code (null when killed at the timeout) and what was printed. windowsHide: no console may open.
const run = (file, args, opts = {}) => new Promise((resolve) => {
  const c = execFile(file, args, { encoding: 'utf8', windowsHide: true, ...opts }, (error, stdout, stderr) => resolve({ status: c.exitCode, error, stdout, stderr }));
  c.stdin?.end();
});
/** git in `cwd`, or bare when cwd is null: its trimmed stdout; a failure throws, with git's stderr. */
const git = async (cwd, ...a) => {
  const r = await run('git', cwd ? ['-C', cwd, ...a] : a);
  if (r.error) throw r.error;
  return r.stdout.trim();
};

// WHICH TESTS MAY OVERLAP. Every world has its own temp folder, origin, clones, logs and (where it needs one) port, so any
// two can run together. Most of this file's time is real waiting that the tests assert, so the waits overlap instead of
// being shortened. The three groups are scheduled at the end of the file:
//   slow     waits out the 20 s ceiling; runs beside everything else
//   quick    a git world and one PowerShell; a few at a time
//   bounded  asserts an upper bound of a few seconds, so it runs one at a time after every quick test has finished
const groups = { slow: [], quick: [], bounded: [] };
const slow = (name, fn) => groups.slow.push([name, fn]);
const quick = (name, fn) => groups.quick.push([name, fn]);
const bounded = (name, fn) => groups.bounded.push([name, fn]);

const HARNESS = `
param($launch, $repo, $notifyLog, $receiptDir)
$ErrorActionPreference = 'Stop'
$ast = [System.Management.Automation.Language.Parser]::ParseFile($launch, [ref]$null, [ref]$null)
$want = @('Update-FromOrigin', 'Get-ParkMachine', 'Save-ParkRecord', 'Get-GitLines', 'Save-PullReceipt', 'Get-NewTmpPackBytes', 'Wait-FetchChild', 'Get-FetchStderrLines', 'Test-MainArrived', 'Show-UnreportedParks',
  'Invoke-GitRaw', 'Get-RawDiff', 'Get-LockHolders', 'Test-CutWrite', 'Find-CutPull', 'Repair-CutPull')
$defs = $ast.FindAll({ param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $want -contains $n.Name }, $true)
foreach ($d in $defs) { . ([scriptblock]::Create($d.Extent.Text)) }
function Notify($message, $title, $seconds, $colour) { if ($env:TEST_CUT_AT_DIALOG) { [Environment]::Exit(9) }; Add-Content -LiteralPath $notifyLog -Value ("NOTIFY [" + $title + "] " + $message) -Encoding UTF8 }
function Resolve-ConsonanceHolder { @{ State = $(if ($env:TEST_HOLDER) { $env:TEST_HOLDER } else { 'none' }); Pids = @() } }
# Only the gits of this test's own world are on the machine it sees: the other seats' come and go. TEST_OTHER_GIT adds one that names no folder,
# there for the first so many looks.
$script:looks = 0
function Get-CimInstance {
  $script:looks++
  CimCmdlets\\Get-CimInstance @args | Where-Object { "$($_.CommandLine)".Replace('\\', '/').Contains($repo.Replace('\\', '/')) }
  if ($script:looks -le [int]$env:TEST_OTHER_GIT) { [pscustomobject]@{ ProcessId = 4242; CommandLine = 'git.exe status'; CreationDate = [datetime]'2020-01-01' } }
}
if ($env:TEST_HOLD_FILE) { $held = [System.IO.File]::Open($env:TEST_HOLD_FILE, 'Open', 'Read', 'Read') }
# W5: the receipt goes to the test's temp dir, never %LOCALAPPDATA% (the live receipt the shelf reads). Passed only when
# the function takes it, so the tests can be run against a launch.ps1 from before W5 and go red for the cause.
$opts = @{}
if ((Get-Command Update-FromOrigin).Parameters.ContainsKey('ReceiptDir')) { $opts.ReceiptDir = $receiptDir }
Update-FromOrigin $repo @opts
`;

async function world() {
  const root = require('./tools/scratch.js').mkdtemp('launch-park-');
  const origin = path.join(root, 'origin.git'), l = path.join(root, 'L'), d = path.join(root, 'D');
  await git(null, 'init', '--bare', '-q', '-b', 'main', origin);
  await git(null, '-c', 'core.autocrlf=false', 'clone', '-q', origin, d);
  for (const [k, v] of [['user.email', 't@t'], ['user.name', 't'], ['core.autocrlf', 'false']]) await git(d, 'config', k, v);
  fs.writeFileSync(path.join(d, 'shared.txt'), 'base\n');
  fs.writeFileSync(path.join(d, 'mine.txt'), 'base\n');
  await git(d, 'add', '-A'); await git(d, 'commit', '-q', '-m', 'base'); await git(d, 'push', '-q', 'origin', 'main');
  await git(null, '-c', 'core.autocrlf=false', 'clone', '-q', origin, l);
  for (const [k, v] of [['user.email', 't@t'], ['user.name', 't'], ['core.autocrlf', 'false']]) await git(l, 'config', k, v);
  const harness = path.join(root, 'harness.ps1');
  fs.writeFileSync(harness, HARNESS);
  const notifyLog = path.join(root, 'notify.log');
  const receiptDir = path.join(root, 'receipt');
  fs.mkdirSync(receiptDir);
  /** D commits and pushes: origin moves ahead of L. */
  const upstream = async (file, body) => { fs.writeFileSync(path.join(d, file), body); await git(d, 'add', '--', file); await git(d, 'commit', '-q', '-m', `upstream ${file}`); await git(d, 'push', '-q', 'origin', 'main'); };
  const launch = async (env = {}, repo = l) => {
    const t0 = Date.now();
    const r = await run('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', harness, LAUNCH, repo, notifyLog, receiptDir],
      { env: { ...process.env, CONSONANCE_MACHINE: 'TESTL', ...env }, timeout: 180000 });
    return { code: r.status, ms: Date.now() - t0, out: (r.stdout || '') + (r.stderr || ''), notify: fs.existsSync(notifyLog) ? fs.readFileSync(notifyLog, 'utf8') : '' };
  };
  /** The pull's receipt (W5 F1), or null when none was written. */
  const receipt = () => { const p = path.join(receiptDir, 'launch-pull.json'); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null; };
  const read = (f) => fs.readFileSync(path.join(l, f), 'utf8');
  const head = () => git(l, 'rev-parse', 'HEAD');
  const originHead = () => git(l, 'rev-parse', 'origin/main');
  const stashes = async () => (await git(l, 'stash', 'list')).split('\n').filter(Boolean);
  const records = () => { const p = path.join(l, '.git', 'consonance-parked.jsonl'); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8').split('\n').filter(Boolean).map(JSON.parse) : []; };
  return { root, l, d, upstream, launch, read, head, originHead, stashes, records, receipt };
}

quick('CLEAN tree, origin ahead: fast-forwarded, nothing parked, no record (unchanged behaviour)', async () => {
  const w = await world();
  await w.upstream('other.txt', 'new\n');
  await w.launch();
  assert.strictEqual(await w.head(), await w.originHead());
  assert.deepStrictEqual(await w.stashes(), []);
  assert.deepStrictEqual(w.records(), []);
});

quick('DIRTY, no overlap: pulled AND the local change is back, the stash is gone, one record says reapplied', async () => {
  const w = await world();
  fs.writeFileSync(path.join(w.l, 'mine.txt'), 'my in-flight edit\n');
  await w.upstream('shared.txt', 'upstream change\n');
  const r = await w.launch();
  assert.strictEqual(await w.head(), await w.originHead(), 'pulled: ' + r.out + r.notify);
  assert.strictEqual(w.read('mine.txt'), 'my in-flight edit\n', 'the local change came back');
  assert.strictEqual(w.read('shared.txt'), 'upstream change\n');
  assert.deepStrictEqual(await w.stashes(), [], 'a reapplied park leaves no stash behind');
  const rec = w.records();
  assert.strictEqual(rec.length, 1);
  assert.strictEqual(rec[0].outcome, 'reapplied');
  assert.deepStrictEqual(rec[0].paths, ['mine.txt']);
});

quick('DIRTY, a STAGED change comes back STAGED (--index)', async () => {
  const w = await world();
  fs.writeFileSync(path.join(w.l, 'mine.txt'), 'staged edit\n');
  await git(w.l, 'add', 'mine.txt');
  await w.upstream('shared.txt', 'upstream change\n');
  await w.launch();
  assert.strictEqual(await w.head(), await w.originHead());
  assert.match(await git(w.l, 'status', '--porcelain'), /^M  mine\.txt/m, 'still staged');
});

quick('DIRTY, OVERLAP: pulled, the stash is KEPT and named, the file is the pulled one, no conflict markers', async () => {
  const w = await world();
  fs.writeFileSync(path.join(w.l, 'shared.txt'), 'my edit to the shared file\n');
  await w.upstream('shared.txt', 'upstream edit to the shared file\n');
  const r = await w.launch();
  assert.strictEqual(await w.head(), await w.originHead(), 'pulled: ' + r.out + r.notify);
  assert.strictEqual(w.read('shared.txt'), 'upstream edit to the shared file\n', 'the tree is the pulled commit');
  assert.doesNotMatch(w.read('shared.txt'), /^(<<<<<<<|=======|>>>>>>>)/m);
  const st = await w.stashes();
  assert.strictEqual(st.length, 1, 'the work is kept, parked');
  assert.match(st[0], /park TESTL \S+ behind=1/, st[0]);
  const rec = w.records();
  assert.strictEqual(rec[0].outcome, 'parked');
  assert.deepStrictEqual(rec[0].overlap, ['shared.txt']);
  assert.match(r.notify, new RegExp(rec[0].stash.slice(0, 12)), 'the Notify names the stash');
  assert.match(r.notify, /shared\.txt/, 'and the overlapping path');
  assert.strictEqual(await git(w.l, 'show', `${rec[0].stash}:shared.txt`), 'my edit to the shared file', 'and the parked work is intact in it');
});

quick('the STASH FAILS: nothing pulled, the ORIGINAL refusal text, the local change untouched', async () => {
  const w = await world();
  fs.writeFileSync(path.join(w.l, 'mine.txt'), 'my in-flight edit\n');
  await w.upstream('shared.txt', 'upstream change\n');
  fs.writeFileSync(path.join(w.l, '.git', 'index.lock'), '');   // another git process holds the index: stash cannot write
  const before = await w.head();
  const r = await w.launch();
  fs.unlinkSync(path.join(w.l, '.git', 'index.lock'));
  assert.strictEqual(await w.head(), before, 'nothing was pulled');
  assert.match(r.notify, /NOT pulling - local work is never merged over/, r.notify);
  assert.strictEqual(w.read('mine.txt'), 'my in-flight edit\n');
  assert.deepStrictEqual(await w.stashes(), []);
});

quick('an UNTRACKED file the pull would ADD at the same path: refused with the original text BEFORE anything is stashed', async () => {
  const w = await world();
  fs.writeFileSync(path.join(w.l, 'mine.txt'), 'my in-flight edit\n');       // dirty, so the park path is taken
  fs.writeFileSync(path.join(w.l, 'new.txt'), 'my untracked file\n');
  await w.upstream('new.txt', 'upstream adds this path\n');
  const before = await w.head();
  const r = await w.launch();
  assert.strictEqual(await w.head(), before, 'no half-pull');
  assert.match(r.notify, /NOT pulling - local work is never merged over/, r.notify);
  assert.match(r.notify, /new\.txt/, 'and it names the colliding path');
  assert.deepStrictEqual(await w.stashes(), [], 'nothing was stashed');
  assert.strictEqual(w.read('mine.txt'), 'my in-flight edit\n');
  assert.strictEqual(w.read('new.txt'), 'my untracked file\n');
});

quick('the fast-forward itself FAILS after parking (L has a local commit): the change is put back, nothing pulled', async () => {
  const w = await world();
  fs.writeFileSync(path.join(w.l, 'extra.txt'), 'local commit\n');
  await git(w.l, 'add', 'extra.txt'); await git(w.l, 'commit', '-q', '-m', 'local only');
  fs.writeFileSync(path.join(w.l, 'mine.txt'), 'my in-flight edit\n');
  await w.upstream('shared.txt', 'upstream change\n');
  const before = await w.head();
  const r = await w.launch();
  assert.strictEqual(await w.head(), before, 'diverged: nothing merged');
  assert.strictEqual(w.read('mine.txt'), 'my in-flight edit\n', 'the parked change was put back');
  assert.deepStrictEqual(await w.stashes(), []);
  assert.match(r.notify, /refused to fast-forward/, r.notify);
});

quick('the record carries what the chair and librarian need: machine, stamp, behind, stash, every parked path', async () => {
  const w = await world();
  fs.writeFileSync(path.join(w.l, 'shared.txt'), 'x\n');
  fs.writeFileSync(path.join(w.l, 'mine.txt'), 'y\n');
  await w.upstream('shared.txt', 'z\n');
  await w.launch();
  const [rec] = w.records();
  for (const k of ['at', 'machine', 'behind', 'stash', 'message', 'paths', 'overlap', 'outcome']) assert.ok(k in rec, `record lacks ${k}: ${JSON.stringify(rec)}`);
  assert.strictEqual(rec.machine, 'TESTL');
  assert.deepStrictEqual(rec.paths.sort(), ['mine.txt', 'shared.txt']);
});

// --- W5 (Lap W, pane B, 2026-11-13): the pull leaves a receipt, and a large catch-up is waited for while it arrives ----
// The recorded case: the 08:41 launch on D was cut at the 20 s ceiling with 2,138,111 B of a 90,516,246 B catch-up
// received (tmp_pack_Hl1ze7) and left no record of why (exo_memory/loop/wake_level2_2026-11-13/00_lap_w_spec.md, W5).

const RECEIPT_FIELDS = ['at', 'machine', 'launch_id', 'outcome', 'head_before', 'head_after', 'behind', 'fetch_ms',
  'bytes_received', 'last_progress', 'why'];

quick('W5 F1: a clean pull writes a receipt with every field, outcome pulled, and this launch id', async () => {
  const w = await world();
  const before = await w.head();
  await w.upstream('other.txt', 'new\n');
  await w.launch({ CONSONANCE_LAUNCH_ID: 'launch-test-1' });
  const rc = w.receipt();
  assert.ok(rc, 'no launch-pull.json was written');
  for (const k of RECEIPT_FIELDS) assert.ok(k in rc, `receipt lacks ${k}: ${JSON.stringify(rc)}`);
  assert.strictEqual(rc.outcome, 'pulled');
  assert.strictEqual(rc.launch_id, 'launch-test-1');
  assert.strictEqual(rc.machine, 'TESTL');
  assert.strictEqual(rc.behind, 1);
  assert.strictEqual(rc.head_before, before);
  assert.strictEqual(rc.head_after, await w.originHead());
});

quick('W5 F1: nothing new on origin writes outcome current, behind 0, the head unchanged', async () => {
  const w = await world();
  await w.launch();
  const rc = w.receipt();
  assert.ok(rc, 'no launch-pull.json was written');
  assert.strictEqual(rc.outcome, 'current');
  assert.strictEqual(rc.behind, 0);
  assert.strictEqual(rc.head_after, rc.head_before);
});

quick('W5 (i): an origin that does not exist writes outcome fetch-failed with git\'s reason', async () => {
  const w = await world();
  await git(w.l, 'remote', 'set-url', 'origin', path.join(w.root, 'no-such-origin.git'));
  await w.launch();
  const rc = w.receipt();
  assert.ok(rc, 'no launch-pull.json was written');
  assert.strictEqual(rc.outcome, 'fetch-failed', JSON.stringify(rc));
  assert.ok(rc.why && rc.why.trim().length > 0, 'why is empty: ' + JSON.stringify(rc));
});

// A pack that arrives slower than the ceiling. uploadpack.packObjectsHook is honoured only from protected config (system,
// global, command line). Command-line config does NOT reach a local upload-pack: git clears GIT_CONFIG_PARAMETERS and
// GIT_CONFIG_COUNT from its environment (local_repo_env), which an earlier draft of this test found the hard way (the
// hook never ran and the fetch took 5 s). So the hook goes in a GIT_CONFIG_GLOBAL file of the test's own, which the local
// upload-pack does inherit; \" in a config value is a literal quote, kept so a node path with a space survives. The hook
// passes pack-objects' output through at THROTTLE_BPS.
const THROTTLE_BPS = 1024 * 1024;
const THROTTLE_JS = `
const { spawn } = require('child_process');
const rate = ${THROTTLE_BPS}, tickMs = 50, perTick = Math.floor(rate * tickMs / 1000);
const child = spawn(process.argv[2], process.argv.slice(3), { stdio: ['pipe', 'pipe', 'inherit'], windowsHide: true });
process.stdin.pipe(child.stdin);
const queue = []; let ended = false;
child.stdout.on('data', (b) => queue.push(b));
child.stdout.on('end', () => { ended = true; });
child.on('exit', (c) => { process.exitCode = c || 0; });
const timer = setInterval(() => {
  let left = perTick;
  while (left > 0 && queue.length) {
    const b = queue[0];
    if (b.length <= left) { process.stdout.write(b); left -= b.length; queue.shift(); }
    else { process.stdout.write(b.subarray(0, left)); queue[0] = b.subarray(left); left = 0; }
  }
  if (ended && !queue.length) { clearInterval(timer); process.stdout.end(); }   // node exits once stdout has flushed
}, tickMs);
`;

slow('W5 (ii): a catch-up still arriving at the 20 s ceiling is waited for and pulled, not cut', async () => {
  const w = await world();
  const blob = require('crypto').randomBytes(24 * 1024 * 1024);   // random: compression cannot shrink it
  fs.writeFileSync(path.join(w.d, 'big.bin'), blob);
  await git(w.d, 'add', '--', 'big.bin'); await git(w.d, 'commit', '-q', '-m', 'one large file'); await git(w.d, 'push', '-q', 'origin', 'main');
  const hook = path.join(w.root, 'throttle.js');
  fs.writeFileSync(hook, THROTTLE_JS);
  const q = (p) => '\\"' + p.replace(/\\/g, '/') + '\\"';
  const globalCfg = path.join(w.root, 'global.gitconfig');
  fs.writeFileSync(globalCfg, '[uploadpack]\n\tpackObjectsHook = ' + q(process.execPath) + ' ' + q(hook) + '\n');
  const r = await w.launch({ GIT_CONFIG_GLOBAL: globalCfg });
  const rc = w.receipt();
  // Against D's HEAD, the real origin: L's own origin/main does not move when the fetch is cut, so it would agree with
  // L's HEAD on exactly the failure this test is for.
  assert.strictEqual(await w.head(), await git(w.d, 'rev-parse', 'HEAD'), 'not pulled: ' + JSON.stringify(rc) + r.notify + r.out);
  assert.ok(rc, 'no launch-pull.json was written');
  assert.strictEqual(rc.outcome, 'pulled', JSON.stringify(rc));
  // The throttle really held the fetch past the old ceiling: without this the test could pass on a fast unthrottled fetch.
  assert.ok(rc.fetch_ms > 20000, 'the fetch took ' + rc.fetch_ms + ' ms: the throttle did not apply, so this proves nothing');
  assert.ok(rc.bytes_received > 0, 'no pack bytes were seen arriving: ' + JSON.stringify(rc));
});

slow('W5 (iii): a server that accepts and never answers still ends at the 20 s ceiling, outcome fetch-timeout', async () => {
  const w = await world();
  // D066's worst case: TCP accepted, TLS never answered. A child process, so nothing this process is busy with touches it.
  const server = require('child_process').spawn(process.execPath, ['-e',
    "const s = require('net').createServer(() => {}); s.listen(0, '127.0.0.1', () => process.stdout.write(String(s.address().port) + '\\n'));"],
    { stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true });
  try {
    const port = await new Promise((resolve) => {
      const t = setTimeout(() => resolve(''), 10000);
      server.stdout.once('data', (b) => { clearTimeout(t); resolve(b.toString().trim()); });
    });
    assert.ok(/^\d+$/.test(port), 'the silent server did not start: ' + port);
    await git(w.l, 'remote', 'set-url', 'origin', `https://127.0.0.1:${port}/never.git`);
    const before = await w.head();
    const r = await w.launch();
    const rc = w.receipt();
    assert.ok(rc, 'no launch-pull.json was written');
    assert.strictEqual(rc.outcome, 'fetch-timeout', JSON.stringify(rc));
    assert.ok(rc.fetch_ms >= 19000 && rc.fetch_ms < 30000, 'ended at ' + rc.fetch_ms + ' ms, not about 20 s');
    assert.ok(r.ms < 45000, 'the launch was held ' + r.ms + ' ms');
    assert.strictEqual(await w.head(), before);
  } finally {
    server.kill();
  }
});

// (iv) The wait helper alone, at scaled-down bounds, driven by a child that writes a growing tmp_pack_* and then stops.
const WAIT_HARNESS = `
param($launch, $dir, $node, $childJs, $ceilingMs, $silenceMs, $capMs, $before)
$ErrorActionPreference = 'Stop'
$ast = [System.Management.Automation.Language.Parser]::ParseFile($launch, [ref]$null, [ref]$null)
$want = @('Wait-FetchChild', 'Get-NewTmpPackBytes')
$defs = $ast.FindAll({ param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $want -contains $n.Name }, $true)
foreach ($d in $defs) { . ([scriptblock]::Create($d.Extent.Text)) }
$psi = New-Object System.Diagnostics.ProcessStartInfo
$psi.FileName = $node
$psi.Arguments = '"' + $childJs + '" "' + $dir + '"'
$psi.UseShellExecute = $false
$psi.CreateNoWindow = $true
$p = [System.Diagnostics.Process]::Start($psi)
$b = [string[]]@($before -split ',' | Where-Object { $_ })
$w = Wait-FetchChild -Process $p -PackDir $dir -Before $b -CeilingMs ([int]$ceilingMs) -SilenceMs ([int]$silenceMs) -CapMs ([int]$capMs) -PollMs 200
$alive = $false
try { $alive = -not $p.HasExited } catch { }
ConvertTo-Json -Compress -InputObject @{ killed = $w.killed; ms = $w.ms; packSeen = $w.packSeen; bytes = $w.bytes; alive = $alive }
`;
const GROW_THEN_STOP_JS = `
const fs = require('fs'), path = require('path');
// ONE HANDLE, HELD OPEN, as index-pack holds its tmp_pack_*: on Windows the listing's size lags a file open for writing,
// and a child that closed the file after each write (the first draft) let a listing-based reader pass.
const fd = fs.openSync(path.join(process.argv[2], 'tmp_pack_test'), 'w');
const t0 = Date.now();
const grow = setInterval(() => {
  fs.writeSync(fd, Buffer.alloc(4096, 1));
  if (Date.now() - t0 > 2000) { clearInterval(grow); setTimeout(() => fs.closeSync(fd), 60000); }
}, 100);
`;
const SILENT_JS = `setTimeout(() => {}, 60000);`;

async function runWait(childBody, opts) {
  const root = require('./tools/scratch.js').mkdtemp('launch-wait-');
  const dir = path.join(root, 'pack');
  fs.mkdirSync(dir);
  for (const name of opts.existing || []) fs.writeFileSync(path.join(dir, name), Buffer.alloc(1000));
  const harness = path.join(root, 'wait.ps1'), child = path.join(root, 'child.js');
  fs.writeFileSync(harness, WAIT_HARNESS);
  fs.writeFileSync(child, childBody);
  const r = await run('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', harness, LAUNCH, dir, process.execPath, child,
    String(opts.ceilingMs), String(opts.silenceMs), String(opts.capMs), (opts.existing || []).join(',')],
  { timeout: 90000 });
  const line = (r.stdout || '').trim().split(/\r?\n/).pop() || '';
  try { return JSON.parse(line); } catch { throw new Error('the wait harness printed no result: ' + r.stdout + r.stderr); }
}

bounded('W5 (iv): once a pack opens, the wait ends about the silence bound after growth stops, far under the cap', async () => {
  const w = await runWait(GROW_THEN_STOP_JS, { ceilingMs: 20000, silenceMs: 1000, capMs: 30000 });
  assert.strictEqual(w.packSeen, true, JSON.stringify(w));
  assert.strictEqual(w.killed, 'silence', JSON.stringify(w));
  // Growth runs about 2 s, then 1 s of silence, polled each 200 ms; node's start adds under a second or two.
  assert.ok(w.ms >= 2500 && w.ms < 8000, 'ended at ' + w.ms + ' ms: ' + JSON.stringify(w));
  assert.ok(w.bytes >= 4096, JSON.stringify(w));
  assert.strictEqual(w.alive, false, 'the child was left running');
});

bounded('W5 (iv): a tmp_pack_* left by an earlier fetch does not extend the wait (the ceiling still ends it)', async () => {
  // D's disk holds tmp_pack_Hl1ze7 from 08:41 today; it must not read as this fetch's pack.
  const w = await runWait(SILENT_JS, { ceilingMs: 1500, silenceMs: 10000, capMs: 30000, existing: ['tmp_pack_Hl1ze7'] });
  assert.strictEqual(w.packSeen, false, JSON.stringify(w));
  assert.strictEqual(w.killed, 'ceiling', JSON.stringify(w));
  assert.ok(w.ms < 6000, 'ended at ' + w.ms + ' ms: ' + JSON.stringify(w));
  assert.strictEqual(w.alive, false, 'the child was left running');
});

quick('the pull fetches every origin head, not main alone: a branch pushed to origin has its tracking ref after the launch', async () => {
  const w = await world();
  await git(w.d, 'checkout', '-q', '-b', 'side');
  fs.writeFileSync(path.join(w.d, 'side.txt'), 'side\n');
  await git(w.d, 'add', '--', 'side.txt'); await git(w.d, 'commit', '-q', '-m', 'side'); await git(w.d, 'push', '-q', 'origin', 'side');
  await git(w.d, 'checkout', '-q', 'main');
  await w.upstream('other.txt', 'new\n');
  await w.launch();
  assert.strictEqual(await w.head(), await w.originHead());
  assert.strictEqual(await git(w.l, 'for-each-ref', '--format=%(objectname)', 'refs/remotes/origin/side'), await git(w.d, 'rev-parse', 'side'));
});

// --- a park that no launch reported: the stash is there, its record is not ---------------------------------------------
const PARK = 'park TESTL 2026-01-02T03:04:05Z behind=1';
/** What a launch cut off right after its stash leaves: the park's stash, and no record. Hands back its sha. */
const cutPark = async (w, file = 'mine.txt', message = PARK) => {
  fs.writeFileSync(path.join(w.l, file), 'work of ' + message + '\n');
  await git(w.l, 'stash', 'push', '-q', '-m', message);
  return git(w.l, 'rev-parse', 'refs/stash');
};
const said = (r) => r.notify.split('NOTIFY [').slice(1);
const jsonl = (w) => path.join(w.l, '.git', 'consonance-parked.jsonl');

for (const [when, set] of [
  ['nothing to pull', async () => {}],
  ['something to pull', (w) => w.upstream('other.txt', 'new\n')],
  ['offline', (w) => git(w.l, 'remote', 'set-url', 'origin', path.join(w.root, 'no-such-origin.git'))],
  ['on a branch other than main', (w) => git(w.l, 'checkout', '-q', '-b', 'side')],
]) {
  quick(`an UNREPORTED PARK is said (${when}): the sha, the message, the file, the way back, and that it may already be back`, async () => {
    const w = await world();
    const sha = await cutPark(w);
    await set(w);
    const r = await w.launch(), about = said(r).filter((n) => n.includes(sha));
    assert.strictEqual(about.length, 1, r.notify + r.out);
    for (const s of [PARK, 'mine.txt', `git stash apply --index ${sha}`, 'may already be back']) assert.ok(about[0].includes(s), `it does not say "${s}": ${about[0]}`);
  });
}

quick('an UNREPORTED PARK is recorded, so the next launch does not say it again', async () => {
  const w = await world();
  const sha = await cutPark(w);
  await w.launch();
  const r = await w.launch();
  assert.strictEqual(said(r).length, 1, r.notify);
  const [rec] = w.records();
  assert.deepStrictEqual([rec.stash, rec.message, rec.at, rec.behind, rec.paths], [sha, PARK, '2026-01-02T03:04:05Z', 1, ['mine.txt']]);
});

quick('a launch cut off before its own dialog about a park leaves the next launch to say it', async () => {
  const w = await world();
  fs.writeFileSync(path.join(w.l, 'shared.txt'), 'my edit to the shared file\n');
  await w.upstream('shared.txt', 'upstream edit to the shared file\n');
  const cut = await w.launch({ TEST_CUT_AT_DIALOG: '1' });
  assert.deepStrictEqual([cut.code, cut.notify, (await w.stashes()).length], [9, '', 1], 'cut after the stash, with nothing said: ' + cut.out);
  const next = await w.launch();
  assert.match(next.notify, /parked local changes, not reported before/, next.out);
});

quick('TWO UNREPORTED PARKS are said in one dialog', async () => {
  const w = await world();
  const a = await cutPark(w), b = await cutPark(w, 'shared.txt', 'park TESTL 2026-01-03T03:04:05Z behind=2');
  const r = await w.launch();
  assert.strictEqual(said(r).length, 1, r.notify);
  assert.ok(r.notify.includes(a) && r.notify.includes(b), r.notify);
});

quick('an UNREPORTED PARK is only told: the stash is not applied, dropped or changed', async () => {
  const w = await world();
  const sha = await cutPark(w);
  const r = await w.launch();
  assert.strictEqual(said(r).length, 1, r.notify);
  assert.deepStrictEqual([await git(w.l, 'stash', 'list', '--format=%H'), w.read('mine.txt')], [sha, 'base\n']);
});

quick('a stash the user made is never mentioned, whatever its words, beside a park that is', async () => {
  const w = await world();
  const own = [await cutPark(w, 'shared.txt', 'park the car behind=1'), await cutPark(w, 'shared.txt', 'my ' + PARK)];
  fs.writeFileSync(path.join(w.l, 'shared.txt'), 'no message\n');
  await git(w.l, 'stash', 'push', '-q'); own.push(await git(w.l, 'rev-parse', 'refs/stash'));
  const sha = await cutPark(w);
  const r = await w.launch();
  assert.ok(r.notify.includes(sha), r.notify);
  for (const o of own) assert.ok(!r.notify.includes(o), r.notify);
});

quick('a half-written last record hides neither itself nor the records before it', async () => {
  const w = await world();
  const a = await cutPark(w), b = await cutPark(w, 'shared.txt', 'park TESTL 2026-01-03T03:04:05Z behind=2');
  fs.writeFileSync(jsonl(w), JSON.stringify({ stash: a, message: PARK }) + '\n' + `{"at":"2026-01-03T03:04:05Z","stash":"${b}","mess`);
  const r = await w.launch();
  assert.ok(r.notify.includes(b), 'the park whose record is cut short was not said: ' + r.notify);
  assert.ok(!r.notify.includes(a), 'the park with a whole record was said: ' + r.notify);
});

quick('a record written after a half-written line can be read: the park is not said a second time', async () => {
  const w = await world();
  const sha = await cutPark(w);
  fs.writeFileSync(jsonl(w), '{"at":"2026-01-03T03:04:05Z","sta');
  await w.launch();
  const r = await w.launch();
  assert.strictEqual(said(r).filter((n) => n.includes(sha)).length, 1, r.notify);
});

quick('with the app running an UNREPORTED PARK waits: nothing is said or recorded, and the next launch without it says it', async () => {
  const w = await world();
  const sha = await cutPark(w);
  const during = await w.launch({ TEST_HOLDER: 'windowed' });
  assert.deepStrictEqual([said(during), w.records()], [[], []]);
  assert.ok((await w.launch()).notify.includes(sha));
});

quick('a park recorded in the main checkout is not said from a worktree of it, and one with no record is', async () => {
  const w = await world();
  const a = await cutPark(w), b = await cutPark(w, 'shared.txt', 'park TESTL 2026-01-03T03:04:05Z behind=2');
  fs.writeFileSync(jsonl(w), JSON.stringify({ stash: a, message: PARK }) + '\n');
  const tree = path.join(w.root, 'tree');
  await git(w.l, 'worktree', 'add', '-q', '-b', 'side', tree);
  const r = await w.launch({}, tree);
  assert.deepStrictEqual([r.notify.includes(a), r.notify.includes(b)], [false, true], r.notify);
});

quick('a stash that was made although git ended with an error is said in that same launch', async () => {
  const w = await world();
  fs.writeFileSync(path.join(w.l, 'mine.txt'), 'my in-flight edit\n');
  await w.upstream('shared.txt', 'upstream change\n');
  const before = await w.head();
  const r = await w.launch({ TEST_HOLD_FILE: path.join(w.l, 'mine.txt') });   // git can read the file, not replace it
  const sha = await git(w.l, 'rev-parse', 'refs/stash');
  assert.strictEqual(await w.head(), before, 'the stash did not fail, so this proves nothing: ' + r.notify);
  assert.ok(r.notify.includes(`git stash apply --index ${sha}`), r.notify);
});

// --- a fast-forward cut off half-way (the power went, or the machine was shut down under it) --------------------------
/** Kills a real `git merge --ff-only` after it has written one of the files that arrived and before it is done. */
const cutPull = async (w) => {
  await w.upstream('a-first.txt', 'arrived\n');
  await w.upstream('shared.txt', 'upstream change\n');
  await w.upstream('z-last.slow', 'arrived\n');
  await git(w.l, 'fetch', '-q', 'origin');
  const marker = path.join(w.root, 'half-way'), stall = path.join(w.root, 'stall.js');
  fs.writeFileSync(stall, "const fs = require('fs'); fs.writeFileSync(process.argv[2] + '.tmp', String(process.pid)); fs.renameSync(process.argv[2] + '.tmp', process.argv[2]); setTimeout(() => {}, 60000);");
  const q = (p) => `"${p.replace(/\\/g, '/')}"`;
  await git(w.l, 'config', 'filter.stall.smudge', [process.execPath, stall, marker].map(q).join(' '));
  fs.writeFileSync(path.join(w.l, '.git', 'info', 'attributes'), '*.slow filter=stall\n');
  // git itself, not the wrapper on PATH that starts it, and killed before the helper it waits for: a git whose helper dies first writes the rest.
  const real = path.join(await git(null, '--exec-path'), '..', '..', 'bin', 'git.exe');
  const merge = execFile(real, ['-C', w.l, 'merge', '--ff-only', '--quiet', 'origin/main'], { windowsHide: true }, () => {});
  const over = new Promise((done) => merge.on('close', done));
  for (let i = 0; i < 200 && !fs.existsSync(marker); i++) await new Promise((r) => setTimeout(r, 50));
  assert.ok(fs.existsSync(marker), 'the merge never got half-way, so this proves nothing');
  merge.kill();
  await new Promise((done) => (merge.exitCode === null && merge.signalCode === null ? merge.on('exit', done) : done()));
  process.kill(Number(fs.readFileSync(marker, 'utf8')));
  await over;
  await git(w.l, 'config', '--remove-section', 'filter.stall');
  fs.unlinkSync(path.join(w.l, '.git', 'info', 'attributes'));
};
quick('a pull that was cut off half-way: a later launch finishes it, or says that is what happened', async () => {
  const w = await world();
  const before = await w.head();
  await cutPull(w);
  assert.deepStrictEqual([await w.head(), w.read('a-first.txt')], [before, 'arrived\n'], 'the pull was not cut half-way, so this proves nothing');
  await w.launch();
  const r = await w.launch();   // the second click: whatever the first one says, it must not go on like this
  if (await w.head() === await w.originHead()) return;
  assert.match(said(r).join('\n'), /interrupted|was cut off|did not finish/i, 'two launches later it is still not updated, and the dialogs do not say why');
});
const lockOf = (w) => path.join(w.l, '.git', 'index.lock');
const status = (w) => git(w.l, 'status', '--porcelain');
/** The files a repair kept a copy of: { path: text }. */
const copies = (w) => {
  const at = path.join(w.l, '.git', 'consonance-cut-pull'), out = {};
  for (const e of fs.existsSync(at) ? fs.readdirSync(at, { recursive: true, withFileTypes: true }) : []) {
    const rel = path.relative(at, path.join(e.parentPath, e.name)).split(path.sep).slice(1);
    if (e.isFile() && rel[0] === 'files') out[rel.slice(1).join('/')] = fs.readFileSync(path.join(e.parentPath, e.name), 'utf8');
  }
  return out;
};
quick('a pull that was cut off half-way is finished by the next click, with nothing parked and no dialog', async () => {
  const w = await world();
  await cutPull(w);
  const r = await w.launch();
  assert.strictEqual(await w.head(), await w.originHead(), r.notify + r.out);
  assert.deepStrictEqual([await status(w), w.read('shared.txt'), w.read('z-last.slow'), await w.stashes(), r.notify], ['', 'upstream change\n', 'arrived\n', [], '']);
  assert.match(w.receipt().why, /cut off/);
});
quick('a repair keeps a copy of every file it puts back, before it does', async () => {
  const w = await world();
  await cutPull(w);
  await w.launch();
  const kept = copies(w);
  assert.deepStrictEqual([kept['a-first.txt'], kept['shared.txt']], ['arrived\n', 'upstream change\n']);
});
quick('a file git was in the middle of writing when it was cut off is repaired too', async () => {
  for (const half of ['', 'upstream ch', 'upstream ch\0\0\0\0\0']) {
    const w = await world();
    await cutPull(w);
    fs.writeFileSync(path.join(w.l, 'shared.txt'), half);
    const r = await w.launch();
    assert.strictEqual(await w.head(), await w.originHead(), JSON.stringify(half) + r.notify);
    assert.deepStrictEqual([w.read('shared.txt'), copies(w)['shared.txt']], ['upstream change\n', half]);
  }
});
quick('work written after the cut, in a file the pull does not touch, is still there after the repair', async () => {
  const w = await world();
  await cutPull(w);
  fs.writeFileSync(path.join(w.l, 'mine.txt'), 'my edit\n');
  const r = await w.launch();
  assert.strictEqual(await w.head(), await w.originHead(), r.notify);
  assert.deepStrictEqual([w.read('mine.txt'), await w.stashes()], ['my edit\n', []]);
});
for (const [where, file] of [['a file the pull changes', 'shared.txt'], ['a file the pull adds', 'a-first.txt']]) {
  quick(`a change made after the cut in ${where} stops the repair: nothing is touched, and the dialog names the file`, async () => {
    const w = await world();
    const before = await w.head();
    await cutPull(w);
    fs.writeFileSync(path.join(w.l, file), 'my own words\n');
    const was = await status(w), r = await w.launch();
    assert.match(r.notify, /was cut off/);
    assert.ok(r.notify.includes(file), r.notify);
    assert.deepStrictEqual([await w.head(), w.read(file), fs.existsSync(lockOf(w)), await status(w), await w.stashes()], [before, 'my own words\n', true, was, []]);
    assert.strictEqual(w.receipt().outcome, 'refused-dirty');
  });
}
quick('a change staged before the cut in a file the pull changes stops the repair', async () => {
  const w = await world();
  await cutPull(w);
  fs.renameSync(lockOf(w), lockOf(w) + '.away');
  const arrived = w.read('shared.txt');
  fs.writeFileSync(path.join(w.l, 'shared.txt'), 'staged words\n'); await git(w.l, 'add', 'shared.txt'); fs.writeFileSync(path.join(w.l, 'shared.txt'), arrived);
  fs.renameSync(lockOf(w) + '.away', lockOf(w));
  const r = await w.launch();
  assert.match(r.notify, /was cut off/);
  assert.strictEqual(await git(w.l, 'show', ':shared.txt'), 'staged words');
});
quick('offline, a cut-off pull is put back to the whole old version', async () => {
  const w = await world();
  const before = await w.head();
  await cutPull(w);
  await git(w.l, 'remote', 'set-url', 'origin', path.join(w.root, 'no-such-origin.git'));
  await w.launch();
  assert.deepStrictEqual([await w.head(), await status(w), w.read('shared.txt'), fs.existsSync(path.join(w.l, 'a-first.txt'))], [before, '', 'base\n', false]);
});
quick('a pull cut off after the files and before the head moved is finished, and is not called local changes', async () => {
  const w = await world();
  await w.upstream('a-first.txt', 'arrived\n'); await w.upstream('shared.txt', 'upstream change\n');
  await git(w.l, 'fetch', '-q', 'origin');
  await git(w.l, 'read-tree', '-u', '-m', 'HEAD', 'origin/main');
  const r = await w.launch();
  assert.strictEqual(await w.head(), await w.originHead(), r.notify);
  assert.deepStrictEqual([await status(w), await w.stashes(), r.notify], ['', [], '']);
});
quick('origin moving on after the cut does not stop the repair', async () => {
  const w = await world();
  await cutPull(w);
  await w.upstream('shared.txt', 'a later change\n');
  await git(w.l, 'fetch', '-q', 'origin');
  const r = await w.launch();
  assert.strictEqual(await w.head(), await w.originHead(), r.notify);
  assert.deepStrictEqual([await status(w), w.read('shared.txt')], ['', 'a later change\n']);
});
quick('names with a space or a letter like \u00e9 are repaired like any other', async () => {
  const w = await world();
  await w.upstream('a \u00e9.txt', 'arrived\n');
  await cutPull(w);
  assert.strictEqual(w.read('a \u00e9.txt'), 'arrived\n', 'the cut came before it, so this proves nothing');
  const r = await w.launch();
  assert.strictEqual(await w.head(), await w.originHead(), r.notify);
  assert.deepStrictEqual([await status(w), copies(w)['a \u00e9.txt']], ['', 'arrived\n']);
});
quick('another git that ends within a few seconds does not stop the repair', async () => {
  const w = await world();
  await cutPull(w);
  const r = await w.launch({ TEST_OTHER_GIT: '2' });
  assert.strictEqual(await w.head(), await w.originHead(), r.notify);
});
quick('another git that stays leaves everything as it was, and the dialog says a git may be at work and to click again', async () => {
  const w = await world();
  const before = await w.head();
  await cutPull(w);
  const was = await status(w), r = await w.launch({ TEST_OTHER_GIT: '1000' });
  assert.deepStrictEqual([await w.head(), await status(w), fs.existsSync(lockOf(w)), copies(w)], [before, was, true, {}]);
  assert.match(r.notify, /4242[\s\S]*click the shortcut again/);
});
quick('a git that is still at work in this checkout is not taken for one that was cut off', async () => {
  const w = await world();
  await w.upstream('shared.txt', 'upstream change\n');
  await git(w.l, 'fetch', '-q', 'origin');
  fs.writeFileSync(path.join(w.l, 'mine.txt'), 'being committed\n');
  const marker = path.join(w.root, 'editing'), stall = path.join(w.root, 'stall.js');
  fs.writeFileSync(stall, "require('fs').writeFileSync(process.argv[2], ''); setTimeout(() => {}, 60000);");
  const q = (p) => `"${p.replace(/\\/g, '/')}"`;
  const commit = execFile('git', ['-C', w.l, 'commit', '-a'], { windowsHide: true, env: { ...process.env, GIT_EDITOR: [process.execPath, stall, marker].map(q).join(' ') } }, () => {});
  const over = new Promise((done) => commit.on('close', done));
  try {
    for (let i = 0; i < 200 && !fs.existsSync(marker); i++) await new Promise((r) => setTimeout(r, 50));
    assert.ok(fs.existsSync(marker) && fs.existsSync(lockOf(w)), 'the commit is not holding the lock, so this proves nothing');
    const r = await w.launch();
    assert.deepStrictEqual([fs.existsSync(lockOf(w)), copies(w), w.read('mine.txt')], [true, {}, 'being committed\n']);
    assert.match(r.notify, /git is at work/);
  } finally { await run('taskkill.exe', ['/PID', String(commit.pid), '/T', '/F']); await over; }
});

// A branch deleted on origin and another made under its name: git cannot store the new one beside its old copy, and the fetch exits 1 though
// everything else came.
const nameClash = async (w) => {
  await git(w.d, 'push', '-q', 'origin', 'main:refs/heads/x'); await git(w.l, 'fetch', '-q', 'origin');
  await git(w.d, 'push', '-q', 'origin', ':refs/heads/x'); await git(w.d, 'push', '-q', 'origin', 'main:refs/heads/x/y');
};
quick('a branch that cannot be stored does not stop the update: main arrived, is pulled, and the receipt names the branch', async () => {
  const w = await world();
  await nameClash(w);
  await w.upstream('shared.txt', 'upstream change\n');
  const r = await w.launch(), rc = w.receipt();
  assert.strictEqual(await w.head(), await git(w.d, 'rev-parse', 'HEAD'), JSON.stringify(rc) + r.notify);
  assert.strictEqual(rc.outcome, 'pulled'); assert.match(rc.why, /not everything on origin arrived.*x\/y/);
  assert.match(r.out, /x\/y/); assert.doesNotMatch(r.notify, /offline|reach origin/);
});
quick('a branch that cannot be stored, and nothing new on main: current, and the receipt names the branch', async () => {
  const w = await world();
  await nameClash(w);
  const r = await w.launch(), rc = w.receipt();
  assert.strictEqual(rc.outcome, 'current', JSON.stringify(rc) + r.notify); assert.match(rc.why, /x\/y/);
});
quick('offline with a newer main fetched earlier: still says it could not reach origin, and pulls nothing', async () => {
  const w = await world();
  await w.upstream('shared.txt', 'upstream change\n');
  await git(w.l, 'fetch', '-q', 'origin');   // the old copy of origin/main, and git's own note of that fetch
  const before = await w.head();
  assert.notStrictEqual(await w.originHead(), before);
  await git(w.l, 'remote', 'set-url', 'origin', path.join(w.root, 'gone.git'));
  const r = await w.launch(), rc = w.receipt();
  assert.deepStrictEqual([rc.outcome, await w.head()], ['fetch-failed', before], JSON.stringify(rc)); assert.match(r.notify, /Could not reach origin/);
});
quick('main came but could not be stored: not called current, and nothing is pulled', async () => {
  const w = await world();
  await w.upstream('shared.txt', 'upstream change\n');
  const before = await w.head();
  fs.writeFileSync(path.join(w.l, '.git', 'refs', 'remotes', 'origin', 'main.lock'), '');
  await w.launch();
  const rc = w.receipt();
  assert.deepStrictEqual([rc.outcome, await w.head()], ['fetch-failed', before], JSON.stringify(rc));
});

const register = (list) => { for (const [name, fn] of list) test(name, fn); };
describe('launch.ps1 pull', { concurrency: true }, () => {
  register(groups.slow);
  describe('beside the slow ones', { concurrency: 1 }, () => {
    describe('quick', { concurrency: 3 }, () => register(groups.quick));
    register(groups.bounded);
  });
});

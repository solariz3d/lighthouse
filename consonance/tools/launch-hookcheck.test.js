// launch-hookcheck.test.js - node --test consonance/tools/launch-hookcheck.test.js   (L304, item 4b)
// The fixtures are the SHAPES install.ps1 -Check and landed-live.js --all print, with made-up paths (this repo is public).
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const H = require('./launch-hookcheck.js');

const CHECK = [
  'ok       hooks\\session-start.js',
  'DRIFT    lib\\ambient.js',
  'ABSENT   hooks\\new-gate.js   never installed - nothing to compare',
  'universe -- what this run could and could not see',
  'registration -- whether the files above are WIRED UP, which "ok" never meant',
  '  $register      33 entr(ies)   what a fresh install of this repo would wire',
  '                  2 DECLARED, NOT REGISTERED   the file can be byte-perfect and the hook never fires',
  '                     Stop             hooks\\reply-slot.js',
  '                     PreToolUse       hooks\\sources-gate.js',
  '                  1 REGISTERED, NOT DECLARED   runs here; a fresh install copies it and wires nothing',
  '                     UserPromptSubmit C:\\Users\\u\\.claude\\shell\\x.js   installed and running; no $register entry',
  '                  1 EXCLUDED BUT LIVE   a ruling says do not register this and it is registered here.',
  '                     UserPromptSubmit hooks\\jev-flags.js   Jev retired (D164)',
  '                       live as: UserPromptSubmit C:\\Users\\u\\.claude\\shell\\hooks\\jev-flags.js',
  '1 file(s) ABSENT - never installed here.',
].join('\r\n');
const CLEAN_CHECK = [
  'ok       hooks\\session-start.js',
  '                  0 DECLARED, NOT REGISTERED   the file can be byte-perfect and the hook never fires',
  '                  0 EXCLUDED BUT LIVE   a ruling says do not register this and it is registered here.',
].join('\n');
const LANDED = ['LIVE              ambient.js', 'NOT RUN HERE      reply-slot.js', 'NEW               ring-status.js', 'OWED              push-gate.js', 'EXCLUDED          stop.js   keeper', 'LIVE-HERE L HEAD 1 tree +0: 31/32 live; owed push-gate.js'].join('\n');

test('CHECK: DRIFT and ABSENT copies, and each item under a non-zero DECLARED, NOT REGISTERED and EXCLUDED BUT LIVE heading, are found', () => {
  assert.deepStrictEqual(H.checkFindings(CHECK).map((f) => f.kind + ' | ' + f.item), [
    'DRIFT | lib\\ambient.js',
    'ABSENT | hooks\\new-gate.js',
    'DECLARED, NOT REGISTERED | Stop hooks\\reply-slot.js',
    'DECLARED, NOT REGISTERED | PreToolUse hooks\\sources-gate.js',
    'EXCLUDED BUT LIVE | UserPromptSubmit hooks\\jev-flags.js',
  ]);
});

test('CHECK: a summary line ("1 file(s) ABSENT ...") and REGISTERED, NOT DECLARED are not findings', () => {
  const kinds = H.checkFindings(CHECK).map((f) => f.item);
  assert.ok(!kinds.some((k) => /file\(s\)|x\.js/.test(k)), kinds.join(' ; '));
});

test('LANDED: only the failing states are found; LIVE, NOT RUN HERE, EXCLUDED and the summary line are not', () => {
  assert.deepStrictEqual(H.landedFindings(LANDED).map((f) => f.kind + ' ' + f.item), ['NEW ring-status.js', 'OWED push-gate.js']);
});

test('REPORT: a clean machine says nothing; a dirty one names each line under its check and says nothing was changed', () => {
  assert.strictEqual(H.report([...H.checkFindings(CLEAN_CHECK), ...H.landedFindings('LIVE  a.js')]), '');
  const r = H.report([...H.checkFindings(CHECK), ...H.landedFindings(LANDED)]);
  assert.ok(/warning only/.test(r) && /install\.ps1 -Check:/.test(r) && /landed-live\.js --all:/.test(r), r);
  assert.ok(r.includes('hooks\\jev-flags.js') && r.includes('ring-status.js'), r);
});

test('REPORT: a check that could not run is said, never silent', () => {
  assert.ok(/Could not run: install\.ps1 -Check: ENOENT/.test(H.report([], ['install.ps1 -Check: ENOENT'])));
});

test('NEVER BLOCKS: run against a folder with neither check in it, the tool exits 0 and says what it could not read', () => {
  const home = require('./scratch.js').mkdtemp('lhc-home-');   // the tool installs into the home it is given, so a test always names a made-up one
  const r = spawnSync(process.execPath, [path.join(__dirname, 'launch-hookcheck.js'), '--repo', require('./scratch.js').mkdtemp('lhc-')], { encoding: 'utf8', timeout: 60000, env: { ...process.env, USERPROFILE: home, HOME: home } });
  assert.strictEqual(r.status, 0, r.stderr);
  assert.ok(/Could not run: install\.ps1 -Check: not found/.test(r.stdout) && /Could not run: landed-live\.js --all: not found/.test(r.stdout), r.stdout);
});

// ── the launcher's half: launch.ps1's own two functions, lifted by the parser and run against a made-up tool; Notify writes to stdout ──
const LAUNCH = path.join(__dirname, '..', 'launch.ps1');
const HARNESS = `
param($launch, $root, $bound, $before)
$ast = [System.Management.Automation.Language.Parser]::ParseFile($launch, [ref]$null, [ref]$null)
$want = @('Start-HookCheck', 'Invoke-HookCheck')
$defs = $ast.FindAll({ param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $want -contains $n.Name }, $true)
if (@($defs).Count -ne $want.Count) { Write-Output ("LIFT-FAILED " + @($defs).Count); exit 9 }
foreach ($d in $defs) { . ([scriptblock]::Create($d.Extent.Text)) }
function Notify($message, $title, $seconds, $colour) { Write-Output ("NOTIFY " + $message) }
$script:hookCheck = $null
$sw = [System.Diagnostics.Stopwatch]::StartNew()
Start-HookCheck
Write-Output ("STARTED-IN " + $sw.ElapsedMilliseconds)
if ($before -eq 'gone') { Start-Sleep -Milliseconds 1500 }
Invoke-HookCheck -BoundSec ([int]$bound)
Write-Output ("LAUNCH-CONTINUES " + $sw.ElapsedMilliseconds)
`;
function launcher(tool, { bound = 20, before = '' } = {}) {
  const root = require('./scratch.js').mkdtemp('lhc-root-'), h = path.join(root, 'harness.ps1');
  fs.mkdirSync(path.join(root, 'tools')); fs.writeFileSync(path.join(root, 'tools', 'launch-hookcheck.js'), tool); fs.writeFileSync(h, HARNESS);
  const r = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', h, LAUNCH, root, String(bound), before], { encoding: 'utf8', timeout: 60000, windowsHide: true });
  return { root, out: r.stdout, started: Number((/STARTED-IN (\d+)/.exec(r.stdout) || [])[1]), went: Number((/LAUNCH-CONTINUES (\d+)/.exec(r.stdout) || [])[1]), notes: (r.stdout.match(/NOTIFY /g) || []).length };
}

test('LAUNCHER: starting the check does not wait for it, and what it printed is shown once it is done', () => {
  const r = launcher("setTimeout(() => console.log('one hook is left'), 2000);");
  assert.ok(r.started < 1500, r.out); assert.ok(r.went >= 2000, r.out); assert.match(r.out, /NOTIFY one hook is left/);
});

test('LAUNCHER: a check that prints nothing shows nothing, also when it finished long before it is asked', () => {
  const r = launcher('', { before: 'gone' }); assert.strictEqual(r.notes, 0, r.out); assert.ok(r.went, r.out);
});

test('LAUNCHER: a check that hangs is stopped at the bound, the launch goes on, and the dialog says it was stopped', () => {
  const r = launcher("const fs = require('fs'), path = require('path'); setTimeout(() => fs.writeFileSync(path.join(__dirname, 'late'), ''), 5000);", { bound: 2 });
  assert.ok(r.went >= 1900 && r.went < 4500, r.out); assert.match(r.out, /NOTIFY The hook check did not finish within 2 s and was stopped/);
  spawnSync(process.execPath, ['-e', 'setTimeout(() => {}, 3500)']); assert.ok(!fs.existsSync(path.join(r.root, 'tools', 'late')), 'its process is gone, not only unread');
});

test('LAUNCHER: the check starts after the pull and before anything starts the app, and each start of the app is followed by its answer', () => {
  const code = fs.readFileSync(LAUNCH, 'utf8').split(/\r?\n/).map((l) => l.replace(/\s+#.*$/, '')), at = (re) => code.flatMap((l, i) => (re.test(l) ? [i] : []));
  const [pull] = at(/^Update-FromOrigin \$root$/), starts = at(/^Start-HookCheck$/), apps = at(/^\s*(\$app = )?Start-Process \$exe\b/), asks = at(/^(\s*|if \(\$app\) \{ )Invoke-HookCheck\b/);
  assert.strictEqual(starts.length, 1); assert.strictEqual(apps.length, 2); assert.strictEqual(asks.length, 2);
  assert.ok(pull < starts[0] && starts[0] < apps[0] && apps[0] < asks[0] && asks[0] < apps[1] && apps[1] < asks[1], JSON.stringify({ pull, starts, apps, asks }));
});

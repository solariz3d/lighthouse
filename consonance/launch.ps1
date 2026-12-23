# launch.ps1 - the Desktop shortcut runs this, so a click ALWAYS gets the current source.
#   - If the build is already up to date (nothing changed): opens INSTANTLY, no build screen.
#   - If you changed code: compiles the latest first - clearly, so the window never looks
#     "stuck" - then launches on its own the moment it finishes.
#   - Always ends up opening the app, and never locks you out: a failed relink (usually because
#     Consonance is already open and Windows locks the exe) falls back to the last good build.

$ErrorActionPreference = 'SilentlyContinue'
$root     = Split-Path -Parent $MyInvocation.MyCommand.Path
$manifest = Join-Path $root 'src-tauri\Cargo.toml'
$cargo    = Join-Path $env:USERPROFILE '.cargo\bin\cargo.exe'

# --- EVERY WARNING IN THIS FILE WAS UNREADABLE UNTIL 2026-08-10 --------------------------------
# launch.vbs runs this script with -WindowStyle Hidden AND WScript.Shell.Run(..., 0, False), so
# there is no console attached to look at. Every Write-Host below - including the one that says
# "you are about to get the OLD build", whose own comment reads "Say it out loud instead of
# falling back silently" - was written to a window nobody can see. The guard was correct, ran,
# and produced no observable signal at the moment it mattered.
#
# What that cost, measured: on 2026-08-09 the keeper clicked the shortcut, saw nothing happen
# because the build is also silent, and clicked repeatedly. Each click started another launcher.
# One of the resulting processes wrote a fresh .chair-token and died, leaving the token on disk
# disagreeing with the token held by the live MCP server, and all five chair verbs refused for
# an hour with no error anywhere pointing at the cause.
#
# Notify writes to the console AND raises a dialog for anything the user must actually see.
# WScript.Shell.Popup because launch.vbs already uses exactly that for its own missing-file
# case - existing pattern, no new dependency, works with no console attached.
#
# DPI: the dialog is drawn IN THIS PROCESS, and powershell.exe declares no DPI awareness, so on a
# scaled display Windows renders it at 96 DPI and bitmap-stretches the result. It is not low
# resolution - it is a small dialog blown up, which is why the text looks soft. Declaring
# per-monitor awareness (V2, -4) before the first window exists makes Windows hand us real pixels.
# Done LAZILY on the first Notify rather than at script start: the common path is "already up to
# date, open instantly", and Add-Type invokes the C# compiler, which is not a cost worth paying
# on a launch that shows no dialog at all.
$script:dpiReady = $false
function Use-RealPixels {
  if ($script:dpiReady) { return }
  $script:dpiReady = $true
  try {
    Add-Type -Namespace Consonance -Name Dpi -MemberDefinition @'
[DllImport("user32.dll")] public static extern bool SetProcessDpiAwarenessContext(int c);
[DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
'@ -ErrorAction Stop
    # -4 = PER_MONITOR_AWARE_V2 (Win10 1703+). Falls back to the process-wide system-DPI call on
    # anything older, which is still sharp on a single-monitor setup.
    if (-not [Consonance.Dpi]::SetProcessDpiAwarenessContext(-4)) { [Consonance.Dpi]::SetProcessDPIAware() | Out-Null }
  } catch { }
}

function Notify($message, $title, $seconds, $colour) {
  Write-Host $message -ForegroundColor $colour
  Use-RealPixels
  try { (New-Object -ComObject WScript.Shell).Popup($message, $seconds, "Consonance - $title", 48) | Out-Null } catch { }
}

# --- THE UPDATE FUSE (L101, pane B, 2026-09-23) -----------------------------------------------
# The keeper's idea (loop/claude_update_fuse_idea_2026-09-23.md): run `claude update` ONCE, here, before the app
# starts any seat, so every seat of a launch wakes on one Claude Code version. Measured before this: nothing in
# Consonance touched updates, the CLI updated itself on its own schedule, and on 2026-09-23 the room held 2.1.280 and
# 2.1.278 at once. The docs say why that happens: "Claude Code checks for updates on startup and periodically while
# running ... then take effect the next time you start Claude Code" (code.claude.com/docs/en/setup).
#
# FAIL SAFE, which is the whole contract: this runs on every launch, so a fuse that throws, exits or hangs is an app
# that will not open. Every path returns; nothing here calls `exit`; the update is bounded and its process tree is
# killed at the bound; any failure is written to the receipt and launch continues on the version already installed.
#
# THE BOUND, 120 s, argued: a Claude Code version is ~237 MB (versions\2.1.280 is 237,100,192 bytes on L), which a
# 16 Mbit/s line downloads in about two minutes. When there is nothing new, `claude update` is only a version check and
# returns in seconds, so the bound is paid only on a launch that is actually downloading, on a slow line. A killed
# download is retried at the next launch; the installed version is untouched either way.
#
# WHEN IT DOES NOT RUN: Consonance already running (seats are live, and a restarted seat would pick up the new binary -
# the very mixed room this exists to prevent), no claude.exe at the path main.rs:918 launches, or
# CONSONANCE_UPDATE_FUSE=off (a metered or offline machine). Each of those is written to the receipt as `skipped`.
#
# NOT COVERED, named: one path starts the app without this script - consonance\restore-main.ps1:155. (The USB mode's
# three, its arrive and take scripts and its applier, went with that mode.) The one place every path passes through is the app's setup hook beside sync_at_launch()
# (main.rs:16403); that is the fuse's proper home once it can be built and cargo-tested there
# (handback/p-l101-fuse-B_2026-09-23.md section 2). (Pointers re-read 2026-11-13, Lap W F3; they had drifted from :132, :12549
# and :13253.)
function Test-ConsonanceRunning { [bool](Get-Process -Name 'consonance' -ErrorAction SilentlyContinue) }
function Get-ClaudeProcessCount { @(Get-Process -Name 'claude' -ErrorAction SilentlyContinue).Count }

# Run a command with a bound. Never throws. On the bound, the WHOLE tree is killed (`claude update` may have children).
function Invoke-Bounded([string]$file, [string[]]$argv, [int]$timeoutSec) {
  $r = @{ code = $null; out = ''; timedOut = $false; ms = 0; error = $null }
  $sw = [System.Diagnostics.Stopwatch]::StartNew()
  try {
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = $file
    $psi.Arguments = (($argv | ForEach-Object { if ($_ -match '[\s"]') { '"' + ($_ -replace '"', '\"') + '"' } else { $_ } }) -join ' ')
    $psi.UseShellExecute = $false
    $psi.CreateNoWindow = $true
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $p = [System.Diagnostics.Process]::Start($psi)
    $o = $p.StandardOutput.ReadToEndAsync(); $e = $p.StandardError.ReadToEndAsync()
    if ($p.WaitForExit($timeoutSec * 1000)) {
      $p.WaitForExit()
      $r.code = $p.ExitCode
      $r.out = ("$($o.Result)" + "$($e.Result)").Trim()
    } else {
      $r.timedOut = $true
      & taskkill.exe /PID $p.Id /T /F 2>&1 | Out-Null
    }
  } catch { $r.error = $_.Exception.Message }
  $r.ms = [int]$sw.ElapsedMilliseconds
  $r
}

function Get-ClaudeVersion([string]$claude) {
  $v = Invoke-Bounded $claude @('--version') 15
  if ($v.code -eq 0 -and $v.out -match '(\d+\.\d+\.\d+)') { return $Matches[1] }
  $null
}

# Where the receipt goes: %LOCALAPPDATA%\consonance\claude-update.json, NOT the data dir. A new file in the data dir that
# consonance/state-manifest.json has no row for makes `close.js --check` REFUSE (REFUSED_UNPLACED, L066 - jev-ask.js:28
# says the same of its own store), so a receipt there would have turned the keeper's next close into a refusal. The
# version is machine-local anyway: each machine has its own claude.exe. The jev-shadow store lives beside it for the
# same reason. (This was first written to the data dir and moved before landing; handback section 5.)
function Get-FuseReceiptDir {
  $dir = Join-Path $env:LOCALAPPDATA 'consonance'
  try { if (-not (Test-Path -LiteralPath $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null } } catch { }
  $dir
}

function Invoke-ClaudeUpdateFuse {
  param(
    [string]$Claude = (Join-Path $env:USERPROFILE '.local\bin\claude.exe'),
    [int]$TimeoutSec = 120,
    [string]$ReceiptDir = (Get-FuseReceiptDir)
  )
  $r = [ordered]@{
    fuse = 'claude update, once per launch, before any seat starts (launch.ps1)'
    at = (Get-Date).ToUniversalTime().ToString('o'); machine = $env:COMPUTERNAME
    claude = $Claude; timeout_s = $TimeoutSec
    outcome = $null; version_before = $null; version_after = $null
    exit_code = $null; ms = $null; claude_processes_running = $null; output_tail = $null; why = $null
  }
  try {
    if ($env:CONSONANCE_UPDATE_FUSE -eq 'off') {
      $r.outcome = 'skipped'; $r.why = 'CONSONANCE_UPDATE_FUSE=off'
    } elseif (Test-ConsonanceRunning) {
      $r.outcome = 'skipped'; $r.why = 'Consonance is already running: its seats are live, so updating now would split the room across versions'
    } elseif (-not (Test-Path -LiteralPath $Claude)) {
      $r.outcome = 'skipped'; $r.why = "no claude.exe at $Claude"
    } else {
      $r.claude_processes_running = Get-ClaudeProcessCount
      $r.version_before = Get-ClaudeVersion $Claude
      $u = Invoke-Bounded $Claude @('update') $TimeoutSec
      $r.exit_code = $u.code; $r.ms = $u.ms
      if ($u.out) { $r.output_tail = if ($u.out.Length -gt 300) { $u.out.Substring($u.out.Length - 300) } else { $u.out } }
      if ($u.timedOut) {
        $r.outcome = 'timeout'; $r.why = "claude update did not finish within $TimeoutSec s and was stopped; launching on the installed version"
      } elseif ($u.error) {
        $r.outcome = 'failed'; $r.why = "claude update could not be started: $($u.error)"
      } elseif ($u.code -ne 0) {
        $r.outcome = 'failed'; $r.why = "claude update exited $($u.code); launching on the installed version"
      } else {
        $r.outcome = if ($u.out -match 'Successfully updated') { 'updated' } elseif ($u.out -match 'up to date') { 'current' } else { 'finished' }
      }
      $r.version_after = Get-ClaudeVersion $Claude
      if ($r.outcome -eq 'finished') { $r.outcome = if ($r.version_before -and $r.version_after -and $r.version_before -ne $r.version_after) { 'updated' } else { 'current' } }
    }
  } catch {
    $r.outcome = 'failed'; $r.why = "the fuse itself threw: $($_.Exception.Message)"
  }
  try {
    if ($ReceiptDir -and (Test-Path -LiteralPath $ReceiptDir)) {
      $json = ConvertTo-Json -InputObject $r -Depth 3
      [System.IO.File]::WriteAllText((Join-Path $ReceiptDir 'claude-update.json'), $json + "`n", (New-Object System.Text.UTF8Encoding $false))
    }
  } catch { }
  if ($r.outcome -eq 'failed' -or $r.outcome -eq 'timeout') {
    try { Notify "Claude Code was not updated at launch ($($r.outcome)).`n`n$($r.why)`n`nConsonance is starting on the version already installed ($($r.version_before))." 'update skipped' 6 'Yellow' } catch { }
  }
  $r
}
$script:fuseRan = $false
function Invoke-FuseOnce { if (-not $script:fuseRan) { $script:fuseRan = $true; try { Invoke-ClaudeUpdateFuse | Out-Null } catch { } } }

# --- THE HOOK CHECK: INSTALL WHAT LANDED, SAY WHAT IS LEFT ----------------------------------------------------------
# consonance/tools/launch-hookcheck.js installs the hooks that landed on main and that nobody changed on this machine, then runs
# install.ps1 -Check and landed-live.js --all and prints only what is still not clean. A launch that settled everything shows
# nothing; the dialog is for what a person has to look at.
#
# TWO HALVES, so the app never waits and the seats still get the new hooks. Start-HookCheck runs right after the pull and returns
# at once; the fuse and the app's own start come after it, and in the usual case the install is done before the first seat reads
# its hooks (a session may not run a hook registered after it began). Invoke-HookCheck runs once the app has started, waits for
# the answer and shows it. IT NEVER BLOCKS: 120 s from the start at most, then its process tree is stopped and the dialog says so.
# Why at all: 7 of 9 recorded returns of drift were a hook change that landed with no install step (landed-live.js:6-7).
$script:hookCheck = $null
function Start-HookCheck {
  if ($script:hookCheck) { return }
  $node = (Get-Command node -ErrorAction SilentlyContinue | Select-Object -First 1).Source
  $tool = Join-Path $root 'tools\launch-hookcheck.js'
  if (-not $node -or -not (Test-Path $tool)) { return }
  $h = @{ process = $null; out = $null; err = $null; error = $null; since = [System.Diagnostics.Stopwatch]::StartNew() }
  try {
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = $node
    $psi.Arguments = "`"$tool`""
    $psi.UseShellExecute = $false
    $psi.CreateNoWindow = $true
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $h.process = [System.Diagnostics.Process]::Start($psi)
    $h.out = $h.process.StandardOutput.ReadToEndAsync(); $h.err = $h.process.StandardError.ReadToEndAsync()
  } catch { $h.error = $_.Exception.Message }
  $script:hookCheck = $h
}
function Invoke-HookCheck([int]$BoundSec = 120) {
  try {
    Start-HookCheck   # nothing to do when the pull already started it
    $h = $script:hookCheck
    if (-not $h) { return }
    $say = if ($h.error) { "The hook check could not be started: $($h.error)" }
    elseif (-not $h.process.WaitForExit([int][Math]::Max(0, $BoundSec * 1000 - $h.since.ElapsedMilliseconds))) {
      & taskkill.exe /PID $h.process.Id /T /F 2>&1 | Out-Null
      "The hook check did not finish within $BoundSec s and was stopped, so a hook that landed may not be installed here.`n`nTo run it by hand: node consonance\tools\launch-hookcheck.js"
    } else { ("$($h.out.Result)" + "$($h.err.Result)").Trim() }
    if ($say) { Notify $say 'hooks not as the repo declares' 20 'Yellow' }
  } catch { }   # a warning must never be able to break a launch
}

# --- WHAT CARGO BUILT, AND WHETHER THE APP STARTED -------------------------------------------------------------------
# The newest file on disk can be one cargo does not compile (a map, a test, a note). Cargo then has nothing to do, exits 0 and leaves
# the exe's time as it was - and a build that went to another folder looks exactly the same from here. The exe's time cannot tell the
# two apart; cargo can: with --message-format=json-render-diagnostics it prints one line per artifact, those it had no work for
# included, and a program's line names the executable it holds as current. (Its errors still go to stderr as readable text.)
# A list of files to skip was the other way, and a wrong entry in it would open an old build with nothing said.
function Get-BuiltExe($lines, [string]$name) {
  $built = $null
  foreach ($line in @($lines)) {
    if ("$line" -notmatch '"reason":"compiler-artifact"' -or "$line" -notmatch '"executable":"') { continue }
    try {
      $path = [System.IO.Path]::GetFullPath((ConvertFrom-Json "$line" -ErrorAction Stop).executable)
      if ([System.IO.Path]::GetFileName($path) -eq $name) { $built = $path }
    } catch { }   # a line that cannot be read names nothing, and a build that names nothing is judged by the exe's time
  }
  $built
}

# Both starts below come here when Windows refuses the exe: damaged, blocked, or not a program at all.
function Show-StartRefused($err) {
  Notify "Windows would not start Consonance.`n`nThe file:`n  $exe`n`nWindows said: $("$($err.Exception.Message)".Trim())`n`nThe file is probably damaged, or an antivirus is blocking it. If it is damaged, delete it and`n  $(Join-Path $targetDir 'release\deps\consonance.exe')`nand the next click builds a new one.`n`nNothing has been started." 'Windows would not start the app' 60 'Red'
}

# An exe that starts and dies at once (a missing DLL, a crash before its window) is also a click that opened nothing. Exit code 0 is
# not a failure: the app closed by hand, or a second copy that stood down and said so in its own dialog.
$script:FirstSeconds = 5
function Watch-FirstSeconds($proc) {
  try {
    if (-not $proc.WaitForExit($script:FirstSeconds * 1000) -or $proc.ExitCode -eq 0) { return }
    Notify "Consonance started and closed again at once.`n`nThe file:`n  $exe`n`nIt ended with code $('0x{0:X8}' -f $proc.ExitCode)." 'the app closed at once' 60 'Red'
  } catch { }   # a warning must never be able to break a launch
}

# --- ONE LAUNCHER AT A TIME -------------------------------------------------------------------
# The second half of the same incident: nothing stopped several copies of this script running
# concurrently, each racing to build and start the app. A named mutex makes a second click a
# visible no-op instead of a silent competitor. Held for the life of the script and released in
# the finally block at the bottom.
$launchMutex = New-Object System.Threading.Mutex($false, 'Global\ConsonanceLauncher')
$gotMutex = $false
try {
  $gotMutex = $launchMutex.WaitOne(0)
} catch [System.Threading.AbandonedMutexException] {
  # A previous launcher exited while holding it - one of this script's several `exit` paths does
  # exactly that. Windows hands ownership to the next waiter and signals it by throwing. Ownership
  # IS acquired here; treating this as failure would lock every subsequent click out permanently.
  $gotMutex = $true
}
if (-not $gotMutex) {
  Notify "Consonance is already starting - this can take a minute or two while it compiles, and the compile is silent.`n`nThe click DID register. Please wait rather than clicking again: extra clicks are what corrupted the chair token on 2026-08-09." 'already starting' 8 'Yellow'
  exit 0
}

# WHERE THE EXE ACTUALLY IS -- ASKED, NOT ASSUMED.
# This line used to be `Join-Path $root 'src-tauri\target\release\consonance.exe'`. On
# 2026-07-28 CARGO_TARGET_DIR was set to C:\build\lighthouse-target to get 19.5 GB of build
# output out of a file-sync folder's scope, and this script broke SILENTLY AND IMMEDIATELY: cargo
# emitted to the new location, $exe still pointed at the old one, the stale exe was still on
# disk so Test-Path stayed true, and every click rebuilt successfully, printed "Build ready -
# launching" in green, and then started a BINARY THAT WAS NEVER UPDATED AGAIN. That is the
# same class this file's own header documents (twelve days behind source, every click looking
# like it worked) reintroduced by the person who read that header the same night.
# `cargo metadata` is the only source of truth for target_directory, because it honours
# CARGO_TARGET_DIR, .cargo/config.toml, and whatever the next person changes. Reconstructing
# the path from $root is what made this rot in the first place. (Bravo, repo-move procedure arm.)
$targetDir = $null
if (Test-Path $cargo) {
  $meta = & $cargo metadata --format-version 1 --no-deps --manifest-path $manifest 2>$null | ConvertFrom-Json
  if ($meta -and $meta.target_directory) { $targetDir = $meta.target_directory }
}
if (-not $targetDir) { $targetDir = Join-Path $root 'src-tauri\target' }   # last resort only
$exe = Join-Path $targetDir 'release\consonance.exe'

# --- The librarian shelf budget ----------------------------------------------------------------
# REMOVED 2026-09-02 at c2afec6, as the block that stood here instructed. On 2026-09-01 this script
# set CONSONANCE_LIBRARIAN_BUDGET='0' to keep the librarian alive after it died on the harness cap;
# the block said in its own last line "Remove this when that lands". It has landed: the ceiling is
# LIBRARIAN_INTAKE_LIMIT in the binary, self-limiting by construction, and BRAVO verified no env var
# is load-bearing -- unset / 0 / 2200000 / notanumber all green. The seat now survives because of
# the code, not because of this file. Kept as a comment so the next reader sees the mitigation was
# retired deliberately rather than lost.

# --- PULL BEFORE THE REBUILD CHECK -- BEGIN ---------------------------------------------------
# Why, in the keeper's words (2026-09-16 07:4x): "when I get home I have to open consonance and
# always restart it for the newest build instead of just opening it once." The rebuild check
# below compares the exe against the sources ON THIS DISK, and at the other machine those sources
# are stale until someone pulls. So launch one opened the old exe, and launch two - after a pull
# in between - rebuilt. The rebuild logic was never broken; the pull was missing.
#
# THE STAKE, and why this block is shaped the way it is: it runs on EVERY launch on BOTH machines.
# A block that throws, exits or hangs is an app that will not open. So every path below ends in
# `return`, the whole body is inside one try/catch, and nothing here calls `exit`.
#
# WHAT IT DOES, and the order matters:
#   app already running    -> do nothing. The rebuild below cannot happen while the exe is locked,
#                             and fast-forwarding files under a live session's seats is a change
#                             nobody asked for. A click on a running app changes nothing here.
#   no git, not a checkout -> one Notify; open what is here.
#   not on main            -> a choice, not a failure: console line only, tree untouched.
#   fetch fails / too slow -> one Notify; open what is here.
#   origin not ahead       -> nothing to pull. If tracked files are dirty, say so on the console.
#   origin ahead, DIRTY    -> NEVER merge over local changes. One Notify, because this is exactly
#                             the stale build the block exists to prevent and he should know why.
#   origin ahead, clean    -> fast-forward ONLY. Anything git refuses is refused, never merged, and
#                             the dialog quotes git's own reason rather than guessing one.
#
# EVERY GIT CALL IS DIRECT AND READS $LASTEXITCODE - EXCEPT THE FETCH, AND HERE IS THE MEASUREMENT
# THAT FORCED IT (E, D066, 2026-09-16, on D, git 2.40, against a local server that accepts TCP and
# never answers - a hotel network's worst case):
#     http  + http.lowSpeedTime=15  ->  git aborted at 15.4 s
#     https + http.lowSpeedTime=15  ->  git STILL WAITING at 100 s, killed by the probe
# The low-speed limit does not cover a stalled TLS handshake, and origin is https. A direct fetch can
# therefore hold this launcher, and the app, closed indefinitely. So the fetch alone runs as a child
# with a hard 20 s ceiling (a normal fetch here took 375-396 ms, three runs).
#
# THE WRAPPER THAT FAILED BEFORE, AND WHY THIS ONE DOES NOT. The first version (A, 2026-09-16, held)
# used Start-Process -PassThru + WaitForExit(ms) + .ExitCode and read failure on every run while git
# exited 0. Measured the same day on D against cmd.exe with a KNOWN exit code (3), five runs per
# combination, the process given 300 ms to exit before anything touched it:
#     Start-Process -PassThru   .ExitCode correct 0/5 in EVERY combination - handle touched or not,
#                               second WaitForExit or not. It comes back $null, and `$null -ne 0` is
#                               $true, so every run reads as a failure.
#     [Process]::Start          .ExitCode correct 5/5 in every combination.
# Touching .Handle only "works" with Start-Process if it wins a race against the child's exit; a fast
# failure (an unresolvable host exits in well under 100 ms) loses it. [Process]::Start holds the
# handle from creation, so there is no race to lose. That, not the handle, is the fix.
#
# NO PROMPT MAY BLOCK IT. launch.vbs runs this hidden, so a credential prompt would wait for a
# keyboard nobody can see. GIT_TERMINAL_PROMPT=0 and GCM_INTERACTIVE=never are set on the FETCH
# CHILD's own environment, never on this process: the app is started from this process below, and
# every pane would otherwise inherit a git that can never ask for a password.
#
# WHO HOLDS THE CHECKOUT - a windowed app, a windowless one, or nothing (D072, P-LAUNCH-GHOST).
# The pull below is skipped whenever ANY consonance.exe runs, and that rule stays: its seats are live, and a pull under
# it puts them on a tree newer than the exe that runs them - the mixed room this script exists to prevent (WHEN IT DOES
# NOT RUN, above). It first guarded the USB mode's carry script on the close path; that mode is gone, the guard is not.
# What changed is how LOUD the skip is. A windowless consonance.exe left by a crash also counts as "running", and the
# one line explaining the skip went to the console launch.vbs hides - so the keeper opened a stale build, launch
# after launch, with nothing saying why. Now:
#   none                        -> pull as before
#   a window exists             -> skip quietly, as before (the keeper can see the app)
#   windowless, under the grace -> skip quietly: an app that has just started has no window yet
#   windowless, past the grace  -> wait up to GhostWaitSeconds for it to exit or paint; an app that was just CLOSED
#                                  loses its window first and tears down after. Exits -> pull after all.
#                                  Still windowless -> ONE Notify naming the pid(s).
#   cannot tell                 -> skip, with one Notify: silence is the failure being fixed here
# The grace is 30 s, the number the USB mode's applier used for the same process before that mode was removed.
# An age that cannot be read counts as PAST the grace, for the same reason "cannot tell" is loud.
$script:GhostGraceSeconds = 30
$script:GhostWaitSeconds = 10
$script:ghostNotified = $false

function Get-ConsonanceProcesses {
  # @() = none, $null = cannot tell. Get-Process with NO name, filtered afterwards: a named Get-Process reports "not found" as an error, and silencing that error would also silence a real
  # failure into an empty list - into "none", the reading that lets a pull run under a live app.
  try {
    $all = @(Get-Process -ErrorAction Stop | Where-Object { $_.ProcessName -eq 'consonance' })
  } catch { return $null }
  $now = Get-Date
  $out = @()
  foreach ($p in $all) {
    $age = $null
    try { if ($p.StartTime) { $age = ($now - $p.StartTime).TotalSeconds } } catch { }
    $handle = 0
    try { $handle = [int64]$p.MainWindowHandle } catch { }
    $out += [pscustomobject]@{ Id = $p.Id; HasWindow = ($handle -ne 0); AgeSeconds = $age }
  }
  return ,$out
}

function Test-GhostOnly($procs) {
  if (-not $procs -or @($procs).Count -eq 0) { return $false }
  foreach ($p in $procs) {
    if ($p.HasWindow) { return $false }
    if ($null -ne $p.AgeSeconds -and $p.AgeSeconds -lt $script:GhostGraceSeconds) { return $false }
  }
  return $true
}

function Resolve-ConsonanceHolder {
  # State: none | windowed | starting | ghost | unknown, and the pids.
  $procs = Get-ConsonanceProcesses
  $deadline = $null
  while ($true) {
    if ($null -eq $procs) { return @{ State = 'unknown'; Pids = @() } }
    if (@($procs).Count -eq 0) { return @{ State = 'none'; Pids = @() } }
    $pids = @($procs | ForEach-Object { $_.Id })
    if (-not (Test-GhostOnly $procs)) {
      $state = if (@($procs | Where-Object { $_.HasWindow }).Count -gt 0) { 'windowed' } else { 'starting' }
      return @{ State = $state; Pids = $pids }
    }
    if ($null -eq $deadline) { $deadline = (Get-Date).AddSeconds($script:GhostWaitSeconds) }
    if ((Get-Date) -ge $deadline) { return @{ State = 'ghost'; Pids = $pids } }
    Start-Sleep -Milliseconds 1000
    $procs = Get-ConsonanceProcesses
  }
}

# WHAT A CLICK SAYS WHEN CONSONANCE ALREADY RUNS. $null means "say nothing": the window came forward and it runs the current build, or
# the pull already named this windowless process in the same click. $old: a file the exe is built from is newer than it (Test-BuildOld).
function Get-RunningNotice([bool]$old) {
  $procs = Get-ConsonanceProcesses
  $pids = (@($procs | ForEach-Object { $_.Id }) -join ', ')
  if ((Test-GhostOnly $procs)) {
    if ($script:ghostNotified) { return $null }
    $why = if ($old) { "Your code changed, but a Consonance with NO WINDOW (pid $pids) is running and holds the exe, so the new build cannot be written." }
      else { "A Consonance with NO WINDOW (pid $pids) is running, so a second copy was not started." }
    return @{ Title = 'a Consonance with no window is running';
      Text = "$why`n`nThere is no window to close. End consonance.exe in Task Manager, then click the shortcut once." }
  }
  if ($procs -and -not @($procs | Where-Object { $_.HasWindow }).Count) {
    return @{ Title = 'Consonance is still starting';
      Text = "Consonance (pid $pids) was started a moment ago and has no window yet, so a second copy was not started.`n`nIf no window appears within half a minute, click the shortcut once more." }
  }
  if (-not $old) { return $null }
  return @{ Title = 'already running - still on the old build';
    Text = "Your code changed, but Consonance is already open, and Windows locks a running exe so the new build cannot be written while it is up.`n`nThe window you have is running the OLD build. Close it completely, then click the shortcut once to get the latest.`n`nNOT opening a second copy: two instances means two MCP servers, which is what broke the chair verbs on 2026-07-28." }
}

# A Consonance without a window is starting or closing, and either ends in seconds: wait for it, GhostWaitSeconds at most (not at all
# when the pull already did). $true when one is still there; $false when none is, so the click can open the app.
function Test-StillRunning {
  $deadline = (Get-Date).AddSeconds($script:GhostWaitSeconds)
  while ($true) {
    $procs = Get-ConsonanceProcesses
    if (-not $procs -or @($procs).Count -eq 0) { return $false }
    if ($script:ghostNotified -or @($procs | Where-Object { $_.HasWindow }).Count -or (Get-Date) -ge $deadline) { return $true }
    Start-Sleep -Milliseconds 500
  }
}

# Bring the open window to the front; a minimised one is restored first, because AppActivate leaves it on the taskbar.
function Show-RunningWindow {
  try {
    $id = @(Get-ConsonanceProcesses | Where-Object { $_.HasWindow } | ForEach-Object { $_.Id })[0]
    if (-not $id) { return }
    try {
      Add-Type -Namespace Consonance -Name Win -MemberDefinition @'
[DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);
[DllImport("user32.dll")] public static extern bool ShowWindowAsync(IntPtr h, int how);
'@ -ErrorAction Stop
      $h = (Get-Process -Id $id -ErrorAction Stop).MainWindowHandle
      if ([Consonance.Win]::IsIconic($h)) { [Consonance.Win]::ShowWindowAsync($h, 9) | Out-Null }   # 9 = SW_RESTORE
    } catch { }
    (New-Object -ComObject WScript.Shell).AppActivate($id) | Out-Null
  } catch { }
}

# --- PARK, DON'T REFUSE (L073, pane A, 2026-09-22) -------------------------------------------
# A dirty checkout used to make the launch skip the pull entirely: 09-21's uncommitted L070 made the 00:35 launch on L
# skip 66 commits and open an OLDER tree. Now the launch PARKS tracked changes in a stash, fast-forwards, and puts them
# back only when no parked path was touched by what arrived. Otherwise they stay parked and the Notify names the stash.
# Rules, each pinned by consonance/launch.park.test.js:
#   - at LAUNCH, not at Leave: launch sees every dirty case (a crash, a power cut, a close without Leave), and Leave
#     touched no git by rule.
#   - NEVER conflict markers in the tree: re-apply only on disjoint paths, and a failed re-apply resets the tree to the
#     pulled commit exactly, with the work still whole in the stash.
#   - NEVER pushed, no branch anywhere: the repo is public and WIP can hold anything. A stash is local to this machine,
#     and that is enough, because the dirty work only ever lived here.
#   - ONE RECORD per park: a JSON line in <git dir>\consonance-parked.jsonl (machine-local, never tracked, not in the data
#     dir, so no manifest rule), carrying every parked PATH. Git cannot say WHICH PANE wrote a file, so a pane that was
#     mid-lap at the last close finds its files named there, and the librarian matches them to the packets that named
#     each pane's owned files.
#   - An UNTRACKED file the pull would ADD at the same path makes --ff-only fail after the stash, so that case is
#     refused BEFORE anything is stashed, with the original refusal text and the colliding path.

# Lines of a git command's output, trimmed and non-empty, or $null when git failed. Paths unquoted (core.quotepath).
function Get-GitLines($git, $repo, [string[]]$gitArgs) {
  $out = & $git -C $repo -c core.quotepath=false @gitArgs 2>$null
  if ($LASTEXITCODE -ne 0) { return $null }
  return ,[string[]]@(@($out) | ForEach-Object { "$_".Trim() } | Where-Object { $_ })
}

# The name in a park's message: CONSONANCE_MACHINE, else ~/.consonance.json machine_tag, else the computer name.
function Get-ParkMachine {
  if ($env:CONSONANCE_MACHINE) { return $env:CONSONANCE_MACHINE }
  try {
    $cfg = Get-Content -LiteralPath (Join-Path $env:USERPROFILE '.consonance.json') -Raw -ErrorAction Stop | ConvertFrom-Json
    if ($cfg.machine_tag) { return "$($cfg.machine_tag)" }
  } catch { }
  return $env:COMPUTERNAME
}

# One JSON line per park, UTF-8 without a BOM (a BOM would make the first line unreadable to JSON.parse). A last line that a power cut
# left half-written is closed first, or the new record would be glued to it and lost.
function Save-ParkRecord($git, $repo, $record) {
  try {
    $dir = & $git -C $repo rev-parse --absolute-git-dir 2>$null
    if ($LASTEXITCODE -ne 0 -or -not $dir) { return }
    $file = Join-Path "$dir".Trim() 'consonance-parked.jsonl'
    $line = (ConvertTo-Json -InputObject $record -Compress -Depth 4) + "`n"
    try { $was = [System.IO.File]::ReadAllText($file); if ($was -and -not $was.EndsWith("`n")) { $line = "`n" + $line } } catch { }
    [System.IO.File]::AppendAllText($file, $line, (New-Object System.Text.UTF8Encoding $false))
  } catch { }
}

# A PARK NO LAUNCH REPORTED. The record is written last, so a launch cut off after its stash, or a `stash push` that made a stash and
# still ended with an error, leaves work in `git stash` that nothing names. This says every such park in one dialog and then records
# it, so it is said once. It only reads the stash: never applies, drops or changes one. The cut may also have come after the work was
# put back and before the drop, so the words do not claim it is missing.
# A stash belongs to every worktree of the repo while a record sits in the git dir of the one that parked, so all of them are read.
function Show-UnreportedParks($git, $repo) {
  try {
    $list = Get-GitLines $git $repo @('stash', 'list', '--format=%H %gs')
    $parks = @($list | ForEach-Object {
      if ($_ -cmatch '^([0-9a-f]{40,64}) On (?:\(no branch\)|[^: ]+): (park (\S.*) (\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ) behind=(\d+))$') {
        [pscustomobject]@{ stash = $Matches[1]; message = $Matches[2]; machine = $Matches[3]; at = $Matches[4]; behind = [int]$Matches[5]; paths = [string[]]@() }
      }
    })
    if (-not $parks.Count) { return }

    $common = "$(& $git -C $repo rev-parse --git-common-dir 2>$null)".Trim()
    if (-not $common) { return }
    if (-not [System.IO.Path]::IsPathRooted($common)) { $common = Join-Path $repo $common }
    $known = @{}
    foreach ($dir in @($common) + @(Get-ChildItem -LiteralPath (Join-Path $common 'worktrees') -Directory -Force -ErrorAction SilentlyContinue | ForEach-Object { $_.FullName })) {
      $lines = @()
      try { $lines = [System.IO.File]::ReadAllLines((Join-Path $dir 'consonance-parked.jsonl')) } catch { }
      foreach ($line in $lines) {
        try { $was = ConvertFrom-Json $line -ErrorAction Stop; if ($was.stash) { $known["$($was.stash)"] = $true } } catch { }   # a line that cannot be read records nothing
      }
    }
    $parks = @($parks | Where-Object { -not $known.ContainsKey($_.stash) })
    if (-not $parks.Count) { return }

    $say = foreach ($p in $parks) {
      $paths = Get-GitLines $git $repo @('diff', '--name-only', "$($p.stash)^1", $p.stash)
      if ($paths) { $p.paths = [string[]]$paths }
      $files = if (-not $p.paths.Count) { '(git could not list them)' } else { (@($p.paths | Select-Object -First 15) -join ', ') + $(if ($p.paths.Count -gt 15) { " and $($p.paths.Count - 15) more" }) }
      "  stash $($p.stash)`n  $($p.message)`n  Files: $files`n  To bring them back: git stash apply --index $($p.stash)"
    }
    Notify "A launch parked local changes in git stash and did not get to say so (it was cut off, or git ended with an error).`n`nThe work may already be back in your files, so check them first. The stash is kept as it is.`n`n$($say -join "`n`n")" 'parked local changes, not reported before' 30 'Yellow'
    foreach ($p in $parks) {
      Save-ParkRecord $git $repo ([ordered]@{ at = $p.at; machine = $p.machine; behind = $p.behind; stash = $p.stash; message = $p.message;
        paths = $p.paths; overlap = [string[]]@(); outcome = 'found-unreported' })
    }
  } catch { }   # a warning must never be able to break a launch
}

# --- THE PULL'S RECEIPT, AND A WAIT THAT LETS A LARGE CATCH-UP FINISH (W5, Lap W, pane B, 2026-11-13) ------------
# The case (exo_memory/loop/wake_level2_2026-11-13/launch_and_pull.md): the 08:41 launch on D opened 307 commits behind
# origin and nothing on disk said why. The fetch was receiving a 90.5 MB pack (`git rev-list --objects --disk-usage
# 0b85fead..8fd453c6` = 90,516,246) and was cut at the 20 s ceiling with 2,138,111 B received: tmp_pack_Hl1ze7 is
# still in .git/objects/pack, written last at 08:41:57.664.
#
# F1, the receipt. Every return of Update-FromOrigin writes %LOCALAPPDATA%\consonance\launch-pull.json (beside the fuse's
# claude-update.json, for the fuse's reason above), whatever happened. Fields, fixed by the spec's section 3 because the
# app's shelf stamp (W1) reads them: at, machine, launch_id, outcome, head_before, head_after, behind, fetch_ms,
# bytes_received, last_progress, why. outcome is one of pulled, current, skipped-running, skipped-branch, fetch-timeout,
# fetch-failed, refused-dirty, parked, ff-refused, error. The receipt dir is a PARAMETER, so the park tests write to a
# temp dir and never over the live receipt.
#
# The launch id. This script puts a fresh CONSONANCE_LAUNCH_ID in its own environment before the pull, writes the same id
# into the receipt, and the app inherits it, so the shelf can tell "this launch's pull" from an older receipt. The app
# REMOVES it from its own environment once read (critic E3, 00_critic.md:45-50): a child the app starts that relaunches
# the app (consonance/tools/relaunch.js drops it too) would otherwise hand the old id to an app that never pulled.
#
# F1b, the wait. The 20 s ceiling now holds only until the fetch opens a pack: index-pack writes tmp_pack_* in the
# objects\pack dir as bytes arrive. Once a NEW tmp_* file appears there, the launcher waits while new tmp_* bytes keep
# growing (polled each second), kills after 15 s with no growth, and never waits past 120 s (the fuse's cap). D066's
# no-answer server opens no pack, so it still ends at 20 s. `-c fetch.unpackLimit=1` makes git keep a pack for every
# fetch: below the default limit of 100 objects git unpacks loose and opens no tmp_pack_*, so a catch-up of one commit
# holding one large file would have been cut at 20 s as before (the spec's second reader, 00_lap_w_spec.md:611).
# NOT PROVEN, named (critic E2, 00_critic.md:38-43): at this morning's 113.7 KB/s the 120 s cap carries about 13.6 MB of
# the 90.5 MB; the wait finishes the recorded case only if the network was faster than that. The receipt's
# bytes_received, fetch_ms and last_progress at the next large catch-up are what answer it.

# The receipt, written like the fuse's: UTF-8 without a BOM, never throws (a launch must open whatever this does).
function Save-PullReceipt([string]$dir, $receipt) {
  try {
    if ($dir -and (Test-Path -LiteralPath $dir)) {
      $json = ConvertTo-Json -InputObject $receipt -Depth 3
      [System.IO.File]::WriteAllText((Join-Path $dir 'launch-pull.json'), $json + "`n", (New-Object System.Text.UTF8Encoding $false))
    }
  } catch { }
}

# Bytes in tmp_* files under $packDir whose names were not there before the fetch, or $null when there are none.
# THE SIZE IS READ THROUGH A HANDLE, NOT FROM THE LISTING. On Windows a directory entry's size for a file another process
# holds open for writing lags what has been written, and index-pack holds its tmp_pack_* open for the whole download:
# measured 2026-11-13 on D in launch.park.test.js (ii), the listing read 0 B for 15 s while a throttled 24 MB pack was
# arriving, and the wait cut it for silence at 16.3 s. (The recorded 2,138,111 B of tmp_pack_Hl1ze7 was read after the
# kill closed the handle.) A handle shared for read, write AND delete reports the real length and does not stop git
# writing or renaming the file at the end; if it cannot be opened, the listing's size is the fallback. Red first, with this
# open taken out (the listing alone): (ii) read 0 B and was cut at 16.3 s, (iv) read 0 B and was killed at 1.4 s.
# (Opening and closing a handle of our own also brings the listing up to date for the next poll, so a reader that opens the
# file and then trusts the listing passes too: what matters is that something opens it.)
function Get-NewTmpPackBytes([string]$packDir, [string[]]$before) {
  $n = $null
  try {
    foreach ($f in @(Get-ChildItem -LiteralPath $packDir -Filter 'tmp_*' -File -Force -ErrorAction Stop)) {
      if (@($before) -contains $f.Name) { continue }
      $len = $f.Length
      try {
        $share = [System.IO.FileShare]::ReadWrite -bor [System.IO.FileShare]::Delete
        $h = [System.IO.File]::Open($f.FullName, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read, $share)
        try { $len = $h.Length } finally { $h.Dispose() }
      } catch { }
      $n = [int64]$n + $len
    }
  } catch { }
  $n
}

# Wait for a fetch child. Until a new tmp_* file opens under $PackDir: $CeilingMs. After: while it grows, killed after
# $SilenceMs without growth, and never past $CapMs from the start. Returns exited, killed (ceiling | silence | cap |
# $null), ms, packSeen and bytes (the last size seen of the new tmp_* files). The whole tree is killed at a bound.
function Wait-FetchChild {
  param($Process, [string]$PackDir, [string[]]$Before = @(), [int]$CeilingMs = 20000, [int]$SilenceMs = 15000,
    [int]$CapMs = 120000, [int]$PollMs = 1000)
  $w = @{ exited = $false; killed = $null; ms = 0; packSeen = $false; bytes = $null }
  $sw = [System.Diagnostics.Stopwatch]::StartNew()
  $lastGrowth = 0
  while ($true) {
    if ($Process.WaitForExit($PollMs)) { $w.exited = $true; break }
    $now = $sw.ElapsedMilliseconds
    $b = if ($PackDir) { Get-NewTmpPackBytes $PackDir $Before } else { $null }
    if ($null -ne $b) {
      if (-not $w.packSeen) { $w.packSeen = $true; $lastGrowth = $now; $w.bytes = $b }
      elseif ($b -gt $w.bytes) { $lastGrowth = $now; $w.bytes = $b }
    }
    if (-not $w.packSeen) {
      if ($now -ge $CeilingMs) { $w.killed = 'ceiling'; break }
    } elseif ($now -ge $CapMs) { $w.killed = 'cap'; break }
    elseif (($now - $lastGrowth) -ge $SilenceMs) { $w.killed = 'silence'; break }
  }
  if ($w.killed) {
    & "$env:SystemRoot\System32\taskkill.exe" /PID $Process.Id /T /F 2>$null | Out-Null
    try { $Process.WaitForExit(5000) | Out-Null } catch { }
  }
  $w.ms = [int]$sw.ElapsedMilliseconds
  $w
}

# git's stderr, split at \r and \n: the last progress line, and the first line worth quoting as the reason.
function Get-FetchStderrLines([string]$text) {
  $segs = @("$text" -split "[\r\n]+" | ForEach-Object { $_.Trim() } | Where-Object { $_ })
  $isProgress = { param($s) $s -match '\(\d+/\d+\)' -or $s -match '\d+%' }
  $progress = @($segs | Where-Object { & $isProgress $_ })
  $why = @($segs | Where-Object { $_ -match '^(fatal|error|warning):' }) | Select-Object -First 1
  if (-not $why) { $why = @($segs | Where-Object { -not (& $isProgress $_) }) | Select-Object -First 1 }
  @{ lastProgress = $(if ($progress.Count) { $progress[-1] } else { $null }); why = $why }
}

# Did THIS fetch bring main? Shown by git's own note of the fetch (FETCH_HEAD), written since it began and naming main at the very commit
# origin/main now points at. An old copy of origin/main proves nothing: offline, the note is empty or older than the fetch.
function Test-MainArrived([string]$git, [string]$repo, [datetime]$since) {
  try {
    $note = "$(& $git -C $repo rev-parse --git-path FETCH_HEAD 2>$null)".Trim()
    if (-not $note) { return $false }
    if (-not [System.IO.Path]::IsPathRooted($note)) { $note = Join-Path $repo $note }
    if ((Get-Item -LiteralPath $note -Force -ErrorAction Stop).LastWriteTimeUtc -lt $since) { return $false }
    $said = @(Get-Content -LiteralPath $note -ErrorAction Stop | Where-Object { $_ -match "^[0-9a-f]{40,64}\t[^\t]*\tbranch 'main' of " })
    if ($said.Count -ne 1) { return $false }
    $now = "$(& $git -C $repo rev-parse --verify --quiet refs/remotes/origin/main 2>$null)".Trim()
    return ($now -and $now -eq ($said[0] -split "\t")[0])
  } catch { return $false }
}

# --- A PULL THAT WAS CUT OFF HALF-WAY ------------------------------------------------------------
# The power goes, or the machine is shut down, while git is fast-forwarding: some files are already the new ones, HEAD is still the old commit
# and git's index.lock is left behind. Every later launch then saw "local changes", could not park them past the lock, and refused, naming files
# nobody had touched. So before the fetch this looks for that state and puts the checkout back to its own commit; the pull below then runs as ever.
#
# HOW IT TELLS A CUT PULL FROM SOMEONE'S WORK: by content. A pull can only have been going to a commit origin/main pointed at (its reflog). A file
# that differs from HEAD is the pull's when its bytes are that commit's, or, under a lock, the first part of them (git was writing it), or when it
# is gone (git removes before it writes). A file the pull does not touch is someone's work and is left alone. A file the pull DOES touch whose
# content is neither is not guessed at: nothing at all is changed, and the dialog names it.
# Every file is copied to <git dir>\consonance-cut-pull\<time>\files before it is put back, and the copies stay.

# git with raw bytes both ways: PowerShell 5.1 would read and pipe paths in the console's code page. $null when it failed.
function Invoke-GitRaw([string]$git, [string]$repo, [string]$arguments, [string]$stdin = '') {
  $psi = New-Object System.Diagnostics.ProcessStartInfo
  $psi.FileName = $git
  $psi.Arguments = "-C `"$repo`" $arguments"
  $psi.UseShellExecute = $false; $psi.CreateNoWindow = $true
  $psi.RedirectStandardInput = $true; $psi.RedirectStandardOutput = $true; $psi.RedirectStandardError = $true
  $psi.EnvironmentVariables['GIT_LITERAL_PATHSPECS'] = '1'
  $p = [System.Diagnostics.Process]::Start($psi)
  $out = New-Object System.IO.MemoryStream
  $copy = $p.StandardOutput.BaseStream.CopyToAsync($out)
  $err = $p.StandardError.ReadToEndAsync()
  $in = (New-Object System.Text.UTF8Encoding $false).GetBytes($stdin)
  try { $p.StandardInput.BaseStream.Write($in, 0, $in.Length); $p.StandardInput.BaseStream.Close() } catch { }   # git ended first: its exit code says why
  $copy.Wait(); $p.WaitForExit()
  if ($p.ExitCode -ne 0) { $script:gitRawError = "$($err.Result)".Trim(); return $null }
  return ,$out.ToArray()
}

# A --raw -z listing as path -> { status, mode, old, new }, or $null when git failed.
function Get-RawDiff([string]$git, [string]$repo, [string]$arguments) {
  $bytes = Invoke-GitRaw $git $repo $arguments
  if ($null -eq $bytes) { return $null }
  $map = New-Object 'System.Collections.Generic.Dictionary[string,object]' ([System.StringComparer]::Ordinal)
  $t = [System.Text.Encoding]::UTF8.GetString($bytes).Split([char]0)
  for ($i = 0; $i + 1 -lt $t.Length; $i += 2) {
    $f = $t[$i].TrimStart(':').Split(' ')
    $map[$t[$i + 1]] = @{ mode = $f[1]; old = $f[2]; new = $f[3]; status = $f[4].Substring(0, 1) }
  }
  return $map
}

# The pids of the gits that may still be at work behind this index.lock; 'unknown' when that cannot be told, nothing when it was left behind.
# A commit waiting in its editor holds the lock with the file closed, so the processes are asked too. The holder started before it wrote its lock,
# so a later git does not count; nor does one told to work in another folder, or one that never takes this lock. A git that names no folder may be
# at work anywhere, so it is given $waitSeconds to end.
function Get-LockHolders([string]$repo, [string]$lock, [int]$waitSeconds = 10) {
  try {
    $was = Get-Item -LiteralPath $lock -Force -ErrorAction Stop
    $here = $repo.Replace('\', '/').TrimEnd('/')
    $until = (Get-Date).AddSeconds($waitSeconds)
    Start-Sleep -Seconds 2
    while ($true) {
      $now = Get-Item -LiteralPath $lock -Force -ErrorAction Stop
      if ($now.LastWriteTimeUtc -ne $was.LastWriteTimeUtc -or $now.Length -ne $was.Length) { return 'unknown' }
      $h = [System.IO.File]::Open($lock, 'Open', 'ReadWrite', 'None'); $h.Dispose()
      $holders = @()
      foreach ($p in @(Get-CimInstance Win32_Process -Filter "Name='git.exe'" -OperationTimeoutSec 5 -ErrorAction Stop)) {
        if ($p.CreationDate -and $p.CreationDate.ToUniversalTime() -gt $now.LastWriteTimeUtc) { continue }
        $c = "$($p.CommandLine)".Replace('\', '/')
        if ($c -match '\s(fetch|push|clone|init|upload-pack|receive-pack|index-pack|pack-objects|unpack-objects|rev-list|cat-file|credential\S*|remote-\S+|fsmonitor--daemon|maintenance|gc|repack)(\s|$)') { continue }
        if ($c -match '\s-C\s+(?:"([^"]+)"|(\S+))') {
          $at = "$($Matches[1])$($Matches[2])".TrimEnd('/')
          if ([System.IO.Path]::IsPathRooted($at) -and $at -ine $here -and -not $at.StartsWith("$here/", [System.StringComparison]::OrdinalIgnoreCase)) { continue }
        }
        $holders += $p.ProcessId
      }
      if (-not $holders.Count -or (Get-Date) -ge $until) { return $holders }
      Start-Sleep -Milliseconds 500
    }
  } catch { return 'unknown' }
}

# Is this file the first part of what the commit holds at this path? A power cut can leave the rest of it as zero bytes.
function Test-CutWrite([string]$git, [string]$repo, [string]$file, [string]$commit, [string]$path) {
  $want = Invoke-GitRaw $git $repo "cat-file --filters `"${commit}:$path`""
  if ($null -eq $want) { return $false }
  $latin = [System.Text.Encoding]::GetEncoding(28591)
  $has = $latin.GetString([System.IO.File]::ReadAllBytes($file)).TrimEnd([char]0)
  return $latin.GetString($want).StartsWith($has, [System.StringComparison]::Ordinal)
}

# What a cut pull to $commit would explain here. mine: paths the pull touches with content that is not the pull's. restore: paths of HEAD to put
# back. added: paths HEAD does not have. inIndex: those of them the index holds. $null when git could not say.
function Find-CutPull([string]$git, [string]$repo, [string]$commit, $staged, $changed, [bool]$locked) {
  $pull = Get-RawDiff $git $repo "diff-tree -r -z --raw --no-renames --no-abbrev HEAD $commit"
  if ($null -eq $pull) { return $null }
  $r = @{ mine = @(); restore = @(); added = @(); inIndex = @(); whole = $true }
  $look = @()
  foreach ($path in $pull.Keys) {
    $d = $pull[$path]; $s = $staged[$path]
    if (-not $s -or $s.status -ne $d.status -or $s.new -ne $d.new) { $r.whole = $false; if ($s) { $r.mine += $path; continue } }
    $there = [System.IO.File]::Exists((Join-Path $repo $path))
    if ($d.status -eq 'A') { if (-not $there -and -not $s) { continue } } elseif (-not $s -and -not $changed.Contains($path)) { continue }
    if ($there) { $look += $path }
    elseif ($d.status -ne 'D' -and -not $locked) { $r.mine += $path; continue }
    if ($d.status -eq 'A') { $r.added += $path; if ($s) { $r.inIndex += $path } } else { $r.restore += $path }
  }
  if ($look.Count) {
    $hashes = Invoke-GitRaw $git $repo 'hash-object --stdin-paths' (($look -join "`n") + "`n")
    if ($null -eq $hashes) { return $null }
    $hashes = [System.Text.Encoding]::ASCII.GetString($hashes).Trim() -split "\r?\n"
    if ($hashes.Count -ne $look.Count) { return $null }
    for ($i = 0; $i -lt $look.Count; $i++) {
      $d = $pull[$look[$i]]
      if ($hashes[$i] -eq $d.new -or $hashes[$i] -eq $d.old) { continue }
      if ($locked -and $d.status -ne 'D' -and $d.mode -like '100*' -and (Test-CutWrite $git $repo (Join-Path $repo $look[$i]) $commit $look[$i])) { continue }
      $r.mine += $look[$i]
    }
  }
  return $r
}

# state: 'none' (nothing to repair), 'repaired' (files, kept), 'busy' (holders), 'unclear' (mine), or 'failed' (why, kept).
function Repair-CutPull([string]$git, [string]$repo) {
  $dir = "$(& $git -C $repo rev-parse --absolute-git-dir 2>$null)".Trim()
  if (-not $dir) { return @{ state = 'none' } }
  $lock = Join-Path $dir 'index.lock'
  $locked = Test-Path -LiteralPath $lock
  $staged = Get-RawDiff $git $repo 'diff-index --cached -r -z --raw --no-renames --no-abbrev HEAD'
  # Without a lock only one state is a cut pull: the index is already the new commit's, whole, and HEAD is not.
  if ($null -eq $staged -or (-not $locked -and -not $staged.Count)) { return @{ state = 'none' } }

  $head = "$(& $git -C $repo rev-parse HEAD 2>$null)".Trim()
  $now = Get-GitLines $git $repo @('rev-parse', '-q', '--verify', 'refs/remotes/origin/main')
  $was = Get-GitLines $git $repo @('reflog', 'show', '--format=%H', 'refs/remotes/origin/main')
  $goals = @(@($now; $was) |
    Where-Object { $_ -and $_ -ne $head } | Select-Object -Unique -First 20 | Where-Object { & $git -C $repo merge-base --is-ancestor $head $_ 2>$null; $LASTEXITCODE -eq 0 })
  if (-not $goals.Count) { return @{ state = 'none' } }
  if ($locked) { $holders = @(Get-LockHolders $repo $lock); if ($holders.Count) { return @{ state = 'busy'; holders = $holders } } }

  $changed = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::Ordinal)
  $status = Invoke-GitRaw $git $repo '--no-optional-locks status --porcelain -z --untracked-files=no --no-renames'
  if ($null -eq $status) { return @{ state = 'none' } }
  foreach ($line in [System.Text.Encoding]::UTF8.GetString($status).Split([char]0)) { if ($line.Length -gt 3) { [void]$changed.Add($line.Substring(3)) } }

  $cut = $null; $mine = $null
  foreach ($goal in $goals) {
    $found = Find-CutPull $git $repo $goal $staged $changed $locked
    if ($null -eq $found) { continue }
    if (-not $locked -and -not $found.whole) { continue }
    if (-not $found.mine.Count) { $cut = $found; break }
    if ($null -eq $mine -or $found.mine.Count -lt $mine.Count) { $mine = $found.mine }
  }
  if (-not $cut) { if ($mine) { return @{ state = 'unclear'; mine = $mine } } else { return @{ state = 'none' } } }

  $keep = Join-Path $dir ('consonance-cut-pull\' + (Get-Date).ToUniversalTime().ToString('yyyyMMdd-HHmmss-fff'))
  $files = @($cut.restore + $cut.added)
  try {
    New-Item -ItemType Directory -Force -Path $keep -ErrorAction Stop | Out-Null
    [System.IO.File]::Copy((Join-Path $dir 'index'), (Join-Path $keep 'index'))
    foreach ($path in $files) {
      $from = Join-Path $repo $path
      if (-not [System.IO.File]::Exists($from)) { continue }
      $to = Join-Path (Join-Path $keep 'files') $path
      [void][System.IO.Directory]::CreateDirectory([System.IO.Path]::GetDirectoryName($to))
      [System.IO.File]::Copy($from, $to)
      if ((Get-FileHash -LiteralPath $from -ErrorAction Stop).Hash -ne (Get-FileHash -LiteralPath $to -ErrorAction Stop).Hash) { throw "the copy of $path does not match it" }
    }
    if ($locked) { [System.IO.File]::Move($lock, (Join-Path $keep 'index.lock')) }
  } catch { return @{ state = 'failed'; why = "keeping a copy failed, so nothing was changed: $($_.Exception.Message)"; kept = $keep } }

  $why = $null
  try {
    if ($cut.inIndex.Count -and $null -eq (Invoke-GitRaw $git $repo 'reset -q HEAD --pathspec-from-file=- --pathspec-file-nul' ($cut.inIndex -join "`0"))) { throw $script:gitRawError }
    if ($cut.restore.Count -and $null -eq (Invoke-GitRaw $git $repo 'checkout -q HEAD --pathspec-from-file=- --pathspec-file-nul' ($cut.restore -join "`0"))) { throw $script:gitRawError }
    foreach ($path in $cut.added) { [System.IO.File]::Delete((Join-Path $repo $path)) }
  } catch { $why = "$($_.Exception.Message)" }
  if ($null -ne $why) {
    # The lock goes back, so the next launch sees the same thing and tries again.
    if ($locked) { try { [System.IO.File]::Copy((Join-Path $keep 'index.lock'), $lock) } catch { } }
    return @{ state = 'failed'; why = $why; kept = $keep }
  }
  return @{ state = 'repaired'; files = $files.Count; kept = $keep }
}

function Update-FromOrigin {
  param(
    [string]$repo,
    [string]$ReceiptDir = (Get-FuseReceiptDir),
    [string]$LaunchId = $env:CONSONANCE_LAUNCH_ID,
    [int]$FetchCeilingMs = 20000,
    [int]$SilenceMs = 15000,
    [int]$CapMs = 120000,
    [int]$PollMs = 1000
  )
  $ErrorActionPreference = 'SilentlyContinue'   # function scope: a native stderr line never throws here
  $rc = [ordered]@{
    at = (Get-Date).ToUniversalTime().ToString('o'); machine = $null; launch_id = $LaunchId; outcome = $null
    head_before = $null; head_after = $null; behind = $null; fetch_ms = $null; bytes_received = $null
    last_progress = $null; why = $null
  }
  $git = $null
  $readable = $false   # a checkout git can read, with no Consonance running
  $repaired = $null
  $missed = $null     # what the fetch could not bring, when main itself came
  try {
    try { $rc.machine = Get-ParkMachine } catch { $rc.machine = $env:COMPUTERNAME }
    $holder = Resolve-ConsonanceHolder
    if ($holder.State -eq 'ghost') {
      $rc.outcome = 'skipped-running'; $rc.why = "a Consonance with no window is running (pid $($holder.Pids -join ', '))"
      $script:ghostNotified = $true
      Notify "A Consonance with no window (pid $($holder.Pids -join ', ')) is running, so the check for a newer version was skipped: pulling under it would put its live seats on a newer tree than the exe that runs them.`n`nEnd consonance.exe in Task Manager, then click the shortcut once." 'not updated - a Consonance with no window is running' 15 'Yellow'
      return
    }
    if ($holder.State -eq 'unknown') {
      $rc.outcome = 'skipped-running'; $rc.why = 'could not tell whether Consonance is already running'
      Notify "Could not tell whether Consonance is already running, so the check for a newer version was skipped.`n`nOpening what is on this disk." 'not updated' 8 'Yellow'
      return
    }
    if ($holder.State -ne 'none') {
      $rc.outcome = 'skipped-running'; $rc.why = "Consonance is running ($($holder.State), pid $($holder.Pids -join ', '))"
      Write-Host '  pull: Consonance is running - not touching the checkout.' -ForegroundColor DarkGray
      return
    }
    $gitCmd = Get-Command 'git.exe' -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $gitCmd) {
      $rc.outcome = 'error'; $rc.why = 'git was not found on PATH'
      Notify "Could not check for a newer version: git was not found on PATH.`n`nOpening what is on this disk." 'not updated' 8 'Yellow'
      return
    }
    $git = $gitCmd.Source
    $repo = "$repo".TrimEnd('\')

    $branch = & $git -C $repo rev-parse --abbrev-ref HEAD 2>$null
    if ($LASTEXITCODE -ne 0) {
      $git = $null   # not a checkout: no head_after to read
      $rc.outcome = 'error'; $rc.why = "not a git checkout: $repo"
      Notify "Could not check for a newer version: this folder is not a git checkout.`n  $repo`n`nOpening what is on this disk." 'not updated' 8 'Yellow'
      return
    }
    $readable = $true
    $rc.head_before = "$(& $git -C $repo rev-parse HEAD 2>$null)".Trim()
    if ("$branch".Trim() -ne 'main') {
      $rc.outcome = 'skipped-branch'; $rc.why = "on '$("$branch".Trim())', not main"
      Write-Host "  pull: on '$("$branch".Trim())', not main - not pulling." -ForegroundColor DarkGray
      return
    }

    $cut = Repair-CutPull $git $repo
    if ($cut.state -eq 'repaired') {
      $repaired = "an earlier update was cut off half-way; $($cut.files) file(s) were put back, with copies in $($cut.kept)"
      Write-Host "  pull: $repaired." -ForegroundColor Yellow
    } elseif ($cut.state -eq 'busy') {
      $rc.outcome = 'refused-dirty'; $rc.why = "git's index.lock is there and a git may be at work (pid $($cut.holders -join ', '))"
      Notify "Not checked for a newer version: git may be at work in this checkout (its index.lock is there; git pid $($cut.holders -join ', ')).`n`nWhen that git has ended, click the shortcut again. If it was an update that was cut off, the click finishes it.`n`nOpening what is on this disk." 'not updated - git is at work' 12 'Yellow'
      return
    } elseif ($cut.state -eq 'unclear') {
      $rc.outcome = 'refused-dirty'; $rc.why = 'an earlier update was cut off half-way, and these files hold something else: ' + ($cut.mine -join ', ')
      $named = (@($cut.mine | Select-Object -First 15) -join "`n  ") + $(if ($cut.mine.Count -gt 15) { "`n  and $($cut.mine.Count - 15) more" })
      Notify "An earlier update of this checkout was cut off half-way (git left its index.lock behind). It was not repaired, because these files are neither the old version nor the new one, so they may hold your own changes:`n  $named`n`nNothing was touched. Move your version of them somewhere else, then click the shortcut again and the update finishes.`n`nOpening what is on this disk, which may be part old and part new." 'not updated - an earlier update was cut off' 30 'Yellow'
      return
    } elseif ($cut.state -eq 'failed') {
      $rc.outcome = 'refused-dirty'; $rc.why = "an earlier update was cut off half-way, and repairing it failed: $($cut.why)"
      Notify "An earlier update of this checkout was cut off half-way, and putting it right failed:`n  $($cut.why)`n`nCopies of the files it was about are in:`n  $($cut.kept)`n`nThe next click tries again. Opening what is on this disk, which may be part old and part new." 'not updated - an earlier update was cut off' 30 'Yellow'
      return
    }

    $dirty = & $git -C $repo status --porcelain --untracked-files=no 2>$null
    if ($LASTEXITCODE -ne 0) {
      $rc.outcome = 'error'; $rc.why = 'git status failed'
      Notify "Could not check for a newer version: git status failed.`n`nOpening what is on this disk." 'not updated' 8 'Yellow'
      return
    }

    # Where index-pack writes: --git-path follows a worktree to the common dir. Relative output is relative to $repo.
    $packDir = "$(& $git -C $repo rev-parse --git-path objects/pack 2>$null)".Trim()
    if ($packDir -and -not [System.IO.Path]::IsPathRooted($packDir)) { $packDir = Join-Path $repo $packDir }
    $before = [string[]]@()
    try { $before = [string[]]@(Get-ChildItem -LiteralPath $packDir -Filter 'tmp_*' -File -Force -ErrorAction Stop | ForEach-Object { $_.Name }) } catch { }

    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = $git
    # Every head, not main alone: tools\handoff-check.js counts each origin branch's commits not in main from refs/remotes/origin/*,
    # and a main-only fetch left those refs a snapshot (86 tracked against 113 heads on origin). No --prune: a head deleted on origin
    # keeps its tracking ref here until someone prunes; a ref deletion is not this fetch's call. One fetch, so the ceiling below is unchanged.
    $psi.Arguments = "-C `"$repo`" -c http.lowSpeedLimit=1000 -c http.lowSpeedTime=15 -c fetch.unpackLimit=1 fetch --quiet --progress origin +refs/heads/*:refs/remotes/origin/*"
    $psi.UseShellExecute = $false
    $psi.CreateNoWindow = $true
    $psi.RedirectStandardError = $true   # drained asynchronously below: an undrained --progress pipe can stall git
    $psi.EnvironmentVariables['GIT_TERMINAL_PROMPT'] = '0'
    $psi.EnvironmentVariables['GCM_INTERACTIVE'] = 'never'
    $fetchBegan = (Get-Date).ToUniversalTime()
    $fetch = [System.Diagnostics.Process]::Start($psi)   # NOT Start-Process -PassThru - see above
    $errTask = $fetch.StandardError.ReadToEndAsync()
    $w = Wait-FetchChild -Process $fetch -PackDir $packDir -Before $before -CeilingMs $FetchCeilingMs -SilenceMs $SilenceMs -CapMs $CapMs -PollMs $PollMs
    if ($w.exited) { $fetch.WaitForExit() }
    $rc.fetch_ms = $w.ms
    $rc.bytes_received = $w.bytes
    $errText = $null
    try { if ($errTask.Wait(5000)) { $errText = "$($errTask.Result)" } } catch { }
    $lines = Get-FetchStderrLines $errText
    $rc.last_progress = $lines.lastProgress
    if ($w.killed) {
      $rc.outcome = 'fetch-timeout'
      $rc.why = switch ($w.killed) {
        'ceiling' { "no pack had started arriving within $([int]($FetchCeilingMs / 1000)) s" }
        'silence' { "the download stalled: no new bytes for $([int]($SilenceMs / 1000)) s" }
        default   { "the download did not finish within $([int]($CapMs / 1000)) s" }
      }
      if ($lines.why) { $rc.why += "; git said: $($lines.why)" }
      if ($w.killed -eq 'ceiling') {
        Notify "Checking for a newer version took more than $([int]($FetchCeilingMs / 1000)) seconds (a slow or blocked network), so it was stopped.`n`nOpening what is on this disk." 'not updated - network too slow' 8 'Yellow'
      } else {
        Notify "Downloading the newer version was stopped: $($rc.why). $($w.bytes) bytes had arrived.`n`nOpening what is on this disk, which is OLDER than origin. The next launch tries again." 'not updated - download stopped' 10 'Yellow'
      }
      return
    }
    if ($fetch.ExitCode -ne 0 -and (Test-MainArrived $git $repo $fetchBegan)) {
      # One branch that cannot be stored (x deleted on origin and x/y made: git keeps no x/y beside the old copy of x) fails the whole fetch.
      # Main came all the same, so the update goes on; the receipt and the console say what did not come.
      $missed = 'not everything on origin arrived: ' + $(if ($lines.why) { $lines.why } else { "git fetch exited $($fetch.ExitCode)" })
      Write-Host "  pull: main arrived, but $missed" -ForegroundColor Yellow
    } elseif ($fetch.ExitCode -ne 0) {
      $rc.outcome = 'fetch-failed'
      $rc.why = if ($lines.why) { $lines.why } else { "git fetch exited $($fetch.ExitCode)" }
      Notify "Could not reach origin to check for a newer version (offline, or the network blocked it).`n`nOpening what is on this disk." 'not updated' 8 'Yellow'
      return
    }

    $behind = & $git -C $repo rev-list --count 'HEAD..origin/main' 2>$null
    if ($LASTEXITCODE -ne 0) {
      $rc.outcome = 'error'; $rc.why = 'could not compare with origin/main'
      Notify "Could not compare with origin/main.`n`nOpening what is on this disk." 'not updated' 8 'Yellow'
      return
    }
    $behind = [int]("$behind".Trim())
    $rc.behind = $behind

    if ($behind -eq 0) {
      $rc.outcome = 'current'
      if ($dirty) { Write-Host '  pull: already current; tracked files have local changes.' -ForegroundColor DarkGray }
      return
    }
    if ($dirty) {
      # PARK, DON'T REFUSE (L073) - see the block above Get-GitLines. Every early exit below leaves the checkout exactly
      # as it was and says the original sentence, so a park that cannot be done safely is the old refusal, never a half.
      $refuse = "origin/main has $behind new commit(s), but files in this checkout have local changes, so NOT pulling - local work is never merged over.`n`nOpening what is on this disk, which is OLDER than origin."

      # (b) an untracked file the pull would ADD at the same path: refused BEFORE anything is stashed.
      $untracked = Get-GitLines $git $repo @('ls-files', '--others', '--exclude-standard')
      $added = Get-GitLines $git $repo @('diff', '--name-only', '--diff-filter=A', 'HEAD', 'origin/main')
      if ($null -eq $untracked -or $null -eq $added) { $rc.outcome = 'refused-dirty'; $rc.why = 'local changes, and git could not list the untracked or added paths'; Notify $refuse 'not updated - local changes' 12 'Yellow'; return }
      $collide = @($untracked | Where-Object { $added -contains $_ })
      if ($collide.Count) {
        $rc.outcome = 'refused-dirty'; $rc.why = 'an untracked file is at a path the pull adds: ' + ($collide -join ', ')
        Notify ($refuse + "`n`nAn untracked file here is at a path the pull adds, so the pull would fail half-way: " + ($collide -join ', ')) 'not updated - local changes' 12 'Yellow'
        return
      }

      $oldHead = "$(& $git -C $repo rev-parse HEAD 2>$null)".Trim()
      $prior = "$(& $git -C $repo rev-parse -q --verify refs/stash 2>$null)".Trim()
      $machine = Get-ParkMachine
      $stamp = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')
      $message = "park $machine $stamp behind=$behind"
      & $git -C $repo stash push --quiet -m $message 2>$null | Out-Null
      $pushed = ($LASTEXITCODE -eq 0)
      $sha = "$(& $git -C $repo rev-parse -q --verify refs/stash 2>$null)".Trim()
      if (-not $pushed -or -not $sha -or $sha -eq $prior) { $rc.outcome = 'refused-dirty'; $rc.why = 'local changes, and parking them in a stash failed'; Notify $refuse 'not updated - local changes' 12 'Yellow'; return }
      $paths = Get-GitLines $git $repo @('diff', '--name-only', "$sha^1", $sha)
      if ($null -eq $paths) { $paths = [string[]]@() }
      $record = [ordered]@{ at = $stamp; machine = $machine; behind = $behind; stash = $sha; message = $message;
        paths = $paths; overlap = [string[]]@(); outcome = '' }
      $dropPark = {
        $list = Get-GitLines $git $repo @('stash', 'list', '--format=%H')
        $i = if ($list) { [array]::IndexOf($list, $sha) } else { -1 }
        if ($i -ge 0) { & $git -C $repo stash drop --quiet "stash@{$i}" 2>$null | Out-Null }
      }

      $why = & $git -C $repo merge --ff-only --quiet 'origin/main' 2>&1
      if ($LASTEXITCODE -ne 0) {
        # HEAD did not move, so the park goes straight back where it was.
        $reason = (@($why) | ForEach-Object { "$_".Trim() } | Where-Object { $_ } | Select-Object -First 1)
        & $git -C $repo stash apply --index --quiet $sha 2>$null | Out-Null
        if ($LASTEXITCODE -eq 0) { & $dropPark; $record.outcome = 'restored-not-pulled' } else { $record.outcome = 'parked-not-pulled' }
        $rc.outcome = 'ff-refused'; $rc.why = "$reason"; if ($record.outcome -eq 'parked-not-pulled') { $rc.why += " (local changes parked in stash $sha)" }
        $kept = if ($record.outcome -eq 'parked-not-pulled') { "`n`nYour local changes are PARKED in stash $sha ($message): git stash apply --index $sha" } else { '' }
        Notify "origin/main has $behind new commit(s), but git refused to fast-forward to it, so nothing was merged or overwritten.`n`ngit said: $reason$kept`n`nOpening what is on this disk." 'not updated' 12 'Yellow'
        Save-ParkRecord $git $repo $record
        return
      }

      $pulled = Get-GitLines $git $repo @('diff', '--name-only', $oldHead, 'HEAD')
      if ($null -eq $pulled) { $pulled = $paths }            # cannot tell what arrived: treat every parked path as touched
      $record.overlap = [string[]]@($paths | Where-Object { $pulled -contains $_ })
      if (-not $record.overlap.Count) {
        & $git -C $repo stash apply --index --quiet $sha 2>$null | Out-Null
        if ($LASTEXITCODE -eq 0) {
          & $dropPark
          $record.outcome = 'reapplied'
          Save-ParkRecord $git $repo $record
          $rc.outcome = 'pulled'; $rc.why = "parked $($paths.Count) changed file(s) and put them back"
          Write-Host "  pull: parked $($paths.Count) changed file(s), fast-forwarded $behind commit(s) from origin/main, and put them back." -ForegroundColor Green
          return
        }
        # NEVER conflict markers: the tree goes back to exactly the pulled commit; the work is whole in the stash.
        & $git -C $repo reset --hard --quiet HEAD 2>$null | Out-Null
        $record.outcome = 'parked-apply-failed'
      } else {
        $record.outcome = 'parked'
      }
      $rc.outcome = 'parked'; $rc.why = "local changes parked in stash $sha ($($record.outcome))"
      $overlapText = if ($record.overlap.Count) { "These parked files were also changed by what arrived: " + ($record.overlap -join ', ') } else { "Putting them back failed, so the tree is exactly the pulled commit." }
      Notify "Fast-forwarded $behind commit(s) from origin/main. Your local changes were PARKED, not merged, and are still parked:`n  stash $sha`n  $message`n`n$overlapText`n`nParked files: $($paths -join ', ')`nTo bring them back after checking: git stash apply --index $sha" 'updated - local changes parked' 20 'Yellow'
      Save-ParkRecord $git $repo $record   # after the dialog: a launch cut off before it leaves the park for the next one to say
      return
    }

    $why = & $git -C $repo merge --ff-only --quiet 'origin/main' 2>&1
    if ($LASTEXITCODE -ne 0) {
      $reason = (@($why) | ForEach-Object { "$_".Trim() } | Where-Object { $_ } | Select-Object -First 1)
      $rc.outcome = 'ff-refused'; $rc.why = "$reason"
      Notify "origin/main has $behind new commit(s), but git refused to fast-forward to it, so nothing was merged or overwritten.`n`ngit said: $reason`n`nOpening what is on this disk." 'not updated' 12 'Yellow'
      return
    }
    $rc.outcome = 'pulled'
    Write-Host "  pull: fast-forwarded $behind commit(s) from origin/main." -ForegroundColor Green
  } catch {
    $rc.outcome = 'error'; $rc.why = "the update check threw: $($_.Exception.Message)"
    Notify "The update check failed unexpectedly and was skipped.`n`n$($_.Exception.Message)`n`nOpening what is on this disk." 'not updated' 8 'Yellow'
  } finally {
    # Every return above passes here, so every launch leaves a receipt (F1).
    if (-not $rc.outcome) { $rc.outcome = 'error'; $rc.why = 'a return named no outcome' }
    if ($missed) { $rc.why = if ($rc.why) { "$($rc.why); $missed" } else { $missed } }
    if ($repaired) { $rc.why = if ($rc.why) { "$($rc.why); $repaired" } else { $repaired } }
    if ($git) { try { $h = "$(& $git -C $repo rev-parse HEAD 2>$null)".Trim(); if ($h) { $rc.head_after = $h } } catch { } }
    Save-PullReceipt $ReceiptDir $rc
    if ($readable) { Show-UnreportedParks $git $repo }   # after this launch's own park has its record
  }
}
# One id per launch, in this process's environment so the app started below inherits it; the receipt carries the same id.
$env:CONSONANCE_LAUNCH_ID = [guid]::NewGuid().ToString()
Update-FromOrigin $root
# --- PULL BEFORE THE REBUILD CHECK -- END -----------------------------------------------------

# What the pull brought may include hooks: they go in from here, before a seat is up. A click on a running app pulls nothing, so there it
# only brings the hooks level with the commit this checkout already holds.
Start-HookCheck

# --- THE HANDOFF CHECK (L305, pane C): warn only, never waited on --------------------------------
# tools\handoff-check.js reads what this machine owes the other (main against origin, unlanded branches, the exe against landed app
# code, install.ps1 -Check, exo_memory\loop\OWED.md, the releases the handoffs name) and writes its lines to <data>\handoff-check.json,
# which the librarian's SessionStart line shows. Started detached just after the pull, so origin is fresh and the app never waits for
# its full run (about 4 s on L). A missing node, a missing script or a failed start changes nothing here.
try {
  $hcNode = (Get-Command node -ErrorAction SilentlyContinue).Source
  $hcTool = Join-Path $root 'tools\handoff-check.js'
  if ($hcNode -and (Test-Path $hcTool)) { Start-Process -FilePath $hcNode -ArgumentList @("`"$hcTool`"") -WindowStyle Hidden | Out-Null }
} catch { }

# --- THE INTERRUPTED DREAM, RETRIED ------------------------------------------------------------
# Dream-at-close fired correctly on 2026-08-10 and produced nothing. The shim's own log says why:
#
#     2026-08-10 04:30:01  launch
#     2026-08-10 04:30:02  exit 0
#     2026-08-10 07:58:14  launch          <- no exit line, ever
#
# Every other run pairs. That one started and the machine went away underneath it - the keeper
# closed the app and put the laptop in a bag inside thirty seconds, with coworkers arriving. Which
# is not an edge case: it is this bed's normal shutdown, and the reason the timer schedule was
# abandoned in the first place. Closing is still the right TRIGGER; assuming thirty seconds of
# grace after it was the wrong part.
#
# So the unpaired line becomes the signal. If the log's last entry is a `launch` with no `exit`,
# the previous dream was interrupted and gets one more chance HERE - before the app starts, which
# is the one moment the machine is provably alive and no consonance process exists for the
# runner's own live-session guard to trip over.
#
# Self-resolving by construction: the retry's shim appends its own launch AND exit, so the log no
# longer ends unpaired. If the retry is interrupted too, it ends unpaired again and retries next
# launch. No extra state file, and nothing to get out of sync with the thing it describes.
#
# TWO LIMITS, stated rather than discovered later:
#
#   `exit 0` does not mean a dream was produced. The runner exits 0 when it SKIPS - on battery, or
#   with a live session present - so a completed cycle that wrote nothing looks identical here to
#   one that wrote a file. This detects an interrupted RUN, not a missing dream.
#
#   An orphan buried under a later cycle is not retried; only the log's last entry is examined.
#   That is survivable because this runs BEFORE the app starts, so it always reads the log ahead of
#   any cycle the current session will trigger - verified against the real log: the 07:58 orphan
#   was still the last line at 00:59:31 when the app launched, and the 01:01 scheduled run that
#   buried it came afterwards. If a timer ever fires while the app is closed, that orphan is lost.
# Is the dream's shim running now? It waits for its dream, so while a dream runs there is a wscript.exe whose command line names it.
# $true, $false, or $null when that cannot be told (the question failed, or a wscript.exe hides its command line).
function Test-DreamRunning([string]$shim) {
  try {
    $hidden = $false
    foreach ($p in @(Get-CimInstance Win32_Process -Filter "Name='wscript.exe'" -OperationTimeoutSec 5 -ErrorAction Stop)) {
      if (-not $p.CommandLine) { $hidden = $true }
      elseif ($p.CommandLine.Replace('/', '\').IndexOf($shim, [System.StringComparison]::OrdinalIgnoreCase) -ge 0) { return $true }
    }
    if ($hidden) { return $null }
    return $false
  } catch { return $null }
}

function Resume-InterruptedDream {
  try {
    $log = Join-Path $env:LOCALAPPDATA 'Consonance\dream_launch.log'
    $shim = Join-Path $env:LOCALAPPDATA 'Consonance\dream_launch.vbs'
    if (-not (Test-Path $log) -or -not (Test-Path $shim)) { return }
    $last = (Get-Content $log | Where-Object { $_.Trim() } | Select-Object -Last 1)
    if (-not $last -or $last -notmatch '\blaunch\s*$') { return }
    if ((Test-DreamRunning $shim) -ne $false) { return }   # still running, or no way to tell: never a second dream beside one
    Add-Content $log ((Get-Date).ToString('yyyy-MM-dd h:mm:ss tt') + "  retry: previous cycle left no exit line")
    Start-Process -FilePath 'wscript.exe' -ArgumentList @('//B', '//Nologo', "`"$shim`"") -WindowStyle Hidden
  } catch { }   # a dream must never be able to break a launch, in either direction
}

# --- DREAM AT CLOSE ---------------------------------------------------------------------------
# Why this exists, measured 2026-08-10: the dream had not run in 27 days on this machine, and the
# reason was structural rather than a bug. The cycle fires on four daily wake timers and yields
# when a human is present, which is correct for an always-on desktop. This is a LAPTOP: it is
# powered off and in a bag whenever the keeper is not using it, so "the machine is awake" and
# "the keeper is here" are very nearly the same event, and the idle guard can essentially never
# be satisfied. Four triggers at 04:30 / 10:30 / 16:30 / 22:30 against a machine that is only on
# during a shift is a schedule that cannot be kept.
#
# Closing the app is a BETTER unattended-signal than inferred idle time, because it is a decision
# rather than an inference. It is also the moment the day's material is complete.
#
# Nothing about the dream's own guards changes. The runner's live-session test only applies when
# a consonance process EXISTS - by the time this fires, it does not, so the same code path that
# refused for 27 nights now passes on its own terms. The battery guard still applies and is
# deliberately left alone.
function Invoke-DreamAtClose($proc) {
  try {
    if (-not $proc) { return }

    # Off switch in local config rather than in this file, matching how dream_model is already
    # pinned: the MACHINE's choice lives in private config, the repo stays neutral. The desktop
    # is always on and already dreams on its timers; it can set this false without a code edit.
    try {
      $cfgPath = Join-Path $env:USERPROFILE '.consonance.json'
      if (Test-Path $cfgPath) {
        $cfg = Get-Content $cfgPath -Raw -Encoding UTF8 | ConvertFrom-Json
        if ($null -ne $cfg.dream_on_close -and -not $cfg.dream_on_close) { return }
      }
    } catch { }

    $started = Get-Date
    $proc.WaitForExit()
    # A relaunch during the same session would leave another instance running; dreaming while one
    # is up would trip the runner's own live-session guard anyway, so just stand down.
    # D072: deliberately NOT under the windowed/windowless rule. Any consonance.exe - windowless or not - trips the
    # dream runner's own live-session guard, so standing down here is what the runner would do anyway, and a dialog
    # after the keeper has closed the app is noise nobody is watching for.
    if (@(Get-Process -Name 'consonance' -ErrorAction SilentlyContinue).Count -gt 0) { return }

    # A session too short to have a day in it has nothing to recombine. 20 minutes is a floor, not
    # a tuned number, and it is here so that opening the app to check one thing and closing it does
    # not produce a dream about nothing.
    $upMinutes = ((Get-Date) - $started).TotalMinutes
    if ($upMinutes -lt 20) { return }

    # The SAME entry point the scheduled task uses - same shim, same log, same guards - so the
    # close path and the timer path cannot drift apart. Absent shim means the dream is not
    # installed on this machine, which is not an error.
    $shim = Join-Path $env:LOCALAPPDATA 'Consonance\dream_launch.vbs'
    if (-not (Test-Path $shim)) { return }
    Start-Process -FilePath 'wscript.exe' -ArgumentList @('//B', '//Nologo', "`"$shim`"") -WindowStyle Hidden
  } catch { }   # a dream must never be able to break a launch, in either direction
}

# --- IS THE BUILD REALLY OLD? -----------------------------------------------------------------
# A newer file under $sources can be one the app is not built from (a map, a note). cargo writes what it built from beside the exe, in
# consonance.d: one line, "<exe>: <path> <path> ...", a space inside a path written "\ ". An entry can be a folder.
# Get-CargoInputs hands back those paths, whole and case-blind, or $null when the list cannot be trusted: missing, cut short (no line
# end), about another exe, or about another checkout (nothing of this one's src-tauri\src in it).
function Get-CargoInputs([string]$exe, [string]$root) {
  try {
    $text = [System.IO.File]::ReadAllText([System.IO.Path]::ChangeExtension($exe, '.d'))
    if (-not $text.EndsWith("`n")) { return $null }
    $whole = [System.IO.Path]::GetFullPath($exe)
    $here = [System.IO.Path]::GetFullPath((Join-Path $root 'src-tauri\src')) + '\'
    $set = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)
    $mine = $false
    foreach ($line in ($text -split "\r?\n")) {
      $at = $line.IndexOf(': ')
      if ($at -lt 0 -or [System.IO.Path]::GetFullPath($line.Substring(0, $at).Replace('\ ', ' ')) -ne $whole) { continue }
      foreach ($p in [regex]::Split($line.Substring($at + 2), '(?<!\\) +')) {
        if (-not $p) { continue }
        $full = [System.IO.Path]::GetFullPath($p.Replace('\ ', ' ')).TrimEnd('\')
        [void]$set.Add($full)
        if ($full.StartsWith($here, [System.StringComparison]::OrdinalIgnoreCase)) { $mine = $true }
      }
    }
    if ($mine) { return ,$set }
  } catch { }
  $null
}

# $newer: the files under $sources that are newer than the exe. With no list to trust, any of them makes the build old.
function Test-BuildOld([string]$exe, [string]$root, [string[]]$newer) {
  if (-not $newer) { return $false }
  $inputs = Get-CargoInputs $exe $root
  if ($null -eq $inputs) { return $true }
  foreach ($f in $newer) {
    $p = [System.IO.Path]::GetFullPath($f)
    if (@('Cargo.toml', 'Cargo.lock') -contains [System.IO.Path]::GetFileName($p)) { return $true }   # cargo leaves these two out of its list
    while ($p) {
      if ($inputs.Contains($p)) { return $true }
      $p = [System.IO.Path]::GetDirectoryName($p)
    }
  }
  $false
}

# --- Is the built exe already newer than every source file? -----------------------------------
$sources = @(
  (Join-Path $root 'src-tauri\src'),
  (Join-Path $root 'ui'),
  # brief/ ADDED 2026-09-01, and its absence was a silent one-way valve.
  # The briefs are bundle RESOURCES: tauri.conf.json:35 copies them next to the exe at build
  # time, and room_brief() (main.rs:2818) serves tier 2 -- "beside BOOT.md" -- from that copy,
  # because BOOT.md IS beside the exe. So the repo file is NOT what a pane reads; the build
  # directory's copy is, and only a build refreshes it.
  # brief/ was not on this list, so a brief-only edit changed nothing a seat could see AND
  # could not trigger the rebuild that is the only thing which ships it. A one-way valve:
  # edit, relaunch, observe no change, with every instrument green.
  # Found the hard way at 07:36 -- the librarian was told in LIBRARIAN.md to open its own map,
  # the shell regenerated, and the instruction was absent because the bundled copy was still
  # the 04:17 version. The chair had twice told the keeper "brief changes need no rebuild".
  (Join-Path $root 'src-tauri\brief'),
  (Join-Path $root 'src-tauri\Cargo.toml'),
  (Join-Path $root 'src-tauri\Cargo.lock'),
  (Join-Path $root 'src-tauri\tauri.conf.json')
)
$exeExists = Test-Path $exe
$exeTime   = if ($exeExists) { (Get-Item $exe).LastWriteTime } else { [datetime]::MinValue }
$newer = [string[]]@(foreach ($s in $sources) {
  Get-ChildItem -Path $s -Recurse -File -Force -ErrorAction SilentlyContinue | Where-Object { $_.LastWriteTime -gt $exeTime } | ForEach-Object { $_.FullName }
})

# --- Consonance is open: bring it forward, start nothing. -------------------------------------
# A running Consonance holds a lock on its own exe, so a relink CANNOT succeed, and a second copy is never the answer: two processes
# mean two MCP servers, and the second overwrites the port config and the chair token. The dream is not retried here either: its
# runner stands down while the app is up.
if ((Get-Process -Name 'consonance' -ErrorAction SilentlyContinue) -and (Test-StillRunning)) {
  $host.UI.RawUI.WindowTitle = 'Consonance - already running'
  Show-RunningWindow
  $notice = Get-RunningNotice (Test-BuildOld $exe $root $newer)
  if ($notice) { Notify $notice.Text $notice.Title 12 'Yellow' }
  exit 0
}

if ($exeExists -and -not $newer.Count) {
  # Up to date - open immediately, no compile, no build screen.
  Resume-InterruptedDream
  Invoke-FuseOnce   # L101: before any seat starts; bounded, never blocks the launch past its timeout
  $app = $null
  $refused = $null
  try {
    $app = Start-Process $exe -PassThru -ErrorAction Stop
  } catch { $refused = $_ }
  # Before anything that waits: a click made while this script still holds the lock is told the app "is already starting".
  $launchMutex.ReleaseMutex()
  $launchMutex.Dispose()
  if ($refused) { Show-StartRefused $refused; exit 1 }
  Watch-FirstSeconds $app
  Invoke-HookCheck   # after the app has started, so it never delays it
  Invoke-DreamAtClose $app   # last: it waits for the app to close
  exit 0
}

# --- Source changed (or first run) - compile the latest, clearly, then launch. ----------------
if (Test-Path $cargo) {
  $host.UI.RawUI.WindowTitle = 'Consonance - compiling latest'
  Write-Host ''
  Write-Host '  Your code changed - compiling the latest Consonance build.' -ForegroundColor Cyan
  Write-Host '  This can take 30s-2min. Leave this window open; it launches automatically' -ForegroundColor DarkGray
  Write-Host '  the moment the build finishes.' -ForegroundColor DarkGray
  Write-Host ''
  $buildStart = Get-Date
  $global:LASTEXITCODE = -1   # a cargo Windows will not run sets none, and git's 0 from the pull would read as a build
  $cargoSaid = & $cargo build --release --message-format=json-render-diagnostics --manifest-path $manifest
  if ($LASTEXITCODE -ne 0) {
    Notify "The build FAILED. Opening the last good build instead, so what you get is older than your source.`n`n(If Consonance was already open, that is the cause: a running exe cannot be relinked.)" 'build failed' 10 'Yellow'
  } else {
    # A SUCCESSFUL BUILD IS NOT EVIDENCE THE EXE WE ARE ABOUT TO LAUNCH IS THE ONE IT WROTE.
    # That was exactly the failure above: cargo succeeded, and the file at $exe was untouched.
    # Refuse to print the green line unless the binary is genuinely newer than the build we
    # just ran, or cargo itself names this file as the one it holds current (Get-BuiltExe).
    # Delivery is not receipt, applied to a build. (Bravo, repo-move procedure arm.)
    $fresh = (Test-Path $exe) -and (((Get-Item $exe).LastWriteTime -ge $buildStart.AddSeconds(-2)) -or
      ((Get-BuiltExe $cargoSaid 'consonance.exe') -eq [System.IO.Path]::GetFullPath($exe)))
    if ($fresh) {
      Write-Host '  Build ready - launching.' -ForegroundColor Green
    } else {
      # This is the one that MOST needed a dialog: it is the only path that exits without
      # starting anything at all, so with a hidden console the click looked like it did nothing.
      Notify "BUILD SUCCEEDED BUT THE EXE DID NOT CHANGE - refusing to launch a stale binary.`n`ncargo says its target directory is:`n  $targetDir`n`nexpected the binary at:`n  $exe`n`nThat means cargo wrote somewhere else, or the exe is locked by a running copy. Close Consonance and click once more; if this repeats, the target path is wrong.`n`nNothing has been started." 'refusing to launch a stale binary' 20 'Red'
      exit 1
    }
  }
} else {
  Notify "cargo was not found at`n  $cargo`n`nOpening the existing build without compiling, so what you get may be older than your source." 'cargo not found' 10 'Yellow'
}

Resume-InterruptedDream
Invoke-FuseOnce   # L101: the post-build launch path, same fuse, same bound

$app = $null
$refused = $null
try {
  if (Test-Path $exe) {
    try {
      $app = Start-Process $exe -PassThru -ErrorAction Stop
    } catch { $refused = $_ }
  } else {
    $host.UI.RawUI.WindowTitle = 'Consonance - no build'
    Notify "No consonance.exe at`n  $exe`n`nand the build did not produce one. Nothing has been started." 'nothing to start' 15 'Red'
  }
} finally {
  # Released here rather than left to process exit, so a click immediately after this one is not
  # rejected by a mutex whose owner has already finished its work. It MUST come before the wait
  # below: this script now outlives the launch, and holding the mutex for a whole session would
  # make every later click report "already starting" forever.
  $launchMutex.ReleaseMutex()
  $launchMutex.Dispose()
}
if ($refused) { Show-StartRefused $refused }
if ($app) {
  Watch-FirstSeconds $app
  Invoke-HookCheck   # after the app has started and the mutex is free, so it never delays a launch or a click
}

Invoke-DreamAtClose $app

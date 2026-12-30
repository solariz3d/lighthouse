# dev/shell/install.ps1 — put this machine's hook dir in sync with the repo.
#
# WHY. Hooks are copied out of the repo into ~/.claude/shell, so the two can
# drift silently: on 2026-07-25 an audit found sessionstart-ambient.js running on
# one machine and existing nowhere in the repo, hardcoding an absolute path that
# would have been wrong anywhere else. Files that only exist on one disk cannot
# be reviewed, cannot be fixed once, and cannot reach the other bed.
#
# The repo is the master. This script makes a machine match it, and says exactly
# what it changed. Idempotent — safe to re-run after every pull.
#
#   pwsh dev/shell/install.ps1            # sync files + register hooks
#   pwsh dev/shell/install.ps1 -Check     # report drift only, change nothing
#   pwsh dev/shell/install.ps1 -NoRegister  # files only, print the block instead
#   pwsh dev/shell/install.ps1 -Only userprompt_pulse.py   # ONE entry: sync it, wire it, nothing else
#     (the pulse is per machine since L361: on D name userprompt-submit.js; there the .py is synced and SAID to be unwired)
#
# -- 2026-09-08: -Only, AND WHY IT IS THE SMALLER HALF OF THE FIX (L044, pane A) ---------------
#
# CAUSED, not discovered. On 2026-09-07 the chair ran this script to sync ONE drifted file. It
# registers all-or-nothing, so the same run re-registered hooks\stop.js, l2-overseer.js and
# l3-overseer.js -- against the keeper's ruling of 2026-09-06 06:55 (READY PAIR ONLY,
# exo_memory/librarian/2026-09-06.md:603), which was on disk at the time. Removing them again by
# hand then deleted ready-stop.js by SUBSTRING COLLISION (`ready-stop.js` contains `stop.js`),
# noticed and restored from ~/.claude/settings.json.bak-20260907-063417.
#
# THE RULING WAS PROSE AND THIS SCRIPT WAS DATA, SO THE SCRIPT WON. `-Only` alone does not fix
# that: it still requires whoever runs the installer to remember the ruling and type the flag,
# which is a control with a hook's failure mode -- silent absence. So the ruling moves INTO the
# data as `Excluded` on a $register entry, and a BARE run honours it. -Only is the ergonomics;
# Excluded is the control. Neither ever unregisters anything: an excluded hook found live is
# reported by -Check as EXCLUDED BUT LIVE and left alone, because this script has never removed a
# registration and the machine it cannot see may have a reason.
#
# -Only IS REFUSED WITH -Check ON PURPOSE. -Check is a report, and a report over a subset reads
# exactly like a report over the whole. Restrict the ACTION, never the AUDIT.
#
# ── 2026-08-17: WHY THIS NOW EDITS settings.json, REVERSING A DELIBERATE REFUSAL ────────────
#
# The header used to say: "It deliberately does NOT edit ~/.claude/settings.json… a one-time
# registration is not the thing that drifts." That was wrong in the specific way that matters —
# registration IS the thing that drifts, because it is the only step a machine can skip silently.
# Measured on the desktop the morning of 2026-08-17, after two machines had been used in
# alternation for weeks:
#
#   * THIS SCRIPT HAD NEVER BEEN RUN HERE. None of its managed files existed in $dest.
#   * NINE of the hooks actually registered and running were in NO repository at all — including
#     precompact.js, which writes the keeper's checkpoints, and l3-overseer.js, which writes the
#     arc-perceptions he reads every turn. One disk, no review, no way to reach the other machine.
#   * The manifest did not name a single file this machine ran. It was an installer for a set
#     nobody had registered, while the registered set was unmanaged.
#   * THREE conventions were live at once: ~/.claude/shell/hooks/ (registered), ~/.claude/shell/
#     (this script's target, empty), and two hooks pointed straight at repo paths.
#
# Printing a block for a human to paste is what produced that. So this now does the registration,
# and does it the only way that is safe on a file the user also owns:
#   MERGE, never replace — unknown events and unrelated keys are preserved untouched.
#   BACK UP first, timestamped, every run that changes anything.
#   IDEMPOTENT — matching by resolved command path, so re-running adds nothing.
#   NEVER REMOVE a hook this script does not manage. A hook it did not install is not its business.
#
# ── AND WHY lib/ RATHER THAN FLAT ───────────────────────────────────────────────────────────
#
# The old manifest flattened ambient.js to $dest\ambient.js. The RUNNING session-start.js resolves
# it at `SHELL_DIR/lib/ambient.js` (session-start.js:17) and precompact.js and session-start.js
# both require fresh-guard.js from the same place. The live layout was right and the manifest was
# the outlier. The two copies of ambient.js were byte-identical, so this reconciliation had no
# content conflict to settle — only a path one.

[CmdletBinding()]
param([switch]$Check, [switch]$NoRegister, [string[]]$Only, [string[]]$FailClosed, [switch]$GatesOpen)

$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)   # …/lighthouse
$dest = Join-Path $env:USERPROFILE '.claude\shell'

# L214 (pane B; the librarian's ruling of 2026-11-21 03:5x): AGENT DEFINITIONS, a second destination. An agent definition is not a hook and
# nothing in settings.json runs it: the harness reads ~/.claude/agents/<name>.md and every seat's Agent tool can then name it. So these are kept
# OUT of $files (whose rows landed-live.js and install-manifest.test.js read as things a command runs) in a table of their own, synced the same
# way (ok / installed / synced with a .bak / DRIFT and ABSENT under -Check), and chosen by -Only by the same leaf rule.
# Installing room-reader.md also sets CLAUDE_CODE_SUBAGENT_EFFORT=medium in the settings' env block, only where it is unset (the block after
# the status line's). Measured first (handback/p-l214-land-B_2026-11-21.md, R5): an agent's own `effort` wins over that variable, so the
# reader stays at its definition's `low` and the variable is the default for agents that name none.
$agentsDest = Join-Path $env:USERPROFILE '.claude\agents'
$agentFiles = @(
  # Src/Name, not From/To: these are not hook-manifest rows (dream-gate.test.js reads every From = line as a hook the host runs).
  @{ Src = 'dev\shell\agents\room-reader.md';            Name = 'room-reader.md' }
  @{ Src = 'dev\shell\agents\swarm-worker.md';           Name = 'swarm-worker.md' }
)

# source -> installed RELATIVE path. `lib\` entries keep their directory because that is where the
# requiring hooks look; hooks land in `hooks\` because that is where the registered ones already
# were and moving a running system to satisfy a convention is how you break it.
$files = @(
  # HERE.JS: the one file that says where the data folder is, what ~/.consonance.json says and which machine this is. Hooks load it from the folder
  # they are installed in, so the one source goes to all three. FIRST in the list, so it is on the disk before any hook that needs it. Along = $true:
  # an -Only run that names a file its By lists brings it too when it is missing, so no run leaves a hook without it.
  @{ From = 'dev\shell\lib\here.js';                     To = 'here.js';            Lib = $true; Along = $true; By = 'board-digest.js,blind.js,carrier-drift-watch.js,dream-watch.js,ferry-watch.js,findings-return.js,model-switch-note.js,precompact-preserve.js,sessionstart-ambient.js,sessionstart-body.js,sessionstart-pinned.js,sessionstart-state.js,sourced-stop.js,transcript-watch.js,usage-ledger.js' }
  @{ From = 'dev\shell\lib\here.js';                     To = 'hooks\here.js';      Lib = $true; Along = $true; By = 'address-gate.js,ask-ending.js,bench-cue.js,graph-write-gate.js,leads-lock.js,log-trim.js,piece.js,release-chime.js,reply-slot.js,reread-guard.js,seal-reminder.js,second-reader.js,second-reader-note.js,send-gate.js,sources-gate.js,test-gate.js,wake-gate.js' }
  @{ From = 'dev\shell\lib\here.js';                     To = 'lib\here.js';        Lib = $true; Along = $true; By = 'session-start.js,precompact.js,userprompt-submit.js,fresh-guard.js' }

  @{ From = 'dev\shell\lib\ambient.js';                  To = 'lib\ambient.js';     Lib = $true; By = 'session-start.js,sessionstart-ambient.js,stop.js' }
  @{ From = 'dev\shell\lib\fresh-guard.js';              To = 'lib\fresh-guard.js'; Lib = $true; By = 'session-start.js,userprompt-submit.js,precompact.js' }

  # THE READY STAMP (P-READY-SIGNAL, 2026-09-06). Three files, one contract: the pair writes
  # <CONSONANCE_READY_DIR>\<CONSONANCE_PANE>.json and Consonance's delivery gate reads it, so a
  # pane's own harness says whether it is mid-turn instead of the gate reading its screen.
  #
  # A DEDICATED PAIR RATHER THAN A LINE IN stop.js / userprompt-submit.js, and the reason is
  # measured, not stylistic: on this machine `hooks\stop.js` is DECLARED below and is NOT in
  # ~\.claude\settings.json, and neither is `hooks\userprompt-submit.js` (it is a HOLD). Hanging a
  # new contract off files that are not wired here would have shipped a stamp nobody writes, and
  # the gate would have read every pane as unstamped forever while looking installed.
  @{ From = 'dev\shell\lib\ready.js';                    To = 'lib\ready.js';       Lib = $true; By = 'ready-stop.js,ready-prompt.js' }
  @{ From = 'dev\shell\hooks\ready-stop.js';             To = 'hooks\ready-stop.js' }
  @{ From = 'dev\shell\hooks\ready-prompt.js';           To = 'hooks\ready-prompt.js' }

  # THE INBOX TOKEN (D694, pane B): a native door's pipe and token, written at SessionStart to the path the app names
  # (CONSONANCE_INBOX_TOKEN, one seat only) and removed at SessionEnd. The app reads it in native_door.rs.
  @{ From = 'dev\shell\lib\inbox-token.js';              To = 'lib\inbox-token.js'; Lib = $true; By = 'session-start.js,session-end.js' }

  # The nine that were running and untracked until 58b94f9. These are the ones the machine
  # actually executes; they were the whole reason for that commit.
  @{ From = 'dev\shell\hooks\session-start.js';          To = 'hooks\session-start.js' }

  # HOLD = a REAL two-way conflict between the repo and this machine, reported and never
  # overwritten. Not a TODO — the point of a reconciler is that the one case it cannot decide is
  # the one case it must not decide silently.
  #
  # userprompt-submit.js, measured 2026-08-17: 83 lines genuinely differ once CRLF is normalised
  # (the raw diff reads 495 and is almost entirely line endings — do not trust it). 69 lines exist
  # only in the repo, including a BOM-strip fix in loadState() caught 2026-07-25 whose absence
  # silently blanks the thread's age; 14 exist only on this machine. Both emit the beacon, both
  # exit 0 on a real payload. Whichever is discarded loses something.
  #
  # A/B-ing them live does not work either: both write the same state file, so running one
  # consumes what the other would have surfaced. The first attempt at that test produced a clean
  # 898-vs-117-byte result that meant nothing.
  # Wiring (Lap I, E3; pane P, 2026-11-13): why a file is installed and has no $register row, cited path:line. Read by
  # consonance/tools/install-manifest.test.js; nothing in this script acts on it.
  @{ From = 'dev\shell\hooks\userprompt-submit.js';      To = 'hooks\userprompt-submit.js';
     Wiring = 'dev/shell/install.ps1:303 - registered On D only (L361); every other machine registers the Python pulse, each guarded against the other by Conflicts' }
  @{ From = 'dev\shell\hooks\stop.js';                   To = 'hooks\stop.js' }
  @{ From = 'dev\shell\hooks\session-end.js';            To = 'hooks\session-end.js' }
  @{ From = 'dev\shell\hooks\precompact.js';             To = 'hooks\precompact.js' }
  @{ From = 'dev\shell\hooks\l2-overseer.js';            To = 'hooks\l2-overseer.js' }
  @{ From = 'dev\shell\hooks\l2-overseer-worker.js';     To = 'hooks\l2-overseer-worker.js'; Lib = $true; By = 'l2-overseer.js' }
  @{ From = 'dev\shell\hooks\l3-overseer.js';            To = 'hooks\l3-overseer.js' }
  @{ From = 'dev\shell\hooks\l3-overseer-worker.js';     To = 'hooks\l3-overseer-worker.js'; Lib = $true; By = 'l3-overseer.js' }

  @{ From = 'dev\shell\hooks\sessionstart-ambient.js';   To = 'sessionstart-ambient.js' }
  @{ From = 'dev\shell\hooks\userprompt_pulse.py';       To = 'userprompt_pulse.py' }
  # Lib = $true: a library REQUIRED BY a hook, not a hook the host runs. It receives no stdin and
  # emits nothing, so the dream-gate invariant does not apply and dream-gate.test.js skips it.
  # Declared rather than inferred from a `\lib\` path, because board-digest requires it as
  # './blind.js' from its own directory — moving the file to satisfy a path convention would break
  # that require in the repo or after the flattening install, whichever end you fix.
  #
  # IT WAS MISSING FROM THIS MANIFEST UNTIL 2026-08-17, and the gap was invisible because the
  # INSTALLED board-digest.js predated the dependency. Syncing the repo's current version shipped a
  # require the installer did not carry, and every UserPromptSubmit after that printed
  # "Cannot find module './blind.js'" to the keeper. A fresh install on any other machine would have
  # done the same on its first prompt.
  @{ From = 'consonance\hooks\blind.js';                 To = 'blind.js'; Lib = $true; By = 'board-digest.js' }
  @{ From = 'consonance\hooks\board-digest.js';          To = 'board-digest.js' }
  # These three, sessionstart-ambient.js and board-digest.js are registered on every machine but D: see their $register rows.
  @{ From = 'consonance\hooks\transcript-watch.js';      To = 'transcript-watch.js' }
  @{ From = 'consonance\hooks\dream-watch.js';           To = 'dream-watch.js' }
  @{ From = 'consonance\hooks\ferry-watch.js';           To = 'ferry-watch.js' }
  @{ From = 'consonance\hooks\sourced-stop.js';          To = 'sourced-stop.js' }
  @{ From = 'consonance\hooks\findings-return.js';       To = 'findings-return.js' }
  # L213 (pane A): the usage ledger. ONE file, TWO registrations: a SessionStart hook (the wake row) and settings.statusLine (the turn rows: the status line is the only
  # place the harness hands a script rate_limits and prompt_cache). Numbers only; see the file's header. The statusLine half is the block after the hook loop below.
  @{ From = 'consonance\hooks\usage-ledger.js';           To = 'usage-ledger.js' }
  # The API credit's figure in that status line. The hook looks for it in tools\ beside itself, and shows no figure without it. Install with -Only usage-ledger.js,credit-pace.js.
  @{ From = 'consonance\tools\credit-pace.js';             To = 'tools\credit-pace.js'; Lib = $true; By = 'usage-ledger.js'; NoWalk = 'one library from the tools directory, not a hook source' }
  # L214 (pane A): the model-switch note. A PreModelSwitch hook that WARNS how many tokens a switch will rewrite in a warm seat; never blocks; one numbers-only row per switch.
  @{ From = 'consonance\hooks\model-switch-note.js';      To = 'model-switch-note.js' }
  # WIRED 2026-09-23 (L089), the keeper's authorization by name: "the settings edit for Jev flags"
  # (loop/plan_after_upgrade_2026-09-22.md §AUTHORIZED, d5bd9b1, item 3). It was $unmanaged since D108; the recipe that
  # entry gave was wrong until L089 — an installed copy could not find main.rs from ~/.claude/shell/hooks/ and was
  # silent forever. It now resolves the room through ~/.consonance.json room_path and says so loudly when it cannot.
  # Reaches D on D's next install (the plan: "D gets the same on its next day").
  # RETIRED 2026-10-08 (D273 ruling 5, Jev off since D164): no longer copied; its registration is Excluded below. The entry was:
  #   @{ From = 'consonance\hooks\jev-flags.js';              To = 'hooks\jev-flags.js' }
  # Added 2026-08-18 with the hook itself, deliberately in the same commit. Nine hooks existed
  # ONLY as installed copies until 58b94f9 because each was registered by hand and the manifest
  # was updated later or never; a file that runs on this machine and exists nowhere else is the
  # failure that commit was written to end. The registration and the manifest entry ship together
  # or the next fresh install silently loses the hook.
  @{ From = 'consonance\hooks\precompact-preserve.js';   To = 'precompact-preserve.js' }
  # Added 2026-08-18 with the hook, same commit, same reason as the line above: registration and
  # manifest ship together or a fresh install silently loses it.
  @{ From = 'consonance\hooks\sessionstart-state.js';     To = 'sessionstart-state.js' }
  # Lap W, W3 (2026-11-13): the body line, one line of facts at every start. Its registration ships in the same commit (below). Install
  # with -Only sessionstart-body.js; a full install would overwrite other drifted hooks (00_lap_w_spec.md:371).
  @{ From = 'consonance\hooks\sessionstart-body.js';      To = 'sessionstart-body.js' }
  # D689 (2026-12-02): the seat's pinned carry, exo_memory/pinned/<seat>.md, word for word after a compaction and at a resume. Its registration
  # ships in the same commit (below). Install with -Only sessionstart-pinned.js.
  @{ From = 'consonance\hooks\sessionstart-pinned.js';    To = 'sessionstart-pinned.js' }
  # Added 2026-08-24 with its registration below, same commit, same reason as the two entries
  # above. This one is a PreToolUse gate, so it also needed Matcher support in $register -- an
  # unmatched PreToolUse hook fires on every tool call in the session.
  # HELD ON D (Lap I, I7): K3 renewed the 09-21 hold ("NOT installed, on purpose", loop/install_D_2026-09-21.md:14) until 2026-11-27, and at that
  # expiry re-ruled it OFF D FOR GOOD, no date (loop/plan_room_stretch_2026-11-13.md:252, D681, 2026-11-29). A bare run on D neither copies nor
  # registers it and says HELD; with no HoldUntil it never becomes HOLD EXPIRED. Reversible: his to veto.
  @{ From = 'consonance\hooks\dispatch-gate.js';          To = 'dispatch-gate.js';
     Hold = 'exo_memory/loop/plan_room_stretch_2026-11-13.md:252 - K3, off D for good'; HoldOn = @('D') }
  # Added 2026-08-24 with its registration below, same commit, same reason as the entries above.
  # It is a Stop hook rather than a PreCompact one ON PURPOSE: precompact.js resolves its script
  # under %USERPROFILE%\Desktop\lighthouse, which does not exist on the laptop, so the PreCompact
  # chain the record describes as "residue fired from checkpoint" has never run on this machine.
  # Copying that wiring would have shipped a trigger that is a no-op here. See the hook's header.
  @{ From = 'consonance\hooks\carrier-drift-watch.js';    To = 'carrier-drift-watch.js';
     Hold = 'exo_memory/loop/plan_room_stretch_2026-11-13.md:252 - K3, off D for good'; HoldOn = @('D') }
  # Added 2026-10-01 (D203, the keeper's approval 09:34) with its registration below, same commit, same reason as the entries above. THE SECOND READER,
  # in SHADOW: a PreToolUse hook on the two hand-back verbs that returns ALLOW at once and hands the message to a detached worker (Lib: it receives the job
  # on a pipe, not from the host). Plan: exo_memory/loop/plan_second_reader_d203_2026-10-01.md. Install it with -Only second-reader.js,second-reader-worker.js.
  @{ From = 'consonance\hooks\second-reader.js';           To = 'hooks\second-reader.js' }
  @{ From = 'consonance\hooks\second-reader-worker.js';    To = 'hooks\second-reader-worker.js'; Lib = $true; By = 'second-reader.js' }
  # Added 2026-11-03 (D631 (b)) with its registration below, same commit. The second reader's SAME-TURN NOTE: a PostToolUse hook on call_chair that shows
  # the ringing seat the flags on the ring it just sent (the ring is already delivered: a note, never a block). Install with -Only second-reader.js,second-reader-worker.js,second-reader-note.js.
  @{ From = 'consonance\hooks\second-reader-note.js';      To = 'hooks\second-reader-note.js' }
  # Added 2026-12-14 (L363, the chair 03:18Z; plan_sealed_scratch_2026-12-13.md §8: remind, don't gate) with its registration below, same commit. THE SEAL
  # REMINDER: a PostToolUse note on both hand-back rings naming the ringing seat's open, unsealed laps. It requires ..\tools\scratch.js (the row above, By delete-gate.js).
  @{ From = 'consonance\hooks\seal-reminder.js';           To = 'hooks\seal-reminder.js' }
  # Added 2026-12-19 (D737, pass 3 of the pass loop, his usage inquiry) with its registration below, same commit. LOG-TRIM: a PostToolUse hook on the two shell
  # tools that, for a lettered committee pane only, replaces long shell output (over its cap, 150 lines; build and test logs only until L395) with its head, tail, failure and summary lines through
  # updatedToolOutput, after writing the full log under <scratch>\trimlog\. It requires ..\tools\scratch.js (the row above, By delete-gate.js). Install with
  # -Only log-trim.js, and only on the adversarial review's GREEN (exo_memory/handback/p-d738-trim2-review-B_2026-12-19.md; D737's held it).
  @{ From = 'consonance\hooks\log-trim.js';                To = 'hooks\log-trim.js' }
  # BENCH-CUE, with its registration below, same commit: a PostToolUse note, once a folder a session, when a seat writes a new script in a scratch folder: the
  # nearest benches, or that none fits. It requires here.js and ..\tools\scratch.js (its row below), and reads the shelf (consonance\benches\bench.js) from the
  # room's own checkout. It refuses nothing. Install with -Only bench-cue.js,scratch.js.
  @{ From = 'consonance\hooks\bench-cue.js';               To = 'hooks\bench-cue.js' }
  # Added 2026-12-21 (L395, the token plumbing lap, M2) with its registration below, same commit. REREAD-GUARD: a PreToolUse hook on Read that, for a
  # lettered committee pane only, refuses a second whole read of a file unchanged since (size and mtime) with no compaction since, and tells the
  # seat to read a line range. It requires nothing but here.js. Fails open. Install with -Only reread-guard.js.
  @{ From = 'consonance\hooks\reread-guard.js';            To = 'hooks\reread-guard.js' }
  # Added 2026-12-22 with its registration below, same commit. LEADS-LOCK: a PreToolUse hook on Read, Grep and the two shell tools that, for a lettered
  # committee pane only, refuses to open a leads file (what the planning seats suspect) until the pane's own read is written, and says what to write and
  # where. It requires nothing but here.js. Fails open, with a row. Install with -Only leads-lock.js.
  @{ From = 'consonance\hooks\leads-lock.js';              To = 'hooks\leads-lock.js' }
  # Added 2026-12-22 with its registration below, same commit. ADDRESS-GATE: a PreToolUse hook on the tools that run a command, for every session, that
  # refuses a command holding the signed-in account's e-mail address before it runs. It reads the address from this machine at each call; no file here
  # holds it. It requires nothing but here.js, and refuses without it too. Install with -Only address-gate.js.
  @{ From = 'consonance\hooks\address-gate.js';            To = 'hooks\address-gate.js' }
  # Added 2026-12-26 with its registration below, same commit. TEST-GATE: a PreToolUse hook on the two shell tools that refuses a builder's plain test
  # run (its piece is not prove it and the command names no fault): a piece's tests run once, at the landing. piece.js beside it finds the piece, for the
  # queue too; both require here.js. Fails open; off with CONSONANCE_RUN_SIZE=off. Install with -Only test-gate.js.
  @{ From = 'consonance\hooks\piece.js';                   To = 'hooks\piece.js';      Lib = $true; Along = $true; By = 'test-gate.js' }
  @{ From = 'consonance\hooks\test-gate.js';               To = 'hooks\test-gate.js' }
  # Added 2026-10-02 (D212, the keeper's approval 13:42) with its registration below, same commit, same reason as the entries above. THE SOURCES GATE: a PreToolUse hook
  # on the same two hand-back verbs that DENIES a ring with no SOURCES: line or an item no call of this turn backs, fails open, logs every decision. Plan:
  # exo_memory/loop/plan_sources_gate_d212_2026-10-02.md. Install it with -Only sources-gate.js.
  @{ From = 'consonance\hooks\sources-gate.js';            To = 'hooks\sources-gate.js' }
  # Added 2026-12-06 (L304, item 3 of his 12-02 approval, the small form; exo_memory/handback/p-l304-scope-A_2026-12-06.md) with its registration below,
  # same commit. THE STATUS GATE: a PreToolUse hook on call_librarian that DENIES a ring with no `STATUS: done|partial|blocked|not-run` line, or naming a
  # hand-back file that does not exist; it fails open and follows gates_mode. It requires ./sources-gate.js, so it installs into the SAME directory.
  # Install with -Only sources-gate.js,ring-status.js.
  # RETIRED 2026-12-06 (D698, L309 ruled 07:1x: 2 denies, both of its own form, 0 real catches): ring-status.js is removed from the repo,
  # no longer copied; its registration is Excluded below. The entry was:
  #   @{ From = 'consonance\hooks\ring-status.js';             To = 'hooks\ring-status.js' }
  # Lap W, W4 (2026-11-13): the wake gate. The librarian's first call_chair after a wake is refused, on D, until today's note and the other machine's
  # newest handoffs were opened whole (ruling 2, exo_memory/loop/plan_room_stretch_2026-11-13.md:96). It requires nothing but here.js; its registration ships below.
  # Install with -Only wake-gate.js.
  @{ From = 'consonance\hooks\wake-gate.js';               To = 'hooks\wake-gate.js' }
  # Added 2026-10-03 (D218, the keeper: "lets finish it all") with its registration below, same commit, same reason as the entries above. THE REPLY SLOT, LIVE since D220 (built in SHADOW at D218; SHADOW = false in
  # reply-slot.js): a Stop hook for the librarian and chair sessions only that BLOCKS the stop, once per turn, on a reply to the keeper that names a path/sha/count/percentage/version and does
  # not end with a Sources: line the turn backs; it fails open on any error. It requires ./sources-gate.js, so it installs into the SAME directory. Plan: exo_memory/loop/plan_finish_retrieval_2026-10-03.md. Install with -Only reply-slot.js,sources-gate.js:
  # BOTH files, always together (L316, O's B1): since L316 reply-slot.js calls sources-gate.js's leadingWord, and beside an older sources-gate.js it throws,
  # writes a kind:"error" row and fails open on every reply it would block.
  @{ From = 'consonance\hooks\reply-slot.js';              To = 'hooks\reply-slot.js' }
  # Added 2026-10-06 (D248; C's CLAUDE.md audit, p-claudemd-C_2026-10-06.md "GATES"; the keeper delegated, the librarian ruled) with their registrations below, same
  # commit. GLOBAL gates, every seat and every project: G1 PUSH-GATE denies a `git push` whose diff ADDS a credential-shaped line (file and line named, never the
  # secret); G2 DELETE-GATE denies a recursive delete or `git worktree remove` of a tree holding a junction or symlink (memory worktree-remove-follows-junctions);
  # G3 ASK-ENDING logs, in SHADOW ONLY, a reply whose last line is a "want me to…?" (C's M1 pattern) and never blocks. All three fail open. Install with
  # -Only push-gate.js,delete-gate.js,ask-ending.js.
  @{ From = 'consonance\hooks\push-gate.js';               To = 'hooks\push-gate.js' }
  @{ From = 'consonance\hooks\delete-gate.js';             To = 'hooks\delete-gate.js' }
  # D986: which rm commands bring Claude Code's own box, read by delete-gate.js in a room seat. Without it those commands go on to the box, as before.
  @{ From = 'consonance\hooks\box-shapes.js';              To = 'hooks\box-shapes.js'; Lib = $true; Along = $true; By = 'delete-gate.js' }
  # L363 (pane O, the librarian's ruling 01:45Z, option 1; P's catch, handback/p-l363-landC-P_2026-12-13.md §4): delete-gate.js asks scratch.js's holdOf
  # through require('../tools/scratch.js'), so a hand-typed delete of a held lap folder is refused. Without this row the installed gate found no scratch.js
  # beside it and failed open (holdCheck 'unavailable'). scratch.js needs only fs, os and path. Install with -Only delete-gate.js,scratch.js.
  @{ From = 'consonance\tools\scratch.js';                 To = 'tools\scratch.js'; Lib = $true; By = 'delete-gate.js,bench-cue.js'; NoWalk = 'one library from the tools directory, not a hook source (L363, librarian 01:45Z)' }
  @{ From = 'consonance\hooks\ask-ending.js';              To = 'hooks\ask-ending.js' }
  # Added 2026-12-05 (L299; his word "Yes, block them") with their registrations below, same commit. Two GLOBAL PreToolUse gates. FETCH-FOREGROUND denies an Agent
  # call of subagent_type web-fetch with run_in_background true (web-fetch runs in the foreground on this build and holds the turn; fails open). SEND-GATE denies
  # ListAgents, and SendMessage unless `to` is an agentId this session's own Agent call returned (fails CLOSED; register it closed with -FailClosed send-gate.js).
  # Install with -Only fetch-foreground.js,send-gate.js. Hand-backs: p-l299-fetchhook-O, p-l299-sendgate-E; landed by p-l299-land-P (all 2026-12-05).
  # RETIRED 2026-12-06 (D698, L309 ruled 07:1x: 0 refusals in 8 days): fetch-foreground.js is removed from the repo, no longer copied; its
  # registration is Excluded below. The entry was:
  #   @{ From = 'consonance\hooks\fetch-foreground.js';        To = 'hooks\fetch-foreground.js' }
  @{ From = 'consonance\hooks\send-gate.js';               To = 'hooks\send-gate.js' }
  # Added 2026-12-14 (L370 piece 1, pane E) with its registration below, same commit. THE GRAPH WRITE GATE: a PreToolUse hook on the file tools and the two
  # shell tools that DENIES a write to a lap graph registered by register_graph (<data>/graph-registry.jsonl), except from the chair (its session id and
  # CONSONANCE_PANE both MAIN_SID). Fails closed only for a call that names a graph file. Install with -Only graph-write-gate.js.
  @{ From = 'consonance\hooks\graph-write-gate.js';        To = 'hooks\graph-write-gate.js' }
  # Added 2026-10-09 (D281; the keeper: "you ding when the laps are complete, not like one if a new one opens, but when the final product is pushed, you ding through desktop audio even if
  # minimized something pleasant") with its registration below, same commit. RELEASE-CHIME: a PostToolUse hook on the two shell tools that plays a built-in Windows sound when a
  # `gh release create` or a `git push` that updated main on t180, consonance or lighthouse SUCCEEDED; one chime per 2 minutes; "chime": false in ~/.consonance.json silences it. It prints
  # nothing, never blocks and fails silent. A NEW registration (the keeper asked for it). Install with -Only release-chime.js.
  @{ From = 'consonance\hooks\release-chime.js';           To = 'hooks\release-chime.js' }
  # Added 2026-12-02 (D688; the keeper 10:37: "it isnt dont do tests, its not take up 2-4 hours doing one damn thing that could be done in 5 mins") with its
  # registration below, same commit. TIER-GATE DENIES a lap packet (exo_memory/loop/packet_*.md, written, edited or committed) with no TIER line near the top,
  # or with checks its tier does not allow (a just-do-it packet's check set, picture round, mutants, full suite or review wait; a check-it packet's harness or
  # third test file). It fails open on any error. Install with -Only tier-gate.js.
  @{ From = 'consonance\hooks\tier-gate.js';               To = 'hooks\tier-gate.js' }
)

# What this script REGISTERS. Only these are ever touched in settings.json; anything else found
# there is left exactly as it is. Order within an event is preserved on re-run.
#   Rel   — path under $dest, so the installed copy runs, never the repo working tree. Registering
#           a repo path (done by hand on 2026-08-15) means a pull silently changes what executes
#           mid-session and the installer cannot manage it.
#   Runner— 'node' or 'py'.
#   Conflicts — leaf names of OTHER files that must not be live on the same event when this one is
#           registered. The registration step REFUSES to add the entry if one is, and -Check reports
#           both live as a finding. Exists for the pulse (below); nothing else uses it yet.
#   On / NotOn — the machines a row is for (L361): On = only on the machine tags it names, NotOn = on every machine but those. A row
#           for another machine is dropped from $register once, where the machine is read ($hereTag, below), so registration, -Only and
#           -Check all see THIS machine's rows only. The tag is the room's one rule (CONSONANCE_MACHINE, then ~/.consonance.json
#           machine_tag, then the computer name), the same as HoldOn and LiveOn. Exists for the pulse (below).
$register = @(
  @{ Event = 'SessionStart';     Rel = 'hooks\session-start.js';      Runner = 'node' }
  # THE PULSE — 2026-08-31 (L022 P2b, pane Around). This line used to declare the NODE pulse,
  # `hooks\userprompt-submit.js`. It never described any machine this script has run on: the file
  # is Hold in the manifest (never copied), so a bare run REGISTERED a hook against a path the same
  # run refused to create — node against a missing file, every prompt, every pane
  # (loop/absent_hooks_ruling_2026-08-25.md, "cannot be installed by this installer"). Meanwhile the
  # pulse that actually runs here, userprompt_pulse.py, was installed at $files:89 and declared
  # nowhere, so -Check called it REGISTERED, NOT DECLARED for six days. Declaring Python WITHOUT
  # removing the Node line would have left two pulses declared on one event and a fresh install
  # wiring both. So: Python declared, Node line REMOVED. The manifest Hold entry for the Node FILE
  # is kept as it was — nothing is deleted, and the desktop, which this script cannot see, keeps
  # whatever it runs (this script never unregisters). If the desktop runs the Node pulse its -Check
  # will now say REGISTERED, NOT DECLARED for it, which is the true state and the reason the
  # Conflicts guard below exists: on THAT machine a bare run must not add a second pulse either.
  # L361 (librarian 20:57Z, 2026-12-12): ONE row could not describe two machines. D runs the Node pulse, hooks\userprompt-submit.js, and
  # L the Python one, so D's -Check said REGISTERED, NOT DECLARED for its own pulse at every launch. Each machine now has its row:
  # the Node pulse On D, the Python pulse everywhere else (L, and any machine not named, as before). Each still names the other in
  # Conflicts, so a machine that already runs the other pulse is REFUSED a second one, never given two.
  @{ Event = 'UserPromptSubmit'; Rel = 'userprompt_pulse.py';         Runner = 'py';   NotOn = @('D');
     Conflicts = @('userprompt-submit.js') }
  @{ Event = 'UserPromptSubmit'; Rel = 'hooks\userprompt-submit.js';  Runner = 'node'; On = @('D');
     Conflicts = @('userprompt_pulse.py') }
  @{ Event = 'UserPromptSubmit'; Rel = 'findings-return.js';          Runner = 'node' }
  # THE FIVE THAT RAN ON L AND THAT NO INSTALL WIRED. They were registered there by hand, so a fresh machine got the files and none of them ever fired.
  # Every machine but D: the ruling of 2026-11-13 (exo_memory/loop/plan_room_stretch_2026-11-13.md:168 and :195-213) keeps them off D, and without
  # NotOn the next launch there would register them, as it does any row that is new on main.
  @{ Event = 'SessionStart';     Rel = 'sessionstart-ambient.js';     Runner = 'node'; NotOn = @('D') }
  @{ Event = 'UserPromptSubmit'; Rel = 'board-digest.js';             Runner = 'node'; NotOn = @('D') }
  @{ Event = 'UserPromptSubmit'; Rel = 'transcript-watch.js';         Runner = 'node'; NotOn = @('D') }
  @{ Event = 'UserPromptSubmit'; Rel = 'dream-watch.js';              Runner = 'node'; NotOn = @('D') }
  @{ Event = 'UserPromptSubmit'; Rel = 'ferry-watch.js';              Runner = 'node'; NotOn = @('D') }
  # RETIRED, 2026-10-08 (D273 ruling 5: "drop the jev-flags.js registration from install.ps1 (Jev is retired in dev too)"; Jev off since D164).
  # Excluded, not deleted, by the D105 precedent below: no write path registers it, and -Check reports EXCLUDED BUT LIVE on any machine where an older
  # run left it registered (this script never unregisters). Its file is no longer copied. The entry as it stood, verbatim:
  #   @{ Event = 'UserPromptSubmit'; Rel = 'hooks\jev-flags.js';          Runner = 'node' }   # L089, see its $files entry
  @{ Event = 'UserPromptSubmit'; Rel = 'hooks\jev-flags.js';          Runner = 'node';
     Excluded = 'Jev retired (D164); D273 ruling 5, 2026-10-08: the registration is dropped from install.ps1' }
  # EXCLUDED BY A KEEPER RULING, 2026-09-06 06:55 (exo_memory/librarian/2026-09-06.md:603):
  # "READY PAIR ONLY -- the three passengers stay unregistered". The entries STAY HERE rather than
  # being deleted, because deleting them loses the ruling: a seat reading a manifest with no
  # stop.js line cannot tell "decided against" from "nobody got to it", and would re-add it. An
  # `Excluded` entry is never registered by any run, bare or -Only, and -Check reports one that is
  # live anyway as EXCLUDED BUT LIVE rather than quietly removing it -- this script does not
  # unregister, and the desktop, which cannot be seen from here, may legitimately run
  # l3-overseer.js (the 2026-08-17 note in this header: it writes the arc-perceptions the keeper
  # reads every turn). Whether the ruling was meant to reach that machine is the keeper's to say;
  # a red that names the conflict is the honest form of not knowing.
  #
  # ANSWERED FOR D, 2026-09-21 ~10:05 (the keeper, via the librarian; loop/install_D_2026-09-21.md:3):
  # "yes to both" -- the overseers STAY LIVE ON D. The paragraph above is kept as the dated trace it
  # is. Read at source, the 09-06 ruling is the LAPTOP lineage's (librarian/2026-09-06.md, not the
  # .desktop master) and its words -- "the three passengers ... stay unregistered" -- describe a
  # machine where they were unregistered; on D they had been live since June. Today's answer names D
  # and only D, so the 09-06 exclusion STANDS everywhere else. Hence `LiveOn`, per entry, rather than
  # deleting `Excluded`: deleting it would let a bare run on L REGISTER two overseers against the
  # ruling that still governs L. `LiveOn` changes what -Check REPORTS on the named machine, never what
  # any run REGISTERS -- an Excluded entry is still skipped by every write path. The machine is named
  # by the room's one rule (consonance/tools/state-sync.js machineTag): CONSONANCE_MACHINE, else
  # machine_tag in ~/.consonance.json, else the hostname.
  # stop.js is NOT covered: it appends a session_stop event and is not an overseer, and the answer
  # named the overseers. On D it still reports EXCLUDED BUT LIVE, which is the true, open state.
  #
  # LIVE ON D AND L, 2026-12-16 (D729). The keeper's word on L, 2026-12-16 07:3x, brought the day digest
  # back in (loop/map_wake_tips_2026-12-16.md:87-90), and stop.js is the one writer of its event log, so it
  # was registered by hand on L (L391, handback/p-l391-digest-A) and on D (D726, handback/p-d726-stop-A).
  # The paragraph above is kept as the dated trace it is. `Excluded` stays, so no run registers it on any
  # machine; `LiveOn` names the two where it is live by that word, so -Check reads LIVE HERE BY RULING there
  # (and RULED LIVE HERE, NOT REGISTERED if it is ever missing) instead of EXCLUDED BUT LIVE, which the
  # launch's hook check printed (consonance/launch.ps1 Invoke-HookCheck). Any other machine: the 09-06 exclusion.
  @{ Event = 'Stop';             Rel = 'hooks\stop.js';               Runner = 'node';
     Excluded = 'keeper 2026-09-06 06:55 - ready pair only (librarian/2026-09-06.md:603)';
     LiveOn = @('D', 'L'); LiveOnWhy = 'keeper 2026-12-16 07:3x - the day digest back in; registered on L (L391) and D (D726)' }
  #
  # WITHDRAWN FOR D, 2026-09-22 09:12 (D105; the keeper, verbatim: "Yes switch them off, only jev";
  # exo_memory/librarian/2026-09-22.md "09:1x"). Jev is the only judge on every machine now, so the
  # 09-21 answer above is kept as the dated trace it is and `LiveOn` is taken off both overseers:
  # `Excluded` governs every machine, D included. No write path ever registered an Excluded entry, so
  # this changes what -Check REPORTS on D (an overseer live there is EXCLUDED BUT LIVE again), never
  # what a run writes. The two registrations were removed from D's settings.json by hand (D105). The
  # worker files stay installed. The LiveOn mechanism below is left in place and now unused. The two
  # entries as they stood until this ruling, verbatim:
  #   @{ Event = 'Stop'; Rel = 'hooks\l2-overseer.js'; Runner = 'node'; Excluded = '...';
  #      LiveOn = @('D'); LiveOnWhy = 'keeper 2026-09-21 ~10:05 - overseers stay live on D (loop/install_D_2026-09-21.md:3)' }
  #   @{ Event = 'Stop'; Rel = 'hooks\l3-overseer.js'; Runner = 'node'; Excluded = '...';
  #      LiveOn = @('D'); LiveOnWhy = 'keeper 2026-09-21 ~10:05 - overseers stay live on D (loop/install_D_2026-09-21.md:3)' }
  @{ Event = 'Stop';             Rel = 'hooks\l2-overseer.js';        Runner = 'node';
     Excluded = 'keeper 2026-09-06 06:55 - ready pair only (librarian/2026-09-06.md:603); on D too since keeper 2026-09-22 09:12 - only jev (D105)' }
  @{ Event = 'Stop';             Rel = 'hooks\l3-overseer.js';        Runner = 'node';
     Excluded = 'keeper 2026-09-06 06:55 - ready pair only (librarian/2026-09-06.md:603); on D too since keeper 2026-09-22 09:12 - only jev (D105)' }
  @{ Event = 'Stop';             Rel = 'sourced-stop.js';             Runner = 'node' }
  # The ready stamp's two halves. A manifest entry is not a registration — that lesson is written
  # twenty lines below in this same file, dated 2026-08-18, about two hooks that shipped and never
  # fired. Both events, declared here at the same time as the files above.
  @{ Event = 'Stop';             Rel = 'hooks\ready-stop.js';         Runner = 'node' }
  @{ Event = 'UserPromptSubmit'; Rel = 'hooks\ready-prompt.js';       Runner = 'node' }
  @{ Event = 'SessionEnd';       Rel = 'hooks\session-end.js';        Runner = 'node' }
  # 40 s: the hook gives its checkpoint 30 s, and at the default 10 the host stopped it first and the summary got no checkpoint, with nothing said.
  @{ Event = 'PreCompact';       Rel = 'hooks\precompact.js';         Runner = 'node'; Timeout = 40 }
  # Added 2026-08-18, AFTER the manifest entries above shipped without them. Both hooks were in
  # $files from the start, so a fresh install copied the .js and registered neither: the desktop
  # would have pulled the repo, run this script, and received two files that never fire. Found by
  # -Check reporting 'ok' on both -- which only ever meant 'the bytes match', never 'it is wired
  # up'. The comment at the $files entries already said registration and manifest ship together;
  # the comment shipped and the registration did not.
  @{ Event = 'PreCompact';       Rel = 'precompact-preserve.js';      Runner = 'node' }
  @{ Event = 'SessionStart';     Rel = 'sessionstart-state.js';       Runner = 'node' }
  # Lap W, W3: the body line, every source (startup, resume, compact), no matcher. It never blocks a start.
  @{ Event = 'SessionStart';     Rel = 'sessionstart-body.js';        Runner = 'node' }
  # D689: the pinned carry; it serves sources compact and resume (it reads the source itself), no matcher. It never blocks a start.
  @{ Event = 'SessionStart';     Rel = 'sessionstart-pinned.js';      Runner = 'node' }
  # L213: the usage ledger's wake row (a resume's cold-cache cost). Its turn rows ride settings.statusLine, registered by the block after the hook loop.
  @{ Event = 'SessionStart';     Rel = 'usage-ledger.js';             Runner = 'node' }
  # L214: the model-switch note, on the PreModelSwitch event (2.1.251; its input keys were probed on 2.1.330). No matcher: it sees every requested switch.
  @{ Event = 'PreModelSwitch';   Rel = 'model-switch-note.js';        Runner = 'node' }
  # The dispatch gate. Matcher-scoped on purpose: it must see the two verbs that put text into
  # another seat's pane and nothing else. It ASKS rather than blocks, and fails open on any error.
  @{ Event = 'PreToolUse';       Rel = 'dispatch-gate.js';            Runner = 'node';
     Matcher = 'mcp__consonance__chair_inject|mcp__consonance__call_chair' }
  # Carrier drift. Silent when green, silent when the same red is already outstanding, and it
  # writes a ledger row on EVERY firing including the silent ones -- a hook that is quiet because
  # it is working reads exactly like a hook that was never installed, which is what the dispatch
  # gate's first probe cost to learn.
  @{ Event = 'Stop';             Rel = 'carrier-drift-watch.js';      Runner = 'node' }
  # EXCLUDED, R1 2026-11-25 (pane C, at the keeper's 09:33 green light): this entry and the note's below. Kept, not deleted, so the ruling stays
  # legible. To turn both back on: delete the two `Excluded = ...` clauses and run install.ps1 -Only second-reader.js,second-reader-worker.js,second-reader-note.js.
  # The second reader (D203). Matcher-scoped to the two hand-back verbs, in the docs' exact-name syntax (code.claude.com/docs/en/hooks: letters, digits, _, -, |
  # are exact names). It allows at once and writes nothing to stdout; it must never fire on any other tool call.
  @{ Event = 'PreToolUse';       Rel = 'hooks\second-reader.js';      Runner = 'node';
     Matcher = 'mcp__consonance__call_librarian|mcp__consonance__call_chair'; Excluded = 'R1 2026-11-25: keeper 09:33 green light; 9 of its newest 20 flags right (exo_memory/handback/p-r1-C_2026-11-25.md)' }
  # The reply slot (D218; LIVE since D220): a Stop hook, no matcher. It ignores every session that is not the librarian or the chair; for those it blocks a stop, once per turn, on an unbacked reply (see its entry above).
  @{ Event = 'Stop';             Rel = 'hooks\reply-slot.js';        Runner = 'node' }
  # The SOURCES gate (D212; D215 added chair_inject, the chair's DISPATCHES). It was on the second reader's matcher and so in its group; it now has its OWN matcher (the two hand-back
  # verbs plus chair_inject) and so its own group, and the second reader's matcher is UNCHANGED. Hooks run in parallel; this is the only one that can deny.
  @{ Event = 'PreToolUse';       Rel = 'hooks\sources-gate.js';       Runner = 'node';
     Matcher = 'mcp__consonance__call_librarian|mcp__consonance__call_chair|mcp__consonance__chair_inject' }
  # The STATUS gate (L304): call_librarian only, the verb a pane hands back with. Its own group, beside the SOURCES gate; either can deny.
  # RETIRED 2026-12-06 (D698, L309 ruled 07:1x). Excluded, not deleted, by the D105 precedent: no write path registers it, and -Check reports
  # EXCLUDED BUT LIVE where an older run left it registered (this script never unregisters; remove it from settings.json by hand).
  # The entry as it stood, verbatim:
  #   @{ Event = 'PreToolUse';       Rel = 'hooks\ring-status.js';       Runner = 'node';
  #      Matcher = 'mcp__consonance__call_librarian' }
  @{ Event = 'PreToolUse';       Rel = 'hooks\ring-status.js';       Runner = 'node';
     Matcher = 'mcp__consonance__call_librarian'; Excluded = 'L309 ruled 07:1x, removed at D698 2026-12-06: 2 denies, both its own form, 0 real catches' }
  # Lap W, W4: the wake gate, on the one verb it gates (exact name). It exits at once for every seat but the librarian.
  @{ Event = 'PreToolUse';       Rel = 'hooks\wake-gate.js';          Runner = 'node';
     Matcher = 'mcp__consonance__call_chair' }
  # G1 and G2 (D248): the two shell tools, exact names. Each reads the command and exits at once unless it is a push (G1) or a recursive delete (G2).
  # Guard: the command carries $gateGuard, which stops that one kind of call when the gate cannot start or is too slow. Its clock is 20 s, so the row's is 30.
  @{ Event = 'PreToolUse';       Rel = 'hooks\push-gate.js';          Runner = 'node';
     Matcher = 'Bash|PowerShell'; Guard = 'push'; Timeout = 30 }
  @{ Event = 'PreToolUse';       Rel = 'hooks\delete-gate.js';        Runner = 'node';
     Matcher = 'Bash|PowerShell'; Guard = 'delete'; Timeout = 30 }
  # L299: FETCH-FOREGROUND on Agent (exact name). It exits at once unless the call is web-fetch asked for the background.
  # RETIRED 2026-12-06 (D698, L309 ruled 07:1x: 0 refusals in 8 days). Excluded, not deleted, by the D105 precedent: no write path registers
  # it, and -Check reports EXCLUDED BUT LIVE where an older run left it registered (this script never unregisters; remove it from
  # settings.json by hand). The entry as it stood, verbatim:
  #   @{ Event = 'PreToolUse';       Rel = 'hooks\fetch-foreground.js';   Runner = 'node';
  #      Matcher = 'Agent' }
  @{ Event = 'PreToolUse';       Rel = 'hooks\fetch-foreground.js';   Runner = 'node';
     Matcher = 'Agent'; Excluded = 'L309 ruled 07:1x, removed at D698 2026-12-06: 0 refusals in 8 days' }
  # L299: SEND-GATE on SendMessage and ListAgents, anchored (the hook's own MATCHER). It fails closed; -FailClosed send-gate.js adds onFailure: block.
  @{ Event = 'PreToolUse';       Rel = 'hooks\send-gate.js';          Runner = 'node';
     Matcher = '^(SendMessage|ListAgents)$' }
  # L370: GRAPH-WRITE-GATE on the file tools, the two shell tools and a graph's registration, anchored (the hook's own MATCHER). It exits at once unless the call names graph_.
  @{ Event = 'PreToolUse';       Rel = 'hooks\graph-write-gate.js';   Runner = 'node';
     Matcher = '^(Write|Edit|MultiEdit|NotebookEdit|Bash|PowerShell|mcp__consonance__register_graph)$' }
  # G3 (D248), SHADOW ONLY: a Stop hook, no matcher. Silent on every path (no output, exit 0); it only writes ask-ending.jsonl.
  @{ Event = 'Stop';             Rel = 'hooks\ask-ending.js';         Runner = 'node' }
  # RELEASE-CHIME (D281): after a Bash or PowerShell call. Reads the command and what came back, and exits at once unless a release or a push to main really shipped.
  @{ Event = 'PostToolUse';      Rel = 'hooks\release-chime.js';      Runner = 'node';
     Matcher = 'Bash|PowerShell' }
  # TIER-GATE (D688): the file tools and the two shell tools, exact names. It exits at once unless the file is a lap packet, or the command is a git commit
  # carrying one.
  @{ Event = 'PreToolUse';       Rel = 'hooks\tier-gate.js';          Runner = 'node';
     Matcher = 'Write|Edit|MultiEdit|Bash|PowerShell' }
  # The second reader's same-turn note (D631 (b)), on call_chair only: the one ring the narrowed reader reads (D631, amended). It waits, bounded at 25 s, for
  # the worker's row (7.1 s median, 10.3 s p90), so it carries its own Timeout; every entry without one is registered at 10 s as before.
  @{ Event = 'PostToolUse';      Rel = 'hooks\second-reader-note.js'; Runner = 'node';
     Matcher = 'mcp__consonance__call_chair'; Timeout = 30; Excluded = 'R1 2026-11-25: keeper 09:33 green light; 9 of its newest 20 flags right (exo_memory/handback/p-r1-C_2026-11-25.md)' }
  # The seal reminder (L363): a note on the hand-back rings and on hand_on, a pane's own way back, never a block. One readdir of the scratch root; the default 10 s.
  @{ Event = 'PostToolUse';      Rel = 'hooks\seal-reminder.js';    Runner = 'node';
     Matcher = 'mcp__consonance__call_librarian|mcp__consonance__call_chair|mcp__consonance__hand_on' }
  # LOG-TRIM (D737; widened at L395 to any command): after a Bash or PowerShell call that succeeded. It exits at once with no output unless the seat is
  # a lettered pane and the output runs over its cap (CAP in the hook, 150 lines); it never blocks and fails open (output whole, a line on stderr). The default 10 s.
  @{ Event = 'PostToolUse';      Rel = 'hooks\log-trim.js';         Runner = 'node';
     Matcher = 'Bash|PowerShell' }
  # BENCH-CUE: after a Write or a shell call. It exits at once with no output unless the call made a new script in a scratch folder outside every git
  # worktree; it never blocks, and a fault is silence with a row. The default 10 s.
  @{ Event = 'PostToolUse';      Rel = 'hooks\bench-cue.js';        Runner = 'node';
     Matcher = 'Write|Bash|PowerShell' }
  # REREAD-GUARD (L395, M2): before a Read, anchored to the one tool. It exits at once with no output unless the seat is a lettered pane and the read is
  # whole; it reads the session transcript only when its own record says the file is unchanged since a whole read it passed. Fails open. The default 10 s.
  @{ Event = 'PreToolUse';       Rel = 'hooks\reread-guard.js';     Runner = 'node';
     Matcher = '^Read$' }
  # LEADS-LOCK: before a Read, a Grep or a shell call, anchored (the hook's own MATCHER). It exits at once with no output unless the seat is a lettered
  # pane, and reads the lap's graph only when the call opens a leads file. Fails open. The default 10 s.
  @{ Event = 'PreToolUse';       Rel = 'hooks\leads-lock.js';       Runner = 'node';
     Matcher = '^(Read|Grep|Bash|PowerShell)$' }
  # ADDRESS-GATE: before a command runs, anchored (the hook's own MATCHER). It exits at once with no output unless the command holds an at sign. An error
  # of its own refuses. The default 10 s.
  @{ Event = 'PreToolUse';       Rel = 'hooks\address-gate.js';     Runner = 'node';
     Matcher = '^(Bash|PowerShell|Monitor)$' }
  # TEST-GATE: before a shell call, the two tools. It exits at once with no output unless a part of the command starts a test run and the seat's piece is
  # sized. Fails open. The default 10 s.
  @{ Event = 'PreToolUse';       Rel = 'hooks\test-gate.js';        Runner = 'node';
     Matcher = 'Bash|PowerShell' }
)

# DELIBERATELY UNMANAGED -- the THIRD STATE, named. A file in a manifest source directory that is
# on no $files entry used to be printed as UNMANAGED and counted toward nothing: not drifted, not
# in sync, not red. Unseen. That is the shape of the js-suite self-test failure (an instrument
# reporting health over a set that excludes the thing) and of this script's own 2026-08-17
# measurement (nine hooks running that no repository contained, under a clean bill of health).
#
# So there are now two states and no third: a source file is either CLAIMED by a manifest entry, or
# DECLARED here with a reason. Anything else is UNDECLARED and sets the exit code. A hook added
# tomorrow turns -Check red until somebody rules on it, which is the point -- the ruling is cheap
# and the silence is not.
#
# DECLARING A FILE UNMANAGED IS NOT A JUDGEMENT THAT IT SHOULD NEVER RUN. It records that nobody
# has ruled yet, in a place -Check prints, so the question survives the seat that noticed it. Both
# entries below are live-intended hooks with headers, tests and an argument for wiring; what
# neither has is a decision, and whether a fresh install should wire a hook is the keeper's call
# (the precedent is loop/absent_hooks_ruling_2026-08-25.md, which ruled eleven files DO NOT INSTALL
# in writing rather than by omission).
#
# THE KEY IS `Src` AND NOT `From`, AND THAT IS LOAD-BEARING -- DO NOT TIDY IT. Written as `From =`
# it is scooped up by consonance/hooks/dream-gate.test.js, whose roster is discovered by the regex
# /^.*From\s*=\s*'([^']+)'.*$/gm over THIS FILE (dream-gate.test.js:71). Declaring these two hooks
# with that key silently widened another instrument's corpus as a side effect of an edit here --
# which is the exact disease this block exists to cure, one level up: a denominator that moved
# because of a textual coincidence rather than because anyone ruled on it. Widening dream-gate's
# roster to cover unmanaged hooks may well be right; it is a decision for whoever owns that file,
# made on purpose, not a consequence of a variable name.
$unmanaged = @(
  @{ Src = 'consonance\hooks\here.js';
     Why  = 'One line, for the repository only: it hands on dev\shell\lib\here.js, so a hook run from a checkout finds it at the name it has once installed. The installer puts that file itself at this name, by its three $files rows.' }
  @{ Src = 'consonance\hooks\ask-surface.js';
     Why  = 'UserPromptSubmit surface for unread ASK questions. Built and unwired; wiring a third hook onto that event is a keeper decision, not an installer default. No ruling yet. PRECONDITION, measured 2026-09-08: it carries NO CONSONANCE_DREAM guard (grep -c -> 0, where every managed hook has one) and dream-gate proved it SPEAKS INTO A DREAM. Wiring it before that guard exists ships a hook the dream runner cannot switch off.' }
  @{ Src = 'consonance\hooks\baton-wake-stop.js';
     Why  = 'Stop hook that BLOCKS to wake the outgoing seat. sourced-stop.js refused a gate on this same event in writing; a blocking hook is the keeper call this one has not had. No ruling yet. PRECONDITION, measured 2026-09-08: NO CONSONANCE_DREAM guard either (grep -c -> 0). A blocking hook the dream runner cannot switch off is the worst member of that class.' }
  @{ Src = 'consonance\hooks\live-mirror-stop.js';
     Why  = 'Stop hook of the per-seat live mirror (L052, pane E). It reaches a NETWORK REMOTE every turn and moves the lease that decides which machine may drive a seat, so registering it is a keeper decision twice over: it publishes outward on its own (journal 2026-07-28 -- committing is not publishing, a human stays awake saying yes), and its measured state round trip is 4760ms against the keeper''s 5000ms bound at a ZERO poll interval, so wiring it does not yet deliver what it is for (consonance/tools/live-host.js roundTrip). The lease half alone is sound and proved end-to-end against the real remote; the state half is default-OFF behind CONSONANCE_MIRROR_STATE=1. It DOES carry a CONSONANCE_DREAM guard, unlike the two above. No ruling yet -- see exo_memory/handback/p-live-mirror_2026-09-09.md.' }
  @{ Src = 'consonance\hooks\claim-check.js';
     Why  = 'The point-of-claim check (D305; design exo_memory/loop/claim_check_design_2026-10-11.md, bar exo_memory/loop/claim_check_registration_2026-10-11.md). Built and OFF: it acts only when ~/.consonance.json sets claim_check to true (or "shadow"), and the librarian ruled it stays OFF at the 10-17 decision; wiring it (PreToolUse on the ring verbs, Write/Edit and Bash, and Stop) is the keeper''s call after the held-out replay. It needs ./units.js (exo_memory/loop/claimrec/units.js) beside it once installed, or it fails open. It DOES carry a CONSONANCE_DREAM guard. No ruling yet -- see exo_memory/handback/p-claimcheck2-C_2026-10-12.md.' }
  @{ Src = 'consonance\hooks\jev-flags.js';
     Why  = 'RETIRED, not unruled: Jev is off since D164, and D273 ruling 5 (2026-10-08) dropped its registration and its copy from this installer (the Excluded entry in $register). The file stays in the source repository as the record of what ran (a generated copy does not carry it); nothing installs it.' }
)

# DATED HOLDS (Lap I, I7; exo_memory/loop/landed_live_2026-11-13/00_lap_i_spec.md:416-461). A $files row may carry `Hold = '<ruling path:line>'`
# (a STRING: the ruling), `HoldOn = @('<machine>')` (empty: every machine) and `HoldUntil = 'yyyy-MM-dd'` (the last day it holds). Where it applies,
# the file is neither copied nor overwritten, its registration is not added, and every mode SAYS so: `HELD <leaf>: <ruling> until <date>`. Past
# the date it is `HOLD EXPIRED`: still nothing written (no surprise writes), and -Check counts it red. Before this the 09-21 hold on D lived only
# in a hand-back and a bare run copied and registered dispatch-gate.js against it. The older boolean `Hold = $true` (a two-way conflict, below in
# the file loop) is unchanged and keeps its own message. The machine and the day are read ONCE, here: the room's one rule for the machine
# (consonance/tools/state-sync.js machineTag), and CONSONANCE_INSTALL_NOW as the clock seam the tests set (this script read no date before).
$hereTag = ([string]$env:CONSONANCE_MACHINE).Trim()
if (-not $hereTag) {
  try { $cfgHere = ([IO.File]::ReadAllText((Join-Path $HOME '.consonance.json')).TrimStart([char]0xFEFF) | ConvertFrom-Json).machine_tag; if ($cfgHere) { $hereTag = [string]$cfgHere } } catch { }
}
if (-not $hereTag) { $hereTag = [Environment]::MachineName }
# L361: the $register rows for this machine only (On / NotOn, documented at $register). Kept whole as $registerAll for -Only's word on a
# row that is another machine's.
$registerAll = $register
$register = @($register | Where-Object { (-not $_.On -or (@($_.On) -contains $hereTag)) -and (-not $_.NotOn -or -not (@($_.NotOn) -contains $hereTag)) })
$today = Get-Date
if ($env:CONSONANCE_INSTALL_NOW) { $today = [datetime]::Parse($env:CONSONANCE_INSTALL_NOW, [Globalization.CultureInfo]::InvariantCulture) }
function Get-HoldHere($row) {
  if (-not ($row.Hold -is [string]) -or -not $row.Hold) { return $null }
  if ($row.HoldOn -and -not (@($row.HoldOn) -contains $hereTag)) { return $null }
  $expired = $false
  if ($row.HoldUntil) { $expired = $today -ge ([datetime]::ParseExact($row.HoldUntil, 'yyyy-MM-dd', [Globalization.CultureInfo]::InvariantCulture)).AddDays(1) }
  return [pscustomobject]@{ Ruling = $row.Hold; Until = $row.HoldUntil; Expired = $expired }
}
function Format-Hold($leaf, $h) {
  if ($h.Expired) { return ("HOLD EXPIRED {0}: {1} until {2} -- nothing written for it; renew it with a ruling or lift it" -f $leaf, $h.Ruling, $h.Until) }
  return ("HELD     {0}: {1}{2}" -f $leaf, $h.Ruling, $(if ($h.Until) { " until $($h.Until)" } else { '' }))
}
# IS THIS COMMAND ONE OF THE ROOM'S HOOKS? By where its file is, not by its name alone: session-start.js or stop.js is a name a person's own hook can
# have, and that one was re-pointed at the room's copy, or dropped from its group, and stopped running. The room's files are only ever in an install
# (.claude\shell, whatever folder in it) or in a checkout (consonance\hooks, dev\shell), on this path or an older one, with either slash.
# The separator before the name matters: stop.js is the end of sourced-stop.js (2026-08-17 11:59, a destroyed registration).
function Test-RoomHook([string]$command, [string]$leaf) {
  return ($command -match ('[\\/](?:\.claude[\\/]shell[\\/](?:[^"\\/]+[\\/])*|consonance[\\/]hooks[\\/]|dev[\\/]shell[\\/](?:(?:hooks|lib)[\\/])?)' + [regex]::Escape($leaf) + '(?![\w.-])'))
}

$heldLeaf = @{}   # leaf -> its hold here, read by the file loop, both registration loops and the -Check report
foreach ($f in $files) { $hh = Get-HoldHere $f; if ($hh) { $heldLeaf[(Split-Path -Leaf $f.To).ToLower()] = $hh } }

# MUTANT-ANCHOR: THE FILTER. -Only narrows what this run ACTS on and nothing else. The universe and
# registration reports below keep reading $files and $register -- the FULL sets -- so a restricted
# run cannot print a smaller denominator and read as a whole one.
#
# THIS IS A FILTER ON THE INPUT, NOT A BRANCH IN THE WRITER, and that is the answer to the standing
# objection that a selective installer half-registers. There is still exactly one registration loop
# and it still runs to completion; it is handed fewer items. A partial installer that silently
# half-registers would be worse than an honestly blunt one, and this is not one.
$syncFiles = $files
# L215 (pane A): -FailClosed and -GatesOpen change settings.json only; they are refused with the two read-only modes.
if (($FailClosed -or $GatesOpen) -and ($Check -or $NoRegister)) {
  Write-Host "-FailClosed and -GatesOpen write settings.json; they cannot be combined with -Check or -NoRegister." -ForegroundColor Red
  exit 1
}
if ($FailClosed -and $GatesOpen) { Write-Host "-FailClosed and -GatesOpen are opposites; give one." -ForegroundColor Red; exit 1 }
# L215 fix (pane B's finding): -GatesOpen is the way out and does NOTHING ELSE: no file sync, no registration, no status line, no env. -Only would scope a sync it no longer has.
if ($GatesOpen -and $Only) { Write-Host "-GatesOpen takes onFailure off every managed hook and syncs and registers nothing; it cannot be combined with -Only." -ForegroundColor Red; exit 1 }
$regEntries = $register
$syncAgents = $agentFiles
if ($Only) {
  if ($Check) {
    Write-Host "-Only cannot be combined with -Check." -ForegroundColor Red
    Write-Host "  -Check is a report, and a report over a subset reads exactly like a report over the whole." -ForegroundColor Red
    Write-Host "  Restrict the action, never the audit. Run -Check bare, then -Only to act." -ForegroundColor Red
    exit 1
  }
  $wanted = @{}
  foreach ($n in $Only) { foreach ($p in ($n -split ',')) { if ($p.Trim()) { $wanted[$p.Trim().ToLower()] = $false } } }
  $syncFiles  = @($files    | Where-Object { $wanted.ContainsKey((Split-Path -Leaf $_.To).ToLower()) })
  $regEntries = @($register | Where-Object { $wanted.ContainsKey((Split-Path -Leaf $_.Rel).ToLower()) })
  foreach ($f in $syncFiles)  { $wanted[(Split-Path -Leaf $f.To).ToLower()] = $true }
  foreach ($e in $regEntries) { $wanted[(Split-Path -Leaf $e.Rel).ToLower()] = $true }
  foreach ($e in @($registerAll | Where-Object { $wanted.ContainsKey((Split-Path -Leaf $_.Rel).ToLower()) -and -not (@($register) -contains $_) })) {
    Write-Host ("-Only: {0} is not registered on this machine ({1}): its row is {2}." -f (Split-Path -Leaf $e.Rel), $hereTag, $(if ($e.On) { 'for ' + (@($e.On) -join ', ') + ' only' } else { 'for every machine but ' + (@($e.NotOn) -join ', ') })) -ForegroundColor Yellow
  }
  $syncAgents = @($agentFiles | Where-Object { $wanted.ContainsKey($_.Name.ToLower()) })
  foreach ($a in $syncAgents) { $wanted[$a.Name.ToLower()] = $true }
  # A NAME NOBODY CARRIES IS A REFUSAL, NOT AN EMPTY RUN. A typo that silently syncs nothing is the
  # exact failure this flag exists to prevent, one level down: a control reporting success over a
  # set of zero.
  $missed = @($wanted.Keys | Where-Object { -not $wanted[$_] })
  if ($missed.Count) {
    Write-Host "-Only: no manifest or registration entry is named:" -ForegroundColor Red
    foreach ($m in $missed) { Write-Host ("    {0}" -f $m) -ForegroundColor Red }
    Write-Host "  Names match the exact leaf, case-insensitively -- never as a substring." -ForegroundColor Red
    Write-Host "  Run -Check to see the manifest, or -NoRegister to print the registration list." -ForegroundColor Red
    exit 1
  }
  Write-Host ("-Only: {0} of {1} manifest entr(ies), {2} of {3} registration entr(ies). EVERYTHING ELSE IS UNTOUCHED, NOT VERIFIED." -f $syncFiles.Count, $files.Count, $regEntries.Count, $register.Count) -ForegroundColor Cyan
}
# MUTANT-ANCHOR: END
if ($GatesOpen) { $syncFiles = @(); $regEntries = @(); $syncAgents = @() }   # L215 fix: the way out only opens

if (-not (Test-Path $dest) -and -not $GatesOpen) {
  if ($Check) { Write-Host "MISSING dir  $dest" -ForegroundColor Yellow }
  else { New-Item -ItemType Directory -Force -Path $dest | Out-Null; Write-Host "created $dest" }
}

$drift  = 0   # exists at the destination and the bytes differ
$absent = 0   # not at the destination at all - a different fact, and it used to print as drift
$held   = 0
# L316 follow-up, item 4 (exo_memory/handback/p-l316-landing-P_2026-12-09.md §3): the compare below was raw bytes, so on L a text file checked out LF in
# a fresh worktree read as DRIFT against its CRLF install from the shared checkout (core.autocrlf), though only the line endings differed. A TEXT file
# (the extensions listed) is now hashed with each CR that ends a line dropped, so CRLF and LF compare equal and every other byte still counts; any
# other file keeps the raw hash. It decides "the same" for -Check AND for a sync, so a sync no longer rewrites a file whose content is unchanged.
$eolBlindExt = @('.js', '.cjs', '.mjs', '.ps1', '.psm1', '.py', '.md', '.json', '.cmd', '.bat', '.sh', '.txt')
function Get-EolBlindHash([string]$p) {
  if ($eolBlindExt -notcontains ([IO.Path]::GetExtension($p).ToLower())) { return (Get-FileHash $p).Hash }
  $latin = [Text.Encoding]::GetEncoding(28591)   # one char per byte, both ways
  $bytes = $latin.GetBytes($latin.GetString([IO.File]::ReadAllBytes($p)).Replace("`r`n", "`n"))
  $sha = [Security.Cryptography.SHA256]::Create()
  try { return [BitConverter]::ToString($sha.ComputeHash($bytes)).Replace('-', '') } finally { $sha.Dispose() }
}
$holdExpired = 0   # Lap I, I7: a dated hold past its date; red in -Check's exit
# -Only and a library marked Along: brought with the file that needs it when it is missing, never written over when it is here and differs (a person may
# have changed it, and launch-selfinstall.js counts on -Only leaving it), but said.
if ($Only -and -not $GatesOpen) {
  $named = @($syncFiles | ForEach-Object { (Split-Path -Leaf $_.To).ToLower() })
  $along = @()
  foreach ($f in @($files | Where-Object { $_.Along -and $named -notcontains (Split-Path -Leaf $_.To).ToLower() })) {
    $for = @(($f.By -split ',') | ForEach-Object { $_.Trim().ToLower() } | Where-Object { $named -contains $_ })
    if (-not $for.Count) { continue }
    $dst = Join-Path $dest $f.To
    if (-not (Test-Path $dst)) { $along += $f; Write-Host ("-Only: {0} comes too: {1} cannot run without it and it is not here." -f $f.To, ($for -join ', ')) -ForegroundColor Cyan }
    elseif ((Get-EolBlindHash (Join-Path $repo $f.From)) -ne (Get-EolBlindHash $dst)) { Write-Host ("-Only: {0}, which {1} needs, is not the repository's copy. Left as it is; add {2} to -Only to sync it." -f $f.To, ($for -join ', '), (Split-Path -Leaf $f.To)) -ForegroundColor Yellow }
  }
  $syncFiles = @($along) + @($syncFiles)
}
# A DATED HOLD HAS ITS OWN COUNT (the librarian's ruling, 2026-11-13): `$held` is the two-way conflict alone, and its summary line tells the
# reader to resolve by hand and drop Hold, which, said of a dated hold, read as an order to drop K3's ruled holds on D.
$heldDated = @()   # "<leaf> until <date>", one per dated hold in force here
foreach ($f in $syncFiles) {
  $src = Join-Path $repo $f.From
  $dst = Join-Path $dest $f.To

  if (-not (Test-Path $src)) {
    Write-Host ("ABSENT FROM REPO  {0}" -f $f.From) -ForegroundColor Red
    $drift++
    continue
  }

  # A DATED HOLD is tested BEFORE the ABSENT branch (Lap I, I7): a hold on a file never installed must hold it too, and before this it could not.
  $hold = $heldLeaf[(Split-Path -Leaf $f.To).ToLower()]
  if ($hold) {
    Write-Host (Format-Hold $f.To $hold) -ForegroundColor $(if ($hold.Expired) { 'Red' } else { 'Magenta' })
    if ($hold.Expired) { $holdExpired++ } else { $heldDated += ("{0}{1}" -f (Split-Path -Leaf $f.To), $(if ($hold.Until) { " until $($hold.Until)" } else { '' })) }
    continue
  }

  # TWO FACTS, NOT ONE. Until 2026-08-24 this computed only $same, which is false both when the
  # destination file is MISSING and when its bytes DIFFER -- so both printed "DRIFT". Pane C
  # measured the cost: 13 of 14 flagged files did not exist at the destination at all, and the
  # chair had asked for a per-file drift DIRECTION, a question twelve of them cannot answer
  # because they are not drifted in any direction. They were never installed.
  $exists = Test-Path $dst
  $same = $false
  if ($exists) {
    $same = (Get-EolBlindHash $src) -eq (Get-EolBlindHash $dst)
  }

  if ($same) {
    Write-Host ("ok       {0}" -f $f.To) -ForegroundColor DarkGray
  } elseif (-not $exists) {
    # NEVER INSTALLED. Deliberately BEFORE the Hold branch: a two-way conflict needs two sides,
    # and userprompt-submit.js was reporting HOLD about a file that is not there.
    if ($Check) {
      Write-Host ("ABSENT   {0}   never installed - nothing to compare" -f $f.To) -ForegroundColor Cyan
      $absent++
    } else {
      $dstDir = Split-Path -Parent $dst
      if ($dstDir -and -not (Test-Path $dstDir)) { New-Item -ItemType Directory -Force -Path $dstDir | Out-Null }
      Copy-Item $src $dst -Force
      Write-Host ("installed {0}" -f $f.To) -ForegroundColor Green
      $absent++
    }
  } elseif ($f.Hold -is [bool] -and $f.Hold) {
    # D745: the boolean `Hold = $true` only. A dated hold's ruling is a STRING, and a non-empty string is truthy, so on a machine its
    # HoldOn leaves out (L, for dispatch-gate.js's `HoldOn = @('D')`) this branch read it as a two-way conflict and never installed it.
    # Differs, and declared unresolvable by this script. Say so loudly every run, in both modes,
    # and change nothing. A conflict that stops being mentioned is a conflict that gets resolved
    # by whoever happens to run the installer next, in whichever direction they happen to run it.
    Write-Host ("HOLD     {0}   two-way conflict - NOT overwritten (see the manifest comment)" -f $f.To) -ForegroundColor Magenta
    $held++
  } elseif ($Check) {
    Write-Host ("DRIFT    {0}" -f $f.To) -ForegroundColor Yellow
    $drift++
  } else {
    # Never overwrite a modified install without keeping the old copy: it may be
    # the only place an un-pushed fix exists. This is not hypothetical — nine files
    # existed ONLY as installed copies until 2026-08-17.
    if ((Test-Path $dst) -and -not $same) {
      Copy-Item $dst "$dst.bak-$(Get-Date -Format yyyyMMdd-HHmmss)" -Force
    }
    # `To` may now carry a directory (lib\, hooks\); create it before copying.
    $dstDir = Split-Path -Parent $dst
    if ($dstDir -and -not (Test-Path $dstDir)) { New-Item -ItemType Directory -Force -Path $dstDir | Out-Null }
    Copy-Item $src $dst -Force
    Write-Host ("synced   {0}" -f $f.To) -ForegroundColor Green
    $drift++
  }
}

# L214: the agent definitions, synced as the files above are, to their own destination.
foreach ($a in $syncAgents) {
  $src = Join-Path $repo $a.Src
  $dst = Join-Path $agentsDest $a.Name
  if (-not (Test-Path $src)) { Write-Host ("ABSENT FROM REPO  {0}" -f $a.Src) -ForegroundColor Red; $drift++; continue }
  $exists = Test-Path $dst
  $same = $exists -and ((Get-EolBlindHash $src) -eq (Get-EolBlindHash $dst))
  if ($same) { Write-Host ("ok       agents\{0}" -f $a.Name) -ForegroundColor DarkGray }
  elseif ($Check) {
    if ($exists) { Write-Host ("DRIFT    agents\{0}" -f $a.Name) -ForegroundColor Yellow; $drift++ }
    else { Write-Host ("ABSENT   agents\{0}   never installed - nothing to compare" -f $a.Name) -ForegroundColor Cyan; $absent++ }
  } else {
    if (-not (Test-Path $agentsDest)) { New-Item -ItemType Directory -Force -Path $agentsDest | Out-Null }
    if ($exists) { Copy-Item $dst "$dst.bak-$(Get-Date -Format yyyyMMdd-HHmmss)" -Force }
    Copy-Item $src $dst -Force
    Write-Host ("{0} agents\{1}" -f $(if ($exists) { 'synced   ' } else { 'installed' }), $a.Name) -ForegroundColor Green
    if ($exists) { $drift++ } else { $absent++ }
  }
}

# =============================================================================================
# THE UNIVERSE PRINT -- N seen / M skipped / the rule that decided, on every run.
#
# P-UNIVERSE, registered 2026-08-25. This instrument's denominator is the $files manifest above,
# and a manifest is hand-maintained: a file that is not on it is not GREEN, it is INVISIBLE.
# That is measured history here, not a worry. Nine hooks ran untracked until 58b94f9, and one
# manifest entry was missing until 2026-08-17 -- and through both, this script printed a clean
# bill of health, because it can only ever check what somebody remembered to list.
#
# So the counts below are not a summary of the check. They are the check's BLIND SPOT, printed,
# so that a green line above is read as "everything listed is in sync" and never as "everything
# is in sync". carrier-drift.js:73-78 states the same law for its corpus: a rule that silently
# ate half the repo would look exactly like a green tree.
#
# PATH-MISMATCH is the category that pays for this block. 'lib\ambient.js' prints ABSENT above
# while a byte-identical ambient.js sits FLAT at the destination and is the copy actually being
# loaded -- sessionstart-ambient.js resolveAmbient() tries __dirname/ambient.js FIRST, before the
# ..\lib\ candidate. The file is installed, live, and in sync. The ok/ABSENT loop compares exact
# paths, so it is right about the path and wrong about the file, and it had no way to say so.
#
# The rules are printed with the counts on purpose. A skipped count whose rule is not stated is
# the same defect one level up: a denominator you cannot audit.
$mfFrom = @{}
$mfToLeaf = @{}
$mfToRel = @{}
foreach ($f in $files) {
  $mfFrom[$f.From.ToLower()] = $true
  $mfToRel[$f.To.ToLower()] = $true
  $mfToLeaf[(Split-Path -Leaf $f.To).ToLower()] = $f.To
}

# ---- A. THE SOURCE UNIVERSE: every file in the directories the manifest itself draws from.
# The directory list is DERIVED from the manifest rather than written out, so a manifest entry
# pointing somewhere new brings its whole directory under audit automatically. A hardcoded list
# would be a second hand-maintained denominator guarding the first one.
# L363 (pane O): a row with NoWalk = '<reason>' copies ONE file from a directory that is not a hook source (tools\scratch.js, the delete gate's
# holdOf library; consonance\tools holds some 126 instruments). Its directory is walked only if another row also draws from it; otherwise it is
# printed below as NOT WALKED with the reason, so the narrowing is on the page and never silent.
$srcDirs = @()
foreach ($f in $files) {
  if ($f.NoWalk) { continue }
  $d = Split-Path -Parent $f.From
  if ($d -and ($srcDirs -notcontains $d)) { $srcDirs += $d }
}
$noWalk = @()
foreach ($f in $files) {
  if (-not $f.NoWalk) { continue }
  $d = Split-Path -Parent $f.From
  if ($d -and ($srcDirs -notcontains $d)) { $noWalk += ("{0} (only {1}: {2})" -f $d, $f.From, $f.NoWalk) }
}
$umDecl = @{}
foreach ($u in $unmanaged) { $umDecl[$u.Src.ToLower()] = $u.Why }

$srcSeen = 0
$srcSkipped = 0
$srcClaimed = 0
$srcUnmanaged = @()
$srcUndeclared = @()
foreach ($d in $srcDirs) {
  $full = Join-Path $repo $d
  if (-not (Test-Path $full)) { continue }
  foreach ($file in (Get-ChildItem -Path $full -File -ErrorAction SilentlyContinue)) {
    $srcSeen++
    if ($file.Name -match '\.test\.js$' -or $file.Name -match '\.md$' -or $file.Name -match '\.bak') {
      $srcSkipped++
      continue
    }
    $rel = Join-Path $d $file.Name
    if ($mfFrom.ContainsKey($rel.ToLower())) { $srcClaimed++ }
    elseif ($umDecl.ContainsKey($rel.ToLower())) { $srcUnmanaged += $rel }
    else { $srcUndeclared += $rel }
  }
}

# ---- B. THE DESTINATION UNIVERSE: everything actually sitting where the hooks are loaded from.
# Recursive, because the manifest's own 'lib\' and 'hooks\' paths would otherwise fall outside a
# top-level-only sweep -- an audit that cannot see the layout it prescribes.
$dstSeen = 0
$dstState = 0
$dstClaimed = 0
$dstMismatch = @()
$dstUnclaimed = @()
if (Test-Path $dest) {
  foreach ($file in (Get-ChildItem -Path $dest -File -Recurse -ErrorAction SilentlyContinue)) {
    $dstSeen++
    if ($file.Name -match '\.(json|jsonl|log|md|txt)$' -or $file.Name -match '\.bak') {
      $dstState++
      continue
    }
    $rel = $file.FullName.Substring($dest.Length).TrimStart('\')
    $leaf = $file.Name.ToLower()
    if ($mfToRel.ContainsKey($rel.ToLower())) { $dstClaimed++ }
    elseif ($mfToLeaf.ContainsKey($leaf)) { $dstMismatch += ("{0}   manifest expects it at {1}" -f $rel, $mfToLeaf[$leaf]) }
    else { $dstUnclaimed += $rel }
  }
}

Write-Host ""
Write-Host "universe -- what this run could and could not see" -ForegroundColor Cyan
Write-Host ("  manifest      {0,4} entr(ies)   the denominator; a file absent from it is INVISIBLE, not green" -f $files.Count)
Write-Host ("  repo sources  {0,4} file(s) under {1}" -f $srcSeen, ($srcDirs -join ', '))
Write-Host ("                {0,4} skipped     rule: *.test.js, *.md, *.bak*" -f $srcSkipped)
Write-Host ("                {0,4} claimed by a manifest entry" -f $srcClaimed)
Write-Host ("                {0,4} DECLARED UNMANAGED   installable, deliberately not installed; the reason prints below" -f $srcUnmanaged.Count) -ForegroundColor DarkGray
foreach ($u in $srcUnmanaged) {
  Write-Host ("                     {0}" -f $u) -ForegroundColor DarkGray
  Write-Host ("                       why: {0}" -f $umDecl[$u.ToLower()]) -ForegroundColor DarkGray
}
Write-Host ("                {0,4} UNDECLARED  installable, on no manifest entry AND on no unmanaged declaration -- nobody has ruled" -f $srcUndeclared.Count) -ForegroundColor $(if ($srcUndeclared.Count) { 'Yellow' } else { 'DarkGray' })
foreach ($u in $srcUndeclared) { Write-Host ("                     {0}" -f $u) -ForegroundColor Yellow }
foreach ($w in $noWalk) { Write-Host ("                     NOT WALKED  {0}" -f $w) -ForegroundColor DarkGray }
Write-Host ("  destination   {0,4} file(s) under {1}" -f $dstSeen, $dest)
Write-Host ("                {0,4} skipped     rule: *.json, *.jsonl, *.log, *.md, *.txt, *.bak*  (runtime state, not code)" -f $dstState)
Write-Host ("                {0,4} claimed at the exact path the manifest names" -f $dstClaimed)
Write-Host ("                {0,4} PATH-MISMATCH  installed, but under a path the manifest expects elsewhere" -f $dstMismatch.Count) -ForegroundColor $(if ($dstMismatch.Count) { 'Yellow' } else { 'DarkGray' })
foreach ($m in $dstMismatch) { Write-Host ("                     {0}" -f $m) -ForegroundColor Yellow }
Write-Host ("                {0,4} UNCLAIMED   code at the destination no manifest entry owns" -f $dstUnclaimed.Count) -ForegroundColor $(if ($dstUnclaimed.Count) { 'Yellow' } else { 'DarkGray' })
foreach ($u in $dstUnclaimed) { Write-Host ("                     {0}" -f $u) -ForegroundColor Yellow }
# =============================================================================================

if ($held -gt 0) {
  Write-Host ("`n{0} file(s) HELD - a real two-way conflict this script refuses to decide." -f $held) -ForegroundColor Magenta
  Write-Host "Resolve by hand, then drop Hold from the manifest entry." -ForegroundColor Magenta
}
if ($heldDated.Count -gt 0) {
  Write-Host ("`n{0} file(s) HELD BY A DATED HOLD on this machine, by ruling: {1}. Not copied and not registered here, on purpose; each HELD line above names its ruling." -f $heldDated.Count, ($heldDated -join ', ')) -ForegroundColor Magenta
}

if ($Check) {
  # ---- THE REGISTRATION UNIVERSE -- P-UNIVERSE CLAUSE 2.
  #
  # Clause 2: show a red on a known positive before any green is believed, or declare yourself
  # inert. Until 2026-08-25 this block did not exist, and -Check was INERT on the one class it most
  # needed to catch. `ok` above has only ever meant THE BYTES MATCH. It has never meant THE HOOK IS
  # WIRED UP -- and this file's own header records what that cost, twice:
  #
  #   2026-08-17  nine hooks were registered and running that no repository contained.
  #   2026-08-18  precompact-preserve.js and sessionstart-state.js were in $files from the start,
  #               so a fresh install copied both and registered neither. The comment naming the
  #               lesson shipped in the same commit as the defect; the check for it did not.
  #
  # The positive this block fires on was OBSERVED, not planted. Measured on this laptop the night it
  # was written: six hooks are registered and running, sit in $files, print `ok` above, and appear
  # nowhere in $register. A fresh clone installed on a new machine copies all six and wires none.
  #
  # THE AUTHORITY IS settings.json AND THERE IS NO FALLBACK. If it cannot be read the answer is
  # UNKNOWN and the exit code does not move. A guess about what is registered is worse than a
  # refusal, because a printed guess reads as audited.
  #
  # MATCHED ON EXACT LEAF EQUALITY, never substring. Test-SameHook needs a separator guard because
  # `stop.js` is a substring of `sourced-stop.js` and matching bare cost a destroyed registration on
  # 2026-08-17 11:59. Exact equality cannot reproduce that by construction.
  $regUnknown = $null
  $sj = $null
  $settingsCheck = Join-Path $env:USERPROFILE '.claude\settings.json'
  if (-not (Test-Path $settingsCheck)) { $regUnknown = "no settings.json at $settingsCheck" }
  else {
    try { $sj = Get-Content $settingsCheck -Raw | ConvertFrom-Json }
    catch { $regUnknown = "settings.json does not parse - not guessing" }
  }

  $liveLeaf = @{}
  $liveCount = 0
  $eventCount = 0
  if (-not $regUnknown) {
    if ($sj.hooks) {
      foreach ($p in $sj.hooks.PSObject.Properties) {
        $eventCount++
        # @() twice on purpose: PS 5.1 deserialises a one-item list as a bare object, and a bare
        # object read as a list is ZERO items, silently. That exact serialisation bug cost a day on
        # the pane list (9e74004) and the registration loop below already guards against it.
        foreach ($g in @($p.Value)) {
          foreach ($h in @($g.hooks)) {
            if (-not $h.command) { continue }
            $liveCount++
            $qs = [regex]::Matches($h.command, '"([^"]*)"')
            if ($qs.Count -gt 0) { $sp2 = $qs[$qs.Count - 1].Groups[1].Value } else { $sp2 = $h.command.Trim() }
            $lf = (Split-Path -Leaf $sp2).ToLower()
            if ($lf -and $mfToLeaf.ContainsKey($lf) -and -not (Test-RoomHook $h.command $lf)) { continue }   # a person's own hook with that name
            if ($lf) { $liveLeaf[$lf] = ("{0,-16} {1}" -f $p.Name, $sp2) }
          }
        }
      }
    }
  }

  $regDeclared = @{}
  foreach ($e in $register) { $regDeclared[(Split-Path -Leaf $e.Rel).ToLower()] = $true }

  $notWired = @()
  $heldReg = @()   # Lap I, I7: registrations held here by a dated hold, printed with their ruling and date
  $notDeclared = @()
  $conflicts = @()
  # AN EXCLUDED ENTRY IS NOT A DEFECT WHEN IT IS UNREGISTERED -- THAT IS THE RULING WORKING, and
  # reporting it as DECLARED, NOT REGISTERED is a false red that trains the reader to skip the
  # list. It IS a defect when the hook is live anyway, and nothing said so before: a hand
  # registration against a standing ruling was invisible to this check. So the two states swap
  # places. Before this change the three passengers printed as three reds and a re-registration of
  # them printed as zero; after it, zero and one respectively.
  $excludedLive = @()
  $excludedHeld = @()
  # LiveOn (2026-09-21): an Excluded entry may carry a per-machine answer. On a machine it names, the
  # hook being live is the RULED state, not a contradiction; being absent there is the new red, since
  # the ruling says it should run and no write path will register an Excluded entry. The name comes
  # from the room's one rule, the same as consonance/tools/state-sync.js machineTag().
  $machineTag = ([string]$env:CONSONANCE_MACHINE).Trim()
  if (-not $machineTag) {
    try {
      $cfgTag = ([IO.File]::ReadAllText((Join-Path $HOME '.consonance.json')).TrimStart([char]0xFEFF) | ConvertFrom-Json).machine_tag
      if ($cfgTag) { $machineTag = [string]$cfgTag }
    } catch { }
  }
  if (-not $machineTag) { $machineTag = [Environment]::MachineName }
  $ruledLive = @()
  $ruledLiveMissing = @()
  if (-not $regUnknown) {
    foreach ($e in $register) {
      $lf = (Split-Path -Leaf $e.Rel).ToLower()
      if ($e.Excluded) {
        $liveHere = $e.LiveOn -and (@($e.LiveOn) -contains $machineTag)
        if ($liveHere) {
          if ($liveLeaf.ContainsKey($lf)) { $ruledLive += ("{0,-16} {1}   {2}" -f $e.Event, $e.Rel, $e.LiveOnWhy) }
          else { $ruledLiveMissing += ("{0,-16} {1}   {2}" -f $e.Event, $e.Rel, $e.LiveOnWhy) }
        }
        elseif ($liveLeaf.ContainsKey($lf)) { $excludedLive += ("{0,-16} {1}   {2}`n                       live as: {3}" -f $e.Event, $e.Rel, $e.Excluded, $liveLeaf[$lf]) }
        else { $excludedHeld += ("{0,-16} {1}   {2}" -f $e.Event, $e.Rel, $e.Excluded) }
        continue
      }
      if (-not $liveLeaf.ContainsKey($lf)) {
        # Lap I, I7: a held entry is not "declared, not registered"; it is held, and the report says so with its ruling and date
        if ($heldLeaf.ContainsKey($lf)) { $heldReg += ("{0,-16} {1}" -f $e.Event, (Format-Hold $e.Rel $heldLeaf[$lf])) }
        else { $notWired += ("{0,-16} {1}" -f $e.Event, $e.Rel) }
      }
    }
    foreach ($k in $liveLeaf.Keys) {
      if ($regDeclared.ContainsKey($k)) { continue }
      # Only files this manifest already carries. A hook pointing at something outside $files is a
      # different finding and the destination sweep above owns it.
      if ($mfToLeaf.ContainsKey($k)) { $notDeclared += ("{0}   installed and running; no `$register entry" -f $liveLeaf[$k]) }
    }
    # Two implementations of one hook live on one event. Found the day the Python pulse was
    # declared (2026-08-31): the Node pulse had been the declared one for six days on a machine
    # running the Python one, and a bare run would have wired both. Reported and counted as red.
    foreach ($e in $register) {
      if (-not $e.Conflicts) { continue }
      $mine = (Split-Path -Leaf $e.Rel).ToLower()
      foreach ($c in @($e.Conflicts)) {
        if ($liveLeaf.ContainsKey($mine) -and $liveLeaf.ContainsKey($c.ToLower())) {
          $conflicts += ("{0,-16} {1}  AND  {2}   two implementations live on one event" -f $e.Event, $mine, $c)
        }
      }
    }
  }

  Write-Host ""
  Write-Host 'registration -- whether the files above are WIRED UP, which "ok" never meant' -ForegroundColor Cyan
  if ($regUnknown) {
    Write-Host ("  UNKNOWN     {0}" -f $regUnknown) -ForegroundColor Yellow
    Write-Host  "              no fallback list - a guess here would read as audited" -ForegroundColor Yellow
  } else {
    Write-Host ("  settings.json {0,3} hook(s) across {1} event(s)   the authority; nothing here is inferred from disk" -f $liveCount, $eventCount)
    Write-Host ("  `$register     {0,3} entr(ies)   what a fresh install of this repo would wire" -f $register.Count)
    Write-Host ("                {0,3} DECLARED, NOT REGISTERED   the file can be byte-perfect and the hook never fires" -f $notWired.Count) -ForegroundColor $(if ($notWired.Count) { 'Yellow' } else { 'DarkGray' })
    foreach ($n in $notWired) { Write-Host ("                     {0}" -f $n) -ForegroundColor Yellow }
    if ($heldReg.Count) {
      Write-Host ("                {0,3} HELD BY A DATED HOLD       not registered here on purpose, until the date it names" -f $heldReg.Count) -ForegroundColor Magenta
      foreach ($n in $heldReg) { Write-Host ("                     {0}" -f $n) -ForegroundColor Magenta }
    }
    Write-Host ("                {0,3} REGISTERED, NOT DECLARED   runs here; a fresh install copies it and wires nothing" -f $notDeclared.Count) -ForegroundColor $(if ($notDeclared.Count) { 'Yellow' } else { 'DarkGray' })
    foreach ($n in $notDeclared) { Write-Host ("                     {0}" -f $n) -ForegroundColor Yellow }
    Write-Host ("                {0,3} EXCLUDED BY RULING, correctly absent   declared here so the decision survives the seat that made it" -f $excludedHeld.Count) -ForegroundColor DarkGray
    foreach ($n in $excludedHeld) { Write-Host ("                     {0}" -f $n) -ForegroundColor DarkGray }
    if ($ruledLive.Count) {
      Write-Host ("                {0,3} EXCLUDED ELSEWHERE, LIVE HERE BY RULING   this machine is '{1}'; the entry names it" -f $ruledLive.Count, $machineTag) -ForegroundColor Green
      foreach ($n in $ruledLive) { Write-Host ("                     {0}" -f $n) -ForegroundColor DarkGray }
    }
    if ($ruledLiveMissing.Count) {
      Write-Host ("                {0,3} RULED LIVE HERE, NOT REGISTERED   this machine is '{1}'; no run registers an Excluded entry -- wire it by hand" -f $ruledLiveMissing.Count, $machineTag) -ForegroundColor Yellow
      foreach ($n in $ruledLiveMissing) { Write-Host ("                     {0}" -f $n) -ForegroundColor Yellow }
    }
    if ($excludedLive.Count) {
      Write-Host ("                {0,3} EXCLUDED BUT LIVE   a ruling says do not register this and it is registered here. This script does not unregister; resolve by hand." -f $excludedLive.Count) -ForegroundColor Magenta
      foreach ($n in $excludedLive) { Write-Host ("                     {0}" -f $n) -ForegroundColor Magenta }
    }
    if ($conflicts.Count) {
      Write-Host ("                {0,3} CONFLICT   two implementations of one hook live on one event; a bare run adds nothing here, but resolve it by hand" -f $conflicts.Count) -ForegroundColor Magenta
      foreach ($n in $conflicts) { Write-Host ("                     {0}" -f $n) -ForegroundColor Magenta }
    }
  }

  # Reported separately on purpose. Summing them is what produced "13 drifted" for a machine with
  # one drifted file, and a summary that re-folds the distinction undoes the fix above.
  if ($absent -gt 0) {
    Write-Host ("`n{0} file(s) ABSENT - never installed here. Installing them REGISTERS their hooks; read the `$register list before running without -Check." -f $absent) -ForegroundColor Cyan
  }
  if ($drift -eq 0 -and $absent -eq 0) { Write-Host "`nFILES in sync with the repo -- read the registration block above before calling this machine correct." -ForegroundColor Green }
  elseif ($drift -eq 0) { Write-Host "`nno file drifted; see the absent list above." -ForegroundColor Yellow }
  else { Write-Host "`n$drift file(s) drifted (installed copy differs). Re-run without -Check to sync." -ForegroundColor Yellow }
  # The exit code now covers registration too, and deliberately does NOT move on UNKNOWN:
  # an unreadable authority is a refusal to answer, not a finding.
  # UNDECLARED IS IN THE EXIT CODE AND UNMANAGED NEVER WAS. Until 2026-09-08 the universe block
  # printed installable-but-unlisted files and the exit expression did not read the count, so
  # -Check could exit 0 with a hook it had never looked at named three lines above the verdict --
  # measured, not argued: ask-surface.js and baton-wake-stop.js sat there while the file loop
  # reported everything green. A finding that does not reach the exit code is a finding nobody
  # reads.
  # L213: the usage ledger's status line, one slot: ours, absent (the turn rows do not run) or someone else's (they cannot). The last two are red.
  $slBad = 0
  try { $slLive = [string]((Get-Content (Join-Path $env:USERPROFILE '.claude\settings.json') -Raw | ConvertFrom-Json).statusLine.command) } catch { $slLive = '' }
  if ($slLive -match '[\\/]usage-ledger\.js') { Write-Host "statusLine: usage-ledger.js (ok)" -ForegroundColor Green }
  elseif ($slLive) { Write-Host "statusLine: ANOTHER status line is configured; the usage ledger's turn rows cannot run (nothing displaced)" -ForegroundColor Magenta; $slBad = 1 }
  else { Write-Host "statusLine: ABSENT here; a bare run sets it, and until then the usage ledger has no turn rows" -ForegroundColor Magenta; $slBad = 1 }
  # L214: the agents' default effort, a line only (a machine may choose another value, or none).
  try { $effLive = [string]((Get-Content (Join-Path $env:USERPROFILE '.claude\settings.json') -Raw | ConvertFrom-Json).env.CLAUDE_CODE_SUBAGENT_EFFORT) } catch { $effLive = '' }
  Write-Host ("env CLAUDE_CODE_SUBAGENT_EFFORT: {0}" -f $(if ($effLive) { $effLive } else { 'unset (an install of room-reader.md sets medium)' })) -ForegroundColor DarkGray
  $regBad = $notWired.Count + $notDeclared.Count + $conflicts.Count + $excludedLive.Count + $ruledLiveMissing.Count + $slBad
  if ($holdExpired) { Write-Host ("`n$holdExpired dated hold(s) EXPIRED -- nothing was written for them; renew each with a ruling or lift it.") -ForegroundColor Red }
  exit ($(if ($drift -eq 0 -and $absent -eq 0 -and $regBad -eq 0 -and $srcUndeclared.Count -eq 0 -and $holdExpired -eq 0) { 0 } else { 1 }))
}

$node = (Get-Command node -ErrorAction SilentlyContinue).Source
$noNode = -not $node
if ($noNode) { $node = '<path to node.exe>' }

# Get-Command python on Windows usually resolves to the Microsoft Store stub
# under WindowsApps, which is an installer shim rather than an interpreter — a
# hook registered against it fails silently every turn. Skip it and find a real
# one, so this script never hands anybody a path that doesn't run.
$py = $null
foreach ($c in @(Get-Command python.exe -All -ErrorAction SilentlyContinue)) {
  if ($c.Source -and $c.Source -notmatch '\\WindowsApps\\') { $py = $c.Source; break }
}
if (-not $py) {
  # Newest BY VERSION, not by string (D101 follow-on, 2026-09-21). `Sort-Object FullName` put Python39
  # above Python314. Same rule as userprompt_pulse.test.js:68-70 (pane A, 1c8760d), which found this and
  # did not copy it: the dir name must be Python3<digits>, and no digits counts as 0 — so a 32-bit
  # `Python312-32` is no longer a candidate, matching the test side. Pinned by install-only.test.js.
  $py = Get-ChildItem "$env:LOCALAPPDATA\Programs\Python\Python3*\python.exe" -ErrorAction SilentlyContinue |
        Where-Object { $_.Directory.Name -match '^Python3(\d*)$' } |
        Sort-Object @{ Expression = { $m = [regex]::Match($_.Directory.Name, '^Python3(\d*)$', 'IgnoreCase')
                                      if ($m.Groups[1].Value) { [int]$m.Groups[1].Value } else { 0 } }
                       Descending = $true } |
        Select-Object -First 1 -ExpandProperty FullName
}
$noPy = -not $py
if ($noPy) { $py = '<path to python.exe — none found outside the Store stub>' }


# ── REGISTRATION ────────────────────────────────────────────────────────────────────────────
#
# The step that used to be a printed block for a human to paste, which is how a machine ended up
# running nine hooks this script had never heard of. See the header for the measurement.

function Resolve-Runner($kind) {
  if ($kind -eq 'py') { return $py }
  return $node
}

# THE GATE GUARD. The push and the delete gate stand before every shell call. Claude Code lets a call through when a hook cannot start or is killed
# at its time limit, and onFailure: "block" would then stop EVERY command on a slow machine. A hook's own `if` cannot narrow it enough: it is
# best-effort, so it runs the hook anyway on a command with $VAR or $( ), or one it cannot split, and "git push *" misses `git -C x push`
# (code.claude.com/docs/en/hooks, 2.1.358). So the narrowing is here, in the registered command itself, where no file can go missing:
#   1. a command without the words of a push (or of a delete) leaves at once, and node is not started for it;
#   2. any other is given to the gate, on a clock of 20 s; what the gate answers stands;
#   3. only when the gate did not answer (any exit but 0) is the command read here, without its heredocs, quoted text and comments: a push or a
#      recursive delete standing as a command is stopped (exit 2), and all else goes. A quote it cannot close is read as code, the stopping side.
# It is Bash, the shell Claude Code runs a hook in on Windows. The gate's path stays the LAST quoted string: this script and
# consonance/tools/landed-live.js know a hook by it. On its way from Windows to Bash a pair of backslashes becomes ONE, unless a double quote follows
# it: write one inside brackets, or a pair right before a double quote (D991: a push on a second line went by unseen). Proof: consonance/hooks/gate-front.test.js.
$gateGuard = (@'
gate() {
  k=$1; shift; p=$(cat); c=$p; LC_ALL=C; shopt -s nocasematch
  case $c in *'"command":"'*) c=${c#*'"command":"'} ;; esac
  w='(^|[^[:alnum:]_]|[\][nrt])'; z='([^[:alnum:]_]|$)'
  if [ $k = push ]; then [[ $c =~ ${w}git$z && $c =~ ${w}push$z ]] || exit 0
  else [[ $c =~ $w(rm|worktree|remove-item|ri|del|erase|rd|rmdir)$z ]] || exit 0; fi
  if [ -x /usr/bin/timeout ]; then set -- /usr/bin/timeout -k 2 20 "$@"; fi
  "$@" <<< "$p"
  if [ $? = 0 ]; then exit 0; fi
  /usr/bin/awk -v kind=$k '
    BEGIN { RS = "^$" }
    {
      # the command, out of the JSON; without the key, all of it
      t = $0; key = "\042command\042:\042"; i = index($0, key)
      if (i) { t = ""; i += length(key) }
      if (i) for (; (c = substr($0, i, 1)) != "" && c != "\042"; i++) {
        if (c == "\\") { c = substr($0, ++i, 1); if (c == "n") c = "\n"; else if (c == "t") c = " "; else if (c == "r") c = (substr($0, i + 1, 1) == "\\" && substr($0, i + 2, 1) == "n") ? "" : "\n"; else if (c == "u") { c = "?"; i += 4 } }
        t = t c
      }
      esc = index($0, "\042tool_name\042:\042PowerShell\042") ? "`" : "\\"
      # without the bodies of heredocs and here-strings; one that never ends is kept
      m = split(t, L, "\n"); t = ""
      for (i = 1; i <= m; i++) {
        r = L[i]; t = t r "\n"; last = r; at = i
        while (match(r, /<<-?[ ]*[\042\047]?[A-Za-z_][A-Za-z0-9_]*/)) {
          word = substr(r, RSTART, RLENGTH); r = substr(r, RSTART + RLENGTH); tabs = word ~ /^<<-/; sub(/^<<-?[ ]*[\042\047]?/, "", word)
          for (j = i + 1; j <= m; j++) { s = L[j]; if (tabs) sub(/^ +/, "", s); if (s == word) break }
          if (j <= m) i = j
        }
        if (at == i && match(last, /@[\042\047] *$/)) {
          q = substr(last, RSTART + 1, 1); for (j = i + 1; j <= m && substr(L[j], 1, 2) != q "@"; j++);
          if (j <= m) { sub(/@[\042\047] *\n$/, "_ ", t); L[j] = substr(L[j], 3); i = j - 1 }
        }
      }
      # without quoted text and comments; a quoted word stays, and from a quote that does not close, or holds a command, all is kept
      n = length(t); o = ""; before = "\n"
      for (i = 1; i <= n; i++) {
        c = substr(t, i, 1)
        if (c == esc) { c = substr(t, i + 1, 1); if (c == "\n") { c = " "; i++ } else if (c == "\042" || c == "\047") { c = ""; i++ } else c = "/" }
        else if (c == "#" && before ~ /[ \n]/) { while (i <= n && substr(t, i, 1) != "\n") i++; c = "\n" }
        else if (c == "\042" || c == "\047") {
          s = ""; shut = 0
          for (j = i + 1; j <= n; j++) {
            d = substr(t, j, 1); if (d == c) { shut = 1; break }
            if (c == "\042") { if (d == esc) { s = s "_"; j++; continue } if (d == "`" || (d == "$" && substr(t, j + 1, 1) == "(")) break }
            s = s d
          }
          if (!shut) { o = o substr(t, i + 1); break }
          c = s ~ /[ \n]/ ? "_" : s; i = j
        }
        o = o c; if (c != "") before = substr(c, length(c))
      }
      o = tolower(o)
      start = "(^|[;|&(){}`\n])[ \n]*((then|do|else|elif|if|while|until|!|time|nohup|env|timeout|[a-z_][a-z0-9_]*=[^ \n]*|-[^ \n]+|[0-9.]+[smhd]?)[ \n]+)*"
      git = start "git([.]exe)?( +(-c|--(git-dir|work-tree|namespace|super-prefix|config-env|attr-source)) +[^ \n]+| +-[^ \n]+)* +"
      end = "([ \n;|&)}`]|$)"
      if (kind == "push") found = o ~ (git "push" end)
      else found = o ~ (git "worktree +remove" end) || o ~ (start "(/bin/|/usr/bin/)?(rm|remove-item|ri|del|erase|rd|rmdir)( [^;|&\n]*)? -([dfiv]*r[dfirv]*|-recursive|rec?u?r?s?e?)" end)
      exit found ? 0 : 3
    }' <<< "$p"
  if [ $? = 3 ]; then exit 0; fi
  echo "$k refused: its gate could not run (it did not start, or took over 20 s), and a $k nobody looked at does not go. No other command is held. Run it again; if it is refused again, this is what does not run: $*" >&2
  exit 2
}
'@) -replace "`r", ''

# The command string a registration produces. Quoted the way the existing entries are, so a
# re-run of this script against a file it already wrote compares equal and changes nothing.
function New-HookCommand($entry) {
  $exe  = Resolve-Runner $entry.Runner
  $path = Join-Path $dest $entry.Rel
  $run = '"{0}" "{1}"' -f $exe, $path
  if ($entry.Guard) { return ($gateGuard + "`n" + 'gate ' + $entry.Guard + ' ' + $run) }
  return $run
}

# Does an existing command line refer to this managed FILE, in an install or a checkout, wherever that is (Test-RoomHook)?
# Matched on the leaf name there so a registration aimed at the repo working tree — or at the old flat
# layout — is recognised as the same hook and RE-POINTED rather than duplicated. That case is
# real: sourced-stop.js and findings-return.js were hand-registered at repo paths on 2026-08-15.
# THE SEPARATOR IS LOAD-BEARING. The first version matched the bare leaf name and shipped a real
# defect on its first run, 2026-08-17 11:59: `stop.js` IS A SUBSTRING OF `sourced-stop.js`. So the
# stop.js entry matched the sourced-stop registration too, re-pointed it to stop.js, and then the
# sourced-stop entry found nothing left to match and appended itself — leaving stop.js registered
# TWICE and sourced-stop's original registration destroyed. Restored from the backup this script
# had just written, which is the only reason the backup exists.
#
# Requiring a path separator immediately before the leaf fixes it: `\sourced-stop.js` contains no
# `\stop.js`, because the character before `stop.js` there is a hyphen. Any future pair where one
# managed filename is a suffix of another is now safe by construction rather than by luck.
function Test-SameHook($command, $entry) {
  $leaf = Split-Path -Leaf $entry.Rel
  return (Test-RoomHook $command $leaf)
}

if ($NoRegister) {
  Write-Host "`nFiles are in sync. -NoRegister given; would have registered:" -ForegroundColor Cyan
  foreach ($e in $regEntries) {
    if ($e.Excluded) { Write-Host ("  {0,-17} {1}   SKIPPED -- {2}" -f $e.Event, (Split-Path -Leaf $e.Rel), $e.Excluded) -ForegroundColor Magenta; continue }
    if ($heldLeaf.ContainsKey((Split-Path -Leaf $e.Rel).ToLower())) { Write-Host ("  {0,-17} {1}" -f $e.Event, (Format-Hold $e.Rel $heldLeaf[(Split-Path -Leaf $e.Rel).ToLower()])) -ForegroundColor Magenta; continue }
    Write-Host ("  {0,-17} {1}" -f $e.Event, (New-HookCommand $e)) -ForegroundColor DarkGray
  }
  Write-Host ("  {0,-17} {1}   (the usage ledger's turn rows; set only if no status line is configured)" -f 'statusLine', (New-HookCommand ($regEntries | Where-Object { (Split-Path -Leaf $_.Rel) -eq 'usage-ledger.js' } | Select-Object -First 1))) -ForegroundColor DarkGray
  Write-Host "`nRe-run without -NoRegister to apply." -ForegroundColor Cyan
  exit 0
}

$settingsPath = Join-Path $env:USERPROFILE '.claude\settings.json'
# NO NODE, NO REGISTRATION. Every command below would name a file that is not there, and each hook already registered would be re-pointed at it: the
# gates among them would stop running. Nothing in settings.json is touched. -GatesOpen writes no command, so it still works.
if ($noNode -and -not $GatesOpen) {
  Write-Host "`nnode was not found on PATH, so no hook can be registered. settings.json is unchanged. Open a terminal where 'node --version' answers and run this again." -ForegroundColor Red
  exit 1
}
# D273 (a stranger's first install): a fresh home has no settings.json yet, and refusing there stopped every new user at this line. An EMPTY file
# is the one thing it can create without inventing the user's settings: `{}` (no BOM, as below), said out loud, and then merged into like any other.
# A settings.json that exists is never replaced; one that does not parse still stops the script (next block).
if (-not (Test-Path $settingsPath)) {
  $settingsDir = Split-Path -Parent $settingsPath
  if (-not (Test-Path $settingsDir)) { New-Item -ItemType Directory -Force -Path $settingsDir | Out-Null }
  [IO.File]::WriteAllText($settingsPath, '{}', [Text.UTF8Encoding]::new($false))
  Write-Host "`nNO settings.json at $settingsPath -- created an empty one ({}) to register the hooks into. Nothing else in it was invented." -ForegroundColor Yellow
}

# Parse before touching anything. A settings.json that does not parse must not be backed up over
# or written to — the failure is the user's to see, not this script's to paper over.
# -Encoding UTF8 because this is the read that is written back below: without it Windows PowerShell 5.1 reads the file as ANSI, and every accented
# or non-English character in it came back as two or three others (consonance/hooks/leads-lock.install.test.js).
try   { $settings = Get-Content $settingsPath -Raw -Encoding UTF8 | ConvertFrom-Json }
catch { Write-Host "`nsettings.json DOES NOT PARSE — changing nothing. Fix it first:`n  $_" -ForegroundColor Red; exit 1 }

if (-not $settings.hooks) { $settings | Add-Member -NotePropertyName hooks -NotePropertyValue ([pscustomobject]@{}) -Force }

$added = 0; $repointed = 0; $already = 0; $refused = 0; $skipped = 0
$changes = @()

foreach ($e in $regEntries) {
  # THE RULING, ENFORCED IN THE DATA. Before anything else in this loop: no event is created, no
  # group is normalised, no registration is compared. An excluded entry is inert here and the run
  # SAYS so -- skipping silently would be indistinguishable from the entry not existing, which is
  # the failure mode this whole change is about.
  if ($e.Excluded) {
    Write-Host ("  EXCLUDED {0,-17} {1}   {2}" -f $e.Event, (Split-Path -Leaf $e.Rel), $e.Excluded) -ForegroundColor Magenta
    $skipped++
    continue
  }
  # Lap I, I7: a dated hold here keeps the registration out too, live or expired, and the run says so
  if ($heldLeaf.ContainsKey((Split-Path -Leaf $e.Rel).ToLower())) {
    Write-Host ("  {0,-17} {1}" -f $e.Event, (Format-Hold $e.Rel $heldLeaf[(Split-Path -Leaf $e.Rel).ToLower()])) -ForegroundColor Magenta
    $skipped++
    continue
  }
  # A Python row with no Python here is left out and said, never written as a command that cannot start; one already registered keeps its command.
  if ($e.Runner -eq 'py' -and $noPy) {
    Write-Host ("  REFUSED  {0,-17} {1}   no python.exe was found outside the Store stub; install Python, then run this again." -f $e.Event, (Split-Path -Leaf $e.Rel)) -ForegroundColor Magenta
    $refused++
    continue
  }
  $want = New-HookCommand $e
  $ev   = $e.Event

  if (-not $settings.hooks.PSObject.Properties[$ev]) {
    $settings.hooks | Add-Member -NotePropertyName $ev -NotePropertyValue @() -Force
  }
  # An event's value is an array of groups, each with its own .hooks array. Normalise to a list so
  # a single group deserialised as a bare object does not read as zero groups — that exact
  # serialisation bug cost a day on the pane list (9e74004).
  $groups = @($settings.hooks.$ev)
  # D205 (B's finding, p-d203-B_2026-10-01 section 3): the empty placeholder group exists for an UNMATCHED entry to land in. It used to be seeded for EVERY new event
  # array, so the first-ever entry on an event that carried a Matcher (PreToolUse, the second reader) left a stray { "hooks": [] } behind that nothing used.
  if ($groups.Count -eq 0 -and -not $e.Matcher) {
    $groups = @([pscustomobject]@{ hooks = @() })
  }

  # MATCHER-SCOPED EVENTS (PreToolUse and friends). A group carries the matcher, so a hook
  # appended to whatever group happens to be last would fire on every tool in the session -- a
  # per-call node spawn, and a gate pointed at things it was never meant to see. Entries with no
  # Matcher take the original path untouched.
  $slot = $null
  if ($e.Matcher) {
    foreach ($g in $groups) {
      if ($g.PSObject.Properties['matcher'] -and $g.matcher -eq $e.Matcher) { $slot = $g; break }
    }
    if (-not $slot) {
      $slot = [pscustomobject]@{ matcher = $e.Matcher; hooks = @() }
      $groups = @($groups) + @($slot)
    }
  }

  $found = $false
  foreach ($g in $groups) {
    if (-not $g.hooks) { continue }
    $inSlot = ($slot -and [object]::ReferenceEquals($g, $slot))
    $keep = @()
    foreach ($h in @($g.hooks)) {
      if ($h.command -and (Test-SameHook $h.command $e)) {
        if ($e.Matcher -and -not $inSlot) {
          # D215: the SAME hook registered under ANOTHER matcher (or none). It used to read as "already correct" and stay there, so a matcher the manifest
          # WIDENED (the SOURCES gate gained chair_inject) never reached it. It is MOVED, not duplicated: dropped from the old group, added to the group of its matcher below.
          # This re-scopes a hook this script already owns; it never removes a hook the script does not manage (Test-SameHook is the same test as ever).
          $was = if ($g.PSObject.Properties['matcher']) { [string]$g.matcher } else { '(no matcher)' }
          $changes += ("  REMATCH  {0,-17} {1}" -f $ev, (Split-Path -Leaf $e.Rel))
          $changes += ("           was matcher: {0}" -f $was)
          $changes += ("           now matcher: {0}" -f $e.Matcher)
          $repointed++
          continue
        }
        $found = $true
        if ($h.command -ne $want) {
          $changes += ("  REPOINT  {0,-17} {1}" -f $ev, (Split-Path -Leaf $e.Rel))
          $changes += ("           was: {0}" -f $h.command)
          $changes += ("           now: {0}" -f $want)
          $h.command = $want
          $repointed++
        } else { $already++ }
        # A row that declares its own Timeout reaches an entry this script wrote at the default 10; any other number is a person's and stays.
        if ($e.Timeout -and [int]$e.Timeout -ne 10 -and $h.timeout -eq 10) {
          $changes += ("  RETIME   {0,-17} {1}   timeout 10 -> {2}" -f $ev, (Split-Path -Leaf $e.Rel), $e.Timeout)
          $h.timeout = [int]$e.Timeout
          $repointed++
        }
      }
      $keep += $h
    }
    if ($keep.Count -ne @($g.hooks).Count) { $g.hooks = @($keep) }
  }

  # THE CONFLICT GUARD (2026-08-31). Before adding an entry, look for a live registration of any
  # file it declares a conflict with, on the same event. If one is there, REFUSE loudly and add
  # nothing: this script never unregisters, so the only way to avoid two pulses on a machine that
  # already runs the other one is to not add the second. Applies to ADD only — an entry already
  # registered is re-pointed as usual, because that changes what runs, not how many things run.
  if (-not $found -and $e.Conflicts) {
    foreach ($c in @($e.Conflicts)) {
      foreach ($g in $groups) {
        if (-not $g.hooks) { continue }
        foreach ($h in @($g.hooks)) {
          if ($h.command -and ($h.command -match ('[\\/]' + [regex]::Escape($c)))) {
            Write-Host ("  REFUSED  {0,-17} {1}   {2} is already live on this event; two implementations of one hook would run. Resolve by hand, then re-run." -f $ev, (Split-Path -Leaf $e.Rel), $c) -ForegroundColor Magenta
            $found = $true; $refused++
          }
        }
      }
    }
    if ($found) { $settings.hooks.$ev = $groups; continue }
  }

  if (-not $found) {
    if ($slot) { $target = $slot }
    else {
      # D205: an UNMATCHED entry belongs in a group with NO matcher. It used to go to the LAST group, which on PreToolUse is the second reader's
      # call_librarian|call_chair group: a future unmatched PreToolUse hook would have been silently scoped to those two tools. The LAST matcher-less group
      # is taken (the old behaviour wherever every group is matcher-less); if there is none, a new one is made.
      $target = $null
      foreach ($g in $groups) { if (-not $g.PSObject.Properties['matcher'] -or -not $g.matcher) { $target = $g } }
      if (-not $target) { $target = [pscustomobject]@{ hooks = @() }; $groups = @($groups) + @($target) }
    }
    if (-not $target.PSObject.Properties['hooks']) {
      $target | Add-Member -NotePropertyName hooks -NotePropertyValue @() -Force
    }
    $target.hooks = @($target.hooks) + @([pscustomobject]@{ type = 'command'; command = $want; timeout = $(if ($e.Timeout) { [int]$e.Timeout } else { 10 }) })
    $changes += ("  ADD      {0,-17} {1}" -f $ev, (Split-Path -Leaf $e.Rel))
    $added++
  }

  $settings.hooks.$ev = $groups
}

# L213 (pane A): the usage ledger's STATUS LINE. settings.statusLine is ONE slot, not a list, so this never displaces anything: it is set only when absent,
# re-pointed when it already names usage-ledger.js, and LEFT ALONE and said when it is someone else's (the ledger's turn rows then do not run, and -Check says so).
$usageEntry = @($regEntries | Where-Object { (Split-Path -Leaf $_.Rel) -eq 'usage-ledger.js' }) | Select-Object -First 1
if ($usageEntry -and -not $usageEntry.Excluded -and -not $heldLeaf.ContainsKey('usage-ledger.js')) {
  $wantSl = New-HookCommand $usageEntry
  $slProp = $settings.PSObject.Properties['statusLine']
  if (-not $slProp -or -not $slProp.Value) {
    $settings | Add-Member -NotePropertyName statusLine -NotePropertyValue ([pscustomobject]@{ type = 'command'; command = $wantSl }) -Force
    $changes += "  ADD      statusLine        usage-ledger.js"
    $added++
  } elseif ($slProp.Value.command -and (Test-SameHook $slProp.Value.command $usageEntry)) {
    if ($slProp.Value.command -ne $wantSl) {
      $changes += "  REPOINT  statusLine        usage-ledger.js"
      $changes += ("           was: {0}" -f $slProp.Value.command)
      $changes += ("           now: {0}" -f $wantSl)
      $slProp.Value.command = $wantSl
      $repointed++
    } else { $already++ }
  } else {
    Write-Host "  LEFT     statusLine        another status line is configured here; the usage ledger's turn rows need that slot, so they will not run. Not displaced." -ForegroundColor Magenta
    $refused++
  }
}

# L214 (pane B, the librarian's ruling): the default effort for agents a seat spawns, set only by a run that installs room-reader.md, and only
# where the key is unset: a value already there (the user's, or another machine's choice) is LEFT and said, never displaced.
if (@($syncAgents | Where-Object { $_.Name -eq 'room-reader.md' }).Count -gt 0) {
  $envProp = $settings.PSObject.Properties['env']
  if (-not $envProp -or -not $envProp.Value) {
    $settings | Add-Member -NotePropertyName env -NotePropertyValue ([pscustomobject]@{}) -Force
    $envProp = $settings.PSObject.Properties['env']
  }
  $effProp = $envProp.Value.PSObject.Properties['CLAUDE_CODE_SUBAGENT_EFFORT']
  if (-not $effProp) {
    $envProp.Value | Add-Member -NotePropertyName CLAUDE_CODE_SUBAGENT_EFFORT -NotePropertyValue 'medium' -Force
    $changes += "  ADD      env               CLAUDE_CODE_SUBAGENT_EFFORT=medium"
    $added++
  } elseif ($effProp.Value -eq 'medium') { $already++ }
  else { Write-Host ("  LEFT     env               CLAUDE_CODE_SUBAGENT_EFFORT is already {0} here; not changed" -f $effProp.Value) -ForegroundColor Magenta }
}

# L215 (pane A): THE FAIL-CLOSED SWITCH AND ITS WAY OUT. Every room gate fails OPEN by design (its header says so: a hook bug must never trap a seat), so nothing here is
# switched by a bare run. -FailClosed push-gate.js,delete-gate.js sets onFailure:"block" and an explicit timeout (10 s) on those PreToolUse entries only (a managed leaf, on that
# event), so a gate whose process cannot start, crashes or times out REFUSES the call instead of letting it through (probed on 2.1.330: handback/p-l215-fail-closed-A_2026-11-21.md).
# A blocking gate that cannot start refuses every call it matches, and the seat can then do nothing, so -GatesOpen is the way out: it takes onFailure off EVERY managed hook.
# It needs no working gate. If no seat can run it, the keeper runs it in a plain terminal, or starts claude with CLAUDE_CODE_SAFE_MODE=1 (all hooks off) and runs it there.
if ($FailClosed -or $GatesOpen) {
  $managedLeaf = @{}
  foreach ($r in $register) { $managedLeaf[(Split-Path -Leaf $r.Rel).ToLower()] = $true }
  $wantClosed = @{}
  foreach ($n in @($FailClosed | ForEach-Object { $_ -split ',' })) { if ($n.Trim()) { $wantClosed[$n.Trim().ToLower()] = $true } }   # -File passes a comma list as ONE string
  foreach ($n in $wantClosed.Keys) { if (-not $managedLeaf.ContainsKey($n)) { Write-Host "  UNKNOWN  -FailClosed names $n, which is not a hook this script manages; nothing done for it." -ForegroundColor Red; $refused++ } }
  foreach ($evp in @($settings.hooks.PSObject.Properties)) {
    foreach ($g in @($evp.Value)) {
      foreach ($h in @($g.hooks)) {
        if (-not $h.command) { continue }
        $qs = [regex]::Matches($h.command, '"([^"]*)"')
        $lf = if ($qs.Count -gt 0) { (Split-Path -Leaf $qs[$qs.Count - 1].Groups[1].Value).ToLower() } else { (Split-Path -Leaf $h.command.Trim()).ToLower() }
        if (-not $managedLeaf.ContainsKey($lf)) { continue }
        $has = $null -ne $h.PSObject.Properties['onFailure']
        if ($GatesOpen -and $has) {
          $h.PSObject.Properties.Remove('onFailure')
          $changes += ("  OPEN     {0,-17} {1}   onFailure removed (fails open again)" -f $evp.Name, $lf)
          $repointed++
        } elseif ($FailClosed -and $evp.Name -eq 'PreToolUse' -and $wantClosed.ContainsKey($lf)) {
          if (-not $has -or $h.onFailure -ne 'block') {
            $h | Add-Member -NotePropertyName onFailure -NotePropertyValue 'block' -Force
            $changes += ("  CLOSED   {0,-17} {1}   onFailure: block" -f $evp.Name, $lf)
            $repointed++
          } else { $already++ }
          if (-not $h.timeout) { $h | Add-Member -NotePropertyName timeout -NotePropertyValue 10 -Force }
        }
      }
    }
  }
}

# D205: a group with NO hooks in it runs nothing and is only residue (the stray one the old placeholder left). Pruned on the events THIS run registered for (never an event it did
# not touch, never a group that holds a hook, whoever installed it), and counted as a change so the run writes the file even when it added nothing.
$pruned = 0
foreach ($pev in @($regEntries | Where-Object { -not $_.Excluded } | ForEach-Object { $_.Event } | Select-Object -Unique)) {
  if (-not $settings.hooks.PSObject.Properties[$pev]) { continue }
  $all = @($settings.hooks.$pev)
  $keep = @($all | Where-Object { $_.hooks -and @($_.hooks).Count -gt 0 })
  if ($keep.Count -lt $all.Count) {
    $changes += ("  PRUNE    {0,-17} {1} empty group(s) removed (no hooks in them)" -f $pev, ($all.Count - $keep.Count))
    $pruned += ($all.Count - $keep.Count)
    $settings.hooks.$pev = @($keep)
  }
}

if ($added -eq 0 -and $repointed -eq 0 -and $pruned -eq 0) {
  if ($refused -gt 0) { Write-Host "`nregistration: nothing changed; $already hook(s) verified, $refused REFUSED above (a conflicting implementation is live). Not 'correct' until the refusal is resolved by hand." -ForegroundColor Magenta }
  else { Write-Host "`nregistration: already correct ($already hook(s) verified, $skipped excluded by ruling, nothing changed)." -ForegroundColor Green }
} else {
  $bak = "$settingsPath.bak-$(Get-Date -Format yyyyMMdd-HHmmss)"
  Copy-Item $settingsPath $bak -Force

  # NO BOM. `Set-Content -Encoding utf8` on PowerShell 5.1 PREPENDS ONE, and JSON.parse rejects a
  # leading BOM outright — so a settings.json written that way is unreadable to every Node consumer
  # while still looking fine to PowerShell. Shipped exactly that on the first real run,
  # 2026-08-17 11:59, and the read-back check below did not catch it because ConvertFrom-Json
  # TOLERATES a BOM. A validator more permissive than the real consumer is not a validator.
  #
  # This room already knew: hooks\userprompt-submit.js carries a BOM-strip in loadState() with the
  # note "anything on this machine that writes the file with PowerShell's -Encoding utf8 prepends
  # one". That comment was read during this very reconciliation, an hour before the bug.
  [IO.File]::WriteAllText($settingsPath, ($settings | ConvertTo-Json -Depth 24), [Text.UTF8Encoding]::new($false))

  # Read it back and parse it TWICE — once with PowerShell, once the way the harness actually reads
  # it. A settings.json this script broke would disable EVERY setting in it silently, and the backup
  # above is only useful if somebody knows to reach for it.
  $bytes = [IO.File]::ReadAllBytes($settingsPath)
  if ($bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) {
    Copy-Item $bak $settingsPath -Force
    Write-Host "`nWROTE A BOM into settings.json — RESTORED FROM BACKUP. JSON.parse would reject it." -ForegroundColor Red
    exit 1
  }
  try { Get-Content $settingsPath -Raw | ConvertFrom-Json | Out-Null }
  catch {
    Copy-Item $bak $settingsPath -Force
    Write-Host "`nWROTE AN UNPARSEABLE settings.json — RESTORED FROM BACKUP, nothing changed." -ForegroundColor Red
    Write-Host "  backup kept at $bak" -ForegroundColor Red
    exit 1
  }

  Write-Host "`nregistration:" -ForegroundColor Green
  $changes | ForEach-Object { Write-Host $_ -ForegroundColor Green }
  Write-Host ("  {0} added, {1} re-pointed, {2} empty group(s) pruned, {3} already correct, {4} EXCLUDED by ruling" -f $added, $repointed, $pruned, $already, $skipped) -ForegroundColor Green
  Write-Host ("  backup: {0}" -f $bak) -ForegroundColor DarkGray
}

Write-Host @"

Hooks NOT managed by this script are left exactly as they were — it never removes what it did
not install.

The settings watcher only reloads directories that held a settings file when the session started,
so a newly registered hook may not fire until /hooks is opened once or the session restarts.
Registration and firing are two states.

sourced-stop.js is a SENSOR ONLY - one ledger line per turn, no output, never blocks. The gate
version was refused in writing; the refusal is in the file's own header and
exo_memory/loop/catch_latency.md. Do not wire its ledger into a warning.

The pulse has two implementations - userprompt_pulse.py (zero deps) and hooks/userprompt-submit.js
(Node; adds the long-interval block and L3 verdict surfacing).

CORRECTED 2026-08-25. The two sentences that used to follow - "This registers the Node one, which
is what both machines were already running" - are FALSE on this machine, in both halves, and were
checked rather than assumed:
  - what actually runs on UserPromptSubmit here is the PYTHON one. ~/.claude/settings.json
    registers userprompt_pulse.py; five hooks run on that event and -Check calls all of them
    REGISTERED, NOT DECLARED.
  - hooks/userprompt-submit.js is ABSENT here. ~/.claude/shell/hooks/ does not exist. So the
    `$register entry at the UserPromptSubmit line is the ONE declared registration on that event,
    and it points at a file that is not installed.
Declared and actual are therefore DISJOINT on this event: everything running is undeclared, and
the only declared thing is absent. Running this script without -Check installs it and adds a
SECOND pulse alongside the Python one. That is what the absent-list warning above is for.

The Hold flag on that manifest entry protects a machine copy that no longer exists - the same
condition line 197 records having caused a false HOLD, now correctly reported as ABSENT. The
2026-08-17 measurement of 83 differing lines was taken when a machine copy WAS there; it no
longer describes this machine, and the repo file is the only surviving side.

RESOLVED IN PART 2026-08-31 (L022 P2b, pane Around — not the seat that wired row 10). Both pulse
files read before deciding. userprompt_pulse.py is now DECLARED in `$register (Runner 'py'), and the
Node line that declared hooks/userprompt-submit.js on the same event is REMOVED from `$register —
not because the Node file is wrong (it is the fuller one: beacon + long-interval block + L3
surfacing) but because its declaration never described a machine: the manifest Hold blocks the
copy in both modes, so the declaration only ever produced a registration against a missing file,
and beside a Python declaration it produced two pulses. The manifest Hold entry for the FILE is
untouched; nothing is deleted; this script still never unregisters anything. The desktop is still
not visible from here: if it runs the Node pulse, its -Check now reports that as REGISTERED, NOT
DECLARED (true), and the Conflicts guard on the Python entry refuses to add a second pulse there.
That guard is the reason declaring Python is safe on a machine nobody here can see.

PER MACHINE SINCE L361 (2026-12-12, pane C). The desktop DID run the Node pulse, and its -Check
said REGISTERED, NOT DECLARED for it at every launch. `$register now carries a row for each: the
Node pulse On D, the Python pulse NotOn D (L and any machine not named, as before). The rows for
another machine are dropped once, where the machine tag is read, so registration, -Only and -Check
see this machine's row only. Each row names the other in Conflicts, so a machine already running
the other pulse is REFUSED a second one. Pinned by dev/shell/install-pulse-machine.test.js.

The five hooks that ran on L by hand and that no install wired (sessionstart-ambient.js on SessionStart;
board-digest.js, transcript-watch.js, dream-watch.js and ferry-watch.js on UserPromptSubmit) have
their `$register rows since 2026-12-22, on every machine but D. A machine that already runs them
gets nothing twice. Pinned by dev/shell/install-here.test.js.

The desktop is NOT verifiable from here, which is why nothing has been deleted. See
dev/shell/README.md.
"@

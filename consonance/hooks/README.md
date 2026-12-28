# consonance/hooks — hooks that arrive, instead of waiting to be asked

These are Claude Code **hooks**: small Node programs the harness runs at fixed moments in a session
— when it starts, when you submit a prompt, when an assistant turn ends, before a compaction, before
a tool call. Each one puts a fact in front of the model *at the moment the fact matters*, then gets
out of the way.

They exist because of one design argument, and it is the only claim in this file that is not
checkable by running something:

> A store the reader has to *decide* to visit is a store nobody visits. If a fact only reaches the
> model when the model thinks to go and look for it, it does not reach the model. **Stop offering,
> start arriving.**

Everything below follows from that. A hook here is silent when it has nothing to say, states facts
and never verdicts, never blocks a turn, and always exits 0.

---

## The roster

Fourteen non-test `.js` files live here. Each line quotes that file's **own header**, so the
description cannot drift from the code without someone editing the code:

| file | what it is |
|---|---|
| `ask-surface.js` | *"UserPromptSubmit hook — surface the questions the automations put to the keeper."* |
| `baton-wake-stop.js` | *"Stop hook: the outgoing seat is caught at the one moment it can still speak."* |
| `blind.js` | *"the blind window, as a FILE, global, fail-closed."* — a **library**, not a hook |
| `board-digest.js` | *"UserPromptSubmit hook — the ambient board."* A pane whose last board text is over 5 minutes old reads "working, no text Nm" when its ready stamp (`<data>/ready/<pane>.json`) says the turn is open (`ready:false`), else "idle Nm"; a missing or unreadable stamp keeps "idle" |
| `carrier-drift-watch.js` | *"fire `consonance/tools/carrier-drift.js` unbidden, and say nothing unless something is actually wrong."* |
| `dispatch-gate.js` | *"ASK before a dispatch that carries no citation."* |
| `dream-watch.js` | *"UserPromptSubmit hook. One line when the dream cycle has stopped dreaming; silent when it hasn't."* |
| `ferry-watch.js` | *"surface a FRESH un-ferried artifact, and nothing else."* |
| `findings-return.js` | *"surfaces unread, audited DISAGREEs from the findings ledger to the ORIGINATING pane at its next real user turn. Surfaces, never hauls."* |
| `here.js` | *"the hooks' door to dev/shell/lib/here.js"* — a **library**, not a hook: that file answers where the data folder is, what `~/.consonance.json` says and which machine this is, by the app's own rules. Every hook uses it in place of a copy; `here.test.js` lists the few that still have their own and goes red at a new one |
| `live-mirror-stop.js` | *"the Stop hook of the per-seat live mirror. L052, P-LIVE-MIRROR, pane E."* |
| `precompact-preserve.js` | *"shape what a compaction summary keeps."* |
| `sessionstart-state.js` | *"put the room's current state in front of an instance that just lost it."* |
| `sourced-stop.js` | *"a Stop-hook SENSOR: one ledger row per turn, no gate, no output."* |
| `transcript-watch.js` | *"UserPromptSubmit hook, Main session only."* |
| `push-gate.js` | *"G1, CREDENTIALS BEFORE A PUSH"* — a **gate** (D248): it DENIES a `git push` whose diff adds a credential-shaped line, and any push it cannot scan. Global, fails closed for a push |
| `address-gate.js` | *"THE ADDRESS GATE: a command that holds the signed-in account's e-mail address does not run."* — a **gate**, PreToolUse on the tools that run a command (matcher `^(Bash\|PowerShell\|Monitor)$`): it reads the address from Claude Code's own account file on this machine, shows it nowhere, and refuses the command. When that file cannot be read it refuses only a command holding some address. Global, fails closed |
| `delete-gate.js` | *"G2, JUNCTIONS BEFORE A DELETE"* — a **gate** (D248): it DENIES a recursive delete or `git worktree remove` of a tree holding a junction or symlink, a held one, and any it cannot look through whole. Global, fails closed for a delete. In a room seat it also refuses an `rm` that would bring Claude Code's own box (D986) |
| `box-shapes.js` | *"which `rm` / `rmdir` commands make Claude Code stop and ask a person"* — a library of `delete-gate.js` (D986): pure reading, approves nothing. Its cases, each with the program's own answer: `../tools/box-shapes.cases.js` |
| `send-gate.js` | *"THE SEND GATE: Claude Code's own cross-session messaging is closed, except to a seat's own subagents."* — a **gate**, PreToolUse on `SendMessage` and `ListAgents` (matcher `^(SendMessage|ListAgents)$`): it DENIES ListAgents, and SendMessage unless `to` is an agentId one of this session's Agent calls returned (read from the session's transcript); the refusal points to call_chair, call_librarian and the board. **One exception (D695):** the librarian seat (its session id AND `CONSONANCE_PANE`) may send the Third Place (found by its fixed session id in Claude Code's session registry, `~/.claude/sessions/<pid>.json`) a one-line pointer under `exo_memory/third_place/` that never names private; `node send-gate.js --third-place` prints the Third Place's current address. **Fails closed.** Not registered by `install.ps1` |
| `graph-write-gate.js` | *"THE SECOND BELT: once a lap's graph is registered, no seat but the chair writes it."* — a **gate**, PreToolUse on the file tools and the two shell tools (matcher `^(Write|Edit|MultiEdit|NotebookEdit|Bash|PowerShell)$`): it DENIES a write to a graph file that `register_graph` recorded in `<data>/graph-registry.jsonl` (a file tool whose target ends in that repo-relative path; a shell command naming the file with a write-shaped word), except from the chair (its session id and `CONSONANCE_PANE` both `MAIN_SID`). A read and an unregistered draft pass. **Fails closed only for a call that names a graph file.** Ledger `<data>/graph-write-gate.jsonl`. L370 piece 1 |
| `ask-ending.js` | *"G3, THE "WANT ME TO…?" ENDING, in SHADOW"* — a Stop-hook sensor (D248): it only logs, never blocks |
| `release-chime.js` | *"a pleasant chime when a FINAL PRODUCT ships"* — a **PostToolUse** hook (D281) on Bash and PowerShell: plays a built-in Windows sound when a successful `gh release create` or a successful `git push` that updated `main` on t180, consonance or lighthouse; one per 2 minutes; `"chime": false` in `~/.consonance.json` silences it. Prints nothing, never blocks, fails silent |
| `log-trim.js` | *"keeps a committee pane's long shell output out of its context"* — a **PostToolUse** hook (D737) on Bash and PowerShell, lettered panes only (never MAIN, the librarian, the Third Place or Harmonia). A successful call of any command (build and test runners only until L395; a file read through the shell is trimmed too, except one naming a log under `trimlog/`) whose output runs over its cap (`CAP` in the hook, one constant: 150 lines, or `{ tokens: N }` estimated as characters / 4; the figure is his) is shown as its first 10 and last 60 lines, every line matching a failure pattern with 4 lines above and 10 below, and every summary line, through the docs' `updatedToolOutput`. Lines are matched on the text a terminal shows (D738: escape codes removed, since every pane runs with `FORCE_COLOR=1`, and each `\r` segment read), and kept as they came. A run whose output reports a failure count above zero (`N failed`, `ℹ fail N`, `# fail N`) is left whole, so a masked failing run is never cut, and the first line says how many lines were cut, of how many, and that anything outside the patterns is only in the full log. The full log is written first under `<scratch>/trimlog/`, and the first line names it. A failed call is untouched (it reaches PostToolUseFailure, which cannot replace output). A row per trim goes to `<data>/log-trim.jsonl` (bytes before and after). Fails open, never blocks |
| `bench-cue.js` | *"the bench shelf speaks up when a seat writes a new script in a scratch folder"* — a **PostToolUse** hook on Write, Bash and PowerShell: a new `.js`, `.mjs`, `.cjs`, `.ps1` or `.py` under the scratch root and in no git worktree gets the writing seat one line, the nearest benches or that none fits and to make one. Once a folder a session. It refuses nothing; a fault is silence with a row. Ledger `<data>/bench-cue.jsonl`, which is also its memory |
| `reread-guard.js` | *"refuses a lettered committee pane's second whole read of a file whose text is already in its context"* — a **gate**, PreToolUse on Read (matcher `^Read$`), lettered panes only (never MAIN, the librarian, the Third Place or Harmonia), never inside a subagent (`agent_id`). It DENIES a whole read (no offset, limit or pages) when it passed a whole read of the same file earlier this session and recorded its size and mtime (`<data>/reread-guard/<session>.json`), both are the same now, and the session transcript shows that read returned the file to its last line and without error (a read cut to its first page does not count, and only the transcript's last 8 MB are looked at), no earlier than the record, with no compaction (`compact_boundary`) after it. The reason names when the file was read and tells the seat to read a line range. A changed file, a ranged read, a read after compaction and every other seat pass. A row per refusal and per fail-open goes to `<data>/reread-guard.jsonl`. **Fails open** (a transcript it cannot read lets the read through, with a row): a wrong refusal stalls a build. L395 M2 |
| `leads-lock.js` | *"keeps a builder out of its lap's leads file until the builder's own read is written"* — a **gate**, PreToolUse on Read, Grep, Bash and PowerShell (matcher `^(Read\|Grep\|Bash\|PowerShell)$`), lettered panes only (never MAIN, the librarian, the Third Place or Harmonia). It DENIES opening `exo_memory/loop/leads_<lap>…md` while a piece of the pane's in that lap has not handed back and its own read is missing or blank in every checkout; the reason names the file to write and what goes in it. Whose read it is comes from the lap's graph (`exo_memory/loop/graph_*.json`: the node's pane, and the `read_…` path in its `allow`, else `read_<lap>_<node>_<date>.md`). A lap no graph names is refused by name until `read_<lap>_<LETTER>_<date>.md` exists; a pane with no piece in the lap passes. A search or a wide glob that would print the lines of the pane's own leads (or a lap-wide file) is refused with the flag that leaves it out. A helper (`agent_id`) may not open it by name while the seat's piece is open. Naming, listing, staging or writing about it passes. A row per refusal, opening and fail-open goes to `<data>/leads-lock.jsonl`. **Fails open** on its own error. Not seen: a script file that opens it, `git show <commit>`, `git log -p` with no path, a path built at run time |

Every one also has a `.test.js` beside it or is covered by `dream-gate.test.js`; run them with
`node <file>.test.js`.

---

## Installing them

**Do not copy files by hand and do not edit `settings.json` yourself.** One script owns both halves:

```
pwsh dev/shell/install.ps1              # sync the files, then register them
pwsh dev/shell/install.ps1 -Check       # report drift only, change nothing
pwsh dev/shell/install.ps1 -NoRegister  # files only; print the settings block instead of writing it
```

It is idempotent — safe to re-run after every pull — and it prints exactly what it changed.

Two facts about it are worth knowing before you run it, because they are the reason it exists:

- **It copies into your hook directory and registers the COPY**, never the file in the repo. A hook
  registered at a repo path changes underneath a running session the moment you pull.
- **Copying and registering are two states, not one.** A file that is installed but unregistered
  never fires, and reads exactly like a working hook. `-Check` reports the two separately.

### What the installer copies and registers

This is a property of `install.ps1`, not of anyone's machine, so read it out of the script rather
than out of a table someone typed. Save this as `derive.ps1` at the repo root and run it:

```powershell
$t=$null; $e=$null
$ast = [System.Management.Automation.Language.Parser]::ParseFile(
         (Resolve-Path 'dev/shell/install.ps1'), [ref]$t, [ref]$e)
function Rows($name) {
  $a = $ast.Find({ param($n) $n -is [System.Management.Automation.Language.AssignmentStatementAst] `
                   -and $n.Left.Extent.Text -eq ('$' + $name) }, $true)
  $a.Right.FindAll({ param($n) $n -is [System.Management.Automation.Language.HashtableAst] }, $true) |
    ForEach-Object {
      $h = @{}
      foreach ($kv in $_.KeyValuePairs) { $h[$kv.Item1.Extent.Text] = $kv.Item2.Extent.Text.Trim("'") }
      New-Object psobject -Property $h
    }
}
$files = Rows files
$reg   = Rows register
"files          {0}   (dev\shell {1}, consonance\hooks {2}, declared libraries {3}, held {4})" -f $files.Count,
  @($files | Where-Object { $_.From -like 'dev\shell\*' }).Count,
  @($files | Where-Object { $_.From -like 'consonance\hooks\*' }).Count,
  @($files | Where-Object { $_.PSObject.Properties.Name -contains 'Lib' }).Count,
  @($files | Where-Object { $_.PSObject.Properties.Name -contains 'Hold' }).Count
"registrations  {0}   events: {1}" -f $reg.Count, ((@($reg.Event) | Select-Object -Unique) -join ', ')
$reg | ForEach-Object { "  {0,-16} {1}" -f $_.Event, $_.Rel }
```

Against the script as it stands, that prints:

```
files          35   (dev\shell 16, consonance\hooks 19, declared libraries 7, held 0)
registrations  23   events: SessionStart, UserPromptSubmit, Stop, SessionEnd, PreCompact, PreToolUse, PostToolUse
```

**If it disagrees with those numbers, the command is right and this paragraph is stale.** It parses
the script's syntax tree rather than grepping its text, which matters: a per-entry flag can sit on a
line of its own, and a line-based reader silently misses it.

Three states a file in this directory can be in, and all three are normal:

| state | meaning |
|---|---|
| copied **and** registered | the installer both places it and wires it to an event |
| copied, **not** registered | the installer places it; something else fires it, or nobody has wired it yet |
| **not in the installer's list** | present here, installed by nothing — a hook you must wire yourself, or one that is not finished |

As the script stands, its `$unmanaged` list has six files in the third state: `here.js` (one line, for a checkout only: it hands on `dev/shell/lib/here.js`, the file that says where the data folder is, what the settings say and which machine this is, and the installer puts that file itself at this name), `ask-surface.js`, `baton-wake-stop.js`, `live-mirror-stop.js`, `claim-check.js` (built and off: it acts only when `~/.consonance.json` sets `claim_check`), and `jev-flags.js`, retired (its registration and copy were dropped on 2026-10-08). And
`blind.js` is a library — copied because another hook requires it, never registered. Do not trust
that sentence either: the `$files` and `$reg` lists the command above prints are what decide it, and
`install.ps1 -Check` reports the state of every managed file on the machine you run it on.

### Checking your own machine

The installer's list says what *should* be wired. To see what *is*, read your own settings file —
this prints your state, not anyone else's:

```
node -e "const j=JSON.parse(require('fs').readFileSync(
  (process.env.USERPROFILE||process.env.HOME)+'/.claude/settings.json','utf8'));
for (const e of Object.keys(j.hooks||{}))
  console.log(e, JSON.stringify(j.hooks[e]).match(/[a-z0-9_-]+\.(js|py)/g));"
```

**The `0-9` in that character class is load-bearing.** Written without it the command prints
`-overseer.js` twice and silently drops the numbered hooks — a check that misreports its own output.

**A caveat that costs an hour if you meet it cold:** the settings watcher only reloads directories
that already held a settings file when the session started. A freshly registered hook may not fire
until you open `/hooks` once, or restart the session.

---

## What a hook is allowed to do

These are conventions, and they are why the layer is tolerable to work under:

- **Facts, no verdicts.** Never *"BRAVO is productive"*, never *"you should look at this."* A verdict
  makes the program the judge, which is the thing it exists not to be.
- **Silent when there is nothing to say.** A hook that speaks every turn is noise, and noise is
  filtered by the reader within a day.
- **Change since you last looked**, rather than absolute state. The failure a hook corrects is
  usually *distance to an event*, so the useful field is a subtraction from something already in
  view — not a number you have to remember to compare.
- **Never throws, never blocks, always exits 0.** A hook that can fail a turn will eventually fail a
  turn you needed.
- **Never reports the reader to itself.** Own-session entries are dropped.

`board-digest.js` is the worked example of all five. It emits roughly this, in about 60 tokens:

```
[panes] BRAVO  ≥54 exch today · last 1m · +3 since your last turn
               ↳ asked: fix the camera clipping through the floor when…
               ↳ bravo: Built — clamped the near plane and re-ran the co…
               ↳ hands: src/render/camera.js, src/render/index.html
```

Both halves are labelled by speaker because they answer different questions — *what was it asked to
do*, and *where has it got to*. `hands:` is the collision fact: which files that pane most recently
had open. It is read from the pane's own transcript rather than from the board, because a file edit
is a `tool_use` block and the board keeps text blocks — so the one fact that prevents two panes
editing the same file is precisely the one the board drops. Still facts, not instructions: these are
files it had open, not *"do not touch."*

**When the API is the one answering** (L198, `exo_memory/loop/stall_trace_403_packets_eaten_2026-11-13.md` fix 2c): a pane
whose newest line begins "Please run /login" or "API Error" is named first, in one line, until it replies cleanly:

```
[panes] API ERROR — the last line of CHARLIE (4m ago), ALPHA (5m ago) is an API error ("Please run /login" or "API Error"); …
        BRAVO  ≥54 exch today · last 1m · +3 since your last turn
```

Its row alone could not show it: `↳ said` prefers the pane's last long line, so it kept the report from before the error.

### Counting defects any tool over this data has to correct

Not opinions — each was found by measuring a live board rather than trusting it, and each would
otherwise have shipped:

1. **Board entries are not exchanges.** A tool result is a `type:"user"` entry and a tool call a
   `type:"assistant"` entry, and an assistant turn that narrates *while* calling a tool keeps its
   text and posts. Count **user** entries.
2. **Replay bursts.** Push time is not event time, and a tailer re-reads a transcript from the top on
   resume — so a resume dumps a pane's whole history onto the board stamped "now." Drop any
   (pane, second) group over a sane threshold.
3. **Synthetic user entries.** Slash commands, their output, caveats and system reminders all arrive
   as string-content `user` entries. Prefix-filter them.

---

## The honest limit

**An instrument makes the data impossible to miss; it cannot make the model look.** This layer is the
strongest available form of unmissable — in the turn, unasked, every time — and it still will not
make a model infallible.

That is not a flaw in the design, it *is* the design: **with you, not above you.** These hooks show
and are seen; they never haul. The success criterion is not *the model stops missing things*, it is
that **a human's catch finally has something to catch it against** — ask "what has that other pane
been doing" and there is now a shared view to be wrong about.

---

## UNVERIFIED, stated rather than described confidently

Everything above is either derived from a file in this repository or is a design convention. The
following have **only ever been run on the machine that wrote them**, and nothing in this repository
proves them elsewhere:

- **Install on a machine that is not the author's.** `install.ps1` is idempotent and reports its
  changes by construction, but a first run on a fresh machine has not been observed. Run it with
  `-Check` first.
- **Python resolution.** The pulse hook is Python; the installer looks for a real interpreter under
  the local Programs directory and deliberately refuses the Microsoft Store stub. Untested against
  other Python installations.
- **Non-Windows.** Every path in the installer is Windows-shaped (`%USERPROFILE%\.claude\shell`,
  `pwsh`). No hook here has been run on macOS or Linux.
- **`transcript-watch.js` is Main-session only** and needs a capture directory to read; outside that
  setup it is silent, and its silence is indistinguishable from it not being installed.
- **Timings.** Any latency figure you find in a hook's own header was measured once, on one machine,
  on one board. Treat it as an order of magnitude.

*How this file was checked, so the claim is auditable rather than asserted.* The roster and the
installer figures were **generated** from `install.ps1`'s `$files` and `$register` arrays and from a
directory listing, never typed from memory; every hook description is a quotation from that hook's
own header. Both commands above were run and their output is what is pasted here. The figures were
then re-derived a second time by an independent parser written in Node — which is not ceremony: the
first derivation reported **3 held entries** and the second reported **1**, and 1 is correct. The
first was reading a per-entry flag off the same line as the entry's path, and one such flag sits on
its own line. A number that only one instrument has ever produced is a hand-made number.

Finally the file was read line by line for any sentence whose truth depends on one machine's
configuration, one person's identity, or one project's private history. Four passages were removed
on that pass: a table of which hooks were registered in one personal `settings.json` at a stated
local time; a block of expected command output true only on that machine; a worked example carrying a
different private project's file paths; and a dated correction that was a record of this project
rather than documentation of this directory.

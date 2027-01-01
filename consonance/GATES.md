# The gates — what refuses you, why, and how to answer

Consonance runs **eight gates**: five on what its seats send each other, one on what the chair dispatches, and two on your machine's
history and files. They are on in every room. They **refuse; they don't remind**, because a rule written in a brief is followed
about half the time and a rule that refuses at the moment of sending is followed almost always. That was measured, not assumed. In
a census of the rules this program was built with (the D210 rule census, [`exo_memory/loop/rule_census_score_2026-10-02.md`](https://github.com/solariz3d/lighthouse/blob/main/exo_memory/loop/rule_census_score_2026-10-02.md)
in the public lighthouse repository):

- the **6 gated rules** were followed 94–100% of the time (median **0.979**);
- the **23 ungated "fill this slot" rules** had a median of **0.527**, anywhere from 0 to 0.979;
- the **5 ungated rules that had to fire mid-sentence** — like "give the source of every number" — had a median of **0.276**, and
  the two about numbers sat at **0.010** and **0.041**.

**Where they apply.** The hook gates are Claude Code hooks registered in `%USERPROFILE%\.claude\settings.json`, which every Claude Code
session on your machine reads, inside Consonance or not. The SOURCES gate, the reply slot, the dispatch gate and the wake gate only ever act on Consonance's own
verbs and seats, so outside Consonance they do nothing. **The push gate, the delete gate, the address gate and the send gate are machine-wide:** they check every `git push`,
every recursive delete, every command for the account's address, and every `SendMessage` and `ListAgents` call, in any Claude Code session and any project.
The **send gate** (`send-gate.js`) refuses `ListAgents`, and `SendMessage` to anyone but the session's own helpers and the one letter it allows the
librarian: seats speak through the board and the verbs below. **`reread-guard.js`** refuses a builder's second whole Read of a file that has not changed.

Every gate **fails open on its own error** (a broken hook never traps a seat), except six: the **send gate**; the **graph-write hook**, for a call that
names a graph file; the map gate in strict mode, which refuses
rather than pass a hand-back it could not check (section 7); the **delete gate**, for a delete it could not check (section 6); the
**address gate**, for a command it could not check; and the **push gate, which FAILS CLOSED on a push** (D677, 2026-11-15:
it once let a push through unscanned on "not a git repo"). A push it cannot scan, an error or a hang in the scan, is refused with the
reason; what is not a push still passes. And no gate reads or logs a secret. The SOURCES gate and
the reply slot check only that a source was OPENED in this turn — never whether it backs the claim. That part stays with the seat,
and with you.

## Words used here

- **Seat** (or **pane**): one Claude Code session running inside Consonance, in its own terminal tab. The committee's panes are seats;
  so are the Orchestrator and the Librarian.
- **The chair**: the **Orchestrator** seat, the one that hands out work and lands it.
- **The librarian**: the seat that keeps the record: it reads every hand-back and collates them.
- **Hand-back**: the file a seat writes when it finishes a piece of work: what it did, what it measured, what is left.
- **Ring**: a seat's short message to another seat pointing at its hand-back: `call_librarian` (the lander and the Third Place to the librarian) or
  `call_chair` (the librarian to the chair). A builder does not ring: it hands back with `hand_on`, and the lap's graph carries it on. A ring carries a pointer, not the finding.
- **Dispatch**: the chair sending a seat its next piece of work (`chair_inject`).
- **Collation**: the librarian's summary of several hand-backs at once.
- **The keeper**: the person who built this program and kept the room it was built in. Where these pages quote "the keeper" or a
  dated ruling, they quote that person. In your own room, whoever keeps it is you.

## 1. SOURCES — on every hand-off between seats

**What.** Every ring (`call_librarian`, `call_chair`) and every dispatch (`chair_inject`) carries one line above its NEXT line:

    SOURCES: <path> · <path> · `<command>`

listing what this turn actually opened or ran that the message relies on — or `SOURCES: none (no state claims)`.

**Why.** Where these gates were built, most failures to get a fact right were a source that was KNOWN and NOT OPENED (48–53 of 56
reach failures, D159). After it went live ([`exo_memory/loop/chunk3_scores_2026-10-03.md`](https://github.com/solariz3d/lighthouse/blob/main/exo_memory/loop/chunk3_scores_2026-10-03.md)):
**74 of 76 hand-offs (97.4%)** got through with a real SOURCES line within two tries; a refused ring recovered in a median
**0.23 minutes**; **none was lost**; a spot-read found 1 in 20 listing a source that did not back its claim.

**A refusal looks like:** `SOURCES gate: 1 of 1 listed item(s) match nothing you opened or ran in THIS turn …`. Nothing is sent,
and the pointer is logged, so nothing is lost.

**How to answer it:** open the item (Read, Grep, or run the command) **in a message before the ring**, then send the ring again.
A file you only wrote needs a read-back: a file a command only wrote (`>`, `touch`, `rm`, `git add`) is not opened by it. `ls`, `stat` and `echo` do not count as opening. Or drop the claim, or write `none` when
the message states nothing about state. The slot is that one line: a line written under it is not an item (L307). A piped command
counts when its first command ran.

**To turn it off:** remove the `sources-gate.js` entry from `%USERPROFILE%\.claude\settings.json` (under `hooks` → `PreToolUse`).

## 2. The reply slot — the librarian's and the chair's answers to you

**What.** When the librarian or the chair replies to **you**, and the reply names a path, a commit, a count like 3/7, a percentage
or a version, its last line is

    Sources: <path> · `<command>`

listing what that turn opened or ran. Panes talking to each other, and keep-warm pings, are not checked. The librarian's
answer to a ring is.

**Why.** Replayed over 340 of the librarian's past replies, 142 would have been blocked, and a blind reader judged 18 of the first
30 to be real misses (the bar was 15) ([`exo_memory/loop/reply_slot_replay_2026-10-03.md`](https://github.com/solariz3d/lighthouse/blob/main/exo_memory/loop/reply_slot_replay_2026-10-03.md)).
Live from 2026-10-03 to 2026-10-08 it blocked **33 of 287** replies that carried a checkable figure (11.5%). Its own rule: if more
than 1 in 3 are still blocked after a week, it goes back to watch-only.

**A refusal looks like:** `REPLY SLOT: this reply names <…> and does not END with a Sources: line …`. It blocks **once per turn**;
the seat's next reply ends the turn either way.

**How to answer it** (the seat does, not you): open the source and send ONLY the corrected Sources line, or one line withdrawing the claim and ending
`Sources: none`. Never the reply again: it is already on his screen (the keeper, 2026-12-14 06:2x, on seeing every blocked reply twice). A note after a closed
backtick (`` `cmd` (the burn rate) ``) is dropped before matching.

**What counts as opened or ran** (L316, 2026-12-09). The same matching as SOURCES (section 1), and two more: a file's full `C:\` path, when the
turn opened it by a shorter name after a `cd` in the same command; and a whole command from inside a `;` `&&` `||` chain, or several whole ones
in a row, written exactly as they ran. Never a piece of one, never one from an earlier turn, and never one that only prints (`echo`) or only
changes directory (`cd`). A command whose last character is a quote keeps that quote. Before the fix, 6 of the 11 blocks on 2026-12-09 were these
([`exo_memory/handback/p-l316-replyslot-E_2026-12-09.md`](https://github.com/solariz3d/lighthouse/blob/main/exo_memory/handback/p-l316-replyslot-E_2026-12-09.md)).

**To turn it off:** set `SHADOW = true` in `consonance/hooks/reply-slot.js` (it then only writes down what it would have blocked)
and re-install it (below: the running copy is the installed one), or remove the `reply-slot.js` entry from `%USERPROFILE%\.claude\settings.json`
(under `hooks` → `Stop`).

## 3. The NEXT trailer — every seat names where the work goes next

**What.** The last line of every ring and dispatch:

    NEXT: <station> <command> when <condition>

e.g. `NEXT: librarian collate the chunk when all four hand-backs are in`. A collation also carries
`OUTPUT → NEXT: changed|unchanged — <why>` directly above it.

**Why.** The keeper's rule, 2026-09-16: *"each seat tells the next where to hand it to remind it."* Without it, the next seat
guesses the station the sender was placed to name. With the server flagging it, the trailer was kept at 0.919 (census rule R27,
an observation after the fact rather than a registered result).

**A refusal looks like:** `refused by the NEXT-trailer gate: <what is missing>.`, with the message returned whole, on
`chair_inject` and `call_chair`: add the line and send it again. **A hand-back to the librarian is never refused for its trailer**
(a refusal there would throw away the hand-back's pointer); it is delivered with a warning, and the warning is counted.

**To turn it off:** this one is not a hook. It is part of the app (`consonance/src-tauri/src/trailer.rs`, `fn policy`), so there is
no setting: turning it off means changing that function and rebuilding Consonance.

## 4. The dispatch gate — a dispatch that cites nothing

**What.** When the chair dispatches work (`chair_inject`) or the librarian rings the chair (`call_chair`) with text that names **no
commit and no repository path**, the gate flags it before it is sent (a warning by default; a question that must be answered
when switched to `ask`, below). Writing `[interrupt]` in the text is the deliberate way
past it, for a message that claims nothing ("stop, you are about to overwrite something").
It also **refuses**, whatever the switch says, an order that names a lap that is not open, a text and a `lap` field that name different laps, and a faulty
ledger row. The refusal says which; name the open lap and send it again. A stop is never held back.

**Why.** A dispatch cannot be taken back: once it appears in another seat's terminal, that seat reasons from it. An uncited,
unchecked claim sent this way once produced a wrong ruling in the seat that received it. And a reminder printed on every turn was
measured as ignored, while a question that waits for an answer was acted on 60 of 60 times.

**What you will see:** `UNCITED DISPATCH — This dispatch to that seat cites no commit and no repo path, so it carries a DESCRIPTION
rather than an object. …`. By default it is shown as a warning (`print`); with `CONSONANCE_GATE_MODE=ask` set, it stops and asks. The
hook reads that variable from the session's environment, and the app does not set it, so set it as a Windows user environment variable
(`setx CONSONANCE_GATE_MODE ask`) and restart Consonance, whose seats then inherit it.
Under Claude Code's bypass-permissions mode an "ask" cannot stop anything, so there it is a warning either way.

**How to answer it:** commit or save the thing first and cite it (a commit, or `path/to/file`), or add `[interrupt]` if the
message really claims nothing.

**Ranged pointers (L395).** The same hook also reads the order, and every packet it names (`exo_memory/loop/packet_*.md`), for
pointers to a room document with no line range: the lap's map (`exo_memory/loop/map_*.md`), research (`exo_memory/research/`, except
`INDEX.md`) or a hand-back. You see `RANGED POINTERS: <n> room-document pointer(s) carry no line range, so the pane will read each
whole: <path> (in <the order or the packet>) …`, after any lap note. It is a warning only, in both modes; the order is sent. A range
counts when it follows the path (`map.md:18-22`) or stands later on the same line (`map.md — the finding :18-22`). A path not on disk
is a file to write and is not read. **How to answer it:** give each document the lines the pane needs (BUILDING.md, "What a dispatch
carries", item 12). It covers `chair_inject` and `call_chair` only, the verbs the hook is registered on; a graph's root and edge
packets are delivered by the app, so they are not read here.

**To turn it off:** remove the `dispatch-gate.js` entry from `%USERPROFILE%\.claude\settings.json` (under `hooks` → `PreToolUse`).

## 5. The push gate — credentials before a `git push`

**What.** Before a `git push` a seat runs, the gate reads every commit of the **first** ref the push names (each commit's ADDED lines, so a key
added in one commit and removed in the next still counts) and **refuses the push** when a line looks like a credential. The
refusal names the file, the line, the commit and the kind of key, and **never the key itself**.

**Why.** "Scan before every push" was a written rule, and rules of that kind were measured near 0 (the census above). A published
key cannot be taken back.

**What counts as a push (L401).** A push is read when `git` is the command word, also after a keyword or
`timeout` / `env` / `nohup` (`timeout 60 git push`, `if ($?) { git push }`), and inside brackets, a subshell, a substitution or a
block, in the directory it runs in there (`(cd repo && git push)`). A redirection, a lone `&` or a comment is
never taken for the remote: `git push 2>&1 | tail` is scanned as a plain `git push`.

**What is read (D761).** The added lines of every file in every commit the remote lacks, whatever git takes the file for, UTF-16 text
included. A key inside a compressed file is not text and is not found. A push with more than 480 MB of added text to read is refused as
one the gate cannot scan: push fewer commits at a time.

**Which refs.** Every branch and tag the push names, and what `--all`, `--tags`, `--mirror` and a pattern send. A push handed to another shell
(`bash -c "git push"`, `powershell -Command`, `cmd /c`, `eval`) is read in the directory it runs in there.

**What it does not see.** A push run inside a script or a `node -e` string, or after `xargs`, `sudo` or `find -exec`.

**A refusal looks like:** `push refused (G1, credentials before a push): 1 line(s) this push would publish look like a credential …`.

**How to answer it:** remove the key from the history it names (not just from the latest commit), rotate it if it was ever real,
and push again.

**And files over 10 MB (Lap W, ruling 6, 2026-11-13).** The same gate refuses a push that would send any single file over 10 MB
(10,000,000 bytes): every file the remote does not have yet, so a large file added and deleted again before the push still counts.
The refusal names each file and its size: `push refused (Lap W ruling 6, no file over 10 MB): …`. Answer it by taking the file out
of every unpushed commit that carries it, and keep large records in the private repository that holds the key. Why: one 85 MB
encrypted transcript (commit `3de92e53`) made a morning's catch-up 90.5 MB on both machines; it stays where it is, by ruling, and the
next one is refused before it leaves.

**When the gate itself cannot run (D800).** The registered command carries a guard (`$gateGuard`, `dev/shell/install.ps1`): if the gate does
not start, or takes over 20 s, the guard refuses the push, and only a push, with `push refused: its gate could not run …`. **How to answer
it:** run it again; if it is refused again, the refusal names what does not run. The guard is in place on a machine only after
`dev\shell\install.ps1 -Only push-gate.js,delete-gate.js,precompact.js` has been run there; a launch does not bring it in.

**A command on any line (D991).** Until 2026-12-30 the guard let a push or a recursive delete go by unseen, with no row, when it stood on a second
line: on its way from Windows to Bash a pair of backslashes in the guard became one. Now both gates see a command after any line break, and one whose words are
parted by a continued line (Bash's `\`, PowerShell's backtick). Not seen still: a command after a single `&` (`a & git push`).

**To turn it off:** remove the `push-gate.js` entry from `%USERPROFILE%\.claude\settings.json` (under `hooks` → `PreToolUse`).

## 6. The delete gate — junctions before a recursive delete

**What.** Before a recursive delete (`rm -r`, `Remove-Item -Recurse`, `git worktree remove`), the gate walks the target **without
following links** and **refuses** when it is, or contains, a Windows junction or a symbolic link. It names each one and where it
points.

**Why.** A recursive delete can follow a junction and empty the folder it points to. That happened once, to shared data, under a rule
that said "no junctions"; a rule that has to be remembered was not enough.

It reads a command as one flat line. `Remove-Item -r` counts as recursive (L401).

**A refusal looks like:** `delete refused (G2, junctions before a delete): the tree being removed holds 1 junction(s) or symlink(s). …`.

**How to answer it:** remove the link itself first (`rmdir <link>`, or `Remove-Item <link>` without `-Recurse`), then delete the tree.

**A hold (L363 part C, 2026-12-13).** The same gate also asks `scratch.js`'s `holdOf()` of each target, and **refuses** when the
target is held: a `LAP.json` hold on it, on a folder above it, or on a folder anywhere inside it. A `LAP.json` that is not valid, or a
hold with no reason, counts as held (it fails closed). Why: on 2026-12-13 three folders a hand-back said to leave were thinned by a
hand pass, not a tool (`exo_memory/third_place/plan_sealed_scratch_2026-12-13.md` §6). The refusal reads `delete refused (L363, a
hold): …` and names the folder, the reason and the `LAP.json`. **How to answer it:** leave the folder; only the seat that placed the
hold releases it, by editing that `LAP.json`'s `hold` list and saying so in a hand-back. The walk for holds shares the gate's limits.

**A box nobody is there to press (D986, 2026-12-27).** Claude Code itself stops at some `rm` commands and asks a person, also with permissions
bypassed. In a room seat the gate refuses such a command first, in a session outside the room it does not. What asks is not "a variable":
`rm "$f"` and `rm -rf $T/name` pass. It is a target that turns dangerous when its variables are empty (`$A/$b`, `$A/*`), a relative `x/*` in a
command that also changes folder, a root or a drive's top folder, and a few more (`hooks/box-shapes.js` lists them). The refusal reads
`delete refused (a box nobody may be there to press): …` and gives the rewrite. **How to answer it:** write what it says, the full path or
`${A:?}/${b:?}`. That goes through the same check. Never delete it another way (a script, another tool); where it says only a person may
approve, go on without the delete and name it in the hand-back. It approves nothing: a shape it misses still brings the box. **Count them:**
`node consonance/tools/box-count.js --mark` once, then `node consonance/tools/box-count.js`.

**It fails closed for a delete.** A tree too large to walk to the end, an error of the gate's own, and a `scratch.js` missing beside the
hook refuse the delete and say which. **How to answer it:** delete the folders inside a large tree one at a time, then the folder itself;
for a missing `scratch.js`, run `dev\shell\install.ps1 -Only delete-gate.js,scratch.js`.

**When the gate itself cannot run (D800).** The same guard as the push gate's (section 5) refuses a recursive delete, and only that:
`delete refused: its gate could not run …`. It needs the same install.

**To turn it off:** remove the `delete-gate.js` entry from `%USERPROFILE%\.claude\settings.json` (under `hooks` → `PreToolUse`).

## 7. The map gate — a hand-back that added or removed source files

**What.** When a seat hands back (a builder by `hand_on`, the lander by `call_librarian`), its hand-back or ring names each repository the work changed on a line
above `SOURCES:`:

    BASE: <checkout path> <base sha>

the folder the seat worked in and the commit its packet named as the base. For each such line the gate runs
`git diff --no-renames --name-status <base> HEAD` in that folder, so a renamed or split file counts as one deleted and one created.
When a file under `src/`, `app/`, `consonance/src-tauri/src/` or `consonance/tools/` was **created or deleted**, and no file named
`MAP.md` is in the same diff, the map has fallen behind the code. A file changed in place is not checked: whether its entry still
reads true is a judgment, and the gate checks only what is mechanical. Only committed work is seen.

**Why.** Everyone writes up what they built; nobody checks that the code map heard about it. A map that a rule asks people to keep
goes stale the way the room's other remember-to rules did (the census above), and a reader who trusts a stale map is worse off than
one with no map.

**Warn or refuse.** It follows the `gates_mode` switch in `%USERPROFILE%\.consonance.json`, which the SOURCES gate also reads:
- **light**: the hand-back is delivered with a line naming the files, `[MAP NOT UPDATED — <folder> <base>..<head>: N source file(s)
  created or deleted and no MAP.md in the diff: A src/…, D app/… ; gates_mode light, strict would refuse]`, and the line is posted to
  the board.
- **strict** (the default): `refused by the map gate: …`, naming the files and how to recover; the hand-back is not delivered, and
  the attempt is posted to the board so its pointer is not lost.

**When the gate cannot run.** A `BASE:` line with no commit, a commit that is not a sha (a branch name moves, so it is refused), a
folder git cannot open, a base that is not a commit there, or a git that fails: never a silent pass. In light mode the hand-back is
delivered with `[MAP GATE COULD NOT RUN — <folder> <base>: <why>; gates_mode light, strict would refuse]` and the line is posted; in
strict mode it is refused like the case above. A ring with **no** `BASE:` line is delivered in both modes, marked
`[NO map check — this ring names no BASE: line …]`, and counted on the board, because work that changed no repository has
nothing to name. At `hand_on` a hand-back with no `BASE:` line is red. Every line the gate posts is under the board name `map-gate`.

**How to answer it:** add, change or remove each named file's entry in that repository's `MAP.md` and commit it there, or correct
the `BASE:` line; then ring again. A builder whose piece may not write `MAP.md` puts the lines in its hand-back, under
`## MAP.md lines for Harmonia`, one a file.

**To turn it off:** this one is not a hook. It is part of the app (`consonance/src-tauri/src/mcp.rs`, `fn map_gate`): light mode
makes it warn instead of refuse; turning it off means removing its call from `call_librarian` and rebuilding Consonance.

## 8. The wake gate — the librarian's first ring after a wake

**What.** When the librarian wakes (a resume, a fresh start or a compaction), its **first** `call_chair` is refused until it has
opened, **whole**, since that wake:
- its newest dated note, `exo_memory/librarian/<date>.md` (picked by the date in the name, no more than a day ahead of today);
- off D only: every handoff the other machine wrote on its newest date, `exo_memory/loop/handoff_*_<date>-<L or D>.md` (the other
  machine is read from `machine_tag` in `%USERPROFILE%\.consonance.json`). Since D749 the gate on D asks for the dated note alone; off D
  it writes a row in its ledger and shows nobody anything, with those handoffs on the list. The list is `required().need`, shared with `sessionstart-body.js`, whose `[room]` line
  still points to the other machine's handoffs.

"Whole" is counted by the lines that came back, not by the form of the call: one `Read`, or several with an offset and a limit that together return
every line (a plain `Read` that comes back as one page is not whole), or a shell command whose stage is only `cat`, `type`,
`Get-Content` or `gc` naming the file, with no pipe after it, no redirect and no `-TotalCount`/`-Head`/`-Tail`. A result Claude Code
saved aside as a preview (`<persisted-output>`) is not whole. A file read by its name after a plain `cd` into its folder, in the same
command, counts. On a **resume** wake, a whole open made since the last compaction still
counts while the file has not changed since; on a **compaction** wake, nothing from before it counts, because the summary dropped it.
Only the librarian is gated (`hooks\wake-gate.js`, matcher `mcp__consonance__call_chair`); every other seat is never gated. A
subagent's `call_chair` is refused. The second and later rings after a wake are not gated.

**Why.** At its 14:42:47Z wake on 2026-11-13 the librarian rang the chair after grepping its own note and cutting a handoff; nothing
it rang about came from reading either. The room's warnings on the same ring reached no seat. A note opened whole is in the window;
a grep of it is not. Ruled for the librarian only, refusing, on D (`exo_memory/loop/plan_room_stretch_2026-11-13.md:96`, ruling 2).

**Warn or refuse.** It refuses on the machine tagged `D` and only records elsewhere, showing nothing (not ruled for L). It does not read
`gates_mode`.

**A refusal looks like:** `wake gate (W4, the librarian's first call_chair after a wake): since your resume wake at …, these were not
opened whole: exo_memory/librarian/2026-11-13.md …`.

**How to answer it:** open every line of each named file (one `Read` with `allow_large: true`, or pages); then ring again in a **later**
message (a ring in the same message as the Read is decided before the Read's result is on disk). A stop or hold that cannot wait one
read: put `[interrupt]` in the ring's text; it passes and is recorded.

**What it records.** `wake-gate.jsonl` in the data folder: every decision, the files missing and satisfied, and the kind
(`missing`, `own-append` when the seat's own append outdated an earlier whole open, `not-first`, `interrupt`, `subagent`,
`nothing-required` with its skips `no-note`, `no-handoff`, `no-machine`). The row is written before a refusal; a refusal that cannot be
recorded is not given. `node wake-gate.js --replay <transcript.jsonl>` counts how every ring in a transcript would have been decided.
A note that is there and cannot be read is recorded as kind `unreadable` with the file named, not as `satisfied` (D774); the ring still goes through.

**To turn it off:** remove the `wake-gate.js` entry from `%USERPROFILE%\.claude\settings.json` (under `hooks` → `PreToolUse`).

## Shipped, and off since 2026-11-25: the second reader

This one is not a gate: it never refuses, delays or changes anything. But it runs on **your Claude account**, so you should know it is there.

**What.** Every time a seat rings (`call_librarian` or `call_chair`), the `second-reader.js` hook hands the ring to a background worker. The worker
runs `claude -p --model claude-sonnet-5-5`, the same Claude Code CLI and the same sign-in as your sessions. It sends the turn that produced the ring,
up to 60,000 characters of it, and asks one narrow question: for each sentence that states a file, count, commit or result as fact, did the turn read or run its source? It writes one row to
`second-reader.jsonl` in your Data folder. That row holds the answer and a hash of the message, never the message text. Nothing reads those
rows back into a seat; they are a record for you. One worker runs at a time, and a ring that arrives while one is running is skipped, not queued.

**What it costs.** One extra Sonnet call per ring. Measured on the machine this was built on, over 630 calls from 2026-10-01 to 2026-10-09:
the CLI reported a median of **$0.019** per call (90% under $0.048), about **$16** in all, at 9 to 133 rings a day. On a Claude subscription that is usage
counted against your limits rather than a bill. The figures are the CLI's own `total_cost_usd`, as recorded in that file.

**Why it is off.** It was the room's measurement of how often a ring claims more than its turn checked. On 2026-11-25, 9 of its newest 20 flags
were right when checked against the turn, and the one seat it reads did not want its note, so `install.ps1` marks it and its same-turn note
(`second-reader-note.js`) `Excluded`: no run registers them. Their files are still copied.

**To turn it off:** on a machine that registered it before, remove the `second-reader.js` entry from `%USERPROFILE%\.claude\settings.json` (under
`hooks` → `PreToolUse`, matcher `mcp__consonance__call_librarian|mcp__consonance__call_chair`) and the `second-reader-note.js` entry (under
`PostToolUse`, matcher `mcp__consonance__call_chair`). `install.ps1` never removes a registration; its `-Check` names a live one EXCLUDED BUT LIVE.
**To turn it back on:** delete `Excluded = '...'` from both lines in `$register` and run
`install.ps1 -Only second-reader.js,second-reader-worker.js,second-reader-note.js`. When `~/.consonance.json` sets no `data_dir`, it uses the
default Data folder, `%USERPROFILE%\.consonance`, as the app does.

## Built and not installed: the claim check

This one is not counted among them because it does not run in a new room. Its refusal points here, so here is what it is.

**What.** `consonance/hooks/claim-check.js` reads what a seat is about to send (a reply to you, a ring or dispatch, a write into
`exo_memory/`) and refuses a claim about state or a figure when nothing in the same turn could have shown it wrong. It asks only
whether the turn *could* have known, never whether the claim is true.

**Where it stands.** `install.ps1` neither copies nor registers it: it is on that script's list of hooks declared unmanaged
("installable, deliberately not installed"), so it never fires until someone installs and wires it. Even then
it acts only when `%USERPROFILE%\.consonance.json` sets `"claim_check": true` (refuses) or `"shadow"` (logs what it would refuse,
refuses nothing); anything else, or no key, is off.

**A refusal looks like:** `CLAIM CHECK: 1 claim(s) in this message have nothing in THIS turn that could have shown them wrong. …`.
It refuses once per turn and place; a second send goes through.

**How to answer it:** run or open the thing that shows the claim, in a message before this one; or drop the claim; or put it on a
line starting `inferred:` and name where it would be checked.

## The heavy-run lock

**Memory.** A slot counts runs, not what they hold. `heavy.free_gb` in `~/.consonance.json` is the memory that must stay free on this machine, and
`--gb <n>` says what a run takes, all its workers together. The run waits in its slot until both are there, and after 10 minutes gives the slot
back and ends with exit 4. With neither set nothing is asked.

Not a hook either: the suite runner and the mutant harnesses take it themselves, and so can any run you wrap in
`require('./consonance/tools/heavy-run.js').hold({ cmd })`.

**What.** One heavy run per checkout at a time, and by default two at once on the machine (`CONSONANCE_HEAVY_SLOTS`, or `heavy.slots` in this
machine's `~/.consonance.json`, 1 to 8; with 1, every run waits for every other and `--short` has no lane). A second
heavy run in the same checkout **waits**, says whom it waits on (`heavy-run: waiting on <seat> pid <pid> (<cmd>, since <t>)`), and
after 90 minutes **stops** with the holder's details (exit 3) and a line on the board. A heavy run also **refuses to start** when a drive it writes to has
under 20 GB free (exit 4).

**Why.** Two suites in one checkout read each other's half-written files, so neither result means anything; and a full disk fails
every seat's writes, not only the run's.

**A refusal looks like:** `heavy-run: refusing to start: <drive> has 12.3 GB free, under the 20 GB floor; …`.

**How to answer it:** free space on that drive (`node consonance/tools/janitor.js` lists what it would remove or move, and does nothing
without `--apply`), or, for a wait, let the holder finish or ask that seat.

**To change it:** `CONSONANCE_HEAVY_WAIT_MS` sets the wait. The disk floor is `DISK_REFUSE_BYTES` in `consonance/tools/heavy-run.js`;
there is no switch for it.

### The line, and what a run says of itself (D923)

    node consonance/tools/heavy-run.js --run --on <checkout> --priority belownormal --cmd "<what>" -- <program> [args...]

- **First come, first served.** A free slot goes to the first in line that can use it. `--status` shows the line.
- **`--on <checkout>`** says which checkout the run works on (again for a second one; `--on none`: it touches none), `--reads <checkout>`
  one it only reads. Two runs in one checkout wait for each other, unless both only read. In different checkouts they do not, wherever
  they were started. From node: `hold({ cmd, on: [..], reads: [..] })`. **Say it always:** a run that does not is judged by the folder it was
  started in and the paths it was given, and if neither is a checkout it waits for every other run that did not say.
- **`--short`**, with `--on` or `--reads`: a lane of its own beside the two slots, for a run that is over in 90 seconds. One that is not is
  ended with all it started (exit 5).
- **`--first`**: a build or a landing, before all that wait. The lander's word only; from another seat it is refused.
- **A timing (`--exclusive`) stops nobody while it waits.** Its hold goes up when nothing runs and it can start. Others pass it for 15
  minutes; after that those who came later stand behind it.

**Why.** On 2026-12-26 a 4-minute timing kept everybody out for 20 minutes before it could start, a finished build lost its turn four
times, a 10-second picture waited 50 minutes behind a run in another checkout, and two runs gave up unheard.

### The log of runs (D927)

Every run leaves one line in `<data>/heavy-run.jsonl`: seat, piece, tier, what, how long it waited and ran, how it ended. The piece is found
(the node that is out to the seat), never asked for; when it is not found the run goes and the line says why.
`node consonance/tools/heavy-run.js --drift [--days N]` counts them by piece and day.

### The size of a piece (D927)

**What.** A piece that is just do it or check it has **two runs that end well**, one before the change and one after it. A third goes only with
the fault named, `--bug "<what was seen>"`; after that the queue refuses (exit 6). A plain `node --test`, `node <x>.test.js`,
`touched-tests.js` or `cargo test` from a builder is refused at the call (`consonance/hooks/test-gate.js`), unless the command carries
`BUG="<what was seen>"`.

**Free:** prove it, the lander, a timing, `--short`, a run that fell over, a piece given before the rule was first in force, and a piece that
cannot be found. All of them are in the log.

**Why.** The rule was said in briefs and messages and grew back four times in three days. It is held where the run starts now.

**How to answer it:** hand on what you have, or name the fault you saw. A bench that takes the queue itself has no `--bug`: put `BUG="…"` before it.

**To change it:** `LOOKS` in `consonance/tools/heavy-run-log.js`. `CONSONANCE_RUN_SIZE=off` turns both off.

### The exclusive hold (D663)

**What.** A run that needs the machine quiet takes the **exclusive hold**: `hold({ cmd, exclusive: true })`, or from a shell:

    node consonance/tools/heavy-run.js --run --exclusive --cmd "<what>" -- <program> [args...]

- **The hold file.** It writes `<data>/heavy-run.hold`.
- **It waits for the machine to empty,** in the line, with no hold up: until every slot is free of other runs, in any checkout and from any seat.
- **Then it writes the hold and runs.** Every other heavy run waits for as long as the hold stands, and says once:
  `heavy-run: waiting on an exclusive hold by <seat> pid <pid> (<cmd>, since <t>)`. The 90-minute wait and its exit 3 apply as for
  the lock.
- **Its own children pass.** They carry its token.
- **A dead holder's hold is taken over** by the lock's own rules.
- **A hold older than 90 minutes is ignored,** with a loud `heavy-run: IGNORING the exclusive hold by …` line, so a forgotten hold
  never parks the room.

**Why.** A hold relayed in words cannot bind: it waits in a busy pane's inbox. On 2026-11-11, C's slot-2 work ran in P's quiet
landing window 14 minutes before the word reached it. A file every runner reads binds at once.

**The rule that goes with it:**
- **Take the exclusive hold for** a timing session and a landing's quiet window, and mark a timing session with `--timing` as well
  (D678 N1, below).
- **Run these through heavy-run too:** Blender bakes and any game run over 10 seconds (the ordinary lock, `--run` without
  `--exclusive`, or `hold({ cmd })` in a node wrapper). A run that never takes heavy-run is not stopped by the hold; A's Blender runs
  and the short `dz-world` runs did not, which is how unlocked load reached P's window.
- **Not in scope:** a process watcher.

### Who holds what: `--status` (D675)

**What.** `node consonance/tools/heavy-run.js --status` prints the holder of the exclusive hold and of each slot (seat, pid, command,
since), judged by the same rules `--run` applies: a dead holder, a young lock's second witness, a reused pid, a hold past 90 minutes,
the caller's own hold. It reads only: it takes no slot, moves or writes no file and posts nothing. **It exits 1 while an exclusive
hold stands, or while a live slot of another run is marked a timing session,** and prints a `GATE: exit 1 — …` line saying which; 0
otherwise (slots may still be held); 2 when it cannot read the data dir.

**A timing session says it is one (D678 N1, pane O, 2026-11-27).** `--run --timing`, or `hold({ cmd, timing: true })` from node,
writes `"timing": true` into the run's slot lock, and `--status` shows it on that slot's line (`— a timing session (--timing)`). The
`--cmd` label is **never read** for this, whatever it says. Until 11-27 the label was read: "timing" counted unless it followed "not a",
and "(read, not timing)" closed this gate on every seat for six minutes (`exo_memory/handback/p-d678-ripple-read-E_2026-11-27.md` §9). A
phrase rule's list of negations is always one behind, so the label is now prose only. A run whose label mentions timing without
`--timing` is told so on stderr when it starts. A timing session also takes `--exclusive`; the two are separate flags. The rule and what
broke under it: `exo_memory/handback/p-d678-heavyrun-stalls-O_2026-11-27.md`.

**Run it before any run, light or heavy, as its own command, and read what it prints. Start the run as a separate command, and run
nothing while it exits 1:**

    node consonance/tools/heavy-run.js --status

**Never chained with the run (L's ruling (2), 2026-12-14).** On 2026-12-14 a status read chained with an install let the install run
inside another seat's timing hold, which was seen only after the install had run (`exo_memory/handback/p-l365-land-P_2026-12-14.md` §11).

**Why.** On 2026-11-13 and 11-14 five runs went beside another seat's exclusive hold, each after the three files were read by hand
and one was missed. The case a by-hand read misses is a hold file with no lock file; it is the status's first row.

**To change it:** `HOLD_MAX_MS` in `consonance/tools/heavy-run.js`. A hold whose run is over can be removed by hand; the IGNORING line and
the wait's exit-3 message name its file.

### Running a script under the lock (D675)

**What.** `--run` starts a `.cmd` or `.bat` itself: `cmd.exe` from an argument list, `/d /s /c ""<path>" <args>"`, with no shell between.
`--priority belownormal` (or `idle`) is set on heavy-run's own process before anything starts, so everything the script starts inherits
it; any other value is refused with exit 2, because a child keeps only those two classes of its creator (CreateProcessW,
`dwCreationFlags`). An argument or a script path carrying a cmd metacharacter (`& | < > ^ % "`) is refused with exit 2 and never
quoted around. The script's own exit code is the run's.

**The one line to run a script under the lock:**

    node consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <file.cmd> [args]

Add `--exclusive` for a landing's quiet window, and `--exclusive --timing` for a timing session.

**`cmd C:/` is refused (D678 N1).** Typed from Git Bash, `-- cmd /c <file>` reaches node as `cmd C:/ <file>`: cmd.exe with no `/c`, an
interactive shell that waits on its input and holds the slot until someone stops it (three times,
`exo_memory/loop/stall_trace_lockbn_cmd_c_mangled_2026-11-12.md`). `--run` refuses cmd or cmd.exe given a bare drive (`C:/`, `C:\`,
`C:`) before its first `/c` or `/k`, with exit 2, before any slot is waited on, and says what to type instead: the script given to
`--run` itself, `cmd //c …`, or `MSYS_NO_PATHCONV=1`. A drive after the switch is the command's own argument and passes.

**What it cannot remove.** Git Bash rewrites an argument that begins with a slash into a path before node sees it, so a script's own
switches go as words or with a dash, never `/x`. And a broken `start` or `cmd /c` line *inside* a script is not caught here; the guard
(the IDLE HOLDER line) stays the net.

**Why.** Three times (11-12 B, 6 minutes; 11-13 E, 40 minutes; 11-14 E, 50 minutes) a hand-made launch line left an idle shell holding
the lock (`exo_memory/loop/stall_trace_lockbn_cmd_c_mangled_2026-11-12.md`).

### A pause, held as the exclusive hold (D675)

**What.** `node consonance/tools/heavy-run.js --pause --cmd "<why>" [--minutes N]` starts a detached, hidden holder that takes the
exclusive hold by the lock's own path and holds no slot: runs already in a slot finish, and every new run waits. The hold record carries
`pause: true` and `max_ms`, honoured instead of the 90-minute maximum (default 180 minutes, at most 720). `--status` exits 1 and says
when the pause ends. `node consonance/tools/heavy-run.js --resume` removes a pause and nothing else (a timing session's or a landing's
hold is refused, exit 2), and its holder exits. A dead pause holder is stale like any holder, so a pause never outlives it.

**Why.** On 2026-11-14 a pause sent by message at 13:22 sat queued across a pane's compaction, and that pane built and ran a test at 13:27
while he played. It had asked the lock first; a pause written as the hold would have stopped it there.

### Waiting for his game (D675)

**What.** `node consonance/tools/heavy-run.js --wait-game [--max-minutes N]` reads the process list every 30 s and waits while a game of
his runs; it exits 0 when none runs, 3 at its maximum (default 240 minutes), and 2 when the list cannot be read. It only reads and never
closes anything. A game of his: `StarCitizen` and `acs` whatever their window; `dz-world`, `dz-gym` and `dz-view` only with a visible
window (the panes' offscreen runs have none); anything under `steamapps\common` with a visible window; and the names in the heavy
profile's `games` field (`~/.consonance.json`, or `CONSONANCE_HEAVY_GAMES`). The RSI Launcher and Steam itself match none of these.

**His game never pauses a run (D757).** Tests, builds and installs go on while he plays; a heavy one, or one over two minutes, runs
at BelowNormal through `--run --priority belownormal` (above). Before a run, read the lock status alone, as its own command:

    node consonance/tools/heavy-run.js --status

While a lock names a timing session, run nothing: no test, no build, no browser. Never close a process of his.

**Timing waits; nothing else does.** Take no timing figure while his game or his hub runs. `--wait-game` is for a timing session only:
run it before one, as its own command. His hub (the t180 track builder) is in each machine's heavy profile `games` field, so
`--wait-game` waits while it is open, by name, whatever the window (D's was set in L370; L's is owed,
`exo_memory/handback/p-l370-core-A_2026-12-14.md`).

**Install only when `tasklist` shows no hub.** Read the process list for `t180-track-builder` before an install; while it is open,
wait for it to close. His game does not hold an install.

**Why.** On 2026-11-14 three panes each wrote their own wait, and none saw Star Citizen: so the wait is one tool. On 2026-12-21 the
order to wait before every run held a full check for an hour while he played, against the standing ruling that work goes on while he
plays: so the wait now guards timing figures only.

## The baton: whose turn it is, and the fan-out

**What.** Two of the loop's verbs are refused out of turn, by the app.
- A lap is open on the ledger (`lap.jsonl`, written by `consonance/tools/lap-row.js`), and its newest row names a **holder**, a station: `chair`, `panes`, `librarian`, `none` or `fanout`.
- `chair_inject` needs the chair to hold the lap it serves. The lander's `call_librarian` needs the panes.
- The refusal is `refused: OUT OF TURN …`, posted to the board.
- Since D749 the chair's own dispatch on an **open** lap another station holds is not refused: the app writes the retake row the chair
  used to write by hand (`gate: retake`, holder `chair`), delivers, posts the retake to the board, and then hands the lap back to the
  station it took it from (`gate: rung`). If the retake row cannot be written, nothing is delivered and the refusal names the
  `lap-row.js` command. If the debt, seal or NEXT-trailer gate refuses the dispatch after the retake, the lap is handed back the
  same way before the refusal returns, and no retake line goes to the board (the refusal's own line still does). A lap open with
  no holder is retaken but has no one to go back to, so it stays the chair's. A dispatch that names no open lap is refused as
  before, and no other station's ring is ever retaken.
- `call_chair` has no turn, and is the librarian's. A builder's `call_chair` or `call_librarian` is refused with "use hand_on"; its pointer is kept on the board.
- A second refusal, the **debt gate**, stops the chair dispatching while a pane's hand-back has been refused since the baton last moved. Nothing more renders into a room where someone who finished cannot speak.

**The fan-out (`fanout`, L368).** One lap dispatched to several builders at once is written `--holder fanout --to B,C,…`.
- It is held by the chair **and** the panes: every `chair_inject` for it passes, the lander's `call_librarian` passes, and the debt gate does not fire on it.
- The builders hand back by file with `hand_on`; the graph delivers what comes next (see "The hand-back's lines and its tree" below).
- The round below is the older way, from when a builder could ring. The code is still there and no builder's ring reaches it: a hand-back ring (a
  pointer to a `handback/….md`) from a builder the row names is **collected, not delivered**:
  - the builder is told `collected, not delivered: k of N …`;
  - the hand-back is kept in `<data>/fanout-collect.jsonl`;
  - the board gets `call_chair <letter> -> COLLECTED`.
- When the last of the N is in, the chair is rung once, with all N pointers.
- These are delivered at once, as before:
  - a question;
  - a builder the row does not name;
  - a fanout row with no `--to`;
  - a ring after the round was released;
  - any ring whose collect file cannot be written.
- Only the lander's ring carries a `BASE:` line (section 7).

**Why.** One lap, the whole machine: the chair plans once, the builders build at once, and the chair takes one turn for the round, not one per builder. Without `fanout` the chair would have to move the baton between every dispatch and every hand-back.

**How to answer it:**
- An OUT OF TURN refusal names the lap and its holder. Move the baton with the `lap-row.js` command it prints, or wait for the loop.
- A builder told `collected` owes nothing more on that round.
- The pulse line shows the round as `fanout k of N collected (owing …)`.

**To turn it off:** there is nothing to turn off; it is part of the app (`consonance/src-tauri/src/lap_holders.rs`, `mcp.rs`, and `delivery.rs` `fanout_collect_at`). A lap not written with `--holder fanout` keeps the old one-holder rule.

## The app's delivery refusal

**What.** When a message is sent to a seat whose terminal has exited and is not being reopened, the app writes it nowhere. It sends
the sender a note that begins `[delivery, from the app — not the keeper] REFUSED: your message to … was not delivered.`, names the
exit, and quotes the message, and the board gets a `REFUSED NOT DELIVERED` row.

**The label.** A line that begins `[… — not the keeper]` (this note, or the chair's keep-warm pings) was written by the program or a
seat, not typed by the person at the keyboard. In these labels "the keeper" is the program's fixed word for that person.

**How to answer it:** reopen the seat (↻ on its pane) and send the message again. A running seat is never refused this way.

**To turn it off:** there is nothing to turn off; it is part of the app (`consonance/src-tauri/src/pane_exit.rs`).

## The digest at ring

**What.** `call_librarian` hashes the hand-back its ring points at, and never carries a digest the ring supplies. The pointer may be a
repo-relative path, read in the checkout (the committed blob first, D732) and then in the checkout's own worktrees (`git worktree list`),
or the absolute `X:/…` path where the seat wrote it, inside the checkout or one of those worktrees. "Inside" is decided on the resolved
path, so a junction that leads out of a worktree does not count. Since D749: until then the gate read the shared checkout alone, and 67 of
its 68 "no readable file" refusals were files that sat in a worktree and landed later.
- A pointer naming no file anywhere, a file outside the checkout and every worktree, a second colon after the drive, or `..` is refused
  with its path, and the attempt is posted to the board.
- The same path holding different files in two worktrees is delivered with `NO digest at ring` and the worktrees named, because the text
  cannot say which was meant. A git that cannot answer is delivered marked, never refused.
- **Two committed copies: the newer one is hashed.** When the path is committed at `origin/main` and at the checkout's `HEAD` and the
  two files differ, the ring hashes the newer: the copy in whichever of the two contains the other (a checkout ahead of origin holds
  the later file; one that has not pulled holds the earlier), and on lines that have split, the one committed later. The line says
  which: `committed at HEAD, the newer of two copies (origin/main holds an older one)`. Until 2026-12-22 `origin/main` won outright,
  so a checkout ahead of origin had its older pushed copy certified. A strictly later commit of the path on the branch one of the
  checkout's worktrees stands on (in neither `origin/main` nor `HEAD` yet) wins over both, and the line names the commit; a
  branch no worktree is on, a stash and a remote branch are never read, and a tie stays with the published copy. When origin could not be fetched and
  the copy comes from `origin/main`, the line says the ref is the cached one. An uncommitted copy never outranks a committed
  one: point at it by its absolute path.

**How to answer it:** write the file where the pointer says, or correct the pointer, then ring again.

**To turn it off:** there is nothing to turn off; it is part of the app (`consonance/src-tauri/src/mcp.rs`, `digest_gate`).

## The hand-back size bar — at `hand_on`

**What.** `hand_on` refuses a hand-back over 16,000 bytes, or one whose first block (line 1 up to the first `## ` heading; with none,
the whole file) has more than 15 non-blank lines. The refusal names the bar it broke: `refused (the hand-back size bar): <path>: it is
<n> bytes, over the hand-back bar of 16000 bytes (HANDBACK_BAR_BYTES)`, or `its first block … over the first-block bar of 15
(FIRST_BLOCK_LINES)`. It runs before the claim and the gates, so nothing is recorded and nothing goes down the graph. Since L395.

**Why.** A hand-back costs twice: written in the pane's context, then read whole by the next pane and Harmonia. The first block is the
summary a reader can stop at. The numbers come from 12-14..12-21's 352 hand-backs (p90 14,819 bytes; first block p90 8 lines, max 21).

**How to answer it:** cut it. Keep the summary in the first block; put detail under `## ` headings and cite it as path:line rather
than pasting it. Then hand on again.

**To turn it off:** there is no setting; it is part of the app (`consonance/src-tauri/src/graph.rs`, `handback_bar`). The two
numbers are `HANDBACK_BAR_BYTES` and `FIRST_BLOCK_LINES` there.

## The hand-back's lines and its tree — at `hand_on`

**What.** A graph's edge names the gates its hand-back must pass (`digest`, `map`, `lap`, `private`, `scope`, `verdict`; `tests` is no longer
listed: the graph-write hook refuses a graph that names it, the chair's too, since tests run once, at the landing), and
`hand_on` runs them on **the file that was handed on**: a worktree's file where the pane wrote it, never a file of the same name in
the room's checkout. **Any red comes back to the pane,** with each red named: nothing is recorded, the pane stays awake, mends it and
hands on again, as often as it takes. Only a hand-back whose own verdict line says `RED` or `HOLD` is recorded as a red. Three things it refuses, each with the line to fix:

- **No `BRIEF:` line.** A green hand-back says whether the packet held against the files, on a line of its own: `BRIEF: held`, or
  `BRIEF: wrong: <what the packet said, and the path that shows it>`. Missing, or in neither form, it comes back to the pane,
  like a missing `VERDICT:` line, and the pane adds the line and hands on again. A `VERDICT: HOLD` or `RED` takes the red route whatever the brief line says.
- **A file never added to git.** `map`, `scope` and `tests` are red when the checkout holds a file, anywhere in its tree, that is untracked and
  not ignored, and name it (`… holds 2 file(s) never added to git, so the commit handed on does not carry them: …`). These gates read
  the committed diff and run the tests in the tree, so a forgotten `git add` used to pass all three. A file git ignores does not count.
- **A file handed on that cannot be read** is red on every gate; a copy in the room is not read instead.

A quoted line of code that holds the verdict type's own path, such as `Verdict::Hold => …` or `verdict: Verdict::Pass,`, is not read
as a verdict line. A line under that word that states green, hold or red as a word of its own, or names no such path, still is.

**How to answer it:** add the line the refusal gives and `hand_on` again. Before any hand-on, add and commit every file you made
(or remove it), and hand on the absolute path where the hand-back was written.

**To turn it off:** there is no setting; it is part of the app (`consonance/src-tauri/src/graph_gates.rs`). A graph's author
chooses which gates an edge lists.

## The graph-write hook — a pane writing a registered graph

**What.** A `PreToolUse` hook (`consonance/hooks/graph-write-gate.js`) refuses a pane's write to a lap graph the chair has registered.

**The panes that rest.** `reserve_panes` in `~/.consonance.json` lists pane letters that get a piece only when the keeper asks for them. A
registration (`register_graph`) that gives one a piece is refused, unless that piece's packet has a line
`RESERVE: <YYYY-MM-DD> "<his words>"`. No such setting: no pane rests.
A file tool is refused by path. A shell command naming a registered graph (or a glob that can match one) is refused when one of its
clauses writes one: a redirect's file; tee, touch, `sed -i`, `perl -i` and the PowerShell content cmdlets' files; cp's destination; what
rm, mv, del and Remove-Item take; the paths of git checkout, restore, rm, mv, merge-file and clean; `bash -c` and here-documents fed
to a shell; an inline interpreter's write call whose file names the graph. A write whose file cannot be read from the words (xargs,
`find -exec`, `$(…)`, an unset variable) is refused too. Since D749 a read passes, `node -e` and `python -c` included, and so does a
mention: until then 42 refusals to 12-20 were all reads.
It also refuses anyone, the chair included, a graph whose text lists the `tests` gate: take it out of `gates` and `land_gates`.

**What it does not see.** It reads words, and leans to passing what it cannot show is a write: a script file's code (`node fix.js`), a
write path built at run time, a tree-wide git verb with no path (stash, `reset --hard`, pull), a write through `eval`, `cmd /c` or
`Invoke-Expression`, and write calls it does not parse (Python `open(p, mode='w')`, `os.open`, an aliased `Path`, a destructured
`writeFileSync`). The first belt still holds for all of these: `hand_on` refuses a registered graph whose file CHANGED since it was
registered (`graph.rs`).

**How to answer it:** read a graph with the Read tool, `cat`, `git show` or `node -e`. If the graph is wrong for your node, say so in
your hand-back; the chair rewrites it and registers it again.

**To turn it off:** remove the `graph-write-gate.js` entry from `%USERPROFILE%\.claude\settings.json` (under `hooks` → `PreToolUse`).

## The address gate: the account's address stays out of commands

**What.** A `PreToolUse` hook (`consonance/hooks/address-gate.js`) refuses a Bash, PowerShell or Monitor command that carries the
address of the account signed in on this machine. A command lands in transcripts, logs and process lists, and often goes on to an
outside service. The address is read from Claude Code's own account file each time and is written nowhere: not in the refusal, not in
`<data>/address-gate.jsonl`, not in the repository.

**It fails closed.** When the account file cannot be read, or one of two is there and cannot be read (D774), a command holding any mail address is refused, except `git@` and
`noreply@` ones. A command with no address in it passes.

**How to answer it:** leave the address out. A tool that needs it should read it from its own settings. If a command truly has to
carry it, the person whose address it is runs it.

**What it does not see:** an address inside a file the command reads, or one a script puts together as it runs.

**To turn it off:** remove the `address-gate.js` entry from `%USERPROFILE%\.claude\settings.json` (under `hooks` → `PreToolUse`).

## The leads lock: a builder looks before it hears our guesses

**What.** A `PreToolUse` hook (`consonance/hooks/leads-lock.js`) refuses a lettered pane its lap's leads file
(`exo_memory/loop/leads_<lap>_<node>_<date>.md`) until the pane's own read is on disk in any checkout. Read, Grep, Bash and PowerShell.
A search that would print its lines is refused with the flag that leaves it out. A helper is never let in while the piece is open. The
chair, the librarian, Harmonia and the Third Place are never refused. It fails open, with a row in `<data>/leads-lock.jsonl`.

**How to answer it:** look at the files your packet names, write a few lines to the path the refusal gives (what is there, what you
would do, what could break), and commit it. The file opens as soon as your read is on disk.

**What it does not see:** a script file that opens the leads, `git show <commit>`, `git log -p` with no path, a path built at run time.

**To turn it off:** remove the `leads-lock.js` entry from `%USERPROFILE%\.claude\settings.json` (under `hooks` → `PreToolUse`).

## The packet gate

What an order states before it goes out.

**What.** A packet is the file an order is written in (`exo_memory/loop/packet_*.md`). `tier-gate.js` reads one whole when it is
written or edited (Write, Edit, MultiEdit) and when a `git commit` carries it, and **refuses** it when:

- it has no `TIER:` line in its first 15 lines, or carries checks its tier does not allow (*just do it*: no check set, picture
  round, mutants, full suite or wait on a review; *check it*: since 2026-12-25 no line that orders a test run or names a test file, but for a bug found);
- it is a release and has no `REVIEW:` line (the read of the diffs since the last one);
- a lower tier touches a prove-it area (export, core, a saved-track format, install, push, release, credentials, a hook or gate),
  unless a section headed "Amended" says why with a `TOUCHES:` line;
- it names no lap that is open (`LAP:`), or carries no `SPLIT:` line;
- **its "prove it" does not name what it touches**, or **it orders a second landing for its lap**;
- **its READ FIRST list names no research**. These three are below.

The same hook reads a write of the lap ledger, `exo_memory/loop/LAP.md`: see "The ledger's own write", below.

**Prove it names what it touches.** The line is

    TIER: prove it (<what it touches>) — seen at once: yes/no; cheap to undo: yes/no

and what it touches is from this list: **export, geometry, stored data, deletes, install, push, release, credentials, concurrency,
gate**. An article, a plural, and several names joined by a comma, `and`, `or`, `;`, `&`, `+` or `/` are read; a hook is read as a
gate. Without a name from the list the packet is refused, whatever its two answers say. **A packet that cannot name one is
*check it***, so *check it* may carry a "no" in its answers; *just do it* may not. Removing code is not on the list, and deletes
are deletes of data. Why: "do simple things simply" had been written down five times and had not held, because a "no" in either
answer let any packet through as *prove it*.

- **A title that names one has named it.** *Check it* with a "no" is refused when the packet's title (its first `# ` heading) says
  geometry, stored data, a delete or concurrency: under-tiering has no path to read for those four, so the title's own word is
  what the gate has. The refusal gives the line that passes, `TIER: prove it (<that name>) — …`, and so does the refusal of an
  unnamed *prove it* with such a title. It reads the title only: of the eight real packets that would have passed as *check it* on
  the earlier advice, it stops one; the others name what they touch in the body, or nowhere.
- **After a miss** a section headed "Amended" may raise a packet that exists to *prove it* without a name, if it says what went
  wrong. A name the raise does give is held to the list. A new packet has had no miss: written already "Amended", its raise
  names what it touches like any other.
- The gate cannot tell whether a name is **true**. `prove it (deletes)` on a change that deletes no data passes.

**One landing per lap.** Green work waits on its branch and the lander lands once, at the lap's end. A landing packet is one named
`packet_<lap>_land<n>_…` (or `_reland<n>_`) whose title is addressed to the lander. It is refused when its lap **has already had a
landing**, which the gate reads from the packet's own tree: another landing packet with the same `LAP:` id beside it, or a landing
hand-back of that lap in `exo_memory/handback/` (`p-<lap>-land<n>-<seat>_<date>.md`, the seat one letter; a re-landing,
`…-reland<n>-…`, is read too) that is not this packet's own. It is also refused when **its other work is still
out**: it is written new into a pass that this machine's ledger shows as partly in and partly out (`<data>/graph-registry.jsonl`
and `lap.jsonl`: the graph registered last for the lap, read as the app reads it. A piece is in once it has handed on under that
registration, green or red; a piece below a red is not waited for; a graph file changed since its registration is not read). To pass, it says
who needs the landing before the lap's end:

    MID-LAP LANDING: <who> needs <what> on main, because <why>

- A landing that carries the line, and its hand-back, do not count against the lap's one. So the line can go on the early
  landing's packet, and the lap's end landing then needs none.
- A packet's own hand-back is read from its name: `packet_<lap>_land<n>_…` hands back as `p-<lap>-land<n>-<seat>`, dated on or
  after the packet. A packet that exists and whose own hand-back is in has landed, and is not judged again.
- The gate reads hand-back **names, not verdicts**: a landing that was held still counts as the lap's landing, because a verdict
  line of HOLD has been written over a landing that was pushed. Order a held landing's retry on its own packet, which is not
  judged again once its hand-back is in, or add the line.
- The packet written as a pass opens passes: nothing has handed on under that registration yet. So does one written when the
  pass is over. Only a Write of a new file is judged against the pass; an edit, and a first commit, are not.

**READ FIRST names research.** A new packet carries a READ FIRST list: a heading `## READ FIRST …` (the list runs to the next
heading of its level; a sub-heading stays inside it), or a line `READ FIRST: …` (to the next blank line). The name is read in
any case, after a list number, and as a bold line of its own, and every such list in the packet is read: one that passes is
enough. The list names the research the work rests on: a file under
`research/` other than its index, a web address, or an arXiv id. A lap with none says so, and what was searched, on one line of
the list or as two of its items (quoted words say neither, and "nothing" in the middle of a sentence is not "none found"):

    READ FIRST: no research found — searched: <where, and for what>

A packet with no list, or a list of words, maps and hand-backs only, is refused. Why: research read only by the seat that planned
a lap never reached the seats that built it. On disk, 16 packets carried a list that named none, and none of the 16 names a
research file anywhere else in its text. The gate cannot tell whether the research named is the right one, or whether the search
was made.

**The ledger's own write.** One lap is open at a time on a machine, and a second is `parallel`, written with his words. A Write
or Edit of `exo_memory/loop/LAP.md`, and a commit that carries it, is refused when it **opens a row while another row on that
machine is `open`**, or **makes a row `parallel` without the words in the row**:

    PARALLEL: "<his words>" (<YYYY-MM-DD>, <the path that records them>)

Only what the write itself opens is judged, by the file before and after: closing a row, editing an old one (its words, a
corrected id, a corrected machine), and a ledger that already held two open rows are never refused. A second row under an id
already open is a row the write opens, and so is an open row moved beside a lap it shared no machine with. The status word alone is read, so closing one lap as `landed <sha>` and opening
the next is one edit, whether or not that sha is on origin yet. Why: the reader keeps only the newest open row, so a second
`open` row shut the first lap without a word, and its orders were refused later by gates that could not say why. Replayed over
the ledger's 105 commits it refuses 13: nine second opens (eight on one machine in two days, unseen), one `parallel` with no
words quoted, and three `parallel` rows that quote his words without the date and path.

**What it cannot know, and allows.** A landing ordered by a message, by a section inside a lap packet, or by a landed packet used
again, writes no landing packet and is not seen. A pass on the other machine is not in this machine's ledger. A second pass
opened under a new lap id is a new lap to it.

**A refusal looks like:** `tier gate (D688): packet_….md is refused. It says prove it, and names nothing it touches from the list of what
prove it is for: export, geometry, … Either write it as check it: … or, if it does touch one of those, name what it touches: …`,
or `landing gate: packet_…_land2_….md is refused. L400 has already had a landing (packet_l400_land_….md). One landing per lap, at
its end: … MID-LAP LANDING: <who> needs <what> on main, because <why>`.

**How to answer it:** write the line the refusal gives. It says what would stop the line it offers: a packet that touches a
prove-it area is told to name it, not to write *check it*; one that carries a harness, a full suite or a test run is told
what *check it* drops.

**Older packets.** Each rule holds from the day it landed (prove-it names, one landing and READ FIRST from 2026-12-22), by the date
in the packet's file name. A packet whose text before the write had no list that passes is not judged for READ FIRST.
A date exempts only a packet that exists: a new one is judged whatever date its name carries. At a commit, a packet not yet at
HEAD may be an older one reaching its first commit, so there the date decides alone.

**What it does not see.** The hook judges a Write, an Edit, and a commit whose packets are already staged or named on the command
line. A packet copied into place by a shell command, or written by an earlier part of the same command that commits it, reaches
the repository unread. A script that writes packets should hand each to the hook. The same holds for the ledger. `git add … && git commit` and
`git commit -a` are read.

**Fails open** on its own error. When it cannot load the room's `lap-open.js`, the lap rule and the one-landing rule are both off,
and it prints one visible line, which names the lap gate; the ledger's write is unjudged the same way, with
`LAP ledger gate off: …`. Every decision is a row in `<data>/tier-gate.jsonl`.

**To turn it off:** remove the `tier-gate.js` entry from `%USERPROFILE%\.claude\settings.json` (under `hooks` → `PreToolUse`).

## Rules that are not gates

These are written rules. Nothing refuses you for breaking them, and the census above says how often that kind of rule is followed.
They live in the seats' briefs:

- **How much checking a change gets**: the three tiers, *just do it*, *check it* and *prove it*, are in `COMMITTEE.md`, "Run what
  your packet's tier asks". That a packet states its tier, and what *prove it* may be, is gated: see "The packet gate" above.
- **The machine is the person's**: in `BUILDING.md`, "Leave the machine as you found it". Heavy runs at BelowNormal priority, and
  disk-heavy ones at low I/O priority too. Headless browsers run muted, never take focus, and are titled `zz-headless-test`. Runs end
  what they start. The landing hand-back carries the output of `node consonance/tools/leftovers.js`, and a proxy count it cannot
  vouch for reads UNCALIBRATED, never 0.
- **Seal a finished lap** (L363, `exo_memory/third_place/plan_sealed_scratch_2026-12-13.md` §8: remind first, gate only after a week
  runs clean): `seal-reminder.js`, a PostToolUse note on `call_librarian`, `call_chair` and `hand_on` (L401: only when the app says the ring was
  delivered or accepted), shows the ringing seat its open laps
  (with the dry `scratch.js seal` command) and those of its letter's folders with no LAP.json that were written in the last 24 h (with the
  `scratch.js lap` command that adopts one); older ones are the janitor's (g) list. Nothing recent and nothing open is silence. It never blocks. Each note is a row in `<data>/seal-reminder.jsonl`, the week's record that decides whether it becomes a gate.
- **Finished work goes to the archive drive by itself** (D841; only on a machine where the janitor's tasks are set up, today D, not L: this and the two
  C: lines below do nothing elsewhere): the nightly `janitor.js --apply` moves a seat's build folder (`<scratch>/.build/<seat>`)
  with no write for 2 days, or a lap's folder with none for 3, to `archive_dir`; never one a checkout git still knows stands in. It uses the seal above in its whole mode: every file is copied and
  compared by sha256 before the original goes. **To keep a folder where it is:** name it in your carry (`exo_memory/pinned/<letter>.md`), or
  `node consonance/tools/scratch.js hold <folder> <reason>`. **To get one back:** its place is in `<data>/janitor.jsonl` (`archived`), then
  `node consonance/tools/scratch.js unseal <where it went> <where it stood> --apply`. Under 60 GB free on the scratch drive, the same file gets a
  `low_disk` line, once a day at most.
- **A worktree only for a hand-back** (D849): `node consonance/tools/scratch.js rec <folder> <branch> <base>` makes it in the scratch root without the evidence
  folders, about 0.2 GB in place of 0.8. Its commits are whole. Evidence of your own goes in with `git add --sparse <path>`.
- **C: empties itself every night** (D849). With the scratch root in `worktrees_dirs`, a worktree there that is landed, clean, pushed, idle for a day and used by
  nobody is removed by git, never forced, its branch kept. **The first night does not run blind:** nothing under the scratch root goes, and nothing is moved,
  until `janitor.js --rehearse` has written `<data>/janitor-rehearsal.json` (what goes, where to, how much, what stays and why) and whoever read it has said
  `janitor.js --read <who>`. A heavy-run lock now records the folder its run was started in and the paths it was given, so it keeps those and nothing else; one
  that says nothing, or a timing hold, is waited for, 20 minutes at most. **Did it work?** Its line in `<data>/janitor.jsonl`: `free_gb` after each run, and
  `did_nothing` with the reason (the task's result is then 3). **To undo a night:** a worktree by `git worktree add <removed_worktree> <branch, or head where it has none>` from its line, a
  moved folder by `unseal`, as above. **To stop it at once:** delete `<data>/janitor-read.json`.
- **C: empties itself by day too** (D986). While the scratch drive has under 100 GB free, the janitor's half-hour run (`--outputs --when-due`) also takes landed
  checkouts and loose build folders, by the night's own rules. A clean checkout whose work is not in main but all of it on a remote goes after 3 idle days, its
  branch kept. Each run in `in-assetto-visits` goes by itself once its `state.json` says `done`, a junction left behind. **Nothing an open lap names goes**: a graph of
  the last 7 days of which a hand-back is not yet in the room's checkout holds every folder its orders and hand-backs name. **Where did a folder go?**
  `node consonance/tools/janitor.js --where <part of its name>`: the place, or the git command that brings a checkout back.
  **Ways back:** with `ways_back_dir` in `~/.consonance.json`, every `.before-*` build beside the app is copied there and compared, and the newest two stay
  beside the app. Before a world in the game is replaced: `node consonance/tools/janitor.js --way-back <its folder>`; it copies and takes nothing away.
  **The wake says it:** a `[disk]` line at every seat's start while that drive is under 100 GB, with the five largest folders of ours as last counted
  (`<data>/scratch-sizes.json`). These rules are new ones, so the older reading does not count: `--rehearse`, then `--read <who>`, and only then does it act.
- **The bench before the script**: `bench-cue.js`, a PostToolUse note on Write, Bash and PowerShell. A new script in a scratch folder outside every git
  worktree shows the seat that wrote it the nearest benches on the shelf (`consonance/benches/`), or that none fits and to make one. Once a folder a
  session. It never blocks. Each note, and each fault, is a row in `<data>/bench-cue.jsonl`.

## Turning a gate off, and keeping it off

Whoever keeps this room decides (to a seat, "the person you're with"). The program ships them on because the measurements above say
they work. If one fires wrongly, that is a bug report with the refusal text attached, not a reason to write around it.

**A lighter mode, one switch for four gates.** Set `"gates_mode": "light"` in `%USERPROFILE%\.consonance.json` (absent, or anything
else, is today's strict mode). In light mode the SOURCES gate (1) accepts an item that matches what actually ran or was fetched: a command
quoted with its `cd … &&`, a command named by its program and a file it touched, a search query or a URL prefix. For an item
nothing in the turn touched, or a missing or empty line, it writes a `warn` row and lets the message through. The reply slot (2), the NEXT trailer (3)
and the map gate (7) warn too instead of refusing. Each still writes its row to the same ledger: the SOURCES and reply-slot rows of a light room carry
`"mode": "light"`, and a trailer warning that strict mode would have refused says `gates_mode light`. Why: measured on this
program's own record, 4.0% of re-sends after a refusal fixed a claim, while 10.0% removed or blurred one
(`exo_memory/loop/loop_friction_measure_2026-10-09.md` in the lighthouse repository).
The hooks read the key each time they run; the trailer gate is in the app, which also reads it on each message.
The same key also lightens what the app itself puts in a seat's start (`src-tauri/src/intake.rs`). The session-start digest it once lightened is gone.

For the hook gates (1, 2, 4, 5, 6 and 8, and the hooks named by file above), removing the entry from `settings.json` turns the gate off at once. Running
`dev\shell\install.ps1` again would put it back; to keep it off, mark its line in that script's `$register` list `Excluded`, with
your reason (the script never registers an `Excluded` entry). The NEXT trailer (3) is part of the app and changes only with the code.

**Editing a hook in the repo changes nothing on its own.** Claude Code runs the copies `install.ps1` put under `%USERPROFILE%\.claude\shell\`
(most in its `hooks\` folder), not the files in your clone. After editing one, re-install it:
`powershell -ExecutionPolicy Bypass -File dev\shell\install.ps1 -Only sources-gate.js` (the file's name), or a bare run for all of them.
A hook that requires another goes with it: `-Only reply-slot.js,sources-gate.js`, never `reply-slot.js` alone (L316: beside an older sources-gate.js it
throws and fails open on every reply it would block). Since L401 `-Only <gate>.js` also brings `here.js` when it is missing; a `here.js`
that differs is left and named, and adding it to `-Only` syncs it.

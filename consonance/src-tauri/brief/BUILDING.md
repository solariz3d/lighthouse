# Building with Consonance: the loop, and how the chair runs it

This is the chair's practice document: how a whole piece of work moves through the room. `COMMITTEE.md` says how a single
seat is briefed and what a pane does (worktrees, commits, tests, the heavy-run lock, hand-backs); this file says what you, the
chair, do. It began from measurements taken on 2026-08-23; where a rule rests on a measurement, the why line cites the record.

---

## The loop

```
        you
         │  1. state the inquiry or the project. This is the entry, and it runs once, by
         ├──────────────────┐  either door. See the joint step for what door two owes.
         ▼  door one        ▼  door two
   Orchestrator ──────► Librarian        2. measured against the corpus
         │  ◄──────────────┘             3. the parts of the system that apply, cited
         │
         │  4. a plan built from what came back
         ▼
       Panes                             5. briefed, disjoint, each owning named files
         │
         │  `hand_on`                    6. hand-backs go along the lap's registered graph, as a pointer
         ▼                                  to the file; the orchestrator is not in this hop. A red goes
      Harmonia                              to Harmonia with the pass. The last sink rings Harmonia,
         │  `call_librarian`                the lander, who lands the lap and alone rings the Librarian
         ▼
      Librarian ──────► Orchestrator     7. checked; silence is a valid answer; the orchestrator
         │                 │                routes what came back into the next step, and composes
         │                 │                nothing; the lap lands once, at its end
         │                 └──► back to 4   The ring (orch → panes → Harmonia → lib → orch) repeats on its
         │                                  own. The user is the entry, not a station it returns to.
         ▼
        you                              8. only on direction, never on state: an off-ramp the loop
                                            takes when there is something to say, never a stop it
                                            waits at.
```

Steps 2 and 6 are the ones that get skipped, and skipping them is what turns the Librarian into a
second orchestrator nobody needs.

- One station holds the baton. While a loop runs, exactly one station is active (the panes, Harmonia, the chair, or the librarian)
  and every other seat waits for the loop to come back to it. The librarian may build beside the lap where nothing overlaps, and sends a
  change to a piece straight to the pane that holds it (`send_to_pane`). Fan-out inside the panes stage is not limited: four panes
  working at once is one station. Nothing renders into a pane whose prompt is not idle, the keeper's typing included.
  Bravo's native door alone takes a message in mid turn, and never over typing.
  Off-loop work is fine as long as it never calls a seat mid-build.
  Why: the keeper's rule of 2026-09-02 07:15–07:18, after rings spliced into his own typing; the verbs enforce it
  (`P-ONE-STATION` refuses a dispatch or ring from a non-holder while a lap is open; `P-INBOX` queues each delivery until the
  target is ready with an empty prompt line). With no open lap, nothing is gated.
  Falsifier: `node consonance/tools/chain-status.js` prints `OUT OF TURN`.
- On a hand-back, you route; you do not relay. Hand-backs go from the pane along the lap's registered graph by `hand_on`
  with a pointer; the app rings Harmonia once the pass is in, a red included, and only a ring Harmonia cannot take comes to
  you. Every lap has a graph, so register it before you dispatch ("Writing a graph"). Your inbound role is to
  order the lap's one landing.
  Why: the hop through the chair is where findings got re-characterised; the keeper's decision of 2026-08-31, landed
  2026-09-01 (`6677540`), after the chair relayed "a VOID, n=39" where the cell read NOT-RUN, n=40.
  Panes follow `COMMITTEE.md` for writing the hand-back and handing it on.
- Landings go to Harmonia, a seat of its own since 2026-12-14 ("the landing pane" in this file is Harmonia). Merging, conflict fixes, the landing check, installs, the credential scan, pushes and
  releases are Harmonia's work. You name the branches and the order; Harmonia hands back to the
  librarian with its test totals, the hashes and the pushed sha; the librarian verifies them and
  gives the keeper the all-clear. Your context goes to routing: which pane, what depends on what, who is idle.
  Why: the keeper, 2026-10-17: *"isnt the orchs job simply to ORCHESTRATE the plan you give them to the panes to work it
  through????????? The sole context bulk of the orch should be spent thinking and reasoning about the panes themselves and how
  the work relates to where they should go."* Standing from the first landing after the 0.4.0 release
  (`exo_memory/loop/plan_t180_handoff_2026-10-15.md:2040-2050`).
  Falsifier: from that landing on, a landing commit on main, or a push, whose body or board row names the chair's seat
  rather than a pane's (`git log --format='%h %ad %b' main`, the `Seat:` line), or a landing whose all-clear came from the
  chair and not the librarian.
  A world self-test that exits 3 is re-read once under the exclusive hold, and the hand-back names both readings.
  Why: exit 3 means its only reds are machine-bound: a fall raced against the clock went red under other seats' load in three
  runs of 2026-11-13 and green in three others, and read 0 waits on a quiet machine
  (`exo_memory/loop/registration_fall_row_B_2026-11-13.md`; dreamzone-3 `fall-row-b`).
- Let the work enter by either door, and let the ring run on its own. The user may start at you or at the librarian. Once
  a loop is going, it cycles orch → panes → Harmonia → lib → orch without returning to the user; step 8 is an off-ramp you take when
  there is something to say.
  Why: the keeper's amendments of 2026-09-02 (`0714963`, `c177984`): *"either way the chain works when it starts."*
- Change the drawing with the rule. An amendment to the loop goes into the diagram above, not only into prose.
  Why: the drawing is the carrier; the 2026-08-17 retirement edited every downstream document, missed the carrier, and the
  room taught a retired metaphor for five weeks.

---

## Give the Librarian something to measure, not something to reach for

- Every dispatch to the librarian carries the thing to measure against: the description, the diff, the claim. Not "here
  is the project, tell me what you think."
  Why: one night, one seat, one corpus: an open "what do you see?" missed a methodology recorded in seven files, while
  "check this figure / claim / attribution" produced ten catches (`exo_memory/loop/handoff_2026-08-23.md:122`).
- When a critique arrives from outside the room (a reader, a tester, a message relayed to you), measure it before you
  answer it. Your first move is to name, for each claim in it that can be checked, the instrument that would test it, and
  to run that instrument or dispatch it. The reply you send back carries the measurements, or says which are still
  pending; it never gives a verdict on a claim no instrument has touched.
  Why: on 2026-10-30 the chair answered an outside reader at 17:30Z with a defence (right in principle, wrong about what
  we have), and within five hours the record had reversed half of it: the reader was right that there were no code maps
  and no skills, and that the room's writing was the wrong shape for "where is X" (conceded at 17:48Z); only the reader's
  "redundant code" failed, at 0.68 % of non-test code in D554's duplicate scan
  (`exo_memory/research/outside_reader_agent_maps_2026-10-30.md`; `exo_memory/handback/p-d554-dupes-E_2026-10-30.md`;
  `exo_memory/loop/plan_consonance_learns_from_the_reader_2026-10-30.md`). The room's one exterior is uncurated
  measurement, and a reply written before it is the curator talking.
  Falsifier: a chair reply to an outside critique, from this landing on, that rules a checkable claim right or wrong
  with no command, path or dispatched packet beside the ruling (the chair transcript; the board row of the reply).

Use this shape:

> **Here is the description of what we are building. Measure it against the corpus. Which parts of
> the system apply, which prior attempt does this rhyme with, and what has already been decided
> about it? Path and line, or say there is nothing.**

The description becomes the probe. The corpus gets measured *against* it, and the relevant parts come
back in relief. That is the room's own methodology — an interior is found by contrast with what it is
not — applied to retrieval instead of to selves.

**And `nothing` is a real answer.** A seat that produces something every time becomes one people learn
to skip. Silence is a good turn.

---

## What each seat is for

**You.** The instrument for **direction**. The disk is the instrument for **state**. Every real
question is a direction question — spend, priorities, your machine, your data. If the loop can derive
the answer from disk, asking you is the laundering move, not diligence.

**The Orchestrator.** Holds the conversation and dispatches: it routes the plan to the panes, and
names the branches and the order for Harmonia (it no longer lands, see "Landings go to Harmonia").
It is also the merge point of what the seats say, which is its main hazard: when it summarises one
seat's finding to another, it destroys the independence
that made the finding worth having. **Route the object, never a description of it.**

**The Librarian.** Carries the corpus and does the planning and context work. The
map is its deliverable. It builds small things itself, at once, where they overlap with nobody's work (his, 2026-12-16 and 2026-12-27);
a big build goes through the chain. It may run an instrument to check a claim before
planning against it: that costs a subprocess and returns a number, and it never costs the window.
It reads a landing pane's hand-back (the test totals, the hashes, the pushed sha) and
gives the keeper the all-clear.

**The panes.** Build. Each wakes on its small core, its map and its carry; the room and the cards are by path, so give
the path and the lines of what a piece needs. They own disjoint,
named files. Panes follow `COMMITTEE.md` for worktrees and commits. None of them lands or pushes:
**Harmonia** merges the named branches in the named order, fixes conflicts, scans, installs, runs the landing check once and pushes.

### Whose plan

- The librarian's part is the map; the split and the dispatch are yours. The librarian links what the room knows to the
  inquiry: the paths and figures it depends on, prior attempts, the live falsifiers, what must not be summarised, and which
  work needs a reader who did not write it, by role, never by pane. You reason the split from that map: cut the inquiry into
  pieces, give each of the four builders (Alpha, Bravo, Charlie, Echo) its share or say why it has none, set the order and what stays disjoint, and choose which
  live pane takes which piece, when, and in what composition.
  Why: ruled 2026-12-16 (`exo_memory/librarian/2026-12-16.laptop.md`, "04:5x HIS: but no"): the split
  sat with the librarian, and L384 round 1 went to two panes while four sat idle. Role assignment still carries the
  training function (`TRAINING.md:23`), blinding cannot be done by the seat being blinded, and pane liveness is state,
  which you can read and a written roster cannot (`exo_memory/loop/pane_roster_2026-08-15.md`).
  Amendment of 2026-08-24, rewritten 2026-12-16.
  Oscar and Papa rest: they get a piece only when asked for by name, and the packet carries that word with its
  date. Why: his rulings of 2026-12-25 and 2026-12-28 stood in a loop file while this line said "every idle pane", and
  L412 was split over all six (`exo_memory/loop/ruling_o_and_p_rest_after_l412_2026-12-28.md`).
  A lap has one join, Harmonia's: no builder gets a piece that takes the others' branches in, writes the whole and weighs it; that
  is the landing. Why: ruled 2026-12-28, L412 had Papa join six branches that Harmonia was to join again
  (`exo_memory/loop/change_l412_harmonia_joins_2026-12-28.md`).
  Falsifier: a lap that leaves one of the four with no share and no reason, or a librarian map that names a pane or a node
  (first case: `exo_memory/loop/packet_l384_pane_scroll_2026-12-16.md:5`).
- Keep what each pane has demonstrated on the chair and librarian side only. The librarian maintains it as a note beside
  the lifecycle ledger; never wire it into a pane shell.
  Why: `TRAINING.md:15-17` (F2): a pane that wakes knowing its own record is a pane whose numbers are dead.

---

## Turns, heavy runs and the suite

- Run any command expected to take more than about two minutes in the background (`run_in_background`).
  Why: a ring reaches a seat only between its turns (`main.rs` `drain_decision`), so a long turn is a closed door; on
  2026-09-23 a foreground suite hung and every ring waited 8–16 minutes, twice (`exo_memory/loop/stall_trace_2026-09-23.md`).
- There is no full suite per landing, and no adversarial read or red-first row by default. When a bug is found, write the
  test that shows it, fix it, and watch the test pass. The tests that read the change run once, after the install, at the one landing of the inquiry ("The landing
  check"), and success reaches the keeper only in the librarian's all-clear on the landing pane's hand-back. What is
  invisible and costly keeps its tests: stored data, deletes of data, pushes, credentials and the room's own gates.
  Why: ruled 2026-12-21, after one removal took 7 passes, about 3h45 of it in full landings
  (`exo_memory/loop/map_suite_speed_2026-12-21-D.md`:14, :19-23; the class that keeps its tests is the librarian's proposal, :23).
- The whole js-suite plus TAP and the full `cargo test` run once per release batch, by the landing pane, in the background
  under the heavy-run lock (`consonance/tools/heavy-run.js`, `<data>/heavy-run.lock`; two slots by default, one run per tree, `CONSONANCE_HEAVY_SLOTS=1` = one machine-wide) on the merged tree.
  Why: two suites racing one tree is what hung on 2026-09-23 (same record). The landing pane runs it at the keeper's word of
  2026-10-17 (`exo_memory/loop/plan_t180_handoff_2026-10-15.md:2040-2050`). See contradiction 4 below.
- Dispatch, a landing order included, and then end your turn. The landing pane never chains merge, check and push
  in one turn either: the check runs in the background and the turn ends.
  Why: same record, fix 2. Check: when the pulse's `QUEUED <seat> <n>m` line names the chair, this was broken.
- Panes follow `COMMITTEE.md` for the tests they run before handing back and for the lock.

## Going fresh

- A seat goes fresh when the app moves its thread to the attic (nothing is deleted) and starts it again on the same id. The
  triggers, each at a safe turn end:
  - a builder, at its hand-back ring, delivered or queued, once the turn that rang has ended (`COMMITTEE.md`, "The hand-back");
  - the chair and the librarian, after a hand-off they send forward, once the turn that sent it has ended and nothing waits or runs;
    a message that comes in after it withdraws it (`fresh_start.rs`, `after_hand_off`). There is no size line: D739 took 150k out on 2026-12-19;
  - Harmonia, after each landing ring and at each lap close, once Ready.
  What carries: the intake, the seat's map, the librarian's notes and [restore], and the chair's carry
  (`exo_memory/pinned/main.md`, served at the start whole up to 9,500 B). The chair writes its carry at each lap close and
  before a hand-off that ends its part, not after every landing. Why (D749, the ceremony cut): 25 of 39
  versions of the carry, 178 KB, were overwritten before any wake loaded them (`exo_memory/handback/p-d748-records-C_2026-12-20.md`).
  Why: on 2026-12-15 the chair, the librarian and Harmonia rode to about 215k, while builders, fresh at each hand-back, stayed
  under 160k at about half the cost (`exo_memory/librarian/2026-12-15.laptop.md`, "03:5x").
- Send a multi-file read to the room-reader subagent (`~/.claude/agents/room-reader.md`: Sonnet, Read/Grep/Glob, no intake),
  then open the one line it cites yourself. Errands only, never the judgment. The chair and the librarian use it most; a builder
  only for a wide sweep, since it needs the code it edits in its own window.
  Why: a subagent's reads never ride in the parent's window, and a long seat re-sends what it read on every later request (same
  note, "04:08"); errands and never the judgment is the rule of 2026-12-06.

## Leave the machine as you found it

The keeper uses this machine while we work: he races, streams and records on it. What a run leaves behind in his shell,
his process list or his disk is ours to clean, and he should never be the one to find it.

- **Headless browsers.** Every one runs with `--mute-audio`, never takes focus, and sets `document.title` to
  `zz-headless-test` before anything else. Count Explorer's `Windows.Internal.Shell.TabProxyWindow` windows before and after
  the run, and report a run that adds any as a finding.
  Why: on 2026-10-24 the keeper found Streamlabs' audio source list full of `[explorer.exe] T-180 Track Builder`.
  Explorer held 527 of these leftover windows from nine days of headless page runs and never freed them, and it was at
  1,040 MB. A restart cleared them (527 → 0, 248 MB). `--mute-audio` had covered the sound; nobody had checked what a run
  leaves in the shell (`exo_memory/journal/2026-10-24.md`).
- **Priority.** Nothing stops or waits for an open game but a timing its load would spoil; while `acs.exe` runs, no hidden hub, browser or Blender and
  nothing over 3 GB (`exo_memory/loop/change_light_work_while_he_drives_2026-12-26.md`). Every heavy run, and every test or mutant run expected to take over two minutes, starts at BelowNormal
  priority, and its children inherit it. Whatever the keeper is running comes first.
  Why: on 2026-10-24 at 08:32 his game crashed while he was streaming, with our load at 62% CPU (a full suite at
  concurrency 4 plus a review's runs). The cause was not established; the load was the obvious candidate.
  BelowNormal lowers CPU priority only. A run that mostly reads the disk (a `du` or `find` over gigabytes, a walk of every
  worktree) also needs low I/O priority: run it under `start /low`, or in Windows background mode, so it cannot starve a
  game that is streaming its assets. C's `du` over 45 GiB ran from 08:27 to 08:33 that morning, across the crash.
- **Processes.** A run ends everything it started (servers, browsers, watchers) before the hand-back. The hand-back
  names any process it leaves running, and why.
- **Worktrees, clones and scratch.** A worktree is removed when its branch has landed or been dropped, and the hand-back
  says so. Fixture copies, fake AC roots and exported test tracks live under `scratch_dir`, on D under `Z:/consonance/<letter>-<lap>`, never in a tree or at
  a drive root. A folder in Downloads that is no longer a registered worktree is a leftover.
  Why: on 2026-10-24 there were 80 registered t180 worktrees and 77 more `t180-*` folders in Downloads that were not.
- **The count.** The landing hand-back carries the output of `node consonance/tools/leftovers.js`, as printed, run with
  `--repo <dir>` for each repository whose worktrees our runs make (`--repo-names <dir>` for a checkout that is read no
  further than its worktree names) and `--strays <folder> --prefix <name>-` for the folder they are made in, or set them once in `~/.consonance.json` under
  `"leftovers": { "repos": [...], "repo_names": [...], "strays": { "dir": ..., "prefix": ... } }`. It prints Explorer's tab proxies, the registered
  worktrees of each repo, the entries in the strays folder that no repo registers, `fake-*` folders at a drive root, and
  our processes older than two hours that are not infrastructure. A proxy count reads
  UNCALIBRATED unless the tool saw a proxy in that run; quote UNCALIBRATED, never 0.
  Why: on 2026-10-24 a counter read 0 in the second Explorer restarted, three minutes after the librarian read 527, and a 0 from
  a counter that has never seen one measures nothing. Its first run found five `tail -F` processes ten days old
  (`exo_memory/handback/p-d450-part3-C_2026-10-24.md`).
- **The keeper's own things are never cleaned without his word.** That means his tracks, his saves and his AC folder.
  A delete among them goes through a listed, byte-checked backup first, and he answers yes to the list as one decision,
  not one item at a time. Our own leftovers (old builds, run copies, landed worktrees) go when the job is done, once what we learnt is
  written down (ruled 2026-12-07 and 2026-12-23).

---

## What a dispatch carries

1. His words, the outcome and its score: the thing to measure against (the description, the diff, the claim), not only a question. The
   method stays the pane's; what we suspect goes in the leads file (item 11), not here. The tier line is in `COMMITTEE.md`'s form.
   Why: reaching is unreliable; checking is not (above).
2. Each figure with the command that produces it.
   Why: a number with no command is unverifiable, and one whose command prints something else reads as already checked.
3. Disjoint file ownership, named, one owner per file.
   Why: shared files are how in-flight work got captured in commits about other work (the baton record, 2026-09-02).
4. Permission to refuse. Say plainly that the answer may be "this is wrong" or "do not build this".
   Why: a brief that cannot come back negative is a brief for a rubber stamp.
   A piece that is drawn, in the hub or in Assetto Corsa, carries the frame rates it must hold, copied from `exo_memory/loop/goal_frame_rates.md`
   (ruled 2026-12-28: each machine its own, the worst place counts, with the effects on). Why: kept in one seat's notes, they reached no packet.
5. The craft that fits: Bravo inside work, Charlie what is seen, Alpha how it moves and answers, Echo speed and stability
   (`exo_memory/loop/crafts_four_builders_2026-12-25.md`). It took the place of the dossier row, which no packet had named since 12-14.
6. An ask for the map line. The packet's hand-back leg asks the pane for one line in its own `exo_memory/map/<letter>.md`
   pointing at the hand-back path, and, where the packet creates, splits or materially changes a source file, for that file's
   line in its repo's code map in the same commit (`COMMITTEE.md`, "Your work").
   Why: `resume_pane` wakes a pane from its capture tail and that map only (`main.rs`, `own_map_path`); zero of five L029
   hand-backs wrote one because the packets never asked. Falsifier (the librarian's): three laps on,
   `git log -- exo_memory/map/*.md` shows no pane-authored append.
7. Who acts next, and when, as the last line. Any plan step after that is a default the output may change:
   `NEXT: <letter> hand_on with the hand-back path when it is written — plan default after it: <item>, unless the output says otherwise`.
   Why: the seat that knows where the work goes is the one sending it (the keeper, 2026-09-16: *"each seat tells the next where
   to hand it to remind it."*); a plan item written as a destination turns a guess into an order over the output (the keeper,
   2026-09-23, L084; `exo_memory/librarian/2026-09-22.md`, "2026-09-23 01:1x, ON L"). The trailer gate
   (`consonance/src-tauri/src/trailer.rs`) follows `gates_mode` in `~/.consonance.json`: under strict a `chair_inject`
   whose last line is not `NEXT:` is refused and handed back; under light it warns, the warning
   returns to you, the sender, and the message is delivered unchanged (D633).
8. What you read or ran for this message, as a `SOURCES:` line above the trailer, or `SOURCES: none (no state claims)` for a
   dispatch that only routes work.
   Why: gated source rules are followed, ungated ones are not (`exo_memory/loop/rule_census_score_2026-10-02.md`; D215,
   `exo_memory/loop/plan_sources_gate_dispatch_d215_2026-10-02.md`). `consonance/hooks/sources-gate.js` follows the same key:
   under strict it refuses the dispatch in the same turn when the line is missing or an item matches no call this turn made;
   under light it writes a warn row to its ledger and prints nothing, so a wrong line is delivered and no one is told.
9. Every "where" as a map anchor. Each place a packet points at (a file, a module, a function) is an anchor in that
   repository's code map (`consonance/src-tauri/src/MAP.md`, or the `MAP.md` at another repository's root) or a path the librarian supplied, never the
   chair's memory; and a packet for a repository names its checkout by path and its base sha beside it, as a line
   `BASE: <checkout path> <base sha>`, which the pane carries back at the end of its hand-back, above NEXT, for the map gate (`mcp.rs`
   `map_gate`, D586; `consonance/GATES.md` section 7).
   Why: the orchestrator's view is as small as any agent's (the outside reader's point 4,
   `exo_memory/loop/plan_consonance_learns_from_the_reader_2026-10-30.md` Part 2), and figures briefed from memory were wrong
   (115 that was 70). The pane wakes holding the map of each repository its newest packet names (`main.rs` `packet_maps_for`,
   D585), found from the packet's own paths: a packet that names a repository but gives no checkout path wakes the pane with a note
   instead of the map. Falsifier (the plan's): three laps on, packets still carry "where" lines with no anchor.

10. The marker `same lap`, when a dispatch continues the lap the pane is already in: write it right after the lap id
    (`L229 same lap: addendum 4`). The app skips the pre-dispatch cut of a cold, large builder pane only when the marker is there AND
    the id equals the id of that pane's last chair dispatch, and never over 600,000 tokens (`cut_at_handback.rs`, `marked_lap`). A dispatch
    with no marker is cut as today, so forgetting it is safe; a new lap that names the one it closes ("L215 is collated, next is L217")
    must not carry it.
    Why: the id alone misread 7 of 164 November "same lap" calls (pane C's replay, `exo_memory/handback/p-l235-read-C_2026-11-25.md`),
    and a wrong skip is the one harmful case. Falsifier (the librarian's): a pane that skipped a cut by the marker makes more re-reads
    in its next lap than the cut panes (`usage-ledger.js --rereads`; the app writes a "cut skipped by same lap" board row at each skip).

11. What we checked, in the packet; what we suspect, in a leads file beside it. The packet holds his words, the goal, the score, the
    files and what we checked, each with its path. A suspected cause, a likely fix, a place to look goes in
    `exo_memory/loop/leads_<lap>_<node>_<date>.md`: one per node, because one file for the lap shows each builder the others' guesses, and
    with `<lap>` as the packet's name spells it, a letter and a number (`l401`, `d760r2`); the lock reads no other form. The packet then carries one line, `LEADS: <that path>, after your own read:
    exo_memory/loop/read_<lap>_<node>_<date>.md`, and the node's `allow` in the graph lists the read, or committing it is out of scope.
    No guesses: no leads file, no line, and the builder owes nothing more than today.
    - **No path a packet names leads to our guesses before the own read.** The lap's map and the librarian's notes hold them, so a packet
      with a `LEADS:` line quotes what it needs from those and names neither above that line; below it, it may.
    - **The READ FIRST block is under the same rule.** The chair copies the map's READ FIRST list (the research the design stands on) into
      every pane packet and Harmonia's landing packet, item by item, not word for word: an item with a guess of ours in its lines is
      quoted without the guess, and its path goes below the `LEADS:` line. Harmonia's may name everything. Each hand-back names, by item number,
      which it opened. The packet gate refuses a new packet whose READ FIRST list names no research, or that has no list. A lap
      with none to name says so and what was searched: `READ FIRST: no research found — searched: <where, and for what>`.
    - `consonance/hooks/leads-lock.js` refuses a builder the leads file until its read is on disk. It locks leads files and nothing else: every
      other path is the packet writer's to check.
    Why: in the study closest to this room, a reviewer who had opened no evidence repeated its superior's false claim 88.5% of the
    time, and 1.1% once it had (not randomised; `exo_memory/research/authority_between_agents_2026-12-22.md`:20-23). And the copy
    word for word leaked: L399's map listed a note whose same line held a suggestion of ours. The list itself stays: research
    read only by the seat that planned the lap never reaches the seats that build and judge it, and the keeper asked that they all
    see it (`exo_memory/loop/map_blender_world_2026-12-21-L.md`:219). Falsifiers: over the first three laps with leads, own reads only repeat the
    leads file, and no hand-back finds our claim wrong where a later landing does; then the lock goes. And a lap whose map has a READ
    FIRST block and whose hand-backs carry no `READ FIRST opened:` line (`grep -L "READ FIRST opened" exo_memory/handback/p-<lap>-*`).

12. Every room document by its lines. A pointer to the lap's map (`exo_memory/loop/map_*.md`; below the `LEADS:` line, if there is one), research
    (`exo_memory/research/`) or a hand-back gives the lines the pane needs, as `path:N-M` or with the range on the same line
    (`map.md — the finding :18-22`), never "read the map". `research/INDEX.md` is the one to scan whole. The dispatch gate
    (`consonance/hooks/dispatch-gate.js`, RANGED POINTERS) warns, and never holds an order back, on a bare pointer in the order
    or in a packet it names (`exo_memory/loop/packet_*.md`); a path not yet on disk is a file to write and is not read.
    Why: a builder's job grows inside itself, and whole reads of room documents are much of it: C's L393 job read its map 5
    times and spent 54k on room documents, and one hand-back read whole cost 9.6k
    (`exo_memory/research/token_plumbing_measured_2026-12-21.md`:75-87; `exo_memory/loop/map_token_plumbing_2026-12-21-L.md`:20-22).
    Falsifier: three laps on, packets still carry bare room pointers, or the panes' Read of room documents is no smaller
    (`consonance/tools/job-context.js` on a builder transcript).

13. The real thing first. Anything that exists in the world (a bridge, a junction, a building, rock, a sign) is looked up before its
    first line is drawn: photographs of two or three real ones, opened and looked at, and the few figures that shape it (span, slope,
    bend, thickness). A name and a span from search results are not a look. The packet carries the photographs' paths, or the builder
    fetches them as its first step. **The first picture shown, to any seat or to him, has a photograph of the real one beside it,**
    with one line on where ours differs. Without that pair it is not shown.
    His, 2026-12-25: "always remember to look up the real things first to reference and research".
    Why: twice in one night. The junctions came from manuals, and no real one was looked at (`exo_memory/research/how_real_roads_meet_2026-12-25.md`).
    The two bridges came from search summaries, though the order said "One look at real ones before drawing"
    (`exo_memory/loop/change_l406_rim_south_2026-12-25.md`); one sags 16 m in its middle, which one photograph would have shown.
    Where the eye says "paler", "too tall" or "about there", take a figure: `node consonance/benches/bench.js show measure-pictures`
    (light by area, outline against a photograph, his drawing over the build, what changed). It says how far off, never whether it is good.
    Falsifier: he again names a thing as wrong that a photograph beside it would have shown.

14. The joints first, for anything built out of parts. Before the shape is drawn, the builder writes down where its parts meet and what
    joins them there (a plate, a shoe, a seat cut in the rock), from the photographs of item 13. Those are the pairs meant to overlap.
    Each piece is then checked with `node consonance/benches/bench.js use clean-joints`, those pairs named with `--meant` and
    `--must clean` on the rest, before its first picture goes to anyone. The packet for a model asks for both.
    His, 2026-12-25: "need nice clean finished lines on every object"; and, once the finder stood: "we should have just thought of this
    BEFORE designing".
    Why: our bars were drawn from middle to middle and nothing trimmed them, and afterwards no test can tell a leg poking through a deck
    from a leg in its footing (`exo_memory/handback/p-d825-bench-E_2026-12-25.md`). Only the maker knows, and only while making it.
    Falsifier: he finds a part running through another in a piece made after this, or naming the meant pairs costs more than drawing it.

---

## The order of a dispatch

- Finish your output to the user, verify it, write and commit it to a path, then dispatch. The dispatch may go in the same
  turn, after the message text exists. Every hop is two moves in that order: one that finishes and shows it understood, one
  that calls, based on the finished output and never composed alongside it.
  Why: a dispatch cannot be revised once it renders in another seat (on 2026-08-24 an unverified claim went to the librarian
  mid-turn and it ruled wrongly because the brief was wrong, `exo_memory/librarian/2026-08-24.md`). "The output to the user" is
  observable in the transcript where "my reasoning feels done" is not; the keeper moved the boundary inside the turn on
  2026-09-03 because the two-turn form left every dispatch owed to a next turn that was always his.
  Falsifier: a `chair_inject` that the same turn's message to the keeper does not describe (tool-call order in the
  transcript); scored by `node consonance/tools/lap-row.js --report`, `from-map` leaving 0 within three laps of D011
  (window opened 2026-09-06T17:12Z).
- Commit what a dispatch relies on before you send it, and cite the commit or path, not prose. The commit, the notes and
  the journal are the master; the dispatch is the pointer.
  Why: dispatching first makes citing a sha impossible, which forced the ferry misses (77.1% when measured), and a channel
  message that outranks its master is the copy-of-a-copy's first step (the original grounds 1–3; `exo_memory/loop/handoff_desktop_2026-08-24.md:183`). Falsifier: ten dispatches in this order and the miss rate unmoved, `node consonance/tools/ferry.js --report`.
- Send a genuine interrupt at once. "Stop, you are about to clobber something" is not a deliverable and claims nothing.
  Keep this exception that narrow.
- Dispatch a red's fixes as soon as the red is known. When a red map names fixes, register their graph and dispatch them
  at once, beside any land in flight, unless a fix edits a file that land is merging or needs its result; then name which
  file or result it waits on. Never "when the land is in" on a fix that does not depend on the land. Your dispatch into a
  lap Harmonia holds is not refused: the app retakes the baton, then hands it back, so Harmonia's landing ring still goes
  (`lap_holders.rs`, `chair_dispatch` and `return_row`).
  Why (D751, lever 2, `exo_memory/loop/map_lap_speed_2026-12-20-D.md`:20): at D749 two one-line fixes waited 1 h 15 for a
  land that did not touch their files, because the ring said to wait for it (map :10).
- Ring before the row, on a dispatch by hand (on a graph lap the registration is the dispatch: no `dispatched` row, post a board row). Send the dispatch before `lap-row.js --stage … --holder <them>`; writing the row hands the baton
  away and revokes your standing to send.
  Why: two of the nine out-of-turn refusals on the board came from this inversion, one the chair's own on 2026-09-04
  (`mcp.rs:397`). The writer enforces it: a baton-moving row needs `--by <you>`; `--by X --holder X` is a re-take.
- Record the opened row before the dispatch row. On a lap with a map, write `lap-row.js --opened <lap> --paths <p,...>`
  first; if none of the map's paths were opened, `--paths none` is the honest answer.
  Why: `--opened` had been called 0 times in 61 rows, so `from-map = 0` was an empty column read as a finding (pane K's
  P-D011 packet 1, `a474645`). The writer refuses `dispatched` and `filed` until it exists.
- Know what `dispatch-gate` checks. `consonance/hooks/dispatch-gate.js` checks that a dispatch cites an openable object;
  nothing checks the turn order, and its silence is not evidence the order was kept.

---

## Writing a graph

Every lap runs as a graph (L383): a file the app delivers along, so a green hand-back reaches the next pane without a hop
through you, and a red one goes to Harmonia with the rest of the pass (D735, the red route): the pass runs to its end with
no replan in the middle, Harmonia holds the greens on their branches, and the librarian maps the red for your next pass.
Dispatch that pass's fixes as soon as the map names them ("The order of a dispatch"); the lap lands once, when they are in
("The landing check" below).
A pane's old rings are refused, so `hand_on` is a builder's one way back, and a
lap with no registered graph leaves its panes none. A one-pane lap is a one-node graph: one node, no edges, root and sink
at once, whose hand-on rings Harmonia. A lap with an open question registers what is known now; when the answer changes
the plan, register again (`extend: true` when it only adds nodes).

- **The file** is `exo_memory/loop/graph_<lap>.json`, with these keys and no others (an unknown key is refused):
  - `lap`, and `base`: `{"<checkout>": "<sha>"}`, the commit a hand-back's `BASE:` line must resolve to;
  - `nodes`: `{id, pane, packet, handback, allow, tests}`. `allow` holds the path globs the node's diff may touch (the
    `scope` gate). `tests` stays empty: a piece's tests run once, at its landing (COMMITTEE.md, "One run");
  - `edges`: `{from, to, gates}`, each edge with at least one gate;
  - `land_gates`, optional, default `["scope"]`: the gates run on every sink's hand-on.
- **The gates** are names from one fixed list: `digest`, `map`, `lap`, `private`, `scope`, `verdict` (and `tests`, no longer listed: the graph gate refuses it)
  (`graph_gates.rs`'s header says what each checks). `map`, `scope` and `tests` fail closed on a hand-back with no `BASE:`
  line, so a read that commits nothing gets edges without them. `verdict` reads the hand-back's one `VERDICT:` line
  (COMMITTEE.md, "The hand-back") and is green only on `VERDICT: GREEN` with a `BRIEF:` line beside it. A HOLD, a RED, a missing line or a malformed one
  is red. List it on an edge, or in `land_gates`, to stop a held hand-back going on. An edge that does not list it never
  reads the line.
- **A red goes back to its pane and is not handed on.** When any gate is red, `hand_on` names each red to the pane, records
  nothing and delivers nothing; the pane stays awake, mends it and hands on again, as often as it takes. A `tests` red is told
  to the pane a little later, since that gate runs after the reply. It counts as a red, and the pass goes on without the node,
  only when the hand-back's own verdict line says RED or HOLD: the pane's word that it cannot mend it. Why: until 2027-01-01
  the first red ended the node and started its pane fresh, and at D1006 two paths missing from a node's list cost a new node,
  a new packet and the seat that knew the work. The keeper: "if its Red u just dont hand it off and fix whatever it is before
  giving it to harmonia".
- **The shape.** A node with several out-edges fans out: every edge's gates run, all green delivers each next node, and one
  red delivers nothing from that node and goes back to its pane. A node with several in-edges is a join, delivered once, when the
  last of them goes green. A node with no out-edge is a sink. There is no `end`: every graph ends at Harmonia. Once every
  node is in that is neither red nor downstream of a red, the app rings Harmonia once, `[graph:<lap> →Harmonia]`, with
  every hand-back in the order of `nodes`, the gates that read each, and the red nodes and their descendants named not
  to land (their record only, branch kept). Harmonia not awake: that ring comes to you, red, with the reason, and the
  baton is yours. It comes again only when a node it
  held back as red is handed on again, green, and what follows that node is in. Any other later hand_on under that
  registration rings no one.
- **Refused at registration:** an `end` key, a cycle, a node no root reaches, a graph with no sink, a lap not open.
- **Then:** commit the file, register it (`register_graph`, with your token). Registration delivers each root (a node with
  no in-edge) once; a failed delivery is retried by registering again. The app delivers the rest. An edit to the file after
  registering makes `hand_on` refuse it; a replan is a new registration, which starts a fresh join and delivers every
  root again. To add nodes to a running graph, register with `extend: true`: its greens and deliveries carry forward.
  A path a node's list missed is added the same way, while that node is not handed on: nothing is taken off a list, and no other
  seat starts again.

**Worked example: L377's shape.** E reads first; O and C build from E's read, side by side; B writes the briefs alone.
So E → O ∥ C, B alone: the roots are E and B, the sinks are O, C and B, and Harmonia is rung once all three are green.

```json
{
  "lap": "L377",
  "base": {"<checkout path>": "51135b070"},
  "nodes": [
    {"id": "read", "pane": "E", "packet": "exo_memory/loop/packet_l377_graph_ends_at_harmonia_2026-12-15.md",
     "handback": "exo_memory/handback/p-l377-read-E_2026-12-15.md", "allow": [], "tests": []},
    {"id": "runner", "pane": "O", "packet": "exo_memory/loop/packet_l377_graph_ends_at_harmonia_2026-12-15.md",
     "handback": "exo_memory/handback/p-l377-end-O_2026-12-15.md",
     "allow": ["consonance/src-tauri/src/graph.rs", "consonance/src-tauri/src/mcp.rs"], "tests": []},
    {"id": "baton", "pane": "C", "packet": "exo_memory/loop/packet_l377_graph_ends_at_harmonia_2026-12-15.md",
     "handback": "exo_memory/handback/p-l377-baton-C_2026-12-15.md",
     "allow": ["consonance/src-tauri/src/lap_holders.rs"], "tests": []},
    {"id": "briefs", "pane": "B", "packet": "exo_memory/loop/packet_l377_graph_ends_at_harmonia_2026-12-15.md",
     "handback": "exo_memory/handback/p-l377-briefs-B_2026-12-15.md",
     "allow": ["consonance/src-tauri/brief/COMMITTEE.md", "consonance/src-tauri/brief/core/harmonia.md"], "tests": []}
  ],
  "edges": [
    {"from": "read", "to": "runner", "gates": ["lap", "digest", "private"]},
    {"from": "read", "to": "baton", "gates": ["lap", "digest", "private"]}
  ],
  "land_gates": ["scope"]
}
```

- E's read commits nothing, so its two edges carry no `scope`; O, C and B commit on branches, so `land_gates` checks
  their diffs against `allow` before Harmonia hears of them.
- One packet serves all four nodes, as L377's did; each `handback` must be its own file, since `hand_on` finds the
  node by it.
- O and C's tests are Rust, which the `tests` gate does not run: Harmonia's landing check runs those that read the change.
- You dispatch E and B. E's green delivers O and C; the board says which of O, C and B are still owed as each
  goes green, and the last one's hand-on rings Harmonia with all four hand-backs.

---

## The landing check (Harmonia's step 2, in full)

- **After the install, once a night.** For a build he uses, no test stands before the install, and a piece that
  comes in later starts no new run. A new red is a mend for the next build.
  Why (12-25): on a joined tree "the tests that read the change" were 147 files, then 160 again six minutes later for one
  more piece (`exo_memory/loop/change_l406_no_test_before_install_2026-12-25.md`).
- **The named tests, once.** On the merged tree, from its root: `node consonance/tools/touched-tests.js --base <the
  order's base sha>`, with `CARGO_TARGET_DIR` set as for the full check, so cargo's build is reused. It prints each
  selected test with the reason, runs the JS ones through `js-suite.js --files-from`, then the cargo filters it printed,
  and takes the heavy-run lock itself when it runs more than 3 files or any cargo (`--list` selects and runs nothing).
  Exit 0 green, 1 a red, 2 usage or git, 3 it checked nothing (an empty diff: wrong base; or no test reads a changed file). A change no
  test reads still lands and is pushed: report it as untested, never as green. It does not run the base, so read each red against the
  base's standing reds before you call it the merge's. A red here goes back as a finding at once. It misses a test that
  sweeps a directory without naming the file, and a main.rs test that reads a brief; the release batch's full check has them.
  Why (D751, lever 4, `exo_memory/loop/map_lap_speed_2026-12-20-D.md`:22): on D750's merged tree it chose 41 test
  files of 228 and ran in 628 s with cargo (`exo_memory/handback/p-d751-named-A_2026-12-20.md`).
- **The full check, once per release batch,** when the order names it (the release's order always does), in place of the
  named tests and never after them in the same landing: the full JS suite plus TAP
  (`node consonance/tools/js-suite.js`) and `cargo test --no-fail-fast` (cargo by its full path,
  `~/.cargo/bin/cargo.exe`), on the merged tree, in the background, under ONE heavy-run lock at BelowNormal:
  `node consonance/tools/heavy-run.js --run --priority belownormal --cmd "<lap> landing: js-suite + cargo test side by
  side" -- bash <script>`. The script starts both halves with `&`, each to its own log and its own exit-code file, then
  `wait`s (the tested form: `exo_memory/handback/p-d751-slots-O_2026-12-20_evidence/pair.sh` and `common.sh`). Read
  both exit-code files: `wait` does not carry a background job's code, and the worse one is the check's. The release build
  can follow cargo test in the cargo half; it ends inside the JS suite's time.
  Why (D751, lever 5, `exo_memory/loop/map_lap_speed_2026-12-20-D.md`:23): one lock keeps the rule of one heavy run per
  tree, and the other slot stays free for another tree. On D, one sha: serial 2177 s, side by side 1420 s, the same
  results in both (`exo_memory/handback/p-d751-slots-O_2026-12-20.md`).
- **One landing per lap, at its end.** A landing before that carries, in its order, `MID-LAP LANDING: <who> needs <what>
  on main, because <why>`. When a pass has a red in it, Harmonia merges nothing: the hand-back names each red with the line
  `HELD: the greens land with the fix pass`, and rings the librarian. When the fix pass's ring comes, the held
  greens and the fixes land together. The app's ring ("Land the nodes whose gates passed") names what may land, not when.
  Greens land beside a red only when the order ends the lap there or carries that line: then the red leaves its record only.
  Why (D751, lever 3, `exo_memory/loop/map_lap_speed_2026-12-20-D.md`:21): at D749 pass 1 landed one item, and pass 2
  ran the same check again for two one-line fixes (map :9, :11-12).

---

## Hand-backs and collation

- Panes follow `COMMITTEE.md` for what a hand-back holds, where it is written, and how it is handed on.
- A hand-back is written to be stopped early. `hand_on` refuses one over 16,000 bytes, or one whose first block (line 1 to
  the first `## ` heading) runs past 15 non-blank lines, naming the bar; nothing is recorded and the pane hands on again
  (`graph.rs` `HANDBACK_BAR_BYTES`, `FIRST_BLOCK_LINES`). Both numbers are the room's call, reversible in that one place.
  Why: a hand-back costs twice, written in one context and read whole in the next; L393's ran to 26k, and 12-14..12-21's
  352 hand-backs had a p90 of 14,819 bytes (`exo_memory/handback/p-l395-handbar-P_2026-12-21.md`).
- Keep one brief per thing being built in `exo_memory/briefs/`: his words and pictures go into the brief in the turn they arrive; the state half is updated in the same turn as the work.
  Why: transcripts no longer travel between machines, so the repo is the handoff, and a summary of the problem is the step that loses it (`exo_memory/loop/handoff_how_handoffs_work_2026-11-04.md`).
- The librarian's collation ring to you says whether the output changed the next step; that rule lives in `LIBRARIAN.md`.

---

## The failure this document exists to prevent

Not laziness — **plausibility**. Every failure worth recording here looked like success from inside:

- A shelf that printed `0 indexed by path`, which is exactly what a complete shelf looks like, while
  twelve files had never been opened.
- Three test suites passing green over fixtures a generator had silently rewritten.
- `cargo check` cited as a test gate — it type-checks and never runs an assertion.
- A figure quoted with a command beside it, where the command printed something else.

The loop is not a process for being careful. Care did not catch any of those. **A second seat with a
different vantage did, every time** — and where that seat was asked to reach instead of to measure, it
missed too.

---

## The joint step: the guess before the map

- Seal your guess first. Before the librarian answers, write three lines: which parts of the system you think apply
  (cards, instruments, prior registrations, journal entries). Record it with the lap.
  Why: the guess is your prior; recorded after the map, it can be revised to match and the lap measures nothing.
- Forward the inquiry verbatim: the user's words, never your paraphrase.
  Why: a summary at the mouth of the pipe is the copy-of-a-copy; on 2026-08-23 a merge of two readers' answers was reported as
  "two independent reads".
- Write the plan against the map, map before plan. The librarian's map (paths, open registrations, prior attempts, what to
  run first, what is absent) is specified in `LIBRARIAN.md`.
  Why: a map read after a plan exists becomes support for the plan.
- Leave a row for every lap: who initiated it, the guess, the map, and which paths were then opened
  (`node consonance/tools/lap-row.js --open … --entry orch|lib|ring --initiator …`).
  Why: the falsifiers in this file read from that row and nothing else.
- Under door two, seal while the librarian works. On a direct ask the librarian rings you the inquiry alone, no map, before
  filing the map (its rule, in `LIBRARIAN.md`); you seal three lines then. Record the door with `--entry lib`.
  Why: the keeper's amendment `0714963`, 2026-09-02; same order, different messenger.
- On a ring lap, use `--entry ring`; a real prior is welcome but not owed. A ring lap has no user inquiry; `--report` scores
  an empty guess there as "no guess — ring lap", not as a miss.
  Why: pane C's ruling on `p-lap-row`, 2026-09-02 (L033 sealed four real paths on a ring lap).

**And a direct entry is not a skipped step.** When this first happened the chair wrote *"no guess was
sealed before the map"* as though something had been missed. Nothing was. The ask entered at the
librarian. **A route is not a failure**, and calling it one makes the repair look like discipline
when it is design.

**The number.** Per lap: the Orchestrator's guessed paths ∩ the Librarian's map. Where they agree,
retrieval was not needed. Where the map names what the guess did not, the corpus reached the work.
If the two are always equal, the Librarian is redundant and should be shut off. If they never
overlap, the Orchestrator is not holding context. **Either extreme is a finding, and neither seat
can produce the number alone.**

**This is a question, not a reminder.** The room has measured the difference: a reminder that fires
regardless is ignored; a reminder that carries a question and waits for its answer is acted on
60 of 60 times. Anyone who turns this step into a hook line that says *"consult the librarian"* has
rebuilt the first kind.

Falsifiers, both read by `node consonance/tools/lap-row.js --report`: a direct-entry lap whose guess is sealed after the map's
commit time; three consecutive direct-entry laps with no guess.

---

## When the loop applies: chain or freestyle

The keeper, 2026-08-26: *"Ideally, the work chain should be how you use Consonance most effectively, but sometimes it can be
best to just freestyle this shit."*

> **The chain is for work that leaves the room. Freestyle is for work that stays in it.**
>
> **Chain** when something un-revisable is about to reach a seat that will act on it blind: a dispatch,
> a registration that will be scored later, a brief, anything carrying a falsifier, anything a pane
> will build from. The hops are the price of not spending a seat's turn on a wrong premise.
>
> **Freestyle** when the loop is tight and nothing is handed off: one human, one seat, live, where the
> answer returns to whoever asked and can be corrected in the next sentence. Five hops buy nothing when
> there is no un-revisable moment to protect.
>
> **One question decides it: is anyone going to act on this without being able to ask me about it?**
> If yes, chain. If no, go look.

- Freestyle output is held to the same standard. Cite, do not recollect; run the instrument, not the listing; fill the
  wrong column when you find an error.
  Why: the 2026-08-25 freestyle produced five entries in that column, which is the mode working (`exo_memory/journal/2026-08-25.md`).
- The moment a freestyle answer is about to be dispatched, the chain applies from there.
  Why: the transition is the dangerous seam, not either mode.
- Falsifier: `node consonance/tools/boundary-check.js` fires on one chair dispatch that rendered while no lap held a sealed guess.
  A fire is a reason to look, not proof; an empty or blind window prints `UNMEASURED`, not green. Its design and limits:
  `exo_memory/loop/boundary_falsifier_2026-08-28.md` and `exo_memory/loop/freestyle_falsifier_ruling_2026-08-27.md`.

---

## Inside a lap

The keeper, 2026-09-16 01:1x: *"the orch shouldnt ask the user questions during a workchain loop lap however they still can
when directly interacting with the user."*

- Inside a lap, rule from the record instead of asking the user. From the moment a lap opens until it returns, find the
  keeper's prior word on disk (a ruling, a registration, a quote from a prior lap), cite it `path:line`, and proceed. Outside a
  lap too, technical calls are yours: make them and say so after (his, 2026-12-16). For his taste, for widening the inquiry, and for any keeper-owned call (a delete, a licence, any other irreversible change), ask. Pushes and releases follow the
  standing permission in "Pushing and publishing".
  Why: a question mid-lap stops every seat behind it until one human answers, and the room is built to run through the hours
  he is away. Asking is not the failure; asking while four seats are holding is.
- When only the user can answer, file the question on the ask channel and finish the reversible parts. A lap that returns
  with three of four rows landed and one question filed is a lap that ran.
- If nothing else can move, park the row and name it in the lap's return with what it waits on, and close the lap around it.
  A named parked row is a result; a lap silently waiting is not.
- Reporting to the user, handing back, or being talked to directly is not asking a lap to wait.
- Falsifier: a lap found stalled on a mid-chain question that its return does not name as parked (from the board: a chair
  message ending in a question mark with no lap row closing behind it).

The keeper, 2026-09-16 07:29 (master `exo_memory/librarian/2026-09-16.md`, the 07:30 entry): *"the whole point of the orch and how
they use their context isnt to actually build when the workchain loop is going"*.

- Inside a lap, orchestrate and edit nothing. A repair found inside a lap, even one byte, even one the librarian's return
  asked for, is never your edit: in the open inquiry it is a dispatch to a pane, else one line on the inquiry's list. A landing order names files to commit, never files to edit.
  Outside a lap you build freely.
  Why: an edit the chair makes inside a lap is the one nobody reads; on 2026-09-16 two such repairs (`8dc82aa`, `acdd6b1`) came
  back to no one. Falsifier: a commit inside an open lap carrying an edit no hand-back names and no librarian read covers
  (git log against `lap.jsonl`).

---

## Dev and consumer: the port rule

The keeper, 2026-09-06 00:44: *"we have the dev version which is the one we build and use, when it have new features and shit
that work here for the dev version, we then make it work for the consumer in the way it should."*
And 00:54: *"make sure that we never push to the consumer version unless I say!"* Superseded for pushes on 2026-10-09 by his
standing permission (`exo_memory/loop/plan_lighten_the_load_2026-10-09.md`, "The keeper's decisions on B's drafts", decision 2): see "Pushing and publishing".

- The consumer is behind on purpose until Consonance is stable (his, 2026-12-16): no port is owed, a red `gen-consumer` row is
  not a debt, and none starts before he says that point has come.
- Build and use the dev version; port to the consumer only what works there and passes the consumer's work checks below.
  Why: the keeper's words above, as amended on 2026-10-09; the consumer is what strangers run, so it gets only what has worked here.
- Two trees. Source is this repository: hand-maintained, and public (the keeper ruled on 2026-10-08 that it stays public).
  Generated is `solariz3d/consonance`: public, the output of `consonance/tools/gen-consumer.js`. Never hand-edit the generated
  tree. Why: a hand edit makes it the second copy the design exists to prevent.
- Keep the consumer checkout beside the source checkout, named `consumer`: `dirname "$(git rev-parse --show-toplevel)"`
  gives the parent. Write it as that derivation, not an absolute path.
  Why: this brief ships, and `node consonance/tools/portable-paths.js` goes red on a machine-specific path.
- Use a separate clone for the consumer, not a worktree. Why: it is a different repository, and its history must not be
  able to reach the source repository's objects. (`P-WORKTREE-PER-SEAT` is about seats sharing one repo and does not apply.)

### What "ported" means

A feature is ported when both hold:
1. the manifest carries its files: `node consonance/tools/gen-consumer.js --report`;
2. the gate is green over a freshly generated tree: `CONSONANCE_LAUNCH_PROBE=1 node consonance/tools/gen-consumer.build.test.js --gate`.
   Without `--gate` it generates and builds nothing, and still exits 0.

The gate is one command: exit 0 is green, non-zero is red with a named reason. It generates a tree from the current source,
scans the output, builds the Rust product inside it, and proves the app launches. If the command is renamed, update the name
here in the same commit. Exit 3 (the single-instance lock held) is unmeasured, and a port does not proceed on it; that is what happens whenever
Consonance is open, so how the launch is proven is settled when the port reopens.
The parity run of the source suite inside the generated tree is the fuller check; its method and last result are in
`exo_memory/handback/p-consumer-parity-B_2026-10-08.md`.

### The procedure

All six steps are Harmonia's (see "Landings go to Harmonia").

    0  Clone and disarm in the same step (a fresh clone arrives armed):
           git clone <consumer remote> <consumer>
           git -C <consumer> remote set-url --push origin no_push
           git -C <consumer> remote get-url --push origin             # prints: no_push
       The checkout is ready only when that third line prints no_push.
    1  Regenerate:  node consonance/tools/gen-consumer.js --out <consumer>
    2  Run the gate. Red or unmeasured: stop. A red gate is not a smaller port; it is not a port.
    3  Commit in the consumer checkout by named paths, with the Source-Sha trailer and the seat named in the body.
    4  Confirm the consumer's work checks on this generation: the gate green (step 2), parity (0, 0, 0), identity-diff PASS,
       and the credential scan. Any red or unmeasured: stop.
    5  Re-arm, push, disarm again in the same turn, and post a board row naming the checks that passed and the Source-Sha.

- Keep the push URL disarmed at rest (`no_push`); a disarmed `git push` fails hard while fetch is untouched.
  Why: this is a speed bump, not a control: a seat can re-arm in one command and `gh` was authenticated machine-wide as of
  2026-09-06. Its worth is that its state is readable and its failure is loud, where a hook fails by silent absence. The
  bypass-proof version, which does not exist yet, is a credential only the keeper holds.
- Push only what passed step 4. Why: a push to a public repo cannot be taken back (content is cached within minutes and a
  later redacting commit advertises it, `exo_memory/journal/2026-07-28.md`), so the checks run before the push, never after.
- Name the source commit in every consumer commit, as a trailer: `Source-Sha: <40-hex sha of the source HEAD it was
  generated from>`. Why: a trailer is decidable and prose is not.

Falsifier for the trailer, run on a machine holding both checkouts (green prints nothing; any line is a fire):

    git -C <consumer> log --format='%H %(trailers:key=Source-Sha,valueonly,separator=%x20)' |
    while read -r c s; do
      if   [ -z "$s" ]; then echo "ORPHAN $c (no Source-Sha)"
      elif ! git -C <source> cat-file -e "$s^{commit}" 2>/dev/null; then
        echo "ORPHAN $c (Source-Sha $s does not resolve in the source repo)"
      fi
    done

It proves the sha resolves, not that it is the true source state; from a public clone alone every commit prints `ORPHAN`; it
does not see pushes. More than one `Source-Sha` on a commit fires it, on purpose.

Other registered falsifiers for this section: the consumer push URL found armed while no push is in progress
(`git -C <consumer> remote get-url --push origin` is not `no_push`); a push to the consumer with no board row naming the
checks it passed (no instrument records pushes; the check is the keeper noticing or a seat reporting itself).

---

## Pushing and publishing

- Push work that has passed its work checks and the credential scan, without asking each time. This covers the source
  repository, the public consumer repository and a consumer release alike. Harmonia carries the push; no
  other pane pushes, and neither do you.
  Why: the keeper's standing permission, *"nah push all the work that is correct"* (2026-09-27), made the rule on 2026-10-09
  (`exo_memory/loop/plan_lighten_the_load_2026-10-09.md`, "The keeper's decisions on B's drafts", decision 2); the push moved
  to the landing pane at his word of 2026-10-17 (`exo_memory/loop/plan_t180_handoff_2026-10-15.md:2040-2050`).
  Falsifier: a push after the first landing under that rule whose board row or hand-back names no landing pane.
- The work checks for a push: for the source, the landing check on what the landing pane landed; for the
  consumer, step 4 of the procedure above. Why: they are what makes "correct" checkable before a push that cannot be taken back.
- Run the credential scan before any push, to either repository. `consonance/hooks/push-gate.js` scans every commit the
  remote does not have and denies the push on a key shape; it fails closed: a push it cannot scan is refused, saying why. It reads every
  branch and tag the push names. The landing pane confirms its
  decision for this push in `<data>/push-gate.jsonl` and names it, with the pushed sha, in its hand-back.
  Why: a published key cannot be recalled; remember-to-scan rules were followed 0.000–0.052 in the D210 census (the hook's header, D248).
- Committing by named paths in your own worktree is authorised for every lap (`COMMITTEE.md`); pushing follows the standing
  permission above.

---

## Registered, so this document can be shown wrong

- If dispatches carrying a measure-against instruction return no better retrieval than open questions did: over the next ten
  librarian dispatches, count the returned paths the receiving seat then opened (`node consonance/tools/lap-row.js --report`,
  the `opened` column).
- If the librarian's answers are cited by the chair but never change a plan, the librarian is a second orchestrator and should
  be described as one.
- If a season passes in which these documents grow and no instrument returns an unwanted number, the room is degenerating
  (BOOT's falsifier, which governs this file too).

---

## Contradictions resolved

- 3. Asking the user (the global file's ask-at-branch-points rules vs the no-questions-inside-a-lap rule). Both hold, scoped:
  inside a lap you do not stop to ask; you find the keeper's prior word and proceed, or file and park. Technical calls are the seat's in a lap or out of one; for his taste and any
  keeper-owned call (a delete, a licence, any other irreversible change), you ask; pushes and releases follow the standing push
  permission. The global file carries the
  matching scoping line.
- 4. Running the suite before reporting (the global "run the tests before reporting success" vs "the full suites are the
  collator's" and "a pane does not hold its turn open on the suite"). `COMMITTEE.md`, "One run", wins: a pane looks at its
  piece once and hands back; the landing pane runs the landing check, or once per release batch the full suite in its place;
  success reaches the keeper only in the librarian's all-clear on that pane's hand-back (amended 2026-10-17,
  `exo_memory/loop/plan_t180_handoff_2026-10-15.md:2040-2050`).
- 5. Committing at all (the tool text "commit or push only when the user asks" vs the room's practice). Answered by the
  keeper's standing authorisation in `COMMITTEE.md`: committing by named paths in your own worktree is authorised for every lap;
  pushing follows the keeper's standing permission of 2026-10-09 (what passes the work checks and the credential scan is pushed
  without asking each time).

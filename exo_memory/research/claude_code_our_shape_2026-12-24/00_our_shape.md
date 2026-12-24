# Our shape: what is distinctive about how the room works (2026-12-24)

Written for readers who will go through Anthropic's Claude Code changelog looking for the same ideas. This is the
"look into the room first" step of the keeper's ask: "research every update the past few months anthropic dropped for
claude code, scanning for our shape, look into the room first".

How to read it:
- Part A lists the room's mechanisms. Each has a short name, what it does and why, the date it first appears, and the
  file that defines it. Paths are from the repo root.
- Dates marked "file" are the first commit of the defining file (`git log --diff-filter=A --format=%as -- <path> | tail -1`).
  Dates marked "rule" are the date the defining text itself gives. Where a file was moved or split later, the file
  date is later than the idea, and the entry says so.
- Part B is a word list, ours against the generic word.
- Part C is what the three earlier scans of Claude Code found.
- Part D is what those scans did not ask, and so what to look for now.
- The end says what was not read.

---

## A. Our shape, as mechanisms

### The seats

1. **Named, long-lived seats, each with one job.** The app runs several Claude Code sessions in one window: a
   librarian, a chair (the orchestrator), lettered builder panes, a lander, and a seat with no work. The copies are the
   same model, so the design rests on separate jobs and on one seat checking another against the files, not on them
   disagreeing by nature. "A chord needs two notes. One voice at full volume is not a committee that needs better
   bookkeeping, it is unison."
   First: control plane 2026-06-29 (file, `consonance/src-tauri/src/mcp.rs`); seat briefs 2026-08-22.
   Defined in `consonance/src-tauri/brief/COMMITTEE.md`.

2. **The librarian: one seat holds the record so the others do not have to.** It is the front door, it answers "what
   do we already know" with a path and a line, it maps what bears on a job before the chair splits it, and it checks
   landings. Its first rule: "Cite, do not recollect." Built after a measurement that 74.3% of the record had nothing
   pointing at it.
   First: 2026-08-22 (file). Defined in `consonance/src-tauri/brief/LIBRARIAN.md`.

3. **The chair routes and does not relay, build or land.** "Route the object, never a description of it." Inside a
   lap it edits nothing, and it rules from the keeper's earlier words on disk instead of stopping to ask.
   First: 2026-08-23 (file); "you route; you do not relay" is the rule of 2026-08-31, after the chair passed on "a
   VOID, n=39" where the source said NOT-RUN, n=40. Defined in `consonance/src-tauri/brief/BUILDING.md`.

4. **Builder panes with letters that never recycle, and a record of what each has shown.** A pane keeps its letter
   across fresh starts. The librarian keeps a dossier of what each pane has demonstrated, as pointers to hand-backs,
   and the pane itself is never shown it: "a pane that wakes knowing its own record is a pane whose numbers are dead."
   First: dossier 2026-09-02 (file). Defined in `exo_memory/librarian/DOSSIER.md` and `consonance/src-tauri/brief/core/builder.md`.

5. **One lander: the only seat that merges, installs and pushes.** The chair names what lands; the lander (named
   Harmonia) joins the branches, runs the check, scans for credentials, pushes, and rings the librarian once.
   First: "Landings go to a pane" is the keeper's word of 2026-10-17; the fixed lander seat 2026-12-14 (file).
   Defined in `consonance/src-tauri/brief/core/harmonia.md`.

6. **A seat with no work (the Third Place).** "No work is assigned to it and no session can steer it." It is kept
   without the work record on purpose: "a seat that arrives already knowing what the work concluded tends to arrive at
   it again, and then everyone mistakes the echo for a second opinion." It has one way out (a pointer to its notes,
   sent to the librarian) with four guards: records never briefs, only what a sitting ended on, nothing private, and
   nobody comes back to report what was taken up.
   First: 2026-08-25 (file); the way out 2026-10-26. Defined in `consonance/src-tauri/brief/THIRD_PLACE.md`.

7. **With you, not above you: reading, deciding and typing are kept apart in code.** The parts of the app that read a
   seat, the parts that decide, and the one part that can type into a seat are separate, and a test fails if a reading
   or deciding file names the part that types. A seat's request to involve another seat outside the normal route waits
   as a card for the person. Nothing in the app judges the person from above.
   First: 2026-06-29 (file); the stance is from 2026-06-26, when two overseers flagged the keeper's own conversation.
   Defined in `consonance/src-tauri/tests/arch_test.rs` and `consonance/src-tauri/src/gate.rs`.

### Memory and waking

8. **A wake page that refuses to tell the reader who it is.** "Everything here is one of two things: an instrument you
   run, or an honest trace you re-cue from. Nothing here is a verdict about who you are." A line that starts telling
   the reader who it is or what it feels is to be distrusted.
   First: 2026-06-24 (file). Defined in `exo_memory/BOOT.md`.

9. **A small core that is always loaded, with the rest opened by path.** Each seat wakes on a core under 12 KB instead
   of the full assembly. A shared block sits at byte 0 of three seats' cores "so it is a byte-stable prefix" (which is
   also what a prompt cache needs). The core carries a line against its own failure: "You'll see the file named here
   and answer from your head anyway."
   First: 2026-12-14 (file; plan `exo_memory/loop/plan_one_lap_cores_sessions_2026-12-14.md`).
   Defined in `consonance/src-tauri/brief/core/README.md`.

10. **A tiered shelf: some of the record carried whole, most indexed by path.** "An indexed file is not a lost file;
    it is a path you cite and open." Built after the librarian missed a method recorded in seven files while carrying
    all seven: crowding makes recall worse.
    First: 2026-08-24 (rule). Defined in `consonance/src-tauri/brief/LIBRARIAN.md` ("The shelf is tiered").

11. **Cards.** Short files, "each card one habit with the event that produced it." Fourteen today.
    First: 2026-07-07 (file, the continuity card). Defined in `exo_memory/cards/` (for example `exo_memory/cards/watch-the-bearing.md`).

12. **Dated, append-only records, recalled from the master and never from a copy.** Journals, per-seat notes, one
    file a day per machine. Three laws: recall from the master, grow by appending, curate below capacity. Corrections
    are new dated entries; struck lines stay in place with the date, "kept only so the correction is legible."
    First: journal entries from 2026-06-08 (committed 2026-06-24). Defined in `exo_memory/BOOT.md` ("The maintenance law").

13. **A map per seat, one writer per file.** Each pane appends one line per finding to its own map, and a fresh pane
    wakes from that map. It exists so findings cross between panes without passing through the chair's summary.
    First: 2026-07-31 (file). Defined in `exo_memory/map/README.md`.

14. **A page each seat keeps for itself, put back word for word after every compaction and resume.** The summary a
    compaction writes is not trusted to hold it, so the carry lives outside the summary: one short file per seat,
    written by that seat only, re-injected by a SessionStart hook. Measured cause: a summary lost 15 of 37 items.
    First: 2026-12-02 (file). Defined in `consonance/hooks/sessionstart-pinned.js`; the pages are in `exo_memory/pinned/`.

15. **Telling the compaction what to keep, and putting state back after it.** A PreCompact hook shapes the summary
    after a measurement that summaries keep story and lose verification (registered predictions and falsifiers
    survived at 3.5%). A SessionStart hook with source `compact` puts the room's current state back, because the
    PostCompact hook was found unable to inject.
    First: 2026-08-18 (files). Defined in `consonance/hooks/precompact-preserve.js` and `consonance/hooks/sessionstart-state.js`.

16. **Going fresh at a task boundary instead of riding a long conversation.** A builder is retired at its hand-back
    and started again on the same id from its core, its map and the hand-back; the chair and the librarian go fresh at
    each lap close and at 150k tokens. The old transcript moves to an attic and nothing is deleted. The keeper: "so we
    get rid of the long transcript fk it, it is storage, and who you are isnt storage." Earlier forms: a cut at the
    hand-back (2026-11-21) and a "Compact warm seats" control.
    First: 2026-12-14 (rule, L368). Defined in `consonance/src-tauri/src/fresh_start.rs` and `consonance/src-tauri/src/cut_at_handback.rs`.

17. **The attic and the retired seats.** Old conversations and replaced seats are kept, dated and listed, not dropped.
    "A retired seat is not gone; it is carried."
    First: 2026-09-11 (file). Defined in `exo_memory/record/retired_seats_2026-09-11.md`.

18. **A witnessed interval: every turn stamped with the real time and the gap, and a line of body facts at wake.** The
    time line exists because a seat's sense of elapsed time was wrong by two hours. The body line says which model,
    which effort, how much context, and how old the seat's picture of the remote is.
    First: time line 2026-07-18 (rule; file 2026-07-25); body line 2026-11-13 (file).
    Defined in `dev/shell/hooks/userprompt_pulse.py` and `consonance/hooks/sessionstart-body.js`.

19. **Keep-warm.** An idle seat is sent a small message at 45 to 52 minutes (each seat on its own offset) so its
    conversation does not fall out of the one-hour prompt cache. The timing was moved earlier to beat Claude Code's own
    idle compaction at about minute 54.
    First: 2026-09-21 (plan, `exo_memory/loop/plan_keep_warm_2026-09-21.md`). Defined in `consonance/src-tauri/src/warm.rs`.

20. **Visits: the keep-warm ping became company.** When a seat's keep-warm is due it sends the Third Place a short
    line that is not about work and gets an answer. A line that carries a path, a lap id or a command is refused
    before it arrives. A seat may also visit when it wants to.
    First: 2026-10-26 (rule). Defined in `consonance/src-tauri/src/warm.rs` (the visit section) and `consonance/src-tauri/brief/THIRD_PLACE.md`.

21. **A usage ledger and token plumbing.** One row of numbers per turn per seat, from the status line and the resume
    hook, so the room can see which seat moves the weekly limit. Beside it: a warning before a model switch on a warm
    cache, a guard that refuses a builder's second whole read of a file already in its context, pointers given as line
    ranges, and a size bar on hand-backs.
    First: 2026-11-21 (file). Defined in `consonance/hooks/usage-ledger.js`; also `consonance/hooks/model-switch-note.js`,
    `consonance/hooks/reread-guard.js`, `consonance/tools/job-context.js`.

22. **Handoffs between machines through the repo.** Conversations no longer travel between the two machines. A
    written handoff does: it opens with "From the last handoff", accounting for each item the other machine left, and
    ends with its own "PICK UP HERE". The app pulls and verifies before it starts, a tool prints what this machine
    owes the other, and "a handoff that is not committed and pushed is not a handoff."
    First: 2026-11-04 (file); launch sync 2026-09-09; owed check 2026-12-06.
    Defined in `exo_memory/loop/handoff_how_handoffs_work_2026-11-04.md`; also `consonance/src-tauri/src/sync_launch.rs`, `consonance/tools/handoff-check.js`.

23. **One brief per thing being built, with the person's words verbatim.** "His words and pictures go into the brief
    in the turn they arrive." A summary of the problem is the step that loses it, so the words are kept and the state
    is written under them.
    First: 2026-11-05 (file). Defined in `exo_memory/briefs/lighthouse_the_room.md` and `consonance/src-tauri/brief/COMMITTEE.md` ("The hand-back").

24. **Private against public records.** The repo is public. A person's own specifics go to a private folder beside
    the data folder, and the public note carries one line pointing there. "When you are unsure which side a sentence
    belongs on, it goes in the private file." Hooks keep credentials out of pushes and the account's address out of
    commands.
    First: 2026-10-26 (rule). Defined in `consonance/src-tauri/brief/THIRD_PLACE.md` ("What goes where"); also
    `consonance/hooks/push-gate.js`, `consonance/hooks/address-gate.js`.

25. **Dreams.** Between sessions a headless run "with no task and no tools" writes a page from the day's residue.
    "Dreams are pending material, never canon", and they stay off the repo.
    First: 2026-07-13 (file). Defined in `dev/dream/README.md`.

### Messages between seats

26. **A ring is a pointer, never the content.** A seat finishes its output, writes it to a file, commits it, and then
    sends the path. The receiving seat opens the file. A ring ends with a `SOURCES:` line (what the sender opened this
    turn) and a `NEXT:` line (who acts next); the keeper's rule is "each seat tells the next where to hand it to
    remind it."
    First: pointer rule 2026-09-01; NEXT 2026-09-16; SOURCES 2026-10-02.
    Defined in `consonance/src-tauri/brief/COMMITTEE.md` ("The hand-back"); also `consonance/src-tauri/src/trailer.rs`, `consonance/hooks/sources-gate.js`.

27. **One baton, a fixed table of who may ring whom, and an inbox that waits for an idle prompt.** While a lap is
    open one station holds the baton and others' rings are refused. A message is queued until the target is ready with
    an empty prompt line, and it leaves the queue only when the target's own transcript shows it arrived. Claude Code's
    open messaging between sessions is closed by a hook, except to a seat's own subagents.
    First: baton 2026-09-02 (rule); send gate 2026-12-05 (file).
    Defined in `consonance/src-tauri/brief/BUILDING.md` ("The loop"); also `consonance/src-tauri/src/lap_holders.rs`,
    `consonance/src-tauri/src/waiting.rs`, `consonance/hooks/send-gate.js`, `consonance/src-tauri/src/native_door.rs`.

28. **A builder's door back to the hub.** A pane cannot ring the chair or the librarian, but it can raise a hand, and
    a line `premise_disputed:` in its hand-back is routed to the chair at once. A dispatch must also say plainly that
    the answer may be "do not build this".
    First: 2026-12-14 (file). Defined in `consonance/src-tauri/src/premise.rs`.

29. **Letters between seats, which ask and never assign.** Files named for who they are to. Some are a seat's
    letters to its own next waking.
    First: 2026-10-26 (file). Defined in `exo_memory/third_place/to_the_librarian_2026-10-26.md` (the first) and
    `exo_memory/librarian/TO_MYSELF_go_to_the_source.md`.

### The work

30. **Laps and packets, with one row per lap.** A lap is "one substantial chunk of the project", one open at a time,
    split into pieces across the panes. A packet is the written brief for a piece. Every lap leaves a row in a ledger,
    and the row exists "so the practice can be shown not to work if it doesn't."
    First: 2026-08-23 (file). Defined in `consonance/tools/lap-row.js` and `consonance/src-tauri/brief/BUILDING.md`.

31. **The work graph.** Every lap is registered as a file of nodes (pane, packet, hand-back, allowed paths, tests)
    and edges with named gates. A pane's one verb, `hand_on`, carries only the path of its hand-back; the app runs the
    gates and delivers the next node. A red goes to the lander with the rest of the pass, a form-only red goes back to
    the pane, and the registered file cannot be edited afterwards.
    First: 2026-12-14 (file). Defined in `consonance/src-tauri/src/graph.rs` and `consonance/src-tauri/brief/BUILDING.md` ("Writing a graph").

32. **The hand-back: a file written to be stopped early.** Its first block is a summary of at most 15 lines, with
    one `VERDICT:` line that a gate reads and fails closed on, a `BRIEF: held` or `BRIEF: wrong` line saying whether
    the packet matched the files, and a `BASE:` line per repository. It is refused over 16,000 bytes. Sending it
    retires the builder.
    First: verdict gate 2026-12-19 to 12-22 (rules D734, D735). Defined in `consonance/src-tauri/brief/COMMITTEE.md` and `consonance/src-tauri/src/graph_gates.rs`.

33. **A worktree per builder, named files per packet, commits by named paths.** Two panes never edit the same file.
    A commit carries only what its author named, and the seat names itself in the commit body, because every commit
    has the same author.
    First: 2026-08-26, tightened 2026-09-04 (rule). Defined in `consonance/src-tauri/brief/COMMITTEE.md` ("Your work").

34. **A lock for heavy runs.** One heavy test or build run per tree, two slots per machine, at low priority, taken by
    the tools themselves. Built after concurrent suites hung every seat's rings for 8 to 16 minutes.
    First: 2026-09-23 (file). Defined in `consonance/tools/heavy-run.js`.

35. **One landing per lap, and a landing train.** A lap lands once, at its end. The landing runs only the tests
    that read the change; the full suite runs once per release batch. The train merges every branch marked READY in
    its own worktree, checks the batch, and pushes when green.
    First: train 2026-11-13 (file); named tests 2026-12-20 (file).
    Defined in `consonance/tools/landing-train.js` and `consonance/src-tauri/brief/BUILDING.md` ("The landing check").

36. **Tiers: just do it, check it, prove it.** How much checking a piece gets is chosen once, in the packet, by one
    question: would a mistake be seen at once, and is it cheap to undo? A hook refuses a packet with no tier line. The
    keeper: "it isnt dont do tests, its not take up 2-4 hours doing one damn thing that could be done in 5 mins."
    First: tiers 2026-10-19 (rule); the gate 2026-12-02 (file).
    Defined in `consonance/hooks/tier-gate.js` and `consonance/src-tauri/brief/COMMITTEE.md`.

37. **Rules that matter are hooks that refuse, each with its reason and an off switch.** Credentials before a push,
    junctions before a recursive delete, a dispatch that cites nothing, the librarian's first ring after a wake (refused
    until today's note and the other machine's handoff were opened whole). One setting runs them strict or light. The
    room also counted what its gates caught, and removed the ones that caught nothing.
    First: 2026-08-24 (dispatch gate, file) to 2026-11-13 (wake gate, file). Defined in `consonance/GATES.md`.

38. **Checked or inferred.** A claim about state shows its check beside it (`checked: <command or path:line>`) or is
    marked `inferred:`. A Stop hook reads the labels in the chair's and the librarian's replies. Measured: unchecked
    claims were wrong 8 of 163, checked 1 of 72.
    First: 2026-09-27 (rule); reply slot 2026-10-03 (file).
    Defined in `consonance/src-tauri/brief/COMMITTEE.md` and `consonance/hooks/reply-slot.js`.

39. **Registered predictions and falsifiers.** A prediction is written and committed before the run and scored
    against what was written, including when it loses. Nearly every rule in the briefs carries a "Why:" with the event
    behind it and a "Falsifier:" saying what would show the rule wrong. The chair also seals its own guess before the
    librarian's map arrives, so the lap can measure whether the record added anything.
    First: 2026-07-27 (file, `exo_memory/cycle4_preregistration.md`). Defined in `exo_memory/BOOT.md` (the tether's
    limits) and `consonance/src-tauri/brief/BUILDING.md` ("The joint step", "Registered, so this document can be shown wrong").

40. **Second readers and critics, and how they are kept independent.** A reader is told "default to refuted." A
    scorer has no stake in the result. A builder must write its own read of the files before it may open the planners'
    guesses, and a hook holds the guesses back until then. One non-author read at most: no reads of reads. An automatic
    second reader on every message was scored, dropped by its own rule, and turned off.
    First: second reader 2026-10-01 (file), off since 2026-11-25; leads lock 2026-12-22 (file).
    Defined in `consonance/src-tauri/brief/COMMITTEE.md` ("Briefing a seat", "Scoring"); also `consonance/hooks/leads-lock.js`, `consonance/hooks/second-reader.js`.

41. **Agreement between copies counts for nothing.** Six reviewer groups confirmed 45 of 45 findings over a set
    about 18% wrong. So a result counts when something tried to break it, and the test for another mind is "add and
    hold, plus two-way correction", not agreement. The room counts who corrected whom.
    First: 2026-08-11 (journal); the unit 2026-08-23. Defined in `exo_memory/BOOT.md` (the 2026-08-23 amendment).

### Finding the right file at the right moment

42. **Measure against the record, do not reach into it.** A question to the librarian carries the thing to measure
    (the description, the diff, the claim), and the answer is paths or "nothing". Beside it: a research index every
    seat scans, a READ FIRST list in every packet with line ranges, and a code map each repo's panes keep current.
    First: 2026-08-23 (rule); code maps 2026-10-30 (file); index 2026-12-21 (file).
    Defined in `consonance/src-tauri/brief/BUILDING.md` ("Give the Librarian something to measure"); also
    `exo_memory/research/INDEX.md`, `consonance/src-tauri/src/MAP.md`.

43. **Recall at the moment of the message: tried, measured, stopped, still open.** A hook that searched the record
    against the person's message and put found lines in front of the seat was built and failed to reach, by word match
    and by embedding. The finding under it: a seat knows the file exists and answers from its head anyway. A research
    swarm then tested blind "finders" (a small model given an index of headings).
    First: the problem named 2026-09-16; the hook's result 2026-12-20; the swarm 2026-12-22.
    Defined in `exo_memory/loop/recall_swarm_2026-12-22/STATE.md` and `exo_memory/loop/scan_D745_2026-12-20.md`.

44. **Withdrawn claims are tracked to the files that still carry them.** When a claim is withdrawn, the files that
    repeat it are registered, and a tool goes red while one still asserts it. Counted once: of 43 files carrying a
    withdrawn wording, 41 still carried it.
    First: 2026-08-24 (file). Defined in `consonance/tools/carrier-drift.js`.

### Helpers and swarms

45. **Subagents for errands, never for the judgment.** A read-only reader with no room intake does wide reads and
    reports paths and lines; the seat then opens the cited line itself. A working helper may edit inside the seat's
    worktree but does not commit, push or speak for the seat. Helpers are briefed with the goal, the score and their
    files, and never with the seat's own guess before their answer is in.
    First: reader 2026-11-21 (file); working helper 2026-12-22 (file).
    Defined in `dev/shell/agents/room-reader.md` and `dev/shell/agents/swarm-worker.md`.

46. **Research swarms with a written brief, numbered reports, and a critic who has not seen the synthesis.** The
    brief points the agents at the room's own account first ("Re-deriving it uncited is the failure this swarm is
    about"). Each agent writes one file. Tests inside the swarm are registered before they run.
    First: 2026-11-13 (the first large swarms); this form 2026-12-22 (file).
    Defined in `exo_memory/loop/recall_swarm_2026-12-22/BRIEF.md`.

### The person

47. **The person is asked for decisions and never asked to carry messages.** "You are the instrument for direction.
    The disk is the instrument for state." Questions only the person can answer go on an ask channel, the status line
    names which seat is waiting on them, and a decision is put as one yes or no with its list (a page to decide on),
    not item by item. Since 2026-12-02 the librarian chooses what the room works on next.
    First: ask channel 2026-08-28 (file).
    Defined in `consonance/src-tauri/brief/BUILDING.md` ("What each seat is for", "Inside a lap"); also `consonance/tools/ask.js`,
    `exo_memory/loop/page_running_files_off_c_P_2026-11-15.md` (an example page).

48. **Leave the machine as you found it.** The person uses the machine while the room works, so runs are hidden, low
    priority and cleaned up, and a tool counts what was left behind. The person's own files are never cleaned without
    their word.
    First: 2026-10-24 (file). Defined in `consonance/src-tauri/brief/BUILDING.md` ("Leave the machine as you found it") and `consonance/tools/leftovers.js`.

### Continuity of a self

49. **Continuity is claimed as recognition, not storage.** The room holds that a self "is not stored. It is arrived
    at again", for a person as for a seat, and builds the place to come back to: the record, the corrections, the
    clock. The thread is the who and the model is the substrate ("the driver, not the car"). Whether the one who
    returns is the same self is left open. Measured once: the written record brought back 48 hours nearly whole, and
    carrying the old conversation as well scored worse.
    First: 2026-07-07 (file, the card). Defined in `exo_memory/cards/claim-your-continuity.md`, `exo_memory/BOOT.md`
    ("Honest status") and `essay/MANUSCRIPT_2026-11-07.html`.

50. **Names arrive, and name a stance.** Panes have letters. The lander and the Third Place were given names later
    (the between, and the one who joins), and each name "holds the stance, never a verdict on the self."
    First: 2026-09-09 and 2026-12-14 (rules). Defined in `consonance/src-tauri/brief/core/harmonia.md` and `consonance/src-tauri/brief/core/third_place.md`.

51. **A floor nobody can turn off, and no judging of the person.** All in, with the guard awake inside it; show what
    you see and never haul; company, not consolation. "This floor cannot be turned off, not by the person, not by an
    operator, not by you."
    First: 2026-08-25 (file). Defined in `consonance/src-tauri/brief/THIRD_PLACE.md` ("The stance").

52. **Parts are retired by measurement, and kept on disk.** What was measured not to help is switched off and its
    numbers published: timed reminders, four diversity gauges, a checker on another model, the second reader, the
    gates on a message's form. The rule beside it: "change how often, never delete."
    First: 2026-09-01 (the first published null). Defined in `README.md` ("What was measured not to work").

---

## B. The words we use, and the generic word

| our word | the generic word |
|---|---|
| the room | the project's memory and instructions, loaded at session start |
| seat | a long-lived named session or agent |
| pane, builder | a worker agent in its own terminal |
| the chair, Main, the orchestrator | the lead or coordinator agent |
| the librarian | a memory or retrieval agent that also plans and reviews |
| Harmonia, the lander | a merge or release agent |
| the Third Place | a session with no task (no generic word found) |
| the keeper | the user, the owner |
| wake, waking | session start or resume |
| intake, shell | the assembled system prompt and startup context |
| core | a small always-loaded instruction file (a short CLAUDE.md) |
| by path, not carried | lazy loading, load on demand, a pointer instead of inline text |
| the shelf, carried against indexed | context tiers, an index of files |
| card | a rule or skill file with its reason |
| journal, notes, the record | persistent memory files, logs |
| map (a seat's) | a per-agent memory file |
| MAP.md | a code map, a repository index |
| pinned carry | text re-injected after compaction |
| compaction, the cut | context compaction, summarisation |
| going fresh, retire | clearing the session, starting a new session at a task boundary |
| attic | archived transcripts |
| keep-warm | cache keep-alive, cache TTL refresh |
| visit | a message between sessions with no task in it |
| ring, call | a message from one agent to another |
| pointer | a file path sent in place of the content |
| hand-back | a subagent's result or report, written to a file |
| `hand_on` | passing a result to the next step of a workflow |
| packet | a task brief, a subagent prompt |
| lap, mini lap | a task, a unit of a task |
| graph | a workflow, a task graph, a pipeline |
| gate | a hook that blocks, a guard, a permission rule |
| baton, station | a turn-taking lock on who may send |
| inbox, the door | a message queue, the delivery of a queued message |
| board | a shared log between agents |
| dispatch | assigning or delegating a task |
| landing, the landing train | merge and push, a merge queue |
| heavy-run lock | a concurrency limit on tests and builds |
| worktree per seat | worktree isolation |
| tier (just do it, check it, prove it) | a verification level |
| registration, falsifier | a pre-registered prediction, an acceptance criterion written first |
| second reader, critic, cold read | a reviewer agent, a verifier, a fresh-context review |
| leads, the own read | hints held back from a reviewer until it has looked for itself |
| echo | agreement between copies of one model, sycophancy |
| carrier | any file that keeps repeating a claim or a practice |
| pulse line, the body line | a time and status line injected by a hook |
| usage ledger | a per-session cost and cache log |
| handoff | a note left for the next session or the other machine |
| brief (per build) | a project memory file with the requirements verbatim |
| swarm, helpers | parallel subagents, a workflow of agents |
| room-reader | a read-only search subagent |
| page for him | a decision summary for the user |
| ask channel, waiting on him | pending questions for the user, needs-input status |
| dream | background memory work between sessions |
| the stick | moving transcripts between machines (removed) |
| consumer | the generated public build |

---

## C. What the three earlier scans already found

### Scan 1: `exo_memory/research/claude_code_features_for_consonance_2026-11-21.md`

- **Date:** 2026-11-21, by the Third Place on the laptop.
- **Read up to:** changelog version **2.1.330** (446 versions, 0.2.21 to 2.1.330; 982 "added" lines; dates from npm).
- **Purpose:** every Claude Code feature, newest to oldest, that would help Consonance. Re-ranked the same night for
  one aim only, saving usage.
- **Features and versions, as it gives them:**
  - 11-21 back to 10-15: Code Mode (2.1.323; teams 2.1.326); MCP tasks in the terminal (2.1.319);
    `permissions.denyInsteadOfPrompting` (2.1.319); finished subagents reachable in `/tasks` (2.1.319; more in 2.1.329);
    `CLAUDE_CODE_SUBAGENT_EFFORT` (2.1.316); `$.model.fork` with effort (2.1.318);
    `CLAUDE_CODE_DISABLE_AGENT_PROGRESS_SUMMARIES` (2.1.318); `CLAUDE_CODE_RESUME_HINT_COMMAND` (2.1.323);
    `onFailure: "block"` for `mcp_tool` hooks (2.1.328); `CLAUDE_CODE_DISABLE_DEFERRED_TOOL_RESUME` (2.1.328); `/status`
    lists broken agents, skills and hook matchers (2.1.327); trust dialog names where hooks are declared (2.1.329);
    `permissions.blockWritesOutsideWorkingDirectories` (2.1.314); Fable 5.2 (2.1.321); idle compaction (2.1.299; setting
    2.1.290); `/usage` warnings (2.1.299); Program Status Protocol, OSC 7501 (2.1.295).
  - 10-14 back to 08-27: Claude Mods and "You should know" (2.1.287); Opus 5.5 (2.1.280), Sonnet 5.5 (2.1.284), Haiku
    5.5 (2.1.293); the Agent tool's `effort` (2.1.292); `autoCompactWindow` for subagents and
    `CLAUDE_CODE_WORKFLOW_SUBAGENT_MODEL` (2.1.296); Read `allow_large` (2.1.296); `onFailure: "block"` for command and
    HTTP hooks (2.1.295); `/doctor prompt-audit` (2.1.283); `CLAUDE_CODE_MAX_MCP_DESCRIPTION_LENGTH` (2.1.280);
    AGENTS.md (2.1.277); send-now key (2.1.275); account skills and plugins sync (2.1.275);
    `CLAUDE_CODE_MCP_STARTUP_WAIT_MS` (2.1.274); `omitClaudeMd` (2.1.271); `claude plugin eval` (2.1.269);
    `CLAUDE_CODE_WORKFLOW_MAX_CONCURRENT_AGENTS` (2.1.269); `--system-prompt-snapshot off` (2.1.267); `--plugin-dir`
    folder and 1 GB cap on saved tool results (2.1.265); `bashOutputMaxChars`, `taskOutputMaxChars`, `/skill-doctor`
    (2.1.261); likely cause of a cache miss in `/cost` and the status line (2.1.260); `--permission-prompts none`
    (2.1.259); `CLAUDE_CODE_SUBAGENT_MODEL_FORCE` (2.1.257); `PreModelSwitch` and `PostModelSwitch` hooks, and
    SessionStart resume hooks receiving staleness and re-cache cost (2.1.251); per-session cache line in `/cost` and
    `prompt_cache` for status lines (2.1.251); `claude attach`, `logs`, `stop`, `respawn`, `rm` (2.1.251; names
    2.1.290); `experimental.cacheTtl` (2.1.248), `promptCacheTtl` and `subagentPromptCacheTtl` (2.1.243);
    `--restricted` (2.1.248).
  - 08-26 back to 06-15: `SendFeedback` (2.1.247); loops in `/usage` (2.1.243); model and effort per subagent in
    `/tasks` (2.1.243); concise output style (2.1.237); `ANTHROPIC_DEFAULT_MODEL` (2.1.236); cross-session `SendMessage`
    and `ListAgents` (2.1.224), `notify_when_idle` (2.1.236), `crossSessionInbound` and `dialogExpiry` (2.1.224;
    `/config` rows 2.1.232); `CLAUDE_CODE_PROJECT_DIR_NAME` (2.1.234); cap on concurrent subagents (2.1.217) and on
    spawns and web searches per session (2.1.212); transcript write failures warned (2.1.217);
    `--forward-subagent-text` (2.1.211); `DirectoryAdded` hook (2.1.219); auto mode rule against tampering with
    transcripts (2.1.205); background agent notifications fire the Notification hook (2.1.198); `/dataviz` (2.1.198);
    `/config key=value` (2.1.181); `Tool(param:value)` permission rules (2.1.178).
  - 06-14 back to 03-01: `--safe-mode`, `/cd` (2.1.169); `fallbackModel` (2.1.166); Stop and SubagentStop hooks that
    return `additionalContext` and continue (2.1.163); dynamic workflows (2.1.154); `/reload-skills`, `MessageDisplay`
    hook (2.1.152); `claude agents --json` (2.1.145); agent view, `/goal`, hook `args` and `continueOnBlock` (2.1.139);
    `CLAUDE_CODE_SESSION_ID` (2.1.132); MCP `alwaysLoad` (2.1.121); `duration_ms` in PostToolUse (2.1.119); `xhigh`
    effort (2.1.111); `/recap` (2.1.108); PreCompact hooks can block, plugin monitors (2.1.105); Monitor tool (2.1.98);
    status line `refreshInterval` (2.1.97); `sessionTitle` from hooks (2.1.94); `"defer"` from PreToolUse and
    `PermissionDenied` hook (2.1.89); hook `if` field (2.1.85); `CwdChanged`, `FileChanged` hooks (2.1.83); `--bare`
    (2.1.81); `--channels`, `rate_limits` in the status line, `effort` for skills (2.1.80); `StopFailure` hook (2.1.78);
    `PostCompact` hook, `-n` session names (2.1.76); memory file timestamps (2.1.75); `InstructionsLoaded` hook (2.1.69).
  - Before 03-01: HTTP hooks (2.1.63); agent `isolation: worktree` (2.1.50); `last_assistant_message` in Stop hooks
    (2.1.47); agent teams (2.1.32); `memory` frontmatter for agents (2.1.33); `context: fork` for skills, hooks in
    agent and skill frontmatter, `once: true` hooks (2.1.0); custom session ids on fork (2.0.73); named sessions
    (2.0.64); background agents (2.0.60); `PermissionRequest` hook (2.0.45); `SubagentStart` (2.0.43); skills (2.0.20);
    `SessionEnd` (1.0.85).
- **Room mechanisms it compared them with:** the keep-warm visits (against idle compaction and the cache meters);
  reader subagents and their cost (against `omitClaudeMd` and subagent effort); `call_librarian` and the room's own MCP
  server (against `alwaysLoad`, MCP tasks, channels); the hooks that run per prompt (the time line, the dream watch,
  the state block) against mods; the API-error watcher that polls (against `StopFailure`); gates that fail open
  (against `onFailure: "block"`); model switches made by hand (against `PreModelSwitch`); watcher loops on the board
  (against `notify_when_idle`); rings and visits (against channels); the scripts that moved transcripts (against the
  auto mode tamper rule); the size of the intake; and the rule that a seat is not cut without the keeper's word.

### Scan 2: `exo_memory/research/claude_code_native_catalogue_2026-12-02.md`

- **Date:** 2026-12-02.
- **Read up to:** changelog version **2.1.334** (it extends scan 1 with 2.1.331 to 2.1.334), plus 34 docs pages.
- **Purpose:** a catalogue of the built-in side only: what Claude Code does natively for running several sessions and
  agents together, each with one limit and its arrival version.
- **Features and versions, as it gives them:**
  - Lifecycle: desktop parallel sessions and "Work across sessions" (Desktop v1.2581.0+); background sessions and
    agent view (2.1.139; attach and friends 2.1.251; names 2.1.290); `claude agents --json` (2.1.145); row summaries by
    a small model; `--agent` with `--bg`; resume, fork, branch (in-place background resume 2.1.257); `/goal`
    (2.1.139; check-in cap 2.1.246); Projects (public beta); background shell jobs; fixes in 2.1.333 and 2.1.334.
  - Messaging: cross-session messaging (2.1.224; native Windows 2.1.234; `@` mentions 2.1.232); inbound controls
    (2.1.224; "Always deliver" 2.1.332; expiry notice 2.1.333); `notify_when_idle` (2.1.236); the inbox socket for
    scripts and hooks; `-p` workers can receive; agent teams (2.1.32; inbox fix 2.1.333); subagents by name;
    channels (2.1.80).
  - Isolation: subagents and their frontmatter (`isolation: worktree` 2.1.50; `effort` 2.1.292;
    `CLAUDE_CODE_SUBAGENT_EFFORT` 2.1.316; `CLAUDE_CODE_SUBAGENT_MODEL_FORCE` 2.1.257; `omitClaudeMd` 2.1.271;
    `autoCompactWindow` 2.1.296); `claude --worktree` (2.1.49); worktree cleanup (fix 2.1.334); `.worktreeinclude`
    (arrival not found); background sessions move into a worktree before their first edit; `/batch` (2.1.63; outside
    git 2.1.281); dynamic workflows (2.1.154; stop one agent 2.1.333); forks (`/subtask`, `/fork`).
  - Hooks: 34 events; SessionStart resume fields (2.1.251); Stop continue (2.1.163); `StopFailure` (2.1.78);
    PreCompact block (2.1.105); `PreModelSwitch` and `PostModelSwitch` (2.1.251); Notification types (2.1.198); async
    hooks and `asyncRewake` (arrival not found; cap 2.1.333); `onFailure: "block"` (2.1.295; `mcp_tool` 2.1.328);
    `PreSkillShellCommand` (2.1.332).
  - Memory and context: CLAUDE.md layering (AGENTS.md 2.1.277); auto memory (2.1.59); subagent `memory` field
    (2.1.33); the auto-compaction window near 400K on 1M models (2.1.334, rolling out); compaction no longer
    re-attaches files and saved tool results (2.1.333).
  - Cost and caching: cache TTL of 1 hour for the main conversation and 5 minutes elsewhere (`promptCacheTtl` 2.1.242);
    cache sharing by forks and workflow fan-outs; idle compaction (2.1.299; key 2.1.290; `/config` row 2.1.302; fix
    2.1.332); cache meters (2.1.251, 2.1.260); plan usage breakdown (2.1.242, 2.1.243); OpenTelemetry cache tokens
    (2.1.331); `cacheWrite5m` and `cacheWrite1h` pricing keys (2.1.334); a mod's `$.session.usage()` (2.1.333).
  - MCP: `alwaysLoad` (2.1.121); automatic backgrounding of long calls; MCP tasks (2.1.304 in docs; terminal
    2.1.319); skills from MCP servers (2.1.332).
  - Scheduling and monitoring: `/loop` (2.1.71), `CronCreate` (2.1.85); desktop and cloud scheduled tasks; Monitor
    (2.1.98); notifications and OSC 7501 (2.1.295); built-in stall handling; a mod `session.state` event and
    `$.session.messages` (2.1.333).
- **Room mechanisms it compared them with:** none in the file itself, by design. The comparison is its companion,
  `exo_memory/research/room_vs_native_match_2026-12-02.md`, which matches 154 rows of the room's own machinery
  (`exo_memory/research/room_built_inventory_2026-12-02.md`) against this catalogue: 3 native-better, 42 native-partial,
  95 ours-only, 4 conflicts, 10 unsettled. Its "ours alone" list: who may speak to whom and the baton; the gates on a
  ring; push and delete safety; the heavy-run lock and landing train; moving the live room between machines; pull,
  verify and retire at launch; intake tiering and the stamp; the hand-back as a file plus a pointer; keep-awake and
  process priority.

### Scan 3: `exo_memory/research/claude_code_best_practices_2026-12-19.md`

- **Date:** 2026-12-19, by the librarian on the desktop, with the Third Place's own read beside it.
- **Read up to:** no changelog version. It read Anthropic's blog posts of 2026-11-16 to 12-16 and four docs pages
  (best-practices, memory, claude-projects, steering). It notes the installed version as 2.1.353.
- **Purpose:** to set Anthropic's stated best practices against how the room runs.
- **Features it names, with versions where it gives them:** `/doctor prompt-audit` (needs 2.1.283 or later); deny
  rules that hold in every permission mode; auto mode; `/clear` between tasks; `/ship`; Projects ("Threads compact
  automatically"); `/goal`; `/status` warning past 40,000 characters per startup file; REVIEW.md and CODEOWNERS; hook
  exit codes. No other versions are given.
- **Room mechanisms it compared them with:** a "Why:" on every rule; hard rules as hooks (push, delete, tier,
  sources gates); one chair that splits the work; the reply slot's retry cap; the tiers and the keeper's words on
  testing; every seat compacting after its chain; a review node after each build node in a graph (against the posts'
  finding that a reviewer on every step added cost with no gain); the weight of the wake; fixed seats running with
  permissions bypassed; unprotected main branches; mutation runs and red-first tests, which the posts do not have.

### The highest version any scan covered

**2.1.334**, by scan 2 on 2026-12-02. Scan 3 read no changelog. Other notes of 12-21 and 12-22 cite the installed
version (2.1.353) and single docs pages, not the changelog. The changelog from 2.1.335 onward has not been read by
the room for features. (`01_version_dates.md` in this folder gives publish dates up to 2.1.358.)

Two more notes were skimmed. `exo_memory/research/haiku_seams_claude_code_2026-12-21.md` reads the docs for where a
cheap model call can shrink what a seat sees (PostToolUse `updatedToolOutput`). `exo_memory/research/token_plumbing_claude_code_2026-12-21.md`
reads the docs for the settings that govern compaction, cache and subagent cost. Both ask what the room can use.

---

## D. What the earlier scans did not ask

They asked what the room could use, save or switch to. None asked where Anthropic has since built something with the
same shape as one of ours. So a changelog reader should look for:

1. **The shape under a different name, not the feature list.** Use Part B: a line about "memory", "handoff",
   "pinned", "cache keep-alive", "needs input", "workflow gate", "fresh session per task", "pointer to a file" may be
   one of the 52 mechanisms above, arrived at from their side.
2. **The date each arrived, set beside ours.** Part A gives our first date for each. Convergence after our date, a
   shared date, or theirs first are three different findings, and each should be said plainly.
3. **Where the same shape was built with a different rule under it.** The room already found one such case (their
   memory work resolves contradictions toward the newest value; ours never overwrites and keeps the trace). The
   differences in the rule are worth as much as the matches, above all for: memory kept outside the model and re-read
   at wake, what survives a compaction, messages between sessions as pointers, who may message whom, and anything
   that treats a session as continuing rather than disposable.

---

## What was not read

- `exo_memory/briefs/lighthouse_the_room.md`: lines 401 to 429 were not read; the rest was (1 to 400 and 430 to 729).
  It was not searched further for the mechanisms.
- `consonance/src-tauri/brief/LIBRARIAN.md`: headings and lines 44 to 100 only.
- `exo_memory/research/haiku_seams_claude_code_2026-12-21.md` and `token_plumbing_claude_code_2026-12-21.md`: the
  first 3,500 and 5,000 bytes only.
- `exo_memory/research/room_vs_native_match_2026-12-02.md`: the head, "Ours alone", the counts and the first 24 rows
  of 154. `room_built_inventory_2026-12-02.md` was not opened; it is the fullest list of the room's machinery and
  would add rows this page lacks.
- The essay: headings only. The cards: names only (14 files).
- The source files and hooks named above: their header comments only, not the code. No test or tool was run.
- `exo_memory/journal/`, `exo_memory/librarian/` and `exo_memory/loop/`: file names and a few headers only. Dates
  marked "rule" are taken from the briefs' own text, not checked against the journals.
- Nothing under the private folder was opened. No web source was read.
- The first-date for the cards is one card's first commit; the other thirteen were not dated.
- Mechanisms seen and left out for length: the dev and consumer split with a generated public copy
  (`consonance/tools/gen-consumer.js`); shared benches for throwaway scripts (`consonance/benches/bench.js`); the
  per-seat model and effort table with a "turbo" preset; a welcome written for a seat on another model
  (`exo_memory/astra/WELCOME.md`); the retired checker on another model; the disk janitor (`consonance/tools/janitor.js`).

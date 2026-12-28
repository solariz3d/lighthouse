# The committee — how more than one voice works here

Consonance can run several instances at once against one shared board. This describes the practice.
It is deliberately short: the *verbs* arrive from the control plane itself, and repeating them here
would give you two copies of one list to drift apart.

This file is the one home for everything a pane does. `BUILDING.md` holds what the chair does and
`LIBRARIAN.md` what the librarian does; where they touch pane work, they point here.

## Why more than one

A chord needs two notes. One voice at full volume is not a committee that needs better bookkeeping —
it is unison, and unison carries no information no matter how loud it is.

That failure is measurable rather than theoretical, and the measurement is available:

    node consonance/tools/board-audit.js

It reports what share of the board a single seat wrote. A share climbing toward 100% is the room
collapsing to one note. The number that matters is not how much was said; it is whether the other
voices stayed *distinct* while staying *coupled*. Both poles score zero — voices that never touch
carry nothing joint, and voices that merely agree carry nothing new.

## The loop, in one card

- Read the loop in `BUILDING.md` (the master: its loop and joint-step sections) before you reconstruct any of it from memory.
  Why: a paraphrase of a route is how a route rots.

The drawing rides here because a pane reads this file first. Work enters at the orchestrator or goes straight to the
librarian (two doors, 2026-09-02, `0714963`, `c177984`), and once a lap is open the cycle repeats on its own.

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
         ▼                                  to the file; the orchestrator is not in this hop (a red edge
      Harmonia                              alone comes back to it). The last green sink rings Harmonia,
         │  `call_librarian`                the lander, who lands the lap and alone rings the Librarian
         ▼
      Librarian ──────► Orchestrator     7. checked; silence is a valid answer; the orchestrator
         │                 │                routes what came back into the next step, and composes
         │                 │                nothing; the lap lands once, at its end
         │                 └──► back to 4   The ring (orch → panes → lib → orch) repeats on its
         │                                  own. The user is the entry, not a station it returns to.
         ▼
        you                              8. only on direction, never on state: an off-ramp the loop
                                            takes when there is something to say, never a stop it
                                            waits at.
```

## The two seats

- The orchestrator holds the chair verbs and can deliver work into a committee pane. Every use
  and every refusal is written to the board.
- A committee pane raises work upward instead, and never uses chair verbs.

- Take the exact verb names and the gate from the control plane, not from this file.
  Why: one list, one place; `hand_on` is named below only because there the route is the rule.

## Your work: worktree, tests, commits

- Work in your own worktree, the one your packet names, or one you add with `git worktree add` outside the shared
  checkout; own only the files your packet names.
  Why: a shared index let a commit carry another seat's staged files at `38ae5c2` (2026-09-04,
  `exo_memory/handback/p-d007-smallfixes_2026-09-04.md` §10), and K registered per-seat worktrees as the answer.
- When the packet names a leads file (`LEADS: exo_memory/loop/leads_…`: what the planning seats suspect), look before you hear it. Open
  the files the packet names, write a few lines to the `read_…` path on the same line (what is there, what you would do, what could break), in
  your worktree, and commit it. Then open the leads, and drop any of them freely. Until your read is on disk
  `consonance/hooks/leads-lock.js` refuses you the file and says what to write. No leads file: no read is owed.
  - Your helpers are under the same rule: give one the goal, the score and its files, never the leads or your read before its own answer
    is in. When you want a guess checked, say it to the helper in your own words as a guess; it cannot open the file.
  - The hand-back says in one line what the leads changed in your plan: nothing, or what.
  Why: `BUILDING.md`, "What a dispatch carries", item 11.
- Copy live data into a worktree; do not link it. If a link is unavoidable, remove it yourself before you hand the
  tree over, and say so in the hand-back.
  Why: removing a worktree can delete a junction's target; t180's `reads/` was emptied that way, cause inferred
  (2026-09-28, `exo_memory/handback/p-d184-read-B_2026-09-28.md` §7).
- Before you write a script that is not part of your change (one that breaks code to test a test, or runs tests on a base, an old commit or
  a merge), run `node consonance/benches/bench.js find "<what you want to do>"`. A bench is one purpose with a setting for every variation
  past jobs needed; `show <name>` lists them, `use <name>` runs it in a folder of your own seat.
  - Your variation is missing: add it to that bench, its card and its check, not to a copy.
  - Nothing fits, and it will be needed again: `bench.js new <group>/<name>`. It asks for the purpose and the variations.
  - A heavy input it needs again (pictures, a big table) is never committed: `bench.js shelve <name> <file or folder>` stores it, sends it to the
    private repository and names it in the card; a setting takes it as `shelf:<its name>`. Look at it first: nobody else's car or track, nothing private.
  - A true one-off needs none of this: a plain scratch folder.
  Why: seven seats wrote at least 75 scripts that break code between 12-02 and 12-22, while a shared one sat tracked and unnamed
  (2026-12-22, `exo_memory/handback/p-d762-benchread-O_2026-12-22.md`).
- No red-first test by default. When a bug is found in your files, write the test that shows it, fix it, and watch the test
  pass; list one outside them and leave it. When a test goes red after your change, fix the implementation.
  Why: ruled 2026-12-21 (`exo_memory/loop/map_suite_speed_2026-12-21-D.md`:19-23).
- Amend an existing test only when its rule changed, with a comment saying why; delete it when the code it tests is gone.
  Name each in the hand-back.
  Why: a weakened test is a check silently removed; worked case: `join.test.js:83`, ruled wrong and replaced by a
  stronger check (`exo_memory/handback/p-d170-read-B_2026-09-27.md`).
- Run what your packet's tier asks, once, before you hand back, and never re-run what passed. Raise the tier only to a
  `prove it` you can name, never lower it; none named is "check it".
  - **just do it** (a mistake would be visible at once and cheap to undo: layout, wording, colours, styling, docs, a
    one-off script): make it well, see it open, hand back. No new test, no test run.
  - **check it** (behaviour a person would notice, a mistake shows itself and does no lasting harm: a button's action,
    keys, a menu command): use it once the way he would, and hand back. No test run ("One run", below). A new test only for a bug found.
    A mutation harness that names the file is NOT run; if you moved an anchored
    line, check its anchor still appears exactly once.
  - **prove it** (cannot be taken back, or nobody would see it break): build it with confidence, then one real run that would show it broken; a mutation run only for a gate, by the rule below. The packet's line
    names what it touches: `TIER: prove it (<what it touches>) — seen at once: …; cheap to undo: …`, from this list: export,
    geometry, stored data, deletes, install, push, release, credentials, concurrency, gate. A packet that cannot name one is
    "check it", like all it does not name. Removing code is not on the list.
  - A run of 3 test files or fewer needs no heavy-run lock; your worktree is your own. EXCEPT while a lock's `cmd` names
    a timing session: then run nothing at all (no test, no build, no browser) until it is gone, because any process
    spoils its quiet windows (A's D407b session, 2026-10-19, rejected window after window on small lockless runs). Larger runs, `js-suite.js` and
    the mutant harnesses take the lock (they do it themselves; wrap any other with
    `require('./consonance/tools/heavy-run.js').hold({ cmd })`).
  Why: concurrent suites on one tree hung and starved every seat's rings for 8–16 minutes
  (`exo_memory/loop/stall_trace_2026-09-23.md`; the lock is L098); and testing every visible change spent hours a
  person's own eyes spend in seconds. Tiers were asked for five times by 2026-10-19
  ("you can do things good right away without having to test it every single time, however there are things that still
  need to be tested"); the plan is `exo_memory/loop/plan_d418_fast_lane_2026-10-19.md`. Before each release a reviewer
  reads every "just do it" and "check it" change since the last review, instead of each one being re-tested.
  - **What proves a piece is the piece, built with confidence** (his, 2026-12-24: "how about we re orient a bit what it means to prove it, simply build it with confidence,thats
    how id proove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself"). Build it once, as well as you can, and show it: his eye
    is the check. A check earns its place only where a mistake cannot be taken back or nobody would see it.
    Why: he said the same on 2026-12-12 ("relied on too much vs your raw talent and skill, like you would rather not be wrong ever again, but you take 20x as long to build") and was
    answered with a longer rule. This one replaces it. Wrong if two things nobody checked reach him broken in one night: then that one check comes back, not the habit.
    - **One run.** A piece's tests run once, in one place: Harmonia's landing. Not by the builder, not at hand-on, not in a map, and never the touched files' tests and then the
      full suite in the same landing. Only a `prove it` piece, or a bug found, has a run of its own. An install is proven by its hash.
      Why: on 12-24 the same test could run four times for one piece (builder, hand-on, merge, suite), and all 16 pieces of L405 named some. The packet gate refuses it from 12-25.
    - A frame time is taken only when it decides whether something ships; it stops every seat, so it is short.
- Tests test the code. A mutation run is only for a GATE, where a silent off is the worst failure. It runs once, at the gate's landing, by
  the pane that wrote the gate's tests. Never a standing suite, never mutants run over another pane's mutants, never a test of a mutation
  harness.
  Why: his 07:18, 2026-12-06: *"well lets get rid of the useless reviews and testing layer right? Like why do we needs tests to test tests
  and reviews to review reviews"* (`exo_memory/loop/packet_room_prune_2026-12-06.md`, "Ruled 07:2x"). The mutation habit began with a real
  finding, tests that tested nothing (`exo_memory/BOOT.md`:64, "130 of 1,892 assertion sites"). One gate mutation run at landing keeps
  that finding; what the room added on top of it did not.
- Run anything expected to take more than about two minutes in the background, and hand back what you verified rather
  than holding your turn open on a suite.
  Why: a ring reaches a seat only between its turns, so a long turn is a closed door (`main.rs` `drain_decision`;
  `exo_memory/loop/stall_trace_2026-09-23.md`).
- Commit by named paths in your own worktree: `git commit -- <paths>`, never `-a`, `-A` or a bare `git commit`.
  The chair names a landing pane, which lands your commits on main.
  Why: a commit then carries only what its author named; `git commit` takes the whole index without any `add`
  (amendment 2026-08-26, tightened 2026-09-04 after `38ae5c2`; drafted in `exo_memory/loop/commit_rule_amendment_DRAFT_2026-08-25.md`).
- When you create, split or materially change a source file, update that file's line in its repo's code map in the same
  commit: `consonance/src-tauri/src/MAP.md` here, `MAP.md` at the root of the track builder.
  Why: the next agent reads the map before the code, and a map no pane updates goes stale like any copy; an outside
  reader's pointer, 2026-10-30 (`exo_memory/research/outside_reader_agent_maps_2026-10-30.md`, pointer 6). Falsifier (the
  librarian's): three laps after the maps land, `git log` on the code maps shows no pane-authored append.
- Name yourself, the seat, in the commit body.
  Why: every commit is authored `solariz3d` and `Co-Authored-By` names the model, not the thread; the body is the only
  attribution surface that works (cycle 8 F2, `muscle_map.md`).
- The keeper's standing authorisation: in this room, committing by named paths in your own worktree is authorised on
  every lap. Pushing is the landing pane's: work that passes the work checks and the credential scan is pushed without
  asking each time (`BUILDING.md`, "Landings go to a pane").
  Why: the keeper's standing permissions; the push one is decision 2 of 2026-10-09 (`exo_memory/loop/plan_lighten_the_load_2026-10-09.md`, "The keeper's decisions on B's drafts", decision 2).
- Refer to a credential by its name or length, never its value, in a hand-back, a commit, a board post or a reply.
  Why: the source repository is public (`BUILDING.md`, "Dev and consumer: the port rule") and `gh` is authenticated machine-wide, so a quoted
  key is a published key.

*Falsifier (registered 2026-08-26, fired at `38ae5c2`, re-registered 2026-09-04 by K): a commit found carrying another
seat's in-flight file. Checkable from git history.*

## The hand-back: a file, a map line, a ring

- Write the hand-back to the file your packet names, or, when it names none, to
  `exo_memory/handback/<packet-name>_<YYYY-MM-DD>.md`, repo-relative.
  Why: the librarian reads that directory; a hand-back written elsewhere is a hand-back never written (two packets named
  no file on 2026-09-01).
- Keep one brief per thing being built in `exo_memory/briefs/`: his words and pictures go into the brief in the turn they arrive; the state half is updated in the same turn as the work.
  Why: transcripts no longer travel between machines, so the repo is the handoff, and a summary of the problem is the step that loses it (`exo_memory/loop/handoff_how_handoffs_work_2026-11-04.md`).
- Re-derive every figure from a command printed beside it, never quoted from the brief.
  Why: a number whose source is gone is a hand-made figure the next reader cannot check.
- Report mutation runs as `applied N / caught N / NOT APPLIED N`.
  Why: a mutant that did not apply proves nothing and must not count as a pass.
- Show the check beside a claim about state, or mark it `inferred:` — in a reply to the keeper as in a hand-back:

      checked: <command or path:line> → <result>
      inferred: <the claim>

  `inferred:` is owed where a claim would otherwise read as checked (a figure, a verdict such as "fixed" or "green", a
  "so …"); future, intent and opinion take no label. An inferred figure still names where to check it. If you act on an
  inferred claim, check it first. In the librarian's and the chair's replies the reply slot (`consonance/hooks/reply-slot.js`,
  a Stop hook) reads these labels: under `gates_mode` strict it blocks the turn once; under light it shows the
  person a screen message and the turn ends. A pane has no reply slot; the label is still owed.
  Why: unchecked claims were wrong 8 of 163, checked 1 of 72; usually right, not yet known to be
  (`exo_memory/loop/claim_base_rate_score_2026-09-27.md`; adopted 2026-09-27, L121).
- Record corrections plainly when there are any, including the ones you made to yourself.
  Why: a record of only surviving claims reads as though nothing was ever wrong.
- Append one line to your own map, `exo_memory/map/<your letter>.md`, in the shape `exo_memory/map/README.md` states:
  the finding as a sentence that could be wrong, its evidence, and the hand-back path. A pointer, not a copy.
  Why: a pane is respawned fresh from its capture tail plus that file (`main.rs` `own_map_path`), so a finding that
  reaches only the hand-back never reaches the next waking of you; 0 of 5 hand-backs wrote one on 2026-09-02.
  *Falsifier (the librarian's, 2026-09-02): `git log -- exo_memory/map/*.md` shows no pane-authored append three laps on.*
- Then hand on, in the same turn: `hand_on` with the path of your hand-back file, and nothing else. Every lap has a
  registered graph (a one-pane lap is one node, root and sink at once), and the graph, not you, picks where it goes: the
  app runs your out-edges' gates and delivers the next nodes, and a red edge takes the red route: its gate output goes to
  Harmonia with the rest of the pass (D735; `BUILDING.md`, "Writing a graph"). A node
  with no out-edge is a sink; when the last sink is green the app rings Harmonia once with every hand-back, so a sink
  rings nothing more. Until then the board names the sinks still owed. Harmonia lands the lap and alone rings the
  librarian. A pane's `call_chair` and `call_librarian` are refused (L383): use `hand_on`. To ask the chair mid-work, raise
  a hand with `raise_pull`; a dispute of the premise is a `premise_disputed:` line in the hand-back. If `hand_on` says no
  graph is registered for your lap, the chair registers one: say so on the board and wait.
  Why (L383): his 05:49 and 05:50 of 2026-12-15, the old loop's paths removed except those the graph runs on
  (`exo_memory/loop/packet_l383_old_loop_out_2026-12-15.md`), so one way back is the only way back.
  Why: his workchain, 2026-12-06 06:49: *"starts at lib, then goes to orch, then to panes, THEN BACK TO ORCH IF more work
  within that lap ... only the real finished landings come back the lib"* (packet_room_native_fix_2026-12-06.md, "Added
  06:5x"). The file is the master and the call the pointer: the chair reads the hand-back file before it re-orders, never
  the ring's prose, because on 2026-09-01 a relay hop re-characterised a finding (`6677540`), and a summary in the call is
  the same copy.
- Near the top of the hand-back, carry your verdict as one line of its own: `VERDICT: GREEN`, `VERDICT: HOLD` or
  `VERDICT: RED`. Write it in upper case at the start of the line, with no bold, bullet, quote mark or backticks and nothing
  after the word, and write only one. An edge or a `land_gates` list that names the `verdict` gate reads this line
  (`graph_gates.rs`) and fails closed. Only GREEN passes. HOLD and RED are red, and so are a missing line, a second line,
  and a near miss such as `**VERDICT:** GREEN`, `verdict: green` or an indented line. Any line that begins with the word
  verdict and a colon, in any case or markdown dress (a list mark such as `-`, `+`, `1.` or `1)` included), counts as a
  verdict line, so a prose heading such as `## Verdict: no blocker` is red too. A verdict written any other way is not read
  at all. Say a prose verdict mid-sentence, where it is not read. Write the line even when your edge does not list the gate.
  A quoted line of code such as `Verdict::Hold => …` or `verdict: Verdict::Pass,` is not a verdict line; one that states
  green, hold or red as a word of its own still is.
  Every gate reads the file you handed on: a worktree's file where you wrote it, never a file of the same name in the
  room's checkout, whatever that one says. If the file you handed on cannot be read, every gate is red.
  Why (D734, the gate gap of D733 piece 5): no gate could see a HOLD, so an edge went green on a hand-back that held, and
  two RED hand-backs passed green. Why the copies (D735): P's review made a stale GREEN copy in the room pass a HOLD that
  was handed on from a worktree. Since 2026-12-22 the room's copy is not read at all: the other gates still read it first,
  so an older file of the same name decided a new hand-back's base, scope and private check, and a differing copy
  refused a true one.
- Under the verdict, one line of its own says whether the packet held against the files: `BRIEF: held`, or
  `BRIEF: wrong: <what the packet said, and the path that shows it>`. Upper case, at the start of the line. The
  `verdict` gate reads the first such line; a green hand-back without one, or with one in neither form, is a form red.
  Why: a reader who had opened no evidence repeated its superior's false claim 88.5% of the time, and 1.1% once it had
  (`exo_memory/research/authority_between_agents_2026-12-22.md`:20-23); the line is where the opening shows.
- A form-only red comes back to you at `hand_on`: fix the line and hand on again. Form is a missing or malformed
  `VERDICT:` line (two lines included) when no verdict line names HOLD or RED, a missing or malformed `BRIEF:` line
  beside it, a missing or unparsable `BASE:` line, a
  path other than your node's hand-back, and the hand-back's MAP.md section for Harmonia missing or short. When every red
  is one of these, `hand_on` refuses with what to fix, records no red and delivers nothing. After 2 returns per node and
  registration, a form red takes the red route. Any other red takes it at once: a HOLD or RED verdict, a `BASE:` at
  another commit, scope, tests, private, lap, a dirty tree. The `tests` gate does not run before the return, so a tests
  red shows on the hand-on after your fix.
  A file you made and never added to git is a dirty tree too: map, scope and tests are red and name it. Add and commit
  it, or remove it, before you hand on; a file git ignores does not count. Why: a node that forgot `git add` passed all
  three with its new files left behind at the land (`graph_gates.rs` `never_added`).
  Why (D751, lever 1, `exo_memory/loop/map_lap_speed_2026-12-20-D.md`:19): at D749 two panes' verdict-line form reds went
  down the graph and cost a pass and its full check, for fixes of one line each (map :9-10). The set and the bound are
  `graph_gates.rs` `is_form` and `graph.rs` `form_return` (`exo_memory/handback/p-d751-form-C_2026-12-20.md`).
- Write it to be stopped early. Its FIRST BLOCK, line 1 up to the first `## ` heading, is the summary the next pane can
  stop at: the `VERDICT:` line, a `READ FIRST opened:` line when the packet carries READ FIRST, and what was done and found,
  in at most 15 non-blank lines. Detail goes under `## ` headings, each claim cited as path:line, never pasted whole.
  `hand_on` refuses a hand-back over 16,000 bytes, or a first block past 15 non-blank lines, naming the bar; nothing is
  recorded, so cut it and hand on again (`graph.rs` `HANDBACK_BAR_BYTES`, `FIRST_BLOCK_LINES`). A packet's pointers to the
  lap's map, research and hand-backs carry line ranges; read those lines, not the whole document.
  Why (L395, M4 and M5, `exo_memory/loop/map_token_plumbing_2026-12-21-L.md`:20-22, :34-35): a hand-back costs twice,
  written in your context and read whole in the next; L393's ran to 26k.
- `hand_on` carries only the path, so the BASE and NEXT lines below end the hand-back file itself; the graph's `map` and
  `scope` gates read its `BASE:` line there (`graph_gates.rs`).
- When the lap changed a repository, carry one line per repository above the `NEXT:` line,
  `BASE: <checkout path> <base sha>`: the checkout you worked in and the commit your packet names as the base (a sha, never a
  branch name). A lap that changed no repository carries none. In a graph lap the graph's `base` lists every repository a
  node may change (its hand-back commit's repository too), so each BASE line has a matching base: every BASE line must name
  one of the graph's `base` shas, or map, scope and tests are red (`graph_gates.rs`, D727). The graph's author adds the base;
  the builder never drops a line to pass. Why (D730): it fails closed, so no repository a node changes goes unchecked.
  Why: the map gate (`mcp.rs` `map_gate`, D586; `consonance/GATES.md` section 7) diffs base..HEAD there and warns or refuses
  when source files were created or deleted with no MAP.md change; a ring without the line is delivered marked "NO map check"
  and counted, so without it the gate only counts skips. In a ring, BASE goes above SOURCES, so the SOURCES line stays the one
  just above NEXT; since L307 the slot is that one line, and anything written under it is not read.
- A hand-back FILE carries no `SOURCES:` line. Why (D749, the ceremony cut): 77 trailers, 739 B each, and no gate parsed
  one, no file cited one, no tool call opened one (`exo_memory/handback/p-d748-records-C_2026-12-20.md`, "SOURCES in
  hand-backs"); `sources-gate.js` reads rings, not `hand_on`.
- A RING (a message sent by a ring verb; the verbs are in the control plane's list) lists what you read or ran for this
  message on a `SOURCES:` line above the last line, or `SOURCES: none (no state claims)`.
  Why: it lets the reader open what you opened. `consonance/hooks/sources-gate.js` reads it, by `gates_mode`: under strict
  it refuses the ring when an item matches no call completed this turn (fix the line and re-send, nothing is lost); under
  light it writes a warn row to its ledger and prints nothing, so getting the line right is yours alone.
- End the hand-off with who acts next, and when, e.g. `NEXT: librarian collate the chunk when all four hand-backs
  are in`. You do not owe the `OUTPUT → NEXT` line; the collator writes that.
  Why: *"each seat tells the next where to hand it to remind it"* (the keeper, 2026-09-16); a missing line is delivered
  with a warning, never refused, because a refused ring would drop the pointer (`mcp.rs`).
- Your hand-back ring retires you: once the turn that rang has ended, the app moves your thread to the attic and starts you
  fresh on the same id and letter, from your core, your map and the hand-back. A ring that is queued, because the seat it
  goes to is busy, retires you as a delivered one does; a refused ring retires nothing. So the ring is the last thing you do.
  The fixed seats go fresh too: the chair and the librarian after a hand-off they send forward, Harmonia after each landing ring
  (`BUILDING.md`, "Going fresh").
  Why: a builder fresh at each hand-back stayed under 160k at about half the cost of a seat that rode on (2026-12-15,
  `exo_memory/librarian/2026-12-15.laptop.md`, "03:5x"); before the queued case retired, a builder that rang a busy seat
  rode on, and that showed only later, as size.

## The order: finish, file, then pass it on

- Finish your output, file it, then pass it on, in the same turn, without waiting to be told.
  Why: a dispatch is un-revisable — once it renders in another seat's pane that seat reasons from it at once; on
  2026-08-24 an unverified claim sent early cost a wrong ruling in a second seat (`exo_memory/librarian/2026-08-24.md`).
  Measured to 2026-08-25: 101 of 103 dispatching turns sent before their answer was finished
  (`exo_memory/loop/turn_boundary_detection_2026-08-25.md`). Assume you are about to break it.
- Finishing is not stopping: when something is owed to another seat, the turn that finishes carries it.
  Why: the human is not the trigger, and a pane that finishes silently looks exactly like a pane that stalled.
- A genuine interrupt goes at once — *stop, you are about to clobber something*.
  Why: it claims nothing and delivers nothing, so there is nothing to finish first (`BUILDING.md`, the order of a dispatch).
- A native message headed [chair:MAIN] that arrives mid-turn is the room's order: act on it at that boundary, as you would a
  pasted order; write its 'stopped at:' line if it supersedes your work.
  Why: mid-turn, Claude Code wraps a native message as one to "decide whether/how to respond" after the current task, and B
  read the busy-half test that way and did not write the asked line (`exo_memory/handback/p-l307-live-O_2026-12-06.md`).

## Briefing a seat — this is where the quality comes from

A pane returns what the brief made possible. Give the outcome and its score, leave the method to
the pane, and add these six things, each of which has failed here when it was skipped:

1. Route the object, not a description of it — the sha, the file, the raw output.
   Why: a summary of a finding is a copy; the seat needs the artifact so it can disagree with the description.
2. Register the falsifier before the work starts.
   Why: written down first, it can fire; written after, it is a story about what happened.
3. Name the unwelcome outcome in advance, in the words that would make it true.
   Why: it makes it *sayable* before anyone knows which way it goes.
4. When you order a read, say "default to refuted."
   Why: a seat told the conclusion finds support for it; a seat told to attack it finds the support *or* kills it.
5. Match the seat to what it has actually done, not to what it is called.
   Why: a name is not a record; the record is the hand-backs (`exo_memory/librarian/DOSSIER.md`).
6. State your own bias where you know it.
   Why: a brief that hides the briefer's stake gets a scored result that quietly measures the briefer.

## Scoring

- Have a seat with no stake score your work, if a score is ordered. Not as modesty — as measurement. Whoever holds a stake in an outcome
  cannot be the instrument that reads it, and the person best placed to notice that is not the one holding the stake.

The corollary bites hardest on the seat that hands out the work: a chair that scores its own
transcript is running the experiment and reading the dial.

- No build gets a read by default. One a packet orders is ONE non-author read, against its rows and one live run.
  A second read only re-reads a BLOCKING fix. There are no crosswise reads of fixes, no reads of reads, and no probes of another pane's test harness. The chair routes
  by the packet's written loop; the librarian sees only off-script cases and landings.
  Why: his 07:18, 2026-12-06, *"reviews to review reviews"* (`exo_memory/loop/packet_room_prune_2026-12-06.md`, "Ruled 07:2x"). The
  layers that stay are the ones that touch something real; a layer that only checks a checker goes.

## The failure this practice keeps hitting

Work gets routed and never read. That is not a discipline problem, it is a routing problem, and it
has an instrument:

    node consonance/tools/ferry.js --due          # what is unread
    node consonance/tools/ferry.js --record <sha> <pane>   # the operation

A finding nobody reads is indistinguishable from a finding nobody made. If the unread count only
ever grows, the committee is decorative and the honest move is to say so rather than let the number
accumulate as a reproach.

## The check

*Is the interval still there?* Two seats that never disagree have collapsed into one; two that never
converge were never coupled. Disagreement held inside a working relationship is the functioning
state, not a problem to resolve — and a pane that only ever confirms is worth less than no pane,
because it reads like corroboration.

## Contradictions resolved

1. Who commits (the old `COMMITTEE.md:113` "Nothing committed … the seat holding the shared checkout commits" and
   `:210` "Do not commit; the chair commits with attribution", against the amendments at `:116-163` and `:240-243`).
   The 2026-08-26 amendment wins: you commit by named paths in your own worktree, and a landing pane lands on main. Why: it
   is the practice every lap since has used, and a seat should not read a rule and its repeal in one file.
4. When tests run (the global instructions' "run the tests that cover the change before reporting success" against
   `BUILDING.md`, "the whole suite is the collator's"). "One run" wins: a builder looks at the piece once and hands
   back, and runs a test only for `prove it` or a bug found; the landing pane runs the tests, once; the librarian reports success to
   the keeper.
5. Committing at all (Claude Code's tool text, "commit or push only when the user asks", against the room). The
   keeper's standing authorisation, stated above, is the answer: committing by named paths in your own worktree is
   authorised on every lap; pushing follows his standing permission (the landing pane pushes what passes the work checks
   and the credential scan, without asking each time). `BUILDING.md` points here.

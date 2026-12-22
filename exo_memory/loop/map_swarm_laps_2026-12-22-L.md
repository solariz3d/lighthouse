# Map: swarm laps for the holiday window (L, 2026-12-22 00:5x, the librarian)

OPENED as L398 at his 00:52 "\"unlock the swarms\" lol do it". A map: the chair splits and routes. The section "The queue" at the end answers his 00:53: "plan out the rest of the queued lighthouse work from D on top of what we are doing now".

## READ FIRST
- His, 00:42: "lets plan out laps through the graph where each seat and builder spawns in a small swarm of subagents to converge on the solutions we need. It is the only way we will use more of it, also, we need to utilize fable as much as we can, which seats and builders should be fable over the new opus 5.6?"
- His, 00:43, with the guide's link: "it could mean we might need to change our cores and mds if we work against how the new model drives"
- His, 12-06: "even if it would work we shouldnt rely on subagents to guide us". Read beside 00:42: helpers now do work, the seat still judges.
- `loop/map_suite_speed_2026-12-21-D.md` (lap 1's main job, with his rulings).
- The guide, opened and read by this seat: https://claude.dev/blog/getting-the-most-out-of-opus-5-6/
- `research/token_plumbing_outside_2026-12-21.md:77-85`: helpers cost more in total. This week that is accepted.
- `librarian/2026-12-22.laptop.md`: usage terms and meter.
- Added 02:2x, missed when this map was written: `exo_memory/research/review_convergence_2026-12-06.md:40-54` (when a review stops), `running_only_the_tests_a_change_needs_2026-11-25.md:74-114`, `mutation_testing_at_scale_2026-12-03.md:29-34`. For the landing packet and the next pass.

## Blocker, before any swarm
Builder panes deny `Agent(general-purpose)`, `claude`, `critic`, `Plan` and the Workflow tool (main.rs:6093, 6098-6112). They keep web-fetch, researcher, room-reader, Explore, claude-code-guide (:6218), which read and do not build. So a builder cannot spawn a working helper today.
- Smallest way through (inferred, not tried): one new definition in `~/.claude/agents/`, e.g. `swarm-worker.md`, with edit and shell tools and a short prompt. The deny list names types, so a new name should pass with no Rust change. It must be on each machine.
- Must do: a pane spawns one and it edits a file in the pane's worktree. If refused, the deny list changes, which needs a build and a restart.

## The swarm shape
1. The seat reads the packet and splits its own node into 3-5 parts with separate files or questions.
2. Helpers work in parallel. Each gets the goal, the score, its files, and what is out of scope.
3. The seat merges, opens the evidence itself and decides. One fresh helper then criticises the result. Two rounds at most.
4. One hand-back per seat, naming the helpers used. Helpers never ring, commit or push.
- Machine limit: 32 threads, 32 GB, two heavy-run slots by default. Rust builds queue, so helpers read, time, draft and review; the seat builds.

## Keeping a swarm from thinking alike (added 01:0x, his 00:58: "did we account for diversity collapse"; it had not been)
His, 09-20: "Diversity collapse are the models working correctly, they are just brain dead and converge on the wrong answer." So agreement is not the failure. Agreeing on something wrong is.
**Where it applies:** only where several helpers answer the SAME question: why the suite is slow (pieces 2, 3), which tests to delete (2), attacks on the two gates (4, 5), and every critic. Helpers on separate files need none of this.
1. **Answer first, compare after.** Helpers on one question do not see each other's answers, or the seat's own guess, until theirs is written.
2. **Give each a different way in, not a different personality.** One runs it, one reads the code, one reads the history. On pieces 2 and 3 one helper gets none of this map's leads, including "real waits" and `install-only`.
3. **The critic runs on the other model.** Fable seats use an Opus critic; Opus seats use a Fable one (`swarm-worker` with `model: fable`; tested on L 12-22 under a builder's launch settings: it ran on claude-fable-5-2). It gets the result and the goal, not the reasoning.
4. **Pick on evidence. Never vote or blend.** A finding only one helper had is opened before it is dropped.
5. **One line in the hand-back:** which findings came from one helper only, and which of those held up. A check that found nothing says what it tried.

Why, from our own runs:
- `loop/l045_score_2026-09-08.md:100, :120`: 8 of 15 real extra defects were found by exactly one reader; "the vantage was the condition, not the pane".
- `loop/l039_score_2026-09-07.md:39-40`: two readers on one brief each found 23 of 24 and missed the same one.
- `journal/2026-08-11.md:90-95`: 45 of 45 "confirmed" on a set about 18% wrong.
- `loop/third_run_result_2026-09-20.md:11, :80, :86`: three readers, same object, different ACCESS. The most restricted one (text only) found 5 real items the two better-equipped readers missed (4 by a looser unit; not audited against A's list; one object, one reader per condition). Two earlier runs that varied instructions hit the ceiling. The rule it tested: "Diversity of inputs decorrelates retrieval; diversity of instructions does not."
- `map/M.md`, 09-21 (c6acc1fc9): "AVOIDED, not explained". The warning number kept that night: per lap, packets where the pane contradicted its brief and was right. Toward zero while everything stays green = collapse. No count found since 09-21.
- So, for the next lap's packets: rule 2's way in is first a difference in what the helper is GIVEN (files, a run, the history, or only the text), then the one short line. And the librarian counts the warning number at L398's collation, from the hand-backs; nobody runs anything for it.
Why, from outside (abstracts read, not the full papers):
- Independence matters more than headcount: arXiv 2604.18005 (collapse comes mainly from how agents interact), 2605.00914 (small 7-8B models: debate cost 2.1-3.4x the tokens for equal or lower accuracy).
- Picking beats blending: 2603.20324 (a diverse team with a judge won 0.810 against one model; a same-model team 0.512).
- On mixing models the papers DISAGREE: 2602.03794 has 2 diverse agents matching 16 alike; 2610.09824 finds mixed models do not reduce the risk; 2506.07962 finds stronger models share errors even across makers. So rule 3 is an extra; rules 1, 2 and 4 carry the weight.
- **Anthropic's own version** (01:0x, his: "does anthropic have their own version of the diversity collapse problem and a solution for it?"; sections read, not the whole paper): they call it "entropy collapse". https://alignment.anthropic.com/2026/automated-w2s-researcher/ 3.1, 3.2 and lessons; https://www.anthropic.com/research/automated-alignment-researchers. Nine parallel Claudes on one prompt settled on a few ideas; giving each its own SHORT, VAGUE direction "effectively prevents" it and did better. Handing them ready-made specific ideas brought the skew back; verification and debate helped "to some extent" only; fixed step lists hurt. One research task, Opus 4.6.
- So, for the next lap's packets: rule 2's way in is one short line per helper, never a list of steps or ready-made ideas. L398's packets already fit; no change to them.
- Open disagreement: Claude Code's agent-teams page recommends helpers arguing to disprove each other when a root cause is unclear; 2605.00914 found debate no better on small models. We keep "answer first, compare after".
- **Rank** (01:12, his: seats above the builders prime them to trust the seat over their own thought): real and measured, and it works by the lower agent not looking for itself. `research/authority_between_agents_2026-12-22.md`, and what changes in the lap itself is first in "The queue after L398". Not in L398.
Falsifier: if no finding in L398 came from one helper alone and held up, the ways in were not different, and putting several helpers on one question was waste.
Not a study: no new instrument, no extra pass.

## Models (his to rule; the change takes a config edit and a relaunch of the seat)
The guide: Fable 5.2 to lead other agents and for days unattended; Opus 5.6 for drawings, 3D and screenshots, for open problems with a score, and at medium for common features and fixes. It says nothing on review.
| Seat | Model | Why |
|---|---|---|
| Chair | Fable (change) | leads every seat: the guide's own Fable case |
| A | Fable (stays) | leads the hardest Rust nodes |
| E, O | Fable (change) | recent nodes lean to reads and judging; my lean, the guide does not cover it |
| Third Place | Fable (stays) | as set |
| B, C | Opus 5.6 | the hub, stills, Blender: its clearest lead |
| P | Opus 5.6 | small edits, briefs, words |
| Harmonia, librarian | Opus 5.6 | landing is routine work; the librarian by his 00:33 word |
Helpers: Opus 5.6 at medium by default, Sonnet for plain reading.
- Fable's cap: up to 50% of the weekly limit, and it uses limits faster (support.claude.com article 15424964, by a web-fetch agent). Seats and helpers both count. His Fable share so far this week: not on our meter; Settings > Usage may show it.

## Where our cores and rules work against Opus 5.6
1. **Testing.** It checks more by default; our text asks for more again. `~/.claude/CLAUDE.md:3` (suite after every change), BUILDING.md:57/139/692/722 (full suite per landing), harmonia.md step 2. Replace with his 12-21 ruling, near the guide's words: tests for what changed, once; no re-running passing tests; check fully on risky changes.
2. **Stopping when another agent objects.** It can halt on a wrong objection. Our loop is built on seats catching each other, and no core says a finding can be wrong. Add to shared.md: weigh another seat's finding against the file; if it is wrong, say why and go on. His word, the safety limits and the gates still bind.
3. **Over-specified packets.** It does best with the outcome, a score and an open method. main.md's packet list has a measure but does not say to leave the method open.
4. **Scope.** Add: list other work at the end and leave it.
5. **Asking first.** `~/.claude/CLAUDE.md`, "Task Decomposition", asks clarifying questions before non-trivial work; builders in a lap cannot ask him. Scope that to seats he is talking to.
6. **Effort.** His, 00:45: "i turned everyones effort to xhigh too" (saved for opus-5-6 and fable-5-2). The guide starts at medium and says 5.6 already checks more, so item 1 matters more at xhigh. Helpers stay at medium (CLAUDE_CODE_SUBAGENT_EFFORT in ~/.claude/settings.json).
Already right: key rules sit in each seat's core, not relayed; the "one check per change" rule.
Keep the cores the same size: replace lines, do not stack them.

## Laps
**Lap 1, tonight: make the room fast.** Pieces:
- a. swarm-worker, proven from one pane (first; the rest depend on it).
- b. The six core and rule changes above, with suite map piece 1.
- c. Time every main.rs test (869 s over 1,941), then cut the slow ones. Score: whole suite under 5 minutes.
- d. Prune wording-only tests, each named with a reason.
- e. Time the JS suite and cut it.
- f. The two refusals (suite map piece 5).
c and d both touch main.rs: one owner, or in sequence. One landing at the end, one full suite.
**Lap 2: the T-180 hub.** PARKED by him until lighthouse work is done (map_blender_world:373), so it opens on his word after lap 1. Brief: map_blender_world:375. His numbers needed: spiral grade (10% = 13.1 m radius, 8% = 16.2 m, 6% = 21.4 m; today 11.76% at 11.2 m) and lane width (today 4.6 m).

## State at opening (00:5x), which replaces the rows above where they differ
- **Swarm unlock: DONE by the librarian.** `dev/shell/agents/swarm-worker.md` (Opus, medium, six tools, no CLAUDE.md), listed in `dev/shell/install.ps1`, installed on L. Checked: a throwaway session on `builder-launch.settings.json` ran two at once and each edited its own file; install-only 1/1, install-fresh-home 6/6, agent-first-call 3/3.
- A pane that was already running may not offer the new type (not checked). If it does not, that pane goes fresh first.
- **Models:** E and O are on Fable by his own switch, kept in `seat_models`. The chair is on Opus 5.6: he looked at `/model` and kept it.
- **Effort:** every seat xhigh, his. Helpers medium.
- **Windows:** O and P 600k, librarian 400k; chair and Harmonia 250k by his reason: the librarian's map carries what the next pass needs.

## L398, the pieces (files that do not overlap run at once)
| # | Piece | Files | Tier |
|---|---|---|---|
| 1 | The rules: suite map piece 1 and "Where our cores and rules work against Opus 5.6" above. Same size or smaller. Copy `~/.claude/CLAUDE.md` before editing it. | brief/BUILDING.md, brief/core/*.md, ~/.claude/CLAUDE.md | check it |
| 2 | Rust suite: per-test times first, then cut the slow, then prune wording-only tests by name. Includes a time limit on tests that can hang (`mcp::send_to_pane_tests`, two blocked 15 min on 12-21) and `DirsGuard` on other rows that read the room twice. | src/main.rs and the other src/*.rs test modules, one owner | check it |
| 3 | JS suite: time every file, cut the slow ones. Lead: `install-only.test.js` took 69.6 s for one test. | consonance/tools/js-suite.js and slow *.test.js, not those owned by 5 or 6 | check it |
| 4 | The two refusals: "prove it" must name what it touches; one landing per lap (suite map piece 5). | the packet gate and its test, GATES.md | prove it: a room gate |
| 5 | The delete-gate rework, from `d752-gates2-O` 593638f67. First row: E's prefix-row.test.cjs; then E's attack sets review, review2, review3 (librarian/2026-12-18.md:150). | consonance/hooks/delete-gate.js and its test | prove it: guards deletes |
| 6 | Small JS leftovers: pace line shows $0.00 on first calls (E N2); lap ids and a room path in code comments (N4, N6); the credit figure in the status line, and credit day 27 unproven (Harmonia, L397 part 1); the stale comment at dream-gate.test.js:219-221; claim-check.test.js false green under CONSONANCE_DREAM=1. | haiku-reader.js, credit-pace.js, usage-ledger.js, those two tests | check it |
Score: whole suite under 5 minutes, before and after figures from the same command. One landing, one full suite, at the end.
Order: 1 lands with the rest, but its words hold from the packets on: tests for what you changed, once.
Rust builds share two heavy slots, so only piece 2 builds Rust.

## The queue after L398 (from D's handoff, L's handoff, OWED)
**The one list is now `exo_memory/loop/plan_after_restart_2026-12-22-L.md`; what follows is the detail behind it.**
**First, the lap itself: the builder looks before it hears our leads** (his 01:18: "shouldnt we change how every lap runs not with a lap, but by changing how the lap functions itself here from what we just learnt? Or do you believe consonance as it was built before is still solid"). It goes in beside item 2 below, same file.
- Why: `research/authority_between_agents_2026-12-22.md`. And our own count, hand-backs dated 12-14 to 12-22: 397 files, **0** use the `premise_disputed:` line (a loose word search finds about 38 that disagree with a packet some other way, false hits included). Against each other the builders do say no: 9 HOLD and 4 RED beside 160 GREEN. So no is alive sideways and thin upward. Not proof: the packets may also have got better since September.
- **Change 1, two files where there was one.** The packet holds his words, the goal, the score, the files, and only claims we checked, with the path. Everything we suspect goes in a leads file beside it. The builder writes its own read, a few lines, to a named file; until that exists, opening the leads file is refused (a hook on Read and Bash, same kind as `consonance/hooks/reread-guard.js`). Where a claim sits says what it is, so no labels.
- **A packet with no leads has no extra step.** A plain edit never pays for this.
- **Change 2, `BRIEF:` replaces `premise_disputed:`.** Every hand-back carries one line: `BRIEF: held`, or `BRIEF: wrong: <what, path>`. Missing is a form red that comes straight back to the builder, as a missing `VERDICT:` does (`graph_gates.rs` is_form). `wrong` goes to the chair as a dispute does today. Counting the lines gives the 09-21 warning number for free.
- Leave alone: separate windows, builders reviewing builders, checks that can fail, one pass with no send-back loop, Harmonia landing from disk. The research backs these.
- Must do, as tests: the leads file is refused before the own read and opens after it; a packet with no leads opens as today; a hand-back with no `BRIEF:` line comes back once with the fix; the hook fails open on its own error, with a row saying so.
- Falsifier: over the first three laps with leads, if the own reads only repeat what the leads file says and `BRIEF: wrong` never appears where a later landing finds our claim was wrong, the lock did nothing: remove it and keep the `BRIEF:` line.
- Split 01:4x: the lock (change 1) and item 5 below opened as L399, map_look_first_2026-12-22-L.md, on the free panes. Change 2 (`BRIEF:`) needs graph_gates.rs, which L398 reserves, so it goes first in the Rust lap.

**The code itself** (his 01:44, 01:47, 01:50): map_code_audit_2026-12-22-L.md has the faults by pattern and the order; map_code_integrity_2026-12-22-L.md has the shape. "Nothing gets lost" leads the Rust lap below. The split of main.rs runs alone right after it (his yes, 02:17). None of it starts before L398 and L399 have landed and the app has restarted.

**Next lap: the Rust leftovers**, on the faster suite. mcp.rs and graph_gates.rs overlap piece 2's tests, so not at the same time.
1. Ring digest reads the older pushed copy when local HEAD is ahead (mcp.rs:4153 DIGEST_REFS). First: today local main is ahead of origin, so this one is live now.
2. The hand-on gate trips on a code quote `Verdict::` (graph_gates.rs:467).
3. "Did not reply" on a slow send that did go (N3); a board line when the reader falls back (N1); effort as a parameter of `ask`.
4. heavy-run: work that outlives a stopped holder can share a slot (OWED, held).
5. A landed hook installs itself on the other machine at launch, so his start-up hook dialog stops coming back (his 12-21 09:5x: "i am sick of these hook errors popping up on startup"). launch.ps1:186 only reports today. Must keep: never overwrite a local edit.
7. A chair ring to the librarian waits for the end of the turn instead of sending Esc (main.rs, NEWER ORDER). Why: 12-22 01:44 a status ring cut off this seat mid-answer to him. A new order to a builder keeps cutting in. Must do, as a test: a ring to the librarian mid-turn is queued and arrives when the turn ends.
6. Words: src-tauri/src/MAP.md:111 files machine_identity under Launch. The installed SEED.md matches no commit: diff before any install.
8. A map or packet whose READ FIRST names no research file is refused, unless it says `research: none, searched <words>`. The rule was words only, and L398's packets named the index alone while three files on its own subject sat unopened. Falsifier: over the next five laps, a hand-back finds a research file on its subject that the list left out.
Then one restart on L, hub closed.

**D only:** swap in its staged exe or rebuild; carrier-drift rows 17/22/37 and sourced row 7; why C: still fills; the 12 TB drive move.
**Not work:** scan_D745's owed pass predates the 12-21 suite ruling. The keep-warm trial was withdrawn 12-20.

**His to answer**
- The API key, before the 12-27 credit renewal: he sends a screenshot. The rest of the credit lane waits on it, and on a yes to the Agent SDK as a new dependency.
- Q1 publish at close: wire in or delete. Q2 the two-machine git state set: stay or go. Q3 delete the old staged exes on D.
- 18 finished branches: move them to archive/ (OWED "piece C").
- Slider, launcher six, R3, fused sense, design/films: unchanged.

**Then the hub**, his 05:0x "save this after lighthouse work". Needs his spiral grade and lane width.
**Waiting on others:** Rattle on Windows; native computer use, by about 12-27.

## Falsifiers
- A swarm is waste if the seat redoes its helpers' work, or first-pass greens fall against 12-21.
- After lap 1, read weekly % per hour from the ledger. If it is no higher than last night's, swarms did not raise use and a second lap in parallel is the lever.

## Absent
- No figure for how fast swarms move the meter. No test of Fable against Opus 5.6 on our own work.

# Map: swarm laps for the holiday window (L, 2026-12-22 00:5x, the librarian)

A plan for his word. No lap open, no ring sent. The chair splits and routes.

## READ FIRST
- His, 00:42: "lets plan out laps through the graph where each seat and builder spawns in a small swarm of subagents to converge on the solutions we need. It is the only way we will use more of it, also, we need to utilize fable as much as we can, which seats and builders should be fable over the new opus 5.6?"
- His, 00:43, with the guide's link: "it could mean we might need to change our cores and mds if we work against how the new model drives"
- His, 12-06: "even if it would work we shouldnt rely on subagents to guide us". Read beside 00:42: helpers now do work, the seat still judges.
- `loop/map_suite_speed_2026-12-21-D.md` (lap 1's main job, with his rulings).
- The guide, opened and read by this seat: https://claude.dev/blog/getting-the-most-out-of-opus-5-6/
- `research/token_plumbing_outside_2026-12-21.md:77-85`: helpers cost more in total. This week that is accepted.
- `librarian/2026-12-22.laptop.md`: usage terms and meter.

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

## Falsifiers
- A swarm is waste if the seat redoes its helpers' work, or first-pass greens fall against 12-21.
- After lap 1, read weekly % per hour from the ledger. If it is no higher than last night's, swarms did not raise use and a second lap in parallel is the lever.

## Absent
- No figure for how fast swarms move the meter. No test of Fable against Opus 5.6 on our own work.

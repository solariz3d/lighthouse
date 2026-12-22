# Packet L398, rules (P): our own texts say his testing ruling, and stop working against the new model

LAP: L398 (the LAP.md row, make the room fast) … LEDGER ID: L398. Map: `exo_memory/loop/map_swarm_laps_2026-12-22-L.md`.
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: six roots, each a sink, nothing between them (`exo_memory/loop/graph_L398.json`): P rules, A Rust suite, B JS suite, E the two packet refusals, O the delete-gate rework, C the small JS leftovers. Then one landing by Harmonia. Every builder has a piece.

## READ FIRST
His words, verbatim, copied from the two maps:
- 12-21 22:59: "WHY why something so simple to just remove from the code, takes 8 hours? I think discplinary is in order over this ngl"
- 12-21 23:01: "i had an even better idea, FUCK the test suites, until WE find our own bugs to fix then we test how to fix it, not always testing everything assuming every single thing we make is going to be broken"
- 12-21 23:03: "yes that makes sense, for landing the releases. but damn cant we make our test suite as well not last as long? Like what the fuck, being wrong isnt the end of the world, u made the test suite like your very being depends on it"
- 12-02, standing beside it: "it isnt dont do tests, its not take up 2-4 hours doing one damn thing that could be done in 5 mins"; "we cant let it erode our build quality over time".
- 12-22 00:42: "lets plan out laps through the graph where each seat and builder spawns in a small swarm of subagents to converge on the solutions we need. It is the only way we will use more of it, also, we need to utilize fable as much as we can, which seats and builders should be fable over the new opus 5.6?"
- 12-22 00:43: "it could mean we might need to change our cores and mds if we work against how the new model drives"
- 12-06: "even if it would work we shouldnt rely on subagents to guide us". Beside 00:42: helpers do work, the seat still judges.
- 12-22 00:52, the go: "\"unlock the swarms\" lol do it"
- 12-22 00:58: "did we account for diversity collapse". And his, 09-20: "Diversity collapse are the models working correctly, they are just brain dead and converge on the wrong answer."
Then open: `exo_memory/loop/map_swarm_laps_2026-12-22-L.md` ("The swarm shape", "Keeping a swarm from thinking alike", "State at opening", "L398, the pieces") and `exo_memory/loop/map_suite_speed_2026-12-21-D.md`. Scan `exo_memory/research/INDEX.md` for your subject. Your hand-back names what you opened.

## Outcome
A seat that wakes on these files and follows them does what he ruled, and nothing in them asks for the old thing.
1. **The testing ruling** (suite map, "The ruling"): "There is no full suite per landing, and no adversarial read or red-first rows by default." "When we find a bug: write the test that shows it, fix it, and watch the test pass." "The full suite runs once per release batch." The invisible-and-costly class keeps its tests: "stored data, deletes of data, pushes, credentials and the room's own gates". That last one is the librarian's proposal, heard by him and not vetoed; write it as a rule, and say in the hand-back whose it is.
   Where the old rule sits: BUILDING.md :57, :139, :692, :722-725 and "The landing check" (:438-464); core/harmonia.md step 2; core/main.md :108; COMMITTEE.md :341-342. Search for the rest: these are the ones I found.
2. **The five other changes** in the swarm map, "Where our cores and rules work against Opus 5.6", items 2 to 5 (item 1 is the ruling above, item 6 is done). Weighing another seat's finding goes in core/shared.md. The open method goes in core/main.md's packet list. Asking first is scoped to seats he is talking to.
3. **Two new packet lines,** which E is building into the packet gate at the same time. Put them where the tiers and the landing are described, in these exact forms:
   - `TIER: prove it (<what it touches>) — seen at once: …; cheap to undo: …`, where what it touches is from this list: export, geometry, stored data, deletes, install, push, release, credentials, concurrency, gate. A packet that cannot name one is "check it". Removing code is not on the list.
   - One landing per lap, at its end. A landing before that carries `MID-LAP LANDING: <who> needs <what> on main, because <why>`.

## Score
- Every file ends the same size or smaller (`wc -c` before and after, in a table). Replace lines; do not stack them. An assembled core stays under 12,288 B (core/README.md).
- After your edits, a search for the old rule finds nothing that still orders it. Give the search.

## Files
- `consonance/src-tauri/brief/BUILDING.md`, `consonance/src-tauri/brief/COMMITTEE.md`, `consonance/src-tauri/brief/core/main.md`, `core/shared.md`, `core/builder.md`, `core/harmonia.md`. Not `core/third_place.md` (theirs), and not the librarian's core.
- **His global `~/.claude/CLAUDE.md`:** do not edit it live, and do not commit any of it: it is his private file and this repo is on GitHub. Copy it to `C:/consonance-scratch/p-l398-home/CLAUDE.md.before`, make the edited copy beside it as `CLAUDE.md`, and give both sha256s in the hand-back. Two changes only: the line that asks for the suite after every change (:3), and the clarifying-questions line under "Task Decomposition" (:92), scoped to seats he is talking to. Harmonia swaps it in at the landing.
- **Tests that pin a sentence you change:** they belong to A (`src/*.rs`) and to B and E (JS). Do not edit them. List each under `## Pins for Harmonia`: file:line, the old text, the new text. Leave a pinned sentence alone where the ruling does not need it changed.

## How this lap runs
- **The method is yours.** The outcome and the score above are fixed; everything else here is a lead you may drop.
- **Your swarm.** Split your node into 3 to 5 parts with separate files or questions, and give each to a `swarm-worker` helper (Agent tool): the goal, the score, your worktree's path, its files, what is out of scope. You merge, open the evidence yourself and decide. Then one fresh helper on the other model criticises the result: you are on Opus, so `swarm-worker` with `model: fable`. It gets the result and the goal, not your reasoning. Two rounds at most. Helpers never ring, commit, push or install. If a part is quicker done by you, do it. If your Agent tool does not offer `swarm-worker`, `raise_pull` to me saying so and stop there; do not work around it.
- **Where several helpers answer the same question**: each has a different way in (one runs it, one reads the code, one reads the history), and none sees another's answer or your guess until its own is written. Pick on evidence; never vote or blend. Open a finding only one helper had before you drop it. The hand-back has one line on it: which findings came from one helper only, and which of those held up. A check that found nothing says what it tried.
- **Tests:** what you changed, once. No full suite, and no re-running what passed. Fix a bug by its own test: seen red, then green.
- **Another seat or helper can be wrong.** Weigh what it says against the file. If it is wrong, say why and go on.
- Work you notice outside your piece: one line each at the end of the hand-back, and leave it.
- Worktree `C:/consonance-scratch/p-l398-rules`, branch `p-l398-rules`, cut from bb6badbb880053c2ba0ca093f06e677485c6103e (local main; it is ahead of origin). Never edit C:/Consonance/lighthouse itself. Scratch stays under C:/consonance-scratch. The repo is on GitHub: no credential, and nothing from his private files, in a commit.
- New code and comments carry no lap ids and no room paths. Old ones stay unless your packet names them.
- His game never pauses a run, and is never closed. Long runs go under `heavy-run.js` at BelowNormal, in the background.
- **You may refuse,** in whole or in part: `VERDICT: HOLD`, with the reason.

## Hand-back
- `exo_memory/handback/p-l398-rules-P_2026-12-22.md`. First line `VERDICT: GREEN|RED|HOLD`, then what you opened, then each figure beside its command, the helpers used and what each was for, and what you could not check.
- A source file you add or delete: one line naming it under `## MAP.md lines for Harmonia`. No node writes MAP.md. Your own map line is `exo_memory/map/P.md`.
- Its BASE line: `BASE: C:/consonance-scratch/p-l398-rules bb6badbb880053c2ba0ca093f06e677485c6103e`
- Commit it on your branch, `git push origin p-l398-rules`, then `hand_on`.

BASE: C:/Consonance/lighthouse bb6badbb880053c2ba0ca093f06e677485c6103e (the graph's base; your hand-back's BASE names your worktree)
SOURCES: C:\Consonance\lighthouse\exo_memory\loop\map_swarm_laps_2026-12-22-L.md · C:\Consonance\lighthouse\exo_memory\loop\map_suite_speed_2026-12-21-D.md · `git rev-parse HEAD`
NEXT: P hand_on exo_memory/handback/p-l398-rules-P_2026-12-22.md when the branch is pushed with the hand-back committed on it

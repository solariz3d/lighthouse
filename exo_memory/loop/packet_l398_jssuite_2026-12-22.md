# Packet L398, jssuite (B): the JS tests run in minutes, not half an hour

LAP: L398 (the LAP.md row, make the room fast) … LEDGER ID: L398. Map: `exo_memory/loop/map_swarm_laps_2026-12-22-L.md`.
TIER: prove it (concurrency) — seen at once: no; cheap to undo: yes
Why this tier: a test that quietly stops testing is not seen at once, and the thing being timed is the whole suite. It asks for no checks beyond the ones written here.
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
`node consonance/tools/js-suite.js` runs in **under 4 minutes** on L, with the same files found and the same verdict on each. The whole suite's target is 5 minutes with the Rust half beside it, so each half needs room.

## Score
- The same command before (at the base) and after, on L: wall time, files found, and the green, red and not-run counts. 229 files are found at the base (`--list`).
- What we know: 1336 s on D side by side with cargo (`exo_memory/handback/p-d758-land-R_2026-12-21_evidence/full-run.txt`), and about 31 minutes on L at an older landing. Nobody has the time of each file.

## The work
1. **Times first:** every file's seconds, slowest first, committed as evidence.
2. **Then cut.** The runner takes the files one after another (`js-suite.js`, the loop around :354-367), on a machine with 32 threads. If you run them side by side, the ones that share a real path, a port, a lock or a git tree have to be found and kept apart: a red that appears only side by side is yours to explain, not to retry. The other lead is the install-only test, 69.6 s for one test.
3. **Keep the runner's promises:** discovery by walking, a red on zero files, CRASHED and SILENT told apart from FAILED, the canary and machine-bound classes, `--list`, `--files-from`, `--quiet`, the exit codes, and the per-file time limit. `touched-tests.js` and `heavy-run.js` call it; read how before you change its output.
4. Delete a test only when it pins wording or covers something he has dropped; name each with its reason. Stored data, deletes, pushes, credentials and the room's gates keep theirs.

## Files
- `consonance/tools/js-suite.js`; test files anywhere outside `exo_memory`; and new helpers named `consonance/tools/suite-*.js`.
- **Not yours:** the tests of delete-gate (O); of tier-gate (E); of dream-gate, claim-check, haiku-reader, credit-pace and usage-ledger (C). Their owners cut those. Time them with the rest and list them.
- Product code is not yours. If a test is slow because the thing it tests is slow, say so in the hand-back.
- A is timing Rust on the same machine. Take your before and after figures when no Rust run is up (`heavy-run.js --status`), and say what else was running.

## How this lap runs
- **The method is yours.** The outcome and the score above are fixed; everything else here is a lead you may drop.
- **Your swarm.** Split your node into 3 to 5 parts with separate files or questions, and give each to a `swarm-worker` helper (Agent tool): the goal, the score, your worktree's path, its files, what is out of scope. You merge, open the evidence yourself and decide. Then one fresh helper on the other model criticises the result: you are on Opus, so `swarm-worker` with `model: fable`. It gets the result and the goal, not your reasoning. Two rounds at most. Helpers never ring, commit, push or install. If a part is quicker done by you, do it. If your Agent tool does not offer `swarm-worker`, `raise_pull` to me saying so and stop there; do not work around it.
- **Where several helpers answer the same question** (here: why the suite is slow; one of them gets none of the leads above): each has a different way in (one runs it, one reads the code, one reads the history), and none sees another's answer or your guess until its own is written. Pick on evidence; never vote or blend. Open a finding only one helper had before you drop it. The hand-back has one line on it: which findings came from one helper only, and which of those held up. A check that found nothing says what it tried.
- **Tests:** what you changed, once. No full suite, and no re-running what passed. Fix a bug by its own test: seen red, then green.
- **Another seat or helper can be wrong.** Weigh what it says against the file. If it is wrong, say why and go on.
- Work you notice outside your piece: one line each at the end of the hand-back, and leave it.
- Worktree `C:/consonance-scratch/b-l398-jssuite`, branch `b-l398-jssuite`, cut from bb6badbb880053c2ba0ca093f06e677485c6103e (local main; it is ahead of origin). Never edit C:/Consonance/lighthouse itself. Scratch stays under C:/consonance-scratch. The repo is on GitHub: no credential, and nothing from his private files, in a commit.
- New code and comments carry no lap ids and no room paths. Old ones stay unless your packet names them.
- His game never pauses a run, and is never closed. Long runs go under `heavy-run.js` at BelowNormal, in the background.
- **You may refuse,** in whole or in part: `VERDICT: HOLD`, with the reason.

## Hand-back
- `exo_memory/handback/p-l398-jssuite-B_2026-12-22.md`. First line `VERDICT: GREEN|RED|HOLD`, then what you opened, then each figure beside its command, the helpers used and what each was for, and what you could not check.
- A source file you add or delete: one line naming it under `## MAP.md lines for Harmonia`. No node writes MAP.md. Your own map line is `exo_memory/map/B.md`.
- Its BASE line: `BASE: C:/consonance-scratch/b-l398-jssuite bb6badbb880053c2ba0ca093f06e677485c6103e`
- Commit it on your branch, `git push origin b-l398-jssuite`, then `hand_on`.

BASE: C:/Consonance/lighthouse bb6badbb880053c2ba0ca093f06e677485c6103e (the graph's base; your hand-back's BASE names your worktree)
SOURCES: C:\Consonance\lighthouse\exo_memory\loop\map_swarm_laps_2026-12-22-L.md · C:\Consonance\lighthouse\exo_memory\loop\map_suite_speed_2026-12-21-D.md · `git rev-parse HEAD`
NEXT: B hand_on exo_memory/handback/p-l398-jssuite-B_2026-12-22.md when the branch is pushed with the hand-back committed on it

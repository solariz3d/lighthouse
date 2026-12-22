# Packet L398, leftovers (C): the credit figure he can see, and the small JS debts

LAP: L398 (the LAP.md row, make the room fast) … LEDGER ID: L398. Map: `exo_memory/loop/map_swarm_laps_2026-12-22-L.md`.
TIER: prove it (install) — seen at once: yes; cheap to undo: yes
Why this tier: the status line is an installed hook. It asks for no checks beyond the ones written here.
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
1. **The credit figure shows in the status line** beside `7d N%`, only when the switch in Settings is on (`api_credit_helpers` is a JSON `true`). The line is built in `consonance/hooks/usage-ledger.js`, in `handle`. It runs several times a turn: it must stay quick, never throw, and say nothing when there is no ledger. The installed copy lives in `~/.claude/shell`, away from the repo, so settle how it finds `credit-pace.js`; if that needs an installer row, `dev/shell/install.ps1` is yours for that row only.
2. **$0.00 on the first calls** reads as broken (E's N2). One call is about $0.0035. Under $1, show enough places to see it move.
3. **Credit day 27 is an assumption:** it is the next stated date, not a proven monthly day. The tool's text says so until a second credit date is seen.
4. **Comments:** take the lap ids and room paths out of `haiku-reader.js`'s header, `credit-pace.js`, and `ui/app.js` :36 and :59 (E's N4, N6). This settles N4: the no-lap-ids rule binds new code, and older comments stay as they are.
5. **The stale comment** at dream-gate's test :219-221, which says log-trim.js has no dream guard. It has one now; check, then correct it.
6. **A false green:** claim-check's test passes 1/1 when CONSONANCE_DREAM=1 is set around it, having tested nothing. Make it fail or test for real in that case.

## Score
- Items 1, 2 and 6 each have a test seen red, then green. The others are read back.
- Show the status line's text for: switch off; on with no ledger; on with one call; on with a normal month.
- The seconds each of your five test files takes, before and after. Cut a slow one: they count toward the 5-minute suite, and B leaves them to you.
- No API call and no credential.

## Files
- `consonance/hooks/usage-ledger.js`, `consonance/tools/credit-pace.js`, `consonance/tools/haiku-reader.js`, `consonance/ui/app.js` (those two comments), and the tests of usage-ledger, credit-pace, haiku-reader, dream-gate and claim-check. `dev/shell/install.ps1` only as in item 1.
- Do not install. Harmonia does, at the landing.

## How this lap runs
- **The method is yours.** The outcome and the score above are fixed; everything else here is a lead you may drop.
- **Your swarm.** Split your node into 3 to 5 parts with separate files or questions, and give each to a `swarm-worker` helper (Agent tool): the goal, the score, your worktree's path, its files, what is out of scope. You merge, open the evidence yourself and decide. Then one fresh helper on the other model criticises the result: you are on Opus, so `swarm-worker` with `model: fable`. It gets the result and the goal, not your reasoning. Two rounds at most. Helpers never ring, commit, push or install. If a part is quicker done by you, do it. If your Agent tool does not offer `swarm-worker`, `raise_pull` to me saying so and stop there; do not work around it.
- **Where several helpers answer the same question**: each has a different way in (one runs it, one reads the code, one reads the history), and none sees another's answer or your guess until its own is written. Pick on evidence; never vote or blend. Open a finding only one helper had before you drop it. The hand-back has one line on it: which findings came from one helper only, and which of those held up. A check that found nothing says what it tried.
- **Tests:** what you changed, once. No full suite, and no re-running what passed. Fix a bug by its own test: seen red, then green.
- **Another seat or helper can be wrong.** Weigh what it says against the file. If it is wrong, say why and go on.
- Work you notice outside your piece: one line each at the end of the hand-back, and leave it.
- Worktree `C:/consonance-scratch/c-l398-leftovers`, branch `c-l398-leftovers`, cut from bb6badbb880053c2ba0ca093f06e677485c6103e (local main; it is ahead of origin). Never edit C:/Consonance/lighthouse itself. Scratch stays under C:/consonance-scratch. The repo is on GitHub: no credential, and nothing from his private files, in a commit.
- New code and comments carry no lap ids and no room paths. Old ones stay unless your packet names them.
- His game never pauses a run, and is never closed. Long runs go under `heavy-run.js` at BelowNormal, in the background.
- **You may refuse,** in whole or in part: `VERDICT: HOLD`, with the reason.

## Hand-back
- `exo_memory/handback/p-l398-leftovers-C_2026-12-22.md`. First line `VERDICT: GREEN|RED|HOLD`, then what you opened, then each figure beside its command, the helpers used and what each was for, and what you could not check.
- A source file you add or delete: one line naming it under `## MAP.md lines for Harmonia`. No node writes MAP.md. Your own map line is `exo_memory/map/C.md`.
- Its BASE line: `BASE: C:/consonance-scratch/c-l398-leftovers bb6badbb880053c2ba0ca093f06e677485c6103e`
- Commit it on your branch, `git push origin c-l398-leftovers`, then `hand_on`.

BASE: C:/Consonance/lighthouse bb6badbb880053c2ba0ca093f06e677485c6103e (the graph's base; your hand-back's BASE names your worktree)
SOURCES: C:\Consonance\lighthouse\exo_memory\loop\map_swarm_laps_2026-12-22-L.md · C:\Consonance\lighthouse\exo_memory\loop\map_suite_speed_2026-12-21-D.md · `git rev-parse HEAD`
NEXT: C hand_on exo_memory/handback/p-l398-leftovers-C_2026-12-22.md when the branch is pushed with the hand-back committed on it

# Packet L398, refusals (E): the packet gate holds two of his rules that text has not held

LAP: L398 (the LAP.md row, make the room fast) … LEDGER ID: L398. Map: `exo_memory/loop/map_swarm_laps_2026-12-22-L.md`.
TIER: prove it (gate) — seen at once: no; cheap to undo: yes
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
The rule "do simple things simply" has been written down five times and has not held (suite map, piece 5). After this, the packet gate holds it:
1. **"Prove it" must name what it touches.** The form: `TIER: prove it (<what it touches>) — seen at once: …; cheap to undo: …`, where what it touches is from this list: export, geometry, stored data, deletes, install, push, release, credentials, concurrency, gate. Without a name from the list the packet is refused, and the refusal says to write it as "check it". Today a "no" in either answer lets a prove-it packet through unnamed. Removing code is not on the list, and the refusal says so. Install and release stay on the list: they are in today's CATEGORIES and nobody ruled them out. `deletes` is new.
2. **One landing per lap.** A landing packet for a lap that has already had one, or while its other work is still out, is refused unless it carries `MID-LAP LANDING: <who> needs <what> on main, because <why>`. How the gate knows is yours to design from what is on disk. Where it cannot know, it allows, like the rest of this gate.
P is writing both forms into the briefs at the same time, word for word as above. If a form cannot work, say so in the hand-back and give the one that does.

## Score
- Each refusal has a test seen red on the base gate and green on yours, and each has a near-miss that must still pass.
- **False refusals:** run the old and the new gate over every packet in `exo_memory/loop` dated 2026-12-08 or later. Give the packets whose answer changes, and say of each whether the refusal is right. This lap's own packets must pass.
- The rule holds from the day it lands; older packets are not re-judged (the gate's GATE_SINCE is the pattern).
- One mutation run on the new rows, once, because it is a gate (COMMITTEE.md, "Tests test the code").
- Seconds for the gate's two test files, before and after. Cut them if they are slow.

## Files
- `consonance/hooks/tier-gate.js`, its two test files (`tier-gate.test.js`, `tier-gate.lap.test.js`), `consonance/tools/tier-gate.mutants.js`, `consonance/tools/lap-gate.mutants.js`, and `consonance/GATES.md`.
- Do not install it. Harmonia does, at the landing.

## How this lap runs
- **The method is yours.** The outcome and the score above are fixed; everything else here is a lead you may drop.
- **Your swarm.** Split your node into 3 to 5 parts with separate files or questions, and give each to a `swarm-worker` helper (Agent tool): the goal, the score, your worktree's path, its files, what is out of scope. You merge, open the evidence yourself and decide. Then one fresh helper on the other model criticises the result: you are on Fable, so `swarm-worker` as it is (Opus). It gets the result and the goal, not your reasoning. Two rounds at most. Helpers never ring, commit, push or install. If a part is quicker done by you, do it. If your Agent tool does not offer `swarm-worker`, `raise_pull` to me saying so and stop there; do not work around it.
- **Where several helpers answer the same question** (here: ways past the new refusals, and false refusals): each has a different way in (one runs it, one reads the code, one reads the history), and none sees another's answer or your guess until its own is written. Pick on evidence; never vote or blend. Open a finding only one helper had before you drop it. The hand-back has one line on it: which findings came from one helper only, and which of those held up. A check that found nothing says what it tried.
- **Tests:** what you changed, once. No full suite, and no re-running what passed. Fix a bug by its own test: seen red, then green.
- **Another seat or helper can be wrong.** Weigh what it says against the file. If it is wrong, say why and go on.
- Work you notice outside your piece: one line each at the end of the hand-back, and leave it.
- Worktree `C:/consonance-scratch/e-l398-refusals`, branch `e-l398-refusals`, cut from bb6badbb880053c2ba0ca093f06e677485c6103e (local main; it is ahead of origin). Never edit C:/Consonance/lighthouse itself. Scratch stays under C:/consonance-scratch. The repo is on GitHub: no credential, and nothing from his private files, in a commit.
- New code and comments carry no lap ids and no room paths. Old ones stay unless your packet names them.
- His game never pauses a run, and is never closed. Long runs go under `heavy-run.js` at BelowNormal, in the background.
- **You may refuse,** in whole or in part: `VERDICT: HOLD`, with the reason.

## Hand-back
- `exo_memory/handback/p-l398-refusals-E_2026-12-22.md`. First line `VERDICT: GREEN|RED|HOLD`, then what you opened, then each figure beside its command, the helpers used and what each was for, and what you could not check.
- A source file you add or delete: one line naming it under `## MAP.md lines for Harmonia`. No node writes MAP.md. Your own map line is `exo_memory/map/E.md`.
- Its BASE line: `BASE: C:/consonance-scratch/e-l398-refusals bb6badbb880053c2ba0ca093f06e677485c6103e`
- Commit it on your branch, `git push origin e-l398-refusals`, then `hand_on`.

BASE: C:/Consonance/lighthouse bb6badbb880053c2ba0ca093f06e677485c6103e (the graph's base; your hand-back's BASE names your worktree)
SOURCES: C:\Consonance\lighthouse\exo_memory\loop\map_swarm_laps_2026-12-22-L.md · C:\Consonance\lighthouse\exo_memory\loop\map_suite_speed_2026-12-21-D.md · `git rev-parse HEAD`
NEXT: E hand_on exo_memory/handback/p-l398-refusals-E_2026-12-22.md when the branch is pushed with the hand-back committed on it

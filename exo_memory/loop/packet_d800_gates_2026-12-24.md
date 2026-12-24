# Packet D800, node gates: pane B: the push and delete gates hold when they fail; the checkpoint fits

LAP: D800 — gates
PARALLEL: "going to bed soon, so we need you to lock in over the day when I sleep so we need a big plan, lets do an audit for all our plans we documented" (2026-12-24, exo_memory/loop/plan_day_2026-12-24-D.md)
TIER: prove it (push, deletes, gate) — seen at once: no; cheap to undo: yes
SPLIT: B the two gates and the checkpoint, then the two-second beat. Yours here: gates.

## His words
13:00 today: "going to bed soon, so we need you to lock in over the day when I sleep so we need a big plan". (loop/plan_day_2026-12-24-D.md:3)

## What must come out
1. **The gates** (`C:/Users/nname/Desktop/lighthouse/exo_memory/loop/OWED.md:98`). Today a push or a delete goes through when the gate's script cannot start or is killed at its 10 s. Wanted: a push or a delete is then stopped, **and no other command is.** Both gates run on every Bash and PowerShell call, so plain `onFailure: "block"` would stop every seat on a slow machine. See in Claude Code's own current docs what a hook can be narrowed by, for the version on this PC.
2. **The checkpoint** (`C:/Users/nname/Desktop/lighthouse/exo_memory/loop/OWED.md:99`). What `dev/shell/hooks/precompact.js` prints is cut at 10,000 characters and ours is 12,664: the end, with where the standing commitments live, is lost. Under 10,000, or that part first.
**The proof:** for each gate, one row red before and green after: a script that cannot start, and one that is too slow, on a push, on a delete, and on an ordinary command. For the checkpoint, one row red at 10,001.
**Wrong if** an ordinary command is ever stopped because a gate was slow.

**READ FIRST,** and name in the hand-back what you opened: C:/Users/nname/Desktop/lighthouse/exo_memory/research/hub_like_butter_2026-12-24.md, whole; C:/Users/nname/Desktop/lighthouse/exo_memory/research/frame_rate_standards_and_beyond_2026-12-23.md, sections 3, 5 and 6. For this piece: C:/Users/nname/Desktop/lighthouse/exo_memory/research/claude_code_updates_our_shape_2026-12-24.md, section 6, "Gates and permissions" and "What a compaction is given". The day's plan, for the order and its rules: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/plan_day_2026-12-24-D.md.

## Yours
`consonance/hooks/*.js`, `dev/shell/install.ps1`, `dev/shell/hooks/*.js`, `exo_memory/loop/checkpoint.py`.
Aim: 45 minutes. Half an hour over it: hand on what stands, with the rest named, and it is split.

## How to work
- Code: worktree `C:/consonance-scratch/b-d800-gates`, branch of that name, from lighthouse cb15c9bb4c0c1deee165496a67f758c385d3cb1f; never the room's own checkout. Hand-back: worktree `C:/consonance-scratch/b-d800-gates-rec` from the same commit.
- **Leave the live settings alone:** nothing in the .claude folder of this PC is written, not by you and not by the installer. Test on copies in scratch. A gate that wrongly stops everything would stop every seat with nobody here. The delete gate's own reading of commands is another piece, set aside: do not touch its rules.
- He is away for the day: no window on his screen, no sound, no drive in the game, no question to him. His game or hub open: no timing, and nothing of his is closed.
- E's timing run gets this machine alone. While an exclusive hold stands (`node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --status`), read and write code and run nothing. Heavy work goes through `heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, started in your own checkout, with an end of its own at 6 minutes.
- One look for what can be seen, with `world/map-stills`; `node C:/Users/nname/Desktop/lighthouse/consonance/benches/bench.js find "<what for>"` before any script. No new tests beyond the proof above: Harmonia runs the test files once at the landing.
- Headless browsers muted, titled `zz-headless-test`, none while `t180-track-builder.exe`, `T-180 hub preview.exe` or `acs.exe` is open; `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core`.
- T-180's repository is public: no lap ids, room paths, his words or other makers' names in code or commits. Push nothing. Delete nothing but your own scratch; under 60 GB free on C:, no new worktree.
- Helpers: up to two swarm-workers, for parts of your own piece with files of their own.
- **His PC while he is away** (his word, 13:30; whole in `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_the_world_between_2026-12-24.md`, the part of that name): before each heavy run, and every 10 minutes in a long one, `node C:/consonance-scratch/main-day/pcwatch.cjs --once`. Stop the run, let it cool and say so on the board at 80 C on the card for a minute, under 12 GB of memory free, or under 60 GB free on C:. Two heavy slots however many helpers; never two open hubs beside a build; frames capped at 60 outside a timing run; no change to fans, clocks, drivers or power; no restart; nothing installed but the T-180 builds. Close your own browsers after each run, by their process ids. Nothing of ours runs at 23:00.
- You may refuse or change this brief: say why, with what you saw. A file that is not yours: `raise_pull` before you hand on.

## Hand-back
`exo_memory/handback/p-d800-gates-B_2026-12-24.md`, about ten lines: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; each row above with what you saw; what you opened of READ FIRST; the changelog line and one `MAP.md` line for each new file, under `## MAP.md lines for Harmonia`; what is weakest. GREEN means the branch can be merged; what missed its mark is taken out and named. This BASE line only:
    BASE: C:/consonance-scratch/b-d800-gates cb15c9bb4c0c1deee165496a67f758c385d3cb1f

BASE: C:/consonance-scratch/b-d800-gates cb15c9bb4c0c1deee165496a67f758c385d3cb1f
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/plan_day_2026-12-24-D.md, C:/Users/nname/Desktop/lighthouse/exo_memory/research/hub_like_butter_2026-12-24.md
NEXT: B hand_on exo_memory/handback/p-d800-gates-B_2026-12-24.md when the rows above stand, so B (beat) can go on

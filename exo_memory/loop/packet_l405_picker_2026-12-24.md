# Packet L405, node picker: pane B: the idle picker remembers; and a plan for a lighter Ring

LAP: L405 — picker: the idle picker remembers; and a plan for a lighter Ring (graph L405)
TIER: just do it — seen at once: yes; cheap to undo: yes
SPLIT: all at once, nobody waits for a join. B the picker, and the plan for a lighter Ring; C the standing shots and their page; O the rolling car and its clips; A the sheet of 8 rocks; E rocks in the desert; P the new land joined, and the list of hitches. Harmonia merges and lands at the end.

## His words
- **12-24 01:13, to every builder:** "how about we re orient a bit what it means to prove it, simply build it with confidence,thats how id proove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself, you are INSANEly smart, and our workflow and methods have made you think to distrust your output without almost pathologically checking it all"
- 12-23 01:56: "id like more than 12 idle shots, perhaps a few more of the environment different intelligent angles show casing the world around the perspective of the hub, but also more sick idle shots of the cars in the show room"
- 12-24 01:11: "we need to work faster, i feel like we drifted back onto an over reliance of testing"
- 12-24 01:10: "remember we have to go through 80% weekly usage from now to friday 4pm so we have room to go ham with swarming, just dont burn out my laptop"

## Make
1. **The picker** (the plan's section 3): the memory lives as long as the hub is open; not the same subject as the last three shots, not a third of one family running, not the same car twice; the first shot near **and** not lately shown; an input during a shot with `roll` cuts, never glides. Today's cut rules stand.
2. **The Ring and its palms made light enough for the hub, a plan only, by your helpers from the first minute:** about 478 thousand triangles near, against 250. What goes, what each saves, what he would see. One page: `exo_memory/loop/plan_ring_light_2026-12-24.md`, in your room worktree. The Ring is on the new land: read it with `git show d-two/p-d780-newland:<path>`.

## Know
- **Agreed between B, C and O:** `shot.roll = { v, from }` (m/s, degrees); `shot.about`, one word on every row; `info().loop`, the loop lane's middle in metres from the hub's; `rollAt(shot, u, ctx, m) -> { x, z, nose, dist }` in `idleplace.js`, C's, read by O. C commits it first and posts the sha.
- C's table with `about` comes at the merge. A row without `about` counts as its own subject, so your branch runs alone.
- Two ways the plan could save at once: far versions sooner, and one shape for many palms (`handback/p-l404-palms-C_2026-12-23.md`).

## READ FIRST (under `exo_memory/`)
`loop/start_l405_rocks_and_shots_2026-12-24-L.md`, from "Added 01:11" to the end; `loop/handoff_lighthouse_2026-12-23-D.md`, "Changed on D tonight"; `loop/buildplan_idle_shots_2026-12-23.md` (its test rows are ideas, not orders); `loop/note_l403_shots_his_picks_2026-12-23.md`, his picks, they stand; `research/showroom_idle_cameras_2026-12-13.md`; for the Ring `handback/p-d786-landing-R_2026-12-23.md`, "The gap".

## Yours
`app/home/world/idlecam.js`, `app/test/world-idlecam.test.js` where a row must know the new rule, and the plan page.
**Helpers, two or three at once from the first minute, each with its own files:** one counts the Ring by thing (road, rail, rock, lamps, palms), one looks for what could go and what he would see; you do the picker.

## How
- Code: new worktree `C:/consonance-scratch/b-l405-picker`, branch `b-l405-picker`, from `C:/Users/zackn/Downloads/t180-track-builder` at 70e0964. Hand-back: worktree `C:/consonance-scratch/b-l405-rec`, same name as its branch, from `C:/Consonance/lighthouse` at 24583ea2c. Pictures and downloads: `C:/consonance-scratch/b-l405-out/`. Commit all before you hand on.
- **Build it with confidence, look at it once, show it.** When you hand on, the app runs the old tests of the files you touched, once: that is the test run. No new test file. If something looks wrong and the cause is not plain in ten minutes, say so and go on.
- **The laptop:** reading and writing as much as you like. Browser, Blender, builds and test runs only through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`; not while `tasklist` shows `t180-track-builder.exe` or `acs.exe` (he is trying the hub; never close it); not with the card at 80 degrees or over (`nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader`), then wait for under 70. Every run ends by itself within 6 minutes. Muted, titled `zz-headless-test`.
- Pictures of the hub: `node consonance/benches/bench.js show map-stills`, with `CONSONANCE_PUPPETEER` set to `C:\Users\zackn\Downloads\always_returning_L\node_modules\puppeteer-core` (read there, write nothing there).
- The T-180 repository is public: no lap ids, room paths or words of his in it, no other maker's name or picture. Only our stand-in car in pictures. His tracks, saves and AC folder are read-only. Push nothing, install nothing.
- You may refuse or change this brief: say why.

## Hand-back, ten lines
`exo_memory/handback/p-l405-picker-B_2026-12-24.md`: `VERDICT: GREEN` (this branch can be merged), `HOLD` or `RED` on line 1; what it is; the picture's path and the branch; what looks weakest; the MAP.md and changelog lines, for Harmonia; your line for `exo_memory/map/B.md` goes in that file. Then this line, and no other BASE line:
    BASE: C:/consonance-scratch/b-l405-picker 70e0964655c945407f8c7896a8213a9a474d886f
Aim: the picker by 01:45, the plan by 02:15.

BASE: C:/consonance-scratch/b-l405-picker 70e0964655c945407f8c7896a8213a9a474d886f
SOURCES: exo_memory/loop/start_l405_rocks_and_shots_2026-12-24-L.md; exo_memory/loop/buildplan_idle_shots_2026-12-23.md
NEXT: B hand_on exo_memory/handback/p-l405-picker-B_2026-12-24.md when both are committed

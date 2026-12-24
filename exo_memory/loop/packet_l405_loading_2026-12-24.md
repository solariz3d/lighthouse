# Packet L405, node loading: pane P: the new land loads without the long stops

LAP: L405 — loading: the new land comes in as quietly as main (graph L405)
TIER: check it — seen at once: no; cheap to undo: yes
SPLIT: P what the new land adds to the loading; O the hitches on main (the loader, the kit, the walk); B the Ring; E and A the rocks; C is done.

## His words
- **12-24 01:13, to every builder:** "how about we re orient a bit what it means to prove it, simply build it with confidence,thats how id proove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself, you are INSANEly smart, and our workflow and methods have made you think to distrust your output without almost pathologically checking it all"
- 12-23 22:40, walking in the hub: "it is considerably smoother, but now there are still frame hitches like small ones, its not completely smooth"
- 12-23 23:02, of this land: "land pictures look good, all look good even lake and stars"

## Make
**The hub on the new land loads its places with no more long stops than main does.** Your flight: 25 frames over 50 ms while they come in, the longest 181 ms; main 8, 115 ms. The hub opens in 10.2 s against 8.4.
1. **Name them.** One run with a clock round each step the land adds: whose are the 25?
2. **Mend the largest first:** in pieces, with a breath between; before the hub shows, where it cannot be cut; later, where nobody looks yet. The picture stays as it is.
3. **The same run again,** at 2560x1440 with `--car-draws 30`, the land before and after. Your flight was at 1600x900 with 14 cars; a smaller window hides hitches.

The aim: at most main's 8, none over 100 ms. If the opening gets quicker on the way, good; do not chase it.

My suspects, from reading only; the clock decides:
- **The roads' things** (`roadside/index.js:153-159`): built after the hub shows and before the places, on this land only. Last night's hand-back measured 2.0 to 3.2 s in all, its longest step 122 to 164 ms (`handback/p-d786-index-P_2026-12-23.md`).
- The shaders the land adds: skins, the light on the ground, the river, the lake, the stars.
- The dam's new channels and their far shadow sheet; the places' new `far.js`.

## Know
- **O works on main at the same time** in `areas/index.js`, `kit/`, `world.js`, `outside/landdraw.js`, `outside/desert.js` and `hub/garden_wild.js` (`C:/consonance-scratch/o-l405-hitches`). Leave the loader and the kit to O. When O posts its sha, merge `o-l405-hitches` into your branch, mend the clashes, and do step 3 after that: then the figure is what he would get, and Harmonia has one merge less. If O is not there by 02:50, run without it and say so.
- B puts the Ring into `outside/desert.js` too, in one place, and bakes the farms' leaf picture ahead (`areas/farms/leaves.js`).
- E's "before" pictures come from your checkout `p-l405-land`: leave that folder still.

## READ FIRST (under `exo_memory/`)
Your own hand-back, `C:/consonance-scratch/p-l405-rec/exo_memory/handback/p-l405-land-P_2026-12-24.md`; `loop/reads_hitches_2026-12-24.md`, "Areas coming in while he walks"; `handback/p-d792-smooth-E_2026-12-23.md`; `research/frame_rate_standards_and_beyond_2026-12-23.md`.

## Yours
`app/home/world/roadside/` but not `ring/`; `outside/stars*.js`, `outside/lake*.js`, `outside/riverwater.js`; `areas/dam/`; `outside/desert.js` where these are built.
**Helpers, two at once from the first minute, each with its own files:** one cuts the roads' building in pieces, one the shaders the land adds; you do the clock and the merge.

## How
- Code: new worktree `C:/consonance-scratch/p-l405-loading`, branch `p-l405-loading`, from `p-l405-land` at 99f0265 in `C:/Users/zackn/Downloads/t180-track-builder`. **Never pushed to T-180.** Hand-back: your worktree `C:/consonance-scratch/p-l405-rec`. Logs: `C:/consonance-scratch/p-l405-out/`. Commit all before you hand on.
- **Build it with confidence.** When you hand on, the app runs two old tests, once: that is the test run. No new test file. If a cause is not plain in ten minutes, say so and take the next one.
- **The laptop:** reading and writing as much as you like. Browser and builds only through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`; not while `tasklist` shows `t180-track-builder.exe` or `acs.exe` (never close it); not with the card at 80 degrees or over (`nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader`), then wait for under 70. Say on the board before a run that needs both slots. Every run ends by itself within 6 minutes. Muted, titled `zz-headless-test`. Under another seat's timing hold: no checkout, no run; write.
- The T-180 repository is public: no lap ids, room paths or words of his in it, no other maker's name. His tracks, saves and AC folder are read-only. Push nothing, install nothing.
- You may refuse or change this brief: say why.

## Hand-back, ten lines and one table
`exo_memory/handback/p-l405-loading-P_2026-12-24.md`: `VERDICT: GREEN` (this branch can be merged), `HOLD` or `RED` on line 1; whose the stops were, before and after; whether O's branch is in it; what looks weakest; the MAP.md and changelog lines, for Harmonia; your line for `exo_memory/map/P.md` goes in that file. Then this line, and no other BASE line:
    BASE: C:/consonance-scratch/p-l405-loading 7656298362f25954c2725d46e083861ac0e9c148
Aim: the names by 02:15, handed on by 03:15.

BASE: C:/consonance-scratch/p-l405-loading 7656298362f25954c2725d46e083861ac0e9c148
SOURCES: exo_memory/loop/reads_hitches_2026-12-24.md; exo_memory/handback/p-d786-index-P_2026-12-23.md
NEXT: P hand_on exo_memory/handback/p-l405-loading-P_2026-12-24.md when the second run is in the table

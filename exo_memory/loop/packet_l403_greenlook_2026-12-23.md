# Packet L403, node greenlook: pane P: the slow flight out, and what the green costs

LAP: L403 — greenlook: the slow flight out, and what the green costs
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: B the hub's own garden; A the green everywhere else; E the frames half of the cost sheet; P the opening half; O the picker and making the next shot ready; C the shots. Then P looks at the green, E joins the sheet, B makes the page of shots. Harmonia lands once, at the end.

## His words
- HIS, 01:58: "also noticed a bug in a clip i noticed of the hub, the shubry , the greenery, it needs to render in at a further distance fully by a solid amount to avoid pesky pop in with it, also i had the idea, i want water effects, like watering some of the plants or like a general air mist too to cool down the air above the hub like how they do in china. you know what I mean? It could be a cool effect during the day hot hours, even simulate the shimmer of heat during the day in some areas that would make sense extra effect" (`loop/map_greens_mist_heat_2026-12-23-L.md`). Only the green is in this lap; the water, the mist and the shimmer wait.
- HIS, 04:14: "what is taking so long btw, over relying on tests again there is no way?" (`loop/cut_l403_later_2026-12-23.md`). So this packet was shortened at 04:2x, before it was sent.

## What must come out
You made none of it, so you look.
1. **The flight, before the hand-backs' figures:** a slow flight out from the hub, at the speed he flies, over the desert and past each area that has green, filmed or as a dense strip. Write down every moment you can point at. Only then read where the changes are, and compare. "Wrong if: in a slow flight out from the hub, played at his speed, he can point at the moment the plants change."
2. The same flight on d34b89c beside it. The jump must be there in the old one: if you can't see it there, your look proves nothing about the new one.
3. If you saw a plant change, turn the numbers in `kit/thin.js` yourself and look again: they are yours in this node. Nothing else of the look changes.
4. The changelog entry for the whole green piece: what changed and why, in plain words.
5. **Last, and only if the machine is free when the look is done:** one round of `frame-times`, before and after, the turn of the ring. If it is not free, write "not timed" and hand on.

The look is the piece. A's and B's own flights were cut to a few kinds of green each; the kinds their hand-backs name as not flown are what your eyes are for. No `green-jump` over them all.

## What was read in the code (T-180 at d34b89c, the room at 0a5d91b1f; check it yourself)
- The branches to join are B's and A's; both build on the same `kit/thin.js`.
- `frame-times` has the variation `before-and-after` for two checkouts.

## READ FIRST (paths under `exo_memory/`)
1. His words: `loop/plan_world_fast_first_2026-12-23-L.md` (01:41, 01:48, 01:51), `loop/map_greens_mist_heat_2026-12-23-L.md` (01:58), `loop/map_idle_shots_2026-12-23-L.md` (01:56).
2. `research/fast_worlds_hub_and_game_2026-12-23.md`, whole. `research/INDEX.md` lists the rest by subject.
3. `handback/p-d760-landing-R_2026-12-23.md`, sections 5 and 6: what the landing left.
4. `loop/map_greens_mist_heat_2026-12-23-L.md`, part A.
5. After your own look: `handback/p-l403-greenhub-B_2026-12-23.md` and `handback/p-l403-greenfar-A_2026-12-23.md`.
The hand-back names which of these you opened.

## Yours
The joined branch: `app/home/world/kit/thin.js`'s numbers, `CHANGELOG.md`, and whatever the merge itself needs. A fault in A's or B's work that is more than a number: name it, with its picture, and hold.

## How to work
- **The game's code:** a new worktree `C:/consonance-scratch/p-l403-greens`, branch `p-l403-greens`, from `C:/Users/zackn/Downloads/t180-track-builder` at d34b89c; merge `b-l403-greenhub` and `a-l403-greenfar`. Never build in the main checkout.
- **The room's side** (the bench, the hand-back, your line in `exo_memory/map/P.md`): worktree `C:/consonance-scratch/p-l403-greens-rec`, branch `p-l403-greens-rec`, from `C:/Consonance/lighthouse` at 0a5d91b; merge `b-l403-rec` and `a-l403-rec`.
- Commit or remove everything before you hand on: a file git was never told about turns the gate red. Pictures, films and browser profiles go to `C:/consonance-scratch/p-l403-out/`, never into a worktree, except the few small .jpg the hand-back shows.
- **New files:** their MAP.md lines go in the hand-back under "## MAP.md lines for Harmonia", one line a file. Repeat the lines of the parts you merged.
- **Helpers:** up to 3 at a time, each with its own files. You judge what comes back.
- **Benches before scripts:** `node consonance/benches/bench.js show frame-times` and `show map-stills`. On this machine both need `CONSONANCE_PUPPETEER` set to `C:\Users\zackn\Downloads\always_returning_L\node_modules\puppeteer-core`. Read there, write nothing there.
- **Heavy work** (browsers, films, more than three test files) goes through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`. Browsers muted, titled `zz-headless-test`, no window on his screen.
- **No run without an end of its own at 6 minutes.** One that goes past it is ended by whoever started it. Send its output to a file you can read while it runs.
- **The repository is public:** no lap ids, room paths or words of his in code, commits or changelog; no other maker's name, logo, car or picture. His tracks, saves and AC folder are read-only; never close `acs.exe` or `t180-track-builder.exe`. Push nothing, install nothing.
- Another part's file is asked for on the board and at MAIN, never edited. You may refuse or change this brief: say why, with what you saw.
- This machine goes off at 08:00. Hand on by 07:15 with what stands, and say what does not.

## Hand-back
`exo_memory/handback/p-l403-greenlook-P_2026-12-23.md`: first line `VERDICT: GREEN`, `VERDICT: HOLD` or `VERDICT: RED`; then `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; then what you could point at, old and new; the timing, or "not timed"; three pairs of small pictures; whether you would show it to him. At most 6000 bytes.
It carries these lines, and no other BASE line:
    BASE: C:/consonance-scratch/p-l403-greens d34b89cb05a716946a24622430fa385409da5497
    BASE: C:/consonance-scratch/p-l403-greens-rec 0a5d91b1fa5409c8c05dfdbae05ff2144b88fdc5

BASE: C:/consonance-scratch/p-l403-greens d34b89cb05a716946a24622430fa385409da5497
BASE: C:/consonance-scratch/p-l403-greens-rec 0a5d91b1fa5409c8c05dfdbae05ff2144b88fdc5
SOURCES: exo_memory/loop/start_smooth_1_2026-12-23-L.md; exo_memory/loop/map_greens_mist_heat_2026-12-23-L.md
NEXT: P hand_on exo_memory/handback/p-l403-greenlook-P_2026-12-23.md when the flight shows no change of plants; the app rings Harmonia when the pass is in

# Packet D779, node solarfarm: pane C: the solar farm's one far version, for the hub and the game

LAP: D779 — solarfarm: one far version of the solar farm, the first place of the second pass
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: you alone, and first, so the other places learn the pattern from you. E has the other places (D777) and does not hold this one. The farms (B) and the nuclear plant (you) follow on E's branch.

## His words
12-22 22:53: "the map looks rlly good, but needs to be optimized while remianing good looking while also getting even better as its optimized". 12-23 13:16: "if its smooth in our render it might be smoother when we export the world to assetto". 04:14: "over relying on tests again there is no way?"

## What must come out
1. **One far version, in `areas/solarfarm/`, made with your `kit.list` and `kit.join`:** about 60 thousand triangles where 1,092 thousand stand now, and 55 meshes become a handful. The hub draws it; the export will read the same group. No second one for the game.
2. **It looks as good as now.** Old beside new, day and night, from the hub, from the air and just past the switch. If 60 only comes with a plainer picture, the hub keeps the better one and you say what the game's extra step would be. The hub is never made plainer for the game.
3. **Near by nothing changes.** The near version's 4.2 million is not this piece.
4. Draws, triangles and shaders before and after, near and far.
5. **The flight, two passes:** no frame over 50 ms on the second that main does not have. B's mend of the hitches is still in the air: compare with main plus that mend if it is in by then.
6. Half a page for the next hands: what the pattern is, in what order, and what cost you time.
**Wrong if** he can tell which one he is looking at.

## What was looked at (check it yourself)
- The place has no far and near of its own today: every part picks its version by itself (`solarfarm/index.js`, its head), the tracker rows in five versions.
- **The trackers turn with the sun** (`setSun`, `stuff.tilt`): a joined far shape has to turn too, or say why nobody can see that it does not.
- The counts are P's, by `node tools/world-ac.cjs --whole` on the branch `p-d769-small` (ca729cf). That tool is not on main: run it from a trial merge of your own, never in your branch.
- B's count of the farms is the worked example of finding where the draws go.
- B's flights clear `list`: your kit piece is not what makes the hitches. The guilty one is the wild plants' shared shader, one shader over many meshes whose lists change near by. Do not build the same thing here.

**READ FIRST:** the map, `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_d765_second_pass_2026-12-23.md`; `C:/consonance-scratch/b-d765-farmcount-rec/exo_memory/handback/p-d765-farmcount-B_2026-12-23.md`; `C:/consonance-scratch/p-d769-small-rec/exo_memory/handback/p-d769-small-P_2026-12-23.md`; `exo_memory/research/fast_worlds_hub_and_game_2026-12-23.md`.

## Yours
`app/home/world/areas/solarfarm/*.js`, `app/home/world/assets/solarfarm/*.glb`, `app/home/world/assets/solarfarm/manifest.json`, `tools/blender/solarfarm/*.py`, `app/home/world/kit/*.js`, `app/home/world/kit/README.md`, `app/test/hub-solarfarm.test.js`, `app/test/hub-lists.test.js`, `CHANGELOG.md`, `MAP.md`
Changelog and map lines go on the branch. The kit only where this needs it.
The gate runs, by these names: `app/test/hub-solarfarm.test.js`, `app/test/hub-lists.test.js`. Run them before you hand on.

## How to work
- Code: worktree `C:/consonance-scratch/c-d779-solarfarm`, branch of that name, from `C:/Users/nname/Downloads/t180-fresh` at e25878b (main). That checkout itself is never built in. The hand-back: `C:/consonance-scratch/c-d779-solarfarm-rec`, from `C:/Users/nname/Desktop/lighthouse` at 6f05e1245. Named paths; all committed or removed before you hand on; pictures and logs in `C:/consonance-scratch/c-d779-out/`, a few small .jpg with the hand-back.
- **B has the machine first (D775).** In a hold, only read, write and commit; look at the lock again before each run. A browser or more than three test files goes through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, a flight with `--exclusive --timing`; an end of its own at 6 minutes.
- Fly with Harmonia's settings, 2560 by 1440 and `--car-draws 30`: B's first flights without them missed the hitches.
- No browser while `t180-track-builder.exe`, `T-180 hub preview.exe` or `acs.exe` is open; close none of them. Headless, muted, `zz-headless-test`; `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core` in the command.
- The repository is public: no lap ids, room paths or his words in code or commits; no other maker's name. Push nothing, install nothing.
- Helpers if it really splits, each with its own files. You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d779-solarfarm-C_2026-12-23.md`: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; the counts before and after; the pictures' paths; the flight; the half page; what is weakest. Its first block at most 15 lines, the whole at most 5000 bytes, and this BASE line only:
    BASE: C:/consonance-scratch/c-d779-solarfarm e25878b10877f8fcfb15df4adebf17ca620fa85b

BASE: C:/consonance-scratch/c-d779-solarfarm e25878b10877f8fcfb15df4adebf17ca620fa85b
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_d765_second_pass_2026-12-23.md; C:/consonance-scratch/b-d765-farmcount-rec/exo_memory/handback/p-d765-farmcount-B_2026-12-23.md; C:/consonance-scratch/p-d769-small-rec/exo_memory/handback/p-d769-small-P_2026-12-23.md
NEXT: C hand_on exo_memory/handback/p-d779-solarfarm-C_2026-12-23.md when the far version stands and nobody can tell

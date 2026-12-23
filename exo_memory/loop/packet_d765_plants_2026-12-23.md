# Packet D765, node plants: pane O: the places' plants share one shader too

LAP: D765 — plants: your cure for the wild plants, in the kit that the places use
TIER: check it — seen at once: no; cheap to undo: yes
SPLIT: `opening` keeps the hub's own plants (`hub/garden_wild.js`). C keeps `near`. A helper can write this at once.

## His words
- 12-23 13:30: "it runs horrible just gonna say it"
- 12-23 14:22: "no swarm again?"

## What must come out
1. `manyLeafed` in `app/home/world/kit/green.js:73` no longer makes a shader of its own for every group of plants: your board post of 15:1x, 378 to 131 before the hub shows, by `stood` in `hub/garden_wild.js:40`.
2. One test without a browser, `app/test/hub-plants.test.js`: two groups of one plant ask for one shader. Red on today's code.
3. The count of shaders with the places in, before and after, and the plants drawn the same in one picture near and one far.
**Wrong if** a plant stands elsewhere, or its light changes.

## Yours
`app/home/world/kit/green.js`, `app/test/hub-plants.test.js` (new). `c-d765-list` adds other lines to `green.js`: say in one line whether the two merge cleanly.

## How to work
- Worktree `C:/consonance-scratch/o-d765-plants`, branch of that name, from `C:/Users/nname/Downloads/t180-fresh` at 200fe70f9; hand-back in `C:/consonance-scratch/o-d765-plants-rec`, from `C:/Users/nname/Desktop/lighthouse` at f06d49a97. Machine, holds, browsers and the public repository: the rules of your `opening` packet hold.
- Tell C on the board when it is committed: C flies it joined with `near` and `opening`.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d765-plants-O_2026-12-23.md`: `VERDICT:`, `BRIEF:`, the counts with their command, what is weakest, map and changelog lines. At most 3000 bytes, and this BASE line only:
    BASE: C:/consonance-scratch/o-d765-plants 200fe70f9b453df1319e4433bb0708c7b2e143dc

BASE: C:/consonance-scratch/o-d765-plants 200fe70f9b453df1319e4433bb0708c7b2e143dc
SOURCES: C:/consonance-scratch/o-d765-opening/app/home/world/hub/garden_wild.js; C:/consonance-scratch/o-d765-opening/app/home/world/kit/green.js
NEXT: O hand_on exo_memory/handback/p-d765-plants-O_2026-12-23.md when the count has fallen and the pictures match

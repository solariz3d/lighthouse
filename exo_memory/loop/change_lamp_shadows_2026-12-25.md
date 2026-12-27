# The shadows by the river lie on the water (librarian, 2026-12-25)

His picture, 13:20, "shadow bug on these lights", then "closed but check that out first". The idle shot down the lane of the farms.

**What it was, worked out for his own camera** (`C:/consonance-scratch/lib-from-L-1225/lamps/l.cjs`):
- The lamps on the road to the dam have the river beside them. `castshade.js` laid every shadow on `land.at`, so there it lay on the river's bed, 1 to 2 m under the water, and was drawn over the water all the same. That is why the lines bend at the bank and cross where no shadow would.
- The bridge's shadow was two sheets, one of the land's triangles and one of 4 m squares on the water. They did not meet at the water's edge, and past a set share of the river's width whole triangles were left out: the saw edge on the near bank.

**The mend**, branch `lib-river-shadows` in `C:/consonance-scratch/lib-d816-panel-solid`, on the join ae1d967f:
- `castshade.js`: a shadow lies on the water where there is water, 0.7 as dark there, as the bridge's is.
- `bridgeshade.js`: the water's sheet is the land's own triangles laid level, so both end on the line where land and water meet. The water is looked for as far out as `riverwater.js` looks for its edge.

**Tests:** hub-loop-bridge 6 of 6. roadside-index 7 of 8; the red, "no view costs more than it may", is the same on the join without this change: 48 over, 13 draws far by night. It is not from here, and it is in the build.

TIER: just do it. seen at once: yes; cheap to undo: yes

**Wrong if** a shadow in that shot still bends at the bank or shows a saw edge, or a lamp by the river has no shadow.

## 13:43: the first try was half a mend; the second, 50af2916, is the one to join
- His shot redrawn with acc2f82b still had the saw edge: this file's own "wrong if" came true for the bridge's part. The bank steps up and down there, the water's sheet hung a little over the land's and was lighter, so a gap and a doubled strip showed at each step.
- Now both fade to one at the edge (`roadside/index.js`: the lift and the lighter share grow with the water's depth). Seen: `C:/consonance-scratch/lib-from-L-1225/lamps/stills2/his_his.jpg`, the first try beside it in `stills/`.
- The dotted line by the lamp's arm was no shadow but the lamp's own stay, 36 mm thick and under a pixel from there: 64 mm now (`lamps.js`).
- **Left, for the next build:** hair-thin dark dashes along the bank, a pixel wide, likely where both sheets are drawn over one another on a step (not proven). And unlooked at: the brown slab leaning by the bridge's foot, and the lamp that stands on the rock heap.
- Tests after it: hub-loop-bridge 6 of 6; roadside-index 7 of 8, the same red as before, 48 over.

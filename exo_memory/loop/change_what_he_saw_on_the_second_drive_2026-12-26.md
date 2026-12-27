# What he saw on his second drive: lamps, canyons, road joins (librarian, D, 2026-12-26 15:4x)

**HIS, 15:39, with a picture:** "lots of light during the nighttime is  blidning luminoosity like cranked wayy too far, also durinng the day u can see glitching and pop in with the canyons a bit"
His own name for the picture: "glitching connection betweeen roads". It is at `C:/consonance-scratch/lib-from-L-1225/drive2/roads.png`: his weather, by day, 168 frames a second standing at the hub's ring. His circle: a road ends in a slab across the open tarmac, with loose scraps of white line and pale patches in it.
His drive stands: `change_quiet_while_he_drives_2026-12-26.md` holds until I lift it.

## 1. The lamps by night (D939, Oscar)
FILES: `src/export/look/index.js` (`lampsIni`), `src/export/look/rules.js` (`LAMPED`, `GLOW`)
REPLACES: nothing; adds to "the ground as bright as in the hub".
- Checked: **69edf091 keeps the lamps as bright on the ground as he saw them.** It lowers the ground's factor for the sun and raises the lamps by the same (`LAMPED`, 12 becomes 17.1), on purpose. What he calls blinding is that brightness. So the lamps have to come down for real, not be carried over.
- They go through the same power of 2.2 as the rest, by the commit's own words, so a lamp's strength is far from a straight scale.
- The same commit writes what glows by night up again as light. Look that it does not add to the glare.
- 1,196 lamps, each 24 m wide, 7 m up: overlapping pools add up. Judge the road between two lamps too.
- Measure of right: the hub's own night, same place, side by side. His headlights must still be seen on the road under a lamp.

## 2. Canyons popping by day (D940, Papa)
- Checked in `worldland.js:85-94`: a land tile changes from its fine to its coarse copy at one distance, 1,500 m and more, without a blend; and **only the finest copy casts a shadow** (`castShadows: i === 0`). So at the switch the shape jumps AND the big shade it throws goes at once. Which of the two he sees: not known (inferred from code).
- To weigh: the coarse copy casting too, or a simple hidden caster for the far rock; a coarse copy that keeps the skyline; the switch farther out for the walls only. Against the 360: shadows are a pass that costs, so by figure.
- "Glitching" may also be faces flickering in depth. Look along the walls from the ring by day, moving, for both.

## 3. Where roads meet (new, one hand)
- Checked: `worldwrite.js:67` lays every road 5 cm over the ground out to 200 m, 30 cm to 900 m, 1.2 m beyond; other laid sheets lie at 4 cm and 1 cm more for each order (`:17`, `:31`). The hub parts such layers toward the eye, the game cannot. So at the hub's mouth two laid surfaces lie a centimetre or so apart and win by turns: scraps of line and patches. **Inferred; the picture fits it, nothing measured.**
- The mend is not another centimetre: where two surfaces meet only one may lie there. The road is cut at the other's edge and joined point to point, lines ending where the hub ends them. `roadPieces` already leaves a road out where it gives way to another road; the hub's own paving is likely not among them.
- Benches: `clean-joints` (faces that flicker), `road-joints`. All road ends at the hub's ring, the bridge, the town, the dam, not this one alone.
- He said the same of the hub at 14:03 in a picture's name: "how the roads connect to set pieces and locations most likely needs a whole rework". See whether that work (D941) is the same hand's.
- A car drives over these: what it hits must be one smooth surface at the join. If that changes, it is prove it.

TIER: 1 and 2 check it; 3 check it, prove it where the driven surface changes.
**Wrong if** a lamp still bleaches the road; or a canyon jumps as he drives at it; or a scrap of line lies loose at any join.

---
# Added 15:5x: his second picture settles two of the three

His name for it: "glitching dirt road and canyon". `C:/consonance-scratch/lib-from-L-1225/drive2/dirt_and_canyon.png`: by day, the straight with the tall lamps, 219 frames a second standing. Two circles.

## 3, the roads: cause found in the code
A dirt road runs into the tar at a narrow angle, and for some hundred metres tar and dirt show by turns in long teeth, over his lane.
- `worldwrite.js:75` lifts the packed earth and the tar by **the same** height, so the two lie in one plane.
- `worldroads.js` `roadPieces` leaves out what gives way to another road **only for tar** (`if (paved) { ... GIVEN ... continue; }`). Packed earth is never cut.
So: **dirt gives way to tar, everywhere.** Cut the earth at the tar's edge, as `cutAtEdge` does for tar; how the hub itself orders the two is in `outside/landdraw.js`. A rough edge with a little dust over it is what a real one has: photographs first. Then every dirt mouth in the world, counted by the bench, not this one alone.
The first picture's slab at the ring is two TAR surfaces and stays its own case.

## 2, the canyons: my reading of the coarse copy's shadow was likely wrong
The wall at the right stands in shade with bright streaks down it.
- **Corrected 15:55, an earlier version of this part was wrong** (it said shade ends at 200 to 500 m). The patch has a fourth, far step of shade out to **1,500 m** (`smart_shadows.ini`, FOURTH_CASCADE 1, FOURTH_CASCADE_DISTANCE 1500; his own settings change nothing there).
- That far step is coarse: his shadow picture is 1024 dots (`video.ini`), so some 3 m a dot if it spans the whole 3 km (reckoned, not read), with a slack of 4 (`BIASES`). On steep fluted walls that leaks sun in streaks: **the likeliest cause of what he circled** (inferred, not tested).
- Past 1,500 m the game throws no shade at all, and our land changes to its coarse copy from about the same distance: shape and shade can jump together there. Likely his "pop in" (inferred).
- What would help both: shade written into the land, near walls the soft dark, far copies the hour's cast shade. The room has it worked out, with the trap in it: `research/assetto_big_maps_and_baked_light_2026-12-24.md`, lines 60 to 66. No extra pass, so good for the 360. A double-sided bias for shadows on the land's walls (the patch's track page, DOUBLE_FACE_SHADOW_BIASED) is the cheap thing to try first. The sun moves in Assetto: say what is right at noon and what at four.
- The jump of shape at 1,500 m stays to be looked at, after this.

## Also in the picture
Sand along the whole road is burned to pale yellow in his own weather, and shrubs are near black against it: D939, already in Oscar's change; this is the "before" to stand beside.

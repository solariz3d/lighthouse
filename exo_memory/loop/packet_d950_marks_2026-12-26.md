# Packet D950, node marks: pane O: dirt and sand take their own tyre marks in Assetto

LAP: D765 — marks (graph D950)
TIER: prove it (export) — seen at once: yes; cheap to undo: yes
SPLIT: Oscar the tyre marks in dirt and sand (D950), while Papa finishes the yards (D941); Alpha the left button in the hub (D949), beside the palms; Echo, while the game is open, the faces that flicker at the places (D948); Papa first the ground a car meets in Assetto (D946); Alpha beside the palms the run gate's count (D947); Charlie the C: drive (D938), then the builder's desert at once under his road (D945), then the player's own cars on the tables in Assetto (D942); Echo the Sports-125 (D931) and the shots' table (D935) as soon as the machine is free, and between them where roads meet in the Assetto world (D943); Alpha what the world costs in Assetto (D940), then the wind, the palms and the green (D934); Bravo the frames after the hub shows (D926), then the hub's return from a lost graphics device (D944), then the hub's skin list (D944), then the loader that loads only what shows (D936); Oscar the light of the world in Assetto (D939), the sand's gain (D937) when the game is closed; Papa how the other places meet their roads (D941), and between them the Assetto world made lighter (D940) as soon as its limit is named, Harmonia the timing and the landings

## His words
26 December, 17:16: "is there a way to leave different type of decal on the dirt when your spinning through it than the black asphalt marks?"

## Where it stands
C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_dirt_tyre_marks_2026-12-26.md: what was checked in the patch's own files and what is inferred. The open land is DESERT (src/export/desertground.js, Papa's, finished); every driven road face, dirt too, is `1ROAD_...`, so the patch takes it for tar. The world with D946 in it is written and goes to him now; this comes with the world after it.

## What must come out
1. A dirt road's driven faces carry a surface of their own, told from tar by the road's kind, that the patch reads as gravel; the open desert is read as sand; tar stays as it is.
2. **The grip does not move:** friction, damping and waves of a dirt road are today's to the figure, and DESERT's FEEL is untouched. Read in the written file, old beside new.
3. Where dirt meets tar the driven faces have no gap and none twice.
4. Which kind of mark the patch lays on which surface is read in its own files, not guessed. If the surface's kind does not decide the marks, say so and what does.
5. A track of his without the hub's world comes out of the export byte for byte as before.
**Wrong if** he spins on dirt and the mark is black; or a mark on tar turns brown; or a dirt road grips differently; or the server's surfaces no longer match ours.
Nobody can see the marks without the game: say in the hand-back what stays unseen, and the one spot where a spin shows it.

READ FIRST: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_dirt_tyre_marks_2026-12-26.md, then the shader patch's wiki "Tracks – Surface tweaks", current.

## How to work
- Code: `C:/consonance-scratch/p-d769-small`, clean: `git switch -c o-d950-marks 07bb683a` (Papa's world as written, your light in it). Your `o-d939-light` stays as it is.
- Write a small track with one dirt road, one tar road and their join, not the whole world. What you write goes to `Z:/consonance/o-d950`.
- Papa owns the yards and writes the next world; you touch no yard. His game folder is read only.
- Tests: one that would be red if a dirt road's grip moved, one that would be red if dirt went out as tar. No more are asked for.
- Runs muted, BelowNormal, through heavy-run. While acs.exe is open: no hidden browser, nothing over 3 GB. No helpers, no new worktree. Push nothing, put nothing on his machine.
- T-180 is public: no lap ids, room paths or his words in code or commits.
- After this: your sand's gain (D937), when the hidden hub is free.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d950-marks-O_2026-12-26.md` in `C:/consonance-scratch/o-d807-stand-rec`, ten lines at most: `VERDICT: GREEN`, `HOLD` or `RED`, alone on its line; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; what came of each point; what is weakest; the changelog line. This BASE line only:
    BASE: C:/consonance-scratch/p-d769-small 07bb683a013c24b79a593524e83e6957075d29dd

BASE: C:/consonance-scratch/p-d769-small 07bb683a013c24b79a593524e83e6957075d29dd
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_dirt_tyre_marks_2026-12-26.md
NEXT: O hand_on exo_memory/handback/p-d950-marks-O_2026-12-26.md when the small track is written and its dirt and tar are told apart in the file

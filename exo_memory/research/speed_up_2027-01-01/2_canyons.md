# Canyon walls without ribs (researcher 2, 2027-01-01, about 13:05)

Checked = I opened the file or page, or ran the sum. INFER = my reasoning. GUESS = a cure nobody has tried.
Nothing was baked. The land read is D1007's ninth bake (`Z:/consonance/b-d1007/b9.bin`) beside the land before it (`before.bin`).

## 1. The answer
The new ribs most likely come from D1007's own panels: half of them are 52 m wide or less on a cliff about 132 m high, so most stand as tall thin columns, where real joints stand about as far apart as the bed is thick. A height field makes it worse, because on a steep wall neighbouring points are about 26 m apart in height and 5 m sideways, so it can draw upright lines and hardly any level ones.
Keep D1007, make the panels about as wide as their bed is high, stop thin columns from running through two beds, and break the tallest cliff with real ledges: first bake of that is a change of a few numbers in `tools/land/faces.cjs`.

## 2. What we already had
- `research/real_canyon_walls_2027-01-01.md`: ten tells of a fake. `research/canyon_skylines_2026-12-23.md`: joint spacing about equal to thickness at Zion, and "slots every 100 to 150 m" for our cliffs. **D1007 did not use that figure; it is the one that matters here.**
- `loop/map_canyon_walls_2027-01-01.md`: the old ribs were `flutes`, smooth noise of 59 and 25 m.
- Hand-backs, on their own branches: `C:/consonance-scratch/b-d988-rec/exo_memory/handback/p-d1007-land-B_2027-01-01.md`, `C:/consonance-scratch/c-d988-rec/exo_memory/handback/p-d1007-paint-C_2027-01-01.md`.
- The blind scores: `Z:/consonance/c-d1007/look/scores.txt`; pictures: `Z:/consonance/c-d1007/page/2_still_wrong.jpg`. Unfinished: that pane had not handed back when I read them.

## 3. What is new, checked

**D1007 helped the walls and did not lower the ribs.** (scores.txt, 43 walls, two readers)
- The nine worst went from 8.0 to 4.5. The eight good ones stayed, 2.8 to 2.6.
- Ribs named by either reader: 9 walls before, 11 after. By both: 4 and 4. They moved: gone from w214, w149, w063, w281; new on w080, w032 (both readers), w124, w017, w089, w047 (one reader).

**The panels are too narrow for their beds.** (`tools/land/faces.cjs` in `b-d988`: `WIDE` 260, `LEAST` 46, `OFTEN` 130. I ran `panel` along 80 lines; a break = a set-back of over 3 m within 10 m)

| WIDE / LEAST / OFTEN | bed | middle gap | bed height to gap | gaps less than half the bed's height |
|---|---|---|---|---|
| 260 / 46 / 130 (D1007) | lowest, ~132 m | 52 m | 2.5 | 64 % |
| same | second, ~98 m | 54 m | 1.8 | 45 % |
| 420 / 80 / 200 | lowest | 88 m | 1.5 | 37 % |
| 520 / 110 / 260 | lowest | 116 m | 1.1 | 32 % |

- All beds use the same widths, whatever their height. Joints in layered rock: bed thickness against the middle spacing gives an index of typically 0.8 to 1.5 (Ruf, Rust and Engelder 1998, https://personal.ems.psu.edu/~jte2/references/link120.pdf). Our 2.5 is outside it.
- `JOINED` brings a higher bed's face forward by 44 m in 30 % of its panels, so one cliff runs through two beds: about 230 m high at some 50 m wide. INFER: these are the "organ pipes" a reader saw at w080.
- **Uneven gaps are not the fault.** They vary by 61 to 65 % of their mean. Making them more random is not the cure; width and depth are.
- **The joints' direction is not the fault either.** I ran the look pane's `slant.cjs`: walls within 22 degrees of the joints, rib marks 4 before and 5 after; the others 9 and 10.

**What the height field does.**
- The baker works at 5 m (`tools/hub-land.cjs:17`). Where ground rises over 10 m in 5 m, the middle rise between neighbours is 26 m, and one in ten is over 66 m. So level detail thinner than some 25 to 50 m cannot be told on a wall, while an upright edge can stand every 5 to 10 m.
- Two thirds of the steep ground is drawn at 2.5 or 1.25 m, but that is the 5 m sheet read between its points: smoother, with no more rock in it. INFER: with `SLOT` 9 m and `EASE` 3 m, a slot is under two points wide and a corner is rounded off. That is why square panels read as "rounded pillars".
- World Machine's author says the same of all height fields: "only a few pixels are available to cover hundreds of meters of cliffy, vertical terrain". His answer is points that may move sideways; the older one is separate rock meshes (https://www.world-machine.com/blog/?p=1075).

**Each suspect in the question.**
- Noise wavelength: yes, the old ribs (59 and 25 m, smooth). Still there wherever rock is held (`holdAll`: roads, places, lake, passes).
- Stretching on steep slopes: yes, as above. It turns any pattern laid from above into upright lines.
- Domain warping: INFER, no rib maker at 430 m, but `FLAT` samples it on an 80 m lattice, and its second part (26 m at 120 m) is too fine for that lattice. All four `FLAT` fields crease on the same lattice. Possible second source, not measured.
- Terracing: no ribs, the opposite. It gives the level lines we lack. Rule-made terraces look hard-edged (see our earlier page).

**How others do it.**
- Paris and others make cliffs of blocks cut by sets of fractures, scattered by Poisson sampling, because a regular one gave "aliasing with unnatural axis-aligned fractured shapes". Blocks are put only on the steep parts. They say that summed noise does not capture the structure of real terrain, and that one repeated tile shows on flat walls. (Thesis, chapter 8, https://aparis69.github.io/public_html/phd/axel-paris-phd-thesis.pdf; code: github.com/aparis69/Rock-fracturing, not opened.)
- The same group gives each level a resistance, hard and soft beds plus some turbulence, and lets erosion eat the soft ones (https://people.cs.uct.ac.za/~Jgain/wp-content/papercite-data/pdf/paris2019.pdf, section 4). Overhangs need their volume model; hard and soft beds as cliff and ledge do not.
- Gaea's Stratify makes "broken strata", with a second, finer set between the first (https://docs.quadspinner.com/Reference/Erosion/Stratify.html).
- Houdini's Slump lets loose rock slide and pile up below, held to chosen slopes by a mask (https://www.sidefx.com/docs/houdini/heightfields/slump.html).

**What our baker can do:** buttresses, joints, ledges, rubble, shallow recesses. **What it cannot:** a roofed alcove or any overhang, and blocks under about 15 to 20 m.

## 4. What to do, in order
Base: the joined branch `c-d1007-join`. One bake is about 4 minutes (Bravo's figure: 259 s). Change one thing per bake, or nobody will know which one worked. After each: `stands.cjs`, then the same eyes.

1. **Put the rib number (section 5) in a small tool and run it on the walls before a look.** New: `tools/land/ribs.cjs`. Small. Saves photographing a bake that is plainly ribbed. **Wrong if** it does not rise on w080 and w032 from `before.bin` to `b9.bin`.
2. **Panels as wide as their bed is high.** `faces.cjs`: give `one` its widths per bed; lowest 520 / 110 / 260, the others 420 / 80 / 200. Small. Aims at the ribs on w080, w032, w124. GUESS until baked; the widths are computed. **Wrong if** both readers still see ribs on w080 and w032, or the walls turn to blank slabs (w012, w289, w290 score higher).
3. **No thin column through two beds.** `faces.cjs`, `JOINED`: only for panels over about 120 m wide, and let the two beds share their joints there. Small. Same bake as 2 only if time is short. **Wrong if** w080's right side keeps its pipes after 2 and 3.
4. **Break the lowest cliff into unequal beds:** one thick (about 90 m), then two or three thin ones with ledges. `tools/hub-land.cjs`, `shape` and `face`. A ledge needs 10 m of depth or more (two points), not at one height all the way round: let it fade out along the wall. Medium. Gives the level lines that stop the eye running up and down. Leave held rock alone. **Wrong if** a road or footing is named by `stands.cjs`, a way out opens (`way.cjs`), or the ledges read as a staircase.
5. **Fallen slabs with their rubble.** Where a panel has lost its slab (`BACK`), set it deeper and raise the rubble under it, at the 34 degrees we have. `faces.cjs`, and `loose` in `shape`. Medium. Makes the foot patchy and gives a few big recesses among many small steps. **Wrong if** the apron buries a road's edge or looks like even heaps.
6. **Quieter streaks in the paint,** after the shape is right: `landskin.js`, `run` and `crust`, and the same in `src/export/worldskin.js`. They are laid 46 and 13 m wide and 620 and 170 m tall on every steep face, close to the panels' own width. Make them start at ledges and leave most panels clean. Small. **Wrong if** rib marks stay the same with the land unchanged, or the two files part.

**For the lap now open:** INFER, 2 and 3 fit in this afternoon; 4 and 5 are the next round. If 2 and 3 fail, D1007 is still better than what he has now, with the ribs named as open.
**Not now, large:** rock meshes on the walls nearest the roads. It is the usual answer in games and the only one with overhangs, but it costs frames in both worlds and a second way of laying rock.

## 5. A wall judged by a number before a person looks
**The number: sideways turns times sameness up the wall.** From the judge's eye, rays 0.25 degrees apart over 52 degrees; for each ray and each 0.75 degrees of height, which way the rock faces sideways (-1 to 1), less its mean over 12 degrees. *Turns*: how often a row swings from over 0.2 to under -0.2, per 100 rays, middle row. *Sameness*: how well a row matches the one four steps higher (3 degrees). Multiply. All walls take seconds, from the baked file, with no hub.

| | before | after | readers' rib marks |
|---|---|---|---|
| w080 | 0.7 | 3.1 | 0, then 2 |
| w032 | 1.2 | 3.6 | 0, then 2 |
| w124 | 1.7 | 4.0 | 0, then 1 |
| w198, good | 2.7 | 2.2 | 0, 0 |
| w280, good | 3.5 | 3.2 | 0, 0 |
| w047, missed | 4.4 | 2.9 | 0, then 1 |
| w137, missed | 6.6 | 3.2 | 1, then 2 |

- Against the readers, 82 views: it puts a view with ribs by both above one without 78 times in 100 (8 such views); by either, 67 in 100. 50 is chance.
- The same wall before and after: where marks rose it rose in 5 of 7; where they fell it rose in 0 of 6; where they stayed, in 15 of 28.
- **So it is a warning, not a judge.** w280 is a good wall and scores 3.5. Use it on the same wall, before against after: a number that doubles and ends over 3 means look there first. Never pass a wall by it alone.
- I tried about a dozen numbers on these same views and kept the best, so 78 flatters it. Evenness of gaps, depth of relief and self-repeat did no better. It must be tried on the next bake's marks, which it has not seen.
- It sees shape only. Painted streaks need a number from the photograph: not made.
- Two cheaper checks: bed height to middle panel gap (aim 0.8 to 1.5), and Bravo's longest drop without a ledge (`sheets.cjs`), which catches the opposite fault, the blank sheet.

My scripts are in this session's scratch folder and will be cleared; the recipe above is enough to write it again.

## 6. Guesses, set apart
- Depth should follow width: many steps of 2 to 4 m, a few of 20 to 40 m. Ours are mostly alike (`OUT` 9).
- Other lattice sizes for the four `FLAT` fields (say 70, 95, 110, 130 m), so their creases do not fall together.
- Held rock keeps the old `flutes`. Calming the 25 m part there would move ground under roads by a few metres: only with `stands.cjs`.
- A shallow arched recess can be hinted at by paint: a dark band under a ledge over a pale scar.

## 7. What I could not find out
- Whether 2 and 3 cure the ribs. Only a bake and two blind readers can say.
- How much of each ribbed picture is shape and how much is streaks. Test: one land, streaks on and off.
- How far the 80 m creases add to it.
- Measured joint spacing for Wingate, Navajo or Cedar Mesa cliffs at 10 to 200 m: still none found. The 0.8 to 1.5 comes from other, mostly thinner, layered rocks; carrying it to a 130 m cliff is INFER, backed only by Zion's 500 m.
- How named game studios built their canyon walls: no talk found that says it. The steep-face method from Eurographics 2020 would not open.

# Map: load only what is looked at, once, and look often

HIS, 05:50: "cant it be done in such a way, that only the section that needs to be filmed is generated to save time and resources?" Yes.
**What he will see:** a builder changes something and has its picture in seconds, not minutes.

## READ FIRST
His words above; 05:49, "why so slow"; `loop/change_build_seen_things_now_2026-12-26.md`.

## Checked, from Bravo's runs tonight (the times on the picture files, against each run's own total)
| run (`C:/consonance-scratch/b-d884-out/`) | whole run | the pictures themselves | so before the first picture |
|---|---|---|---|
| eyes_6, 22 pictures | 75 s | about 27 s | about 48 s |
| eyes_4, 34 pictures | 160 s | about 50 s | about 110 s |
| eyes_5, 4 pictures | 51 s | about 4 s | about 47 s |

**A picture costs about 1 s. Getting the world up costs 45 to 110 s, and every run pays it anew,** then waits in the queue for the next. These runs already used `--areas near`: the far places were left out.
- What still loads though a road's still never shows it: the hub with 14 cars ("14 cars" in each log), all the roadsides, the whole land's shadow (`map-stills/run.js`, `settle`, waits for the last two).
- NOT known: how the 45 to 110 s split between those, and shader building. Read one opening before cutting.

## What to build, in this order
1. **A world that stays open** (a setting of `map-stills` and `film`): one hidden browser a checkout, left standing between looks, muted, drawing nothing while nobody asks (or it eats the card). A look is then its pictures alone. It closes itself after some idle minutes, at a build, for a timing hold, and when a game of his opens.
2. **Put one changed place in anew** without opening the world again: that area is taken down and built from the new files. A change of the land or of shared code still opens anew.
3. **Only the section:** no hub and no cars when no eye sees them; roadsides and the land's shadow only near the eyes.
A picture by a part-loaded world is for building. One look at the whole world stays, at the landing; a speed timing always has the whole world.

**Wrong if** the second look on a standing world takes over 10 s for 4 pictures, or shows an old version of what was changed: each picture says which files it was made from.
Not known: how many standing worlds the card holds beside each other; try with two.

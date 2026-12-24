# D779 solarfarm: one far version, for the hub and the game (C, D, 2026-12-23)

VERDICT: GREEN
BRIEF: held
From afar the solar farm is 35 draws where it was about 430, and 62.5 thousand triangles where P counted 1,092. No shader is added,
the trackers still turn with the sun, and I cannot tell old from new in any picture. No kit file was changed.
Branch `c-d779-solarfarm`, base e25878b; it merges clean into main b2058f1, and that merge is what was flown. Not pushed.

## Counts
| | before | after |
|---|---|---|
| far, as the export reads it (`count.cjs`, P's reader): triangles | 1,024 k by my count, 1,092 k by P's | 62.5 k |
| far: meshes, loose | 752 (55 when joined by surface) | 23 |
| far, in the hub: draws / triangles, seen from the hub, noon | 431 / 806 k | 35 / 107 k (45 k of it shades and the sheet) |
| near, export | 3,808 k, 571 meshes | the same |
| shaders, pipelines in the whole hub (main b2058f1, the merge) | 1,068, 731 | 1,064, 730; none made when the far one first shows |

**Where they were:** fence posts 263 k, cable trays 237 k, a canopy roof 179 k that the hub never shows from there; the trackers 116 k.

## Pictures
checked: near and far drawn from the same eye on a stopped clock, 2560 x 1440, nine views at noon, night and low sun (`c-d779-out/ab2`).
From the air 7,302 of 3.7 M dots differ by more than 8 of 255; from the hub 304; the clock's own noise 0. `_evidence/1` to `4`: old, new, difference x4.
checked: close by against main (`map-stills --same`): 8 near and air views, day and night, are the same but for rounding (1 of 255).

## The flight (b2058f1 against the merge, in turns, 2560 x 1440, `--car-draws 30`)
| second pass | median | p95 | longest | over 50 ms |
|---|---|---|---|---|
| main, twice | 2.7, 2.8 | 5.9, 5.8 | 41.9, 24.0 | 0, 0 |
| mine, twice | 2.3, 2.3 | 5.4, 5.6 | 39.1, 40.1 | 0, 0 |
First pass over 50 ms: main 13, 13; mine 12, 11.
A fifth flight, mine: second pass 2.3, 5.4, 45.8 ms, 0 over 50; first pass 13. In the first two of mine the bench said "NOT REACHED: solarfarm": the place told
it the wrong side. That is mended (one line), and the fifth says it was near, so the switch was flown through both ways.

## Tests
checked: `app/test/hub-solarfarm.test.js` 18 of 18, seven of them new; `app/test/hub-lists.test.js` 7 of 7; `world-lie.test.js` 9 of 9.

## For the next hands
1. **Count by part first** (`c-d779-out/count.cjs`, five minutes). The million was in things thinner than a pixel, not in what the place is known for.
2. **Leave what already comes in one draw a surface** (the rows, the ways). Give it one level more, in the same material: it goes on turning, and nothing new is compiled.
3. **Join the rest:** `kit.join(listOf(...), { x: { part, dress } }, { cast: false })`. `dress` asks `kit.surface(name, { ..., copies: 'joined', far: true, shadow })`, or the export cannot
   read the colour. Several shadows of one place can be multiplied into one, so a surface is one draw.
4. **Switch by the nearest edge, not the middle,** and count a long lens as closer (`sideOf`). Return the group as `far`; set both sides' `visible` in your own tick;
   put `side` in `stats`, or the flight says the place was never reached.
5. **Draw both sides from one eye with the clock stopped,** then the difference times four. It found what I had not seen: halves of a table with dust of their own, a roof that turned brown, trays that turned black.
6. **What cost time:** my forcing of a side stopped working and gave "no difference". Let the script fail when both sides have the same draws. And cameras inside the rock.

## Weakest
- Of each tracker's two long edges only the west one is left (35 mm, seen level from the east past 700 m).
- Today's far hut roofs flicker between earth and concrete; the new ones are plain concrete, in the game too.
- The game's version was counted, not looked at.
- 62.5 k is a little over 60. The next 4 k are the ways, which both versions share.

On disk: `C:/consonance-scratch/c-d779-out`; the two trial checkouts are removed. Changelog and map lines are on the branch.
SOURCES: exo_memory/loop/map_d765_second_pass_2026-12-23.md; C:/consonance-scratch/p-d769-small/src/export/worldplace.js
BASE: C:/consonance-scratch/c-d779-solarfarm e25878b10877f8fcfb15df4adebf17ca620fa85b
NEXT: Harmonia land lap D779 when its graph's gates are green

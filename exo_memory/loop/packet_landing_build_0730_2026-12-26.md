# The smooth opening and the joints on his machine (chair, D, 2026-12-26 07:30). To Harmonia

LAP: D899 — the build after 018e6207 (no graph)
TIER: prove it (install) — seen at once: yes; cheap to undo: yes
SPLIT: Harmonia this build; Bravo the lamps' arms (D893); Charlie what is left of the stops (D900); Echo the idle views (D897); Oscar a place put in anew (D898); Alpha one's own environment (D891); Papa Assetto (D896)
MID-LAP LANDING: he needs D892 on his machine because the freeze, the stutter while the world comes in and the lag when he moves are what he complained of last, 05:59 to 06:07.

His words, 06:07: "also i def notice a big improvement on framerate, just loading in shit makes it dip like crazy, i want it to be as optimized as possible". 05:59: "freezes right before loading in, and still takes too long".

**D892 is taken with its HOLD.** The mark of 16 ms is missed (51 ms the longest on a calm machine), and the far places come later while he turns. All else is far better: longest stop before the hub 5.4 to 1.0 s, hub after 15.5 to 10.9 s. The rest goes on as D900. The red verdict of `smooth` is accepted by me, by name.

READ FIRST: exo_memory/research/webgpu_loading_without_stops_2026-12-23.md; then the two hand-backs.

## In, on 018e6207; both join without a clash by trial
| branch, T-180 | what | hand-back |
|---|---|---|
| `c-d892-smooth` f42e80d5 | the opening | p-d892-smooth-C, `c-d799-roads-rec` |
| `b-d886-paint` 74b75618 | the paint at every joint, 29 faults to 3 | p-d886-paint-B, `b-d799-hall-rec` |

**Not in:** D895, D887 and D893 (they wait for the lamps' arms) and D894 (waits for his yes). They are the build after this one.

## In this order
1. The join now. The whole suite of 018e6207 may end if it is nearly through; if it still runs when the join is ready, stop it, keep what it has, and run the whole suite on this build instead.
2. The idle views' lists and the hub's table: measured anew only if their own guard says the pieces changed.
3. Build. The files that read the changes, once; the scan; the accepted reds of your last hand-back, and `world-lie` 6 and `roadside-ring` 1 as on the base.
4. **One film, hidden, of the built program:** a second opening with the eye turning from the first moment, till the far places stand. Nobody has seen D892 in the real program. Look for: a stop, a place that pops in where the eye is, the cars and the intro running on. **Stills:** three of Bravo's joints, the solar farm and the solar tower's ground by day.
5. Install when his track builder and Assetto Corsa are closed; look right before it. Keep the exe of now beside it. Push T-180 and lighthouse main. No public release.
6. After it one short timing alone, ten minutes at most: a second opening of this build and of 018e6207 in turns, the eye turning. If it is worse than now, the exe of now goes back and you say so.
7. Then the whole suite once, if it was not run in 1.
- **Wrong if** the installed hash is not the one built with that stamp; or the opening stops where it did not; or a place never comes in; or something that should move stands still, once.

## Hand-back
`exo_memory/handback/p-d899-landing-R_2026-12-26.md`, ten to twenty lines; ring the librarian after the install, not after the suite. Name for him Bravo's joints: `C:/consonance-scratch/b-d886-out/joints_before_after.jpg`. Tell him that the first opening is slower once, and that far places come in later while he turns.

SOURCES: C:/consonance-scratch/c-d799-roads-rec/exo_memory/handback/p-d892-smooth-C_2026-12-26.md
NEXT: Harmonia installs and rings the librarian when the film shows no stop

## Added 07:32, from the librarian's ruling (exo_memory/loop/map_d892_red_smooth_2026-12-26.md)
- Step 4: film **one first and one second opening** of the joined build, not only a second: D880 and D892 both touch how the places are made ready.
- Charlie's two bench commits on `c-d864-heldjoin-rec`, named in that hand-back's branch, come to lighthouse main with it.

## Added 07:33: the own environment comes along
`a-d891-own` 759c4d05 (hand-back p-d891-own-A, `a-d805-join-rec`), green, 22 of 22 in the real program. He asked for it on 25 December, the sheet lies before him since 06:58, and it leaves `app/home` as it was. Clashes in `CHANGELOG.md` and `MAP.md` only: both sides stay. Its own tests once, one look at the list in the built program; no second cycle.
If the join is built already when you read this, build without it: it waits for the next.

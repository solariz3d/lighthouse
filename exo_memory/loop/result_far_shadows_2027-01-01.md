# The sliding shadow on far canyons in Assetto: what the test showed (librarian, 2027-01-01 11:5x)

His, 11:12: "the lighting and shadows in assetto slide in on far canyons like the shadow comes and goes when you drive, we need to fix that shit and make it look nice and not glitchy ass lighting". READ FIRST: that, then `exo_memory/research/far_shadows_in_assetto_2027-01-01.md`.

**Test:** the same wall in the same frame from ten distances, one lens, camera alone moved. Pictures `Z:/consonance/lib-tour-0101/ac/`, strips `strip_w021.jpg`, `strip_w034.jpg`, `strip_w042.jpg`, brightness by `level.py`. 4585 files of his game as they were.

## Seen
- **w021 and w034, 9:30:** sunlit rock is DARK from afar and lights up as one comes: w021 120 at 1,900 m, 158 at 1,700, 165 at 1,550; w034 115 at 2,100, 131 at 1,900, 146 at 1,700, 153 at 1,550. The edge crosses the wall as a slanting line. It is false dark, not a shade that is missing.
- **It goes with the patch's far ring.** w042, about 13:25: with the ring at 1,500 m a dark belt at 2,100 to 1,700 m (115, 113, 120) between lit at 2,600 (129) and lit at 1,550; with the ring at 2,000 m the belt is gone there (128, 130, 130); ring off, no belt at all (132, 131, 130).
- So past the ring the game asks the byte our rock carries, and that byte says dark where it should say sun.

## The likely source, ours (code read, cure NOT tried)
`src/export/look/light.js` holds far points at 0.68 or more, full sun, just against this. But which copies count as far is worked out from the WRITTEN distances, `src/export/worldland.js` `stepsOf`, `far: to + half > REACH ? 1 : i ? 0.5 : 0`, while `carry.lua:12` shows the land at 3 times those. So nearer copies, never held to the sun, are seen well past 1,500 m. w042's belt that ends before 2,600 m fits it.
**Against it:** with `LAND = 1` the noon pictures were the same as before. That was tried at noon only, where these walls show little, and the land is then still stretched by 1.5 (`WIDE`), so it settles nothing.

## Cure to try, with the next map
Hold to the sun every copy that can be SEEN past the ring, with the stretch counted in. No cost to the frame. Left after it: rock that truly lies in shade turns lit past 1,500 m, the smaller fault; a sun mask by script (research file, cure 2) only if he still sees it.
**Wrong if** w021 and w034 at 9:30, w042 at about 13:25, by `shade_visit.json`, still change by more than 10 in `level.py` between 2,100 and 1,400 m.

## What the test did not do
- The clock asked for 16 came out at about 13:27 and did not go back to 12 after it (13:21 to 13:25 for the turn and ring rows): no late sun was seen. Rows are compared only within an hour of their own.
- Turning the camera on one spot: photographed (`w021-turn-0` to `4`), not looked at. Three walls for the ring, no drive at speed.
TIER: check it — seen at once: yes; cheap to undo: yes

## His word on it, 11:52
"yep thats it good job, theres lots of that around multiple locations". So this is the fault he sees, and three walls are too few to call it cured: the test after the cure takes walls all round the map. `Z:/consonance/lib-tour-0101/shade.py` finds 90 that stay in sight from 3,200 m in to 600 m; take a dozen or more, spread out, at 9:30 and in the afternoon, and one drive at speed past several.

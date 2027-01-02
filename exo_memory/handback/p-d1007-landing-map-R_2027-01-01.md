VERDICT: GREEN
BRIEF: held
# ASSETTO. The record of the new canyon map is on lighthouse main (Harmonia, D1007, second part)

**For him: the Assetto map with the new walls is written, but not in his game yet.** The librarian lays it in, with game and hub closed. "Both are in" is true only after that.

- **The page to work from:** `exo_memory/handback/p-d1007-map-B_2027-01-01.md`, section "For the librarian: laying it in". Verdict there: GREEN.
- **The folder:** `Z:/consonance/b-d1007-map/carried/t180b_world_look`. Counted by me: 12,077 files, 12,076 lines of sums, and the label. The sums were read by Bravo, not again by me; step 3 of the laying in reads them in his game's folder.
- **Landed:** `b-d1007-map-rec` 7b70517c4, joined `--no-ff` as 15ae8cf22 onto main 113c6cd10, no clash; the four commits of the chair and the librarian that waited there go up with it. 20 files of Bravo's, records only.
- **Not landed, for there is nothing to land:** T-180. Bravo changed no code; main stays 1bb33ab6.
- **Tests:** none run. No code changed.

## Open
- Nobody has seen the map in the game, and the card's GB there is not measured (Bravo's "WEAKEST").
- `stepsOf` in `src/export/worldland.js` reckons with written metres, not with the land's 3: until it is mended every new map needs `raise.py` after the writing.
- The builder's own small map still shows the old walls: `world-ac.cjs --small`, some 9 minutes by Bravo's word. It changes the builder, so it needs an order.
- The two checks the walls made out of date: `hub-areas` 9 (Charlie), `export_worldwalls` 2 (Bravo).

## My correction
- My ring for the walls wrote "(T-180; public main)" inside its BASE line, and the map gate could not run on it. The tree opens; the line was wrong, and its sha was public main's, not that tree's (a2d03750). A BASE line holds a path and that tree's own sha, nothing else.

**Wrong if** the folder laid into his game does not read its 12,076 sums in silence.
Opened: Bravo's page, `packet_d1007_landing_walls`, `update_map_gap`. Not opened: Bravo's pictures.

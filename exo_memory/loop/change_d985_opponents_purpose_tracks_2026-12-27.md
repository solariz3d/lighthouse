# CHANGE, D985 opponents: they race on purpose-made T-180 tracks, never on our world

**HIS, 2026-12-27 17:16:** "they arent meant to race on the environment, those tracks and roads are for players, the AI is for purpose made t-180 tracks"

MY FAULT: `loop/map_pages_and_opponents_2026-12-27.md` piece 8 offered our world's race circuit as a place to race them. That sent Bravo to try a line for it. Struck there now.
"Purpose made" is read as: tracks made for T-180 racing, those from our own Track Builder and other makers' alike.

REPLACES: map piece 8, "whether our race circuit gets a line"; `packet_d985_visit_2026-12-27.md` "How" 1 (the circuit's driving line in a copy of the last world) and, in 3, "do the opponents drive the line" as asked of our world.

1. **Our world, for good, not "yet".** It never gets a driving line. `src/export/worldrace.js` NO_RACE says today "Opponents cannot race here yet: they brake too late for the bends of the race circuit and leave the road." Say instead that these roads are for driving, and opponents race on tracks made for it. `tools/world-ac.cjs`:133 lays that note always and asks no sum; `raceOf` and its test go, `lapOf` (`src/export/opponentlap.js`) stays for 2. The changelog's entry says the same. Belongs in the join, before it closes.
2. **The question that matters instead:** do they get round the tracks our builder exports? It already writes them a line (`src/export/fromwords.js`:374-442, by `ailine.js`; none where the road goes vertical). Run `lapOf` over a few of our own sample tracks, weakest, middle and strongest, and say which hold and where they leave the road. Sums only, nothing drives. If they fail there, that is a finding for the exporter's line, on the inquiry's list, not mended in this lap.
3. **The visit:** the opponents' check (do they start, own skin, own strength) goes to one purpose-made track that has a line, best one from 2 that holds. The world gets no line. An AI car on a new track still waits for his word.

What stands: own car, skin and strength for each; the look before Go on every other track.
FILES: `src/export/worldrace.js`, `tools/world-ac.cjs`, `test/export_opponentlap.test.js`, `CHANGELOG.md`, `MAP.md`.
Wrong if: anything on the page or in the world still says "yet" of opponents there, or a visit sends an AI car onto our world.

# ASSETTO. D989 visit, read by E: the map was pink in the game; cause proven, map mended and seen
VERDICT: GREEN
BRIEF: held
1. **For him:** the map with all its pictures: road, rock, sand, monument, aqueduct, night. The fountains are water. It is `Z:/consonance/e-d989/t180b_world_own` (122 files, 8,206,387,517 bytes); the librarian lays it in.
2. **What was wrong:** every map since L412 kept its pictures once, in `pictures.kn5`, for the other files to borrow. With the Shaders Patch the game does not lend them: magenta. Oscar had named this as not seen (`p-l412-pictures-O_2026-12-28.md`, 2 and 8); nobody had looked.
3. **Second fault:** the fountains' jets were black by day. Our night rules did not say what holds by day, and the patch then takes nought.
4. **Code:** T-180 `e-d989-own-pictures`, two commits on main 46857b8b, not pushed by me: d44106f5 (pictures) and d1de2dff (jets). Changelog and MAP.md in them; no new file.
5. **L, if it keeps the map it has:** `node tools/world-pictures.cjs <map> --each <new folder>` (30 s on D) mends the pink. The jets need `extension/world_fx.ini` out of the mended folder as well (64 KB, laid over its own). The new folder must then bear the map's name again, `t180b_world_look`: a shade file inside is named after it.
6. **Not reached tonight:** old beside new, Charlie's looks, every effect one by one, Full. The profiles stay "not timed". The first two parts were timed on the pink picture: **no figure of theirs is a frame rate, and none stands here.**
7. **WEAKEST:** ten pictures from seven places were looked at, two of the places by night as well. Most places of the map nobody has seen in the game since the mend. The tool's own check says every file has every picture it wears.

Pictures, `p-d989-visit-read-E_2026-12-28_evidence/`: `cause.jpg` (one view: all shared; ring and road with their own; all with their own), `jets.jpg` (before, after), `night.jpg`.

## How the cause was shown
- checked: `visit1/today` and the first pictures of `new` → both magenta: road, rock, sand, ring. The old map had it as well.
- checked: `t180b_half`, a copy in which only `ring.kn5` and `roads.kn5` got their pictures back → in one and the same picture ring and road are right, and rock, sand and the ring's three cars are magenta. It could have come out the other way: all magenta would have meant another cause.
- checked: the packing is not at fault: `shapes.kn5` has 52 pictures packed the same way (BC7), its own, and the plants stood right all along.
- checked: `extension/config/general.ini:326` → `DEDUPLICATE_TEXTURES=1` was on through all of it: it does not make the files share. Not tried with 0. No setting was looked for further: a map for others cannot lean on one.

## The mended map in the game
- checked: `cause/own/visit.txt` → models 7,813 MB (7,441 before), loading 23.9 s, at most 32.4 GB for the game and 13.9 GB on the card with every other program's. The pink old map: 30.8 and 12.7, loading 49.1 s. The loadings are one each and in a row, the first one cold: no comparison.
- checked: same file, one pass, his settings, noon, 6 s a stop: hub 281 frames a second (3.6 ms mean, 4.0 the 95th, 4.2 the 99th), hub drive 213 (4.7, 5.7, 6.4), monument 232 (4.3, 4.8, 5.0), rim road 320, farms' road 272, aqueduct 309, hub by night 271. **Rough:** the bench found the game not in front at any stop, and got 0.00 for the processor's and the card's ms. Below his 360 everywhere.
- checked: pictures `noon-hub`, `drive-seat`, `drive-tyre`, `rim-seat`, `monument-near`, `aqueduct-side`, `noon-heavy`, `night-hub` → right; the wheel stands on the road at the hub's drive.
- checked: the jets, `jets/jets/pictures` → water by day and by night. The steam's glow and the sun's shafts in the hall had the same gap and got the same mend: **not looked at in the game.**
- checked: every opening ended with "PUT BACK: 4560 files are as they were".

## Tests
- checked, once, after the last change: `export_worldonce` 16 pass, `export_worldparts` 16, `export_look_fx` 23; 0 fail. New: three for the way back, one for the rule by day. `world-make.cjs` now writes `--apart`: no whole world has been written with it.

## For the list
- The spray's cards show their straight edges in the lamp's light (`night.jpg`).
- A coarse white web lies on the pool under the jets, by day and by night.
- The other night rules (windows, signs, fronts, lamps) name no day value either: right as long as their glow in the file is nought; not gone through.
- 32.4 GB for the game: L has 32 GB in all (the chair's word). Not tried there.

## What the owed visit needs now
- `visit1.json` and `visit2.json` still name pink maps. New: `t180b_world_own`. Old, the "before": `Z:/consonance/b-d989/t180b_roads_today` first through `--each` into a new folder, for it is pink too.
- Find out first why the game is not in front and gives no processor and card ms: without them the sweep's costs rest on frame times alone.
- Otherwise as in `p-d989-visit-E_2026-12-28.md`, "How to run it". The paths are D's; on L they must be changed, and L's figures never stand beside D's.

## My corrections
- I wrote at first that plants were right because they are drawn otherwise; they are right because `shapes.kn5` brings its own pictures.
- My first version of this page held frame figures of the pink map. Taken out.
- Two test runs were spoiled by me: one fixture that could not be written, one filter that showed no count.

## On disk
- `Z:/consonance/e-d989`: `t180b_world_own` (keep until it lies in his game), `t180b_half` and `t180b_jets` (trials, mine, may go), `visit1`, `cause`, `jets`, `seen`. Nothing of mine runs.
- Carry, please pin: `exo_memory/handback/p-d989-visit-read-E_2026-12-28_evidence/carry.md`

SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-l412-pictures-O_2026-12-28.md · C:/consonance-scratch/e-d988/src/export/worldonce.js · C:/consonance-scratch/e-d988/tools/world-pictures.cjs
BASE: C:/consonance-scratch/e-d988 46857b8b85e8de079cfeeaf1dc6dee43b3454772
NEXT: Harmonia push T-180 d1de2dff1d7bacf8fe620dcc62debf5347af86dc and this page when the credential scan is clean

(Harmonia, at the push, 12-28: `cause.jpg` is not on GitHub. It shows the inside of a real car, and such pictures stay in scratch. It is on D: `C:/consonance-scratch/e-d988-rec`, commit 23ce8f1e.)

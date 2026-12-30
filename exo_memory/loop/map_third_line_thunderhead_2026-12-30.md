# Two of ours race on Thunderhead, and we look for the third line (librarian, L, 2026-12-30 01:2x)

**HIS GO, 01:15:** "no do thunderhead straight up, no sacrifice no victory" (to my plan of a computed road first; that step is dropped)
**HIS, 00:37:** "i want to test the theory, of the third new line, look into the research, then we scale from 2 ai drivers on ward for an organic race"
**What he will see:** two of our cars racing each other on Thunderhead in Assetto: a film of it, and their paths from above laid over the paths each drives alone. Then three, then four, as far as the night goes.

## READ FIRST
- His words: `briefs/t180_export_ai_line.md`:132, :133, :219, :258, :274, **:337**
- `research/t180_third_line_two_drivers_2026-12-30.md` (whole) · `loop/plan_driver_line_among_others_2026-12-28.md` ("How", 1 to 8) · `third_place/plan_driver_among_others_2026-12-28.md` ("What is particular to these cars") · `research/t180_driver_reacts_to_other_cars_2026-12-03.md` (what a car's script can read of the others)
- `handback/p-d987-tracks-P_2026-12-27.md` · `handback/p-d987-game-E_2026-12-27.md` and its `_evidence/carry.txt` · `handback/p-d987-jump-O_2026-12-27.md`
- Code: `C:/Consonance/t180-ai-driver`, main 3fd4933, level with origin: `driver/README.md`, `driver/field/`, `driver/lines/`, `harness/README.md` (`tools/queue987.js`)

## Checked, on L tonight
- Thunderhead is installed, both layouts. Ours drives `no_dogbowls`. **Corrected 01:2x, found by the chair:** the installed car `o_d987_t180_jump` holds only small corrections to its line there (`data/t180_line_…no_dogbowls.csv`); the line itself and the way out of the pits come from the runner, and both were in D's records (`C:/consonance-scratch/l416-base/lines/`).
- The runner knows L's folders (`harness/tools/roots286.js`:8). 585 GB free. The game is closed.
- On this track in December, on D: the new car 3 whole laps, 106.5, 99.6, 99.8 s, 3 jumps of 3. Ten at once: 9 of 10 finished, 26 of 26 jumps, and "the ten do not see each other".
- D's records of those runs are here: `C:/consonance-scratch/d-to-l-1229/driver-runs-1229.tar.zst` (Windows' own `tar.exe` opens it; Git's does not).
- A car's room beside its line today: 2.0 m where the road presses little, 0.5 m on a wall (`driver/field/t180_field.lua`, WIDE_M, TIGHT_M). The first ten with 2.5 m everywhere fell off the walls.

## The races: same track, same car, same two starts
| | A | B |
|---|---|---|
| 1 | alone, twice | alone, twice |
| 2 | sees and answers | today's driver, which sees nobody |
| 3 | sees and answers | sees and answers |
- 1 twice gives how far a line differs with nobody there. Race 2 is dodging. **Race 3 against race 2 is the third line.**
- They must meet, more than once in a race: the quicker one starts behind.
- **It holds if** both paths in race 3 differ from the lone laps and from race 2 by clearly more than the lone laps differ from each other, and another start gives another line. **It fails if** race 3 comes out as race 2. A failure is reported as plainly as a success.

## What has to be made
1. **Seeing.** Each car knows of the other: how far along the road, how far across, how fast closing, where it means to go.
2. **Choosing.** While its own line is free it drives it, unchanged. When it is not: a fan of ways across the road's width, each scored; the best is taken and kept until another is clearly better. The question is "can I still have my line?", for the car ahead too.
3. **Blocking.** One move to cover its line, then it holds it; no weaving. My rule, put to him twice; he answered with the go and did not change it. One setting, so he can.
4. **How hard.** "no sacrifice no victory": they race, a touch is allowed and so is losing the car. Still his of 12-03: "not needlessly ramming, but can if it needs to", and the road before the pass.
5. **The start.** Every run leaves from the pit boxes and the ten ran into each other there. Two must come out apart and yet meet. The grid is the better answer: see "Added 01:21".
6. **The picture.** Both paths from above over the lone laps, and the film. No bench of ours draws two drivers' paths: make it one.

## Prior art
Each answering the other in turn until it rests, a fan of ways scored, the bank known: `research/…third_line…` points 1 to 5. Real racing's rule is one move to defend (from memory, not looked up tonight).

## Not known
Whether one car's script can read what another's has stored (the patch offers it; ours only wrote, `driver/measure/measure.lua`:50) · what the choosing costs in frames · whether the wide way on a Thunderhead bank holds at speed · any ten-car planner of this kind.

## Added 01:21: the start from the grid
**HIS:** "it could be good to start the framework for the starting spawns of the ai starting in the grid of the tracks, and that they dont ram into each other finding their lines."
And his of 12-28 02:04: "they should all have been put onto the starting grid, and should be aware of each others presences" (`third_place/plan_driver_among_others_2026-12-28.md`).
**What he will see:** the cars stand on the grid, the lights go, they leave side by side and come onto their lines one by one, without hitting each other.
- **Checked:** Thunderhead's road file (`thtrack.kn5`, the one `no_dogbowls` loads) names 48 places `AC_START_…` and 48 `AC_PIT_…`. The runner refuses `SPAWN_SET=START` (`harness/tools/gate286.js`:139). The driver's code looks at `sim.isSessionStarted` (`driver/parts/carout-air/20_driver.lua`:404, :616, :855). Whether that holds it until the lights in a race: NOT known, one run tells.
- **The runner:** a second way in, `START`, asked for by name; the pit way and its checks stay as they are. His empty car on the last place, so nobody comes up behind it (mine). A contact with it still ends the run.
- **Leaving:** no second system. The car's place on the grid is a way beside its line, and it asks the same question, can I have my line? Until the answer is yes it stays in its own column, straight; the car ahead has the first claim. A car never cuts across one beside it.
- **For any track:** from the track's own places, nothing written for Thunderhead. A track with too few places is refused by name.
- **Order:** the lone laps and the first two-car race do not wait for it. As soon as it stands, races 2 and 3 both start from the grid (never one of each). Then four from the grid.
- **Wrong if** a car moves before the lights, or two touch before the first corner, or the picture shows one cutting across another.

## Added 01:24: for any T-180 track, not for Thunderhead
**HIS:** "but remember this shouldnt just be for thunderhead. it should auto fit into any t-180 tracks grid with how many drivers they spawn in, could change the difficulty and what they drive, their skins will be randomized from their collection of that car"
Thunderhead is where it is tried. **Nothing made tonight may hold a place, a number or a name of it.**
- **Tonight, the grid:** from the track's own places, as many cars as asked for, his car last. Counted on L, by the names in the road files: 12 on centrifuge, coast, hazenloop and the medium aurora; 14 on eagleton and laniakea; 24 Miandros; 26 sakura; 33 the long aurora (35 in the pits); 48 rainbow_rd and thunderhead. More asked for than there are places: said and refused, or as many as fit, never two in one.
- **Tonight, skins:** each car draws one from what is installed for that car, by a seed that is written down, no two alike while there are enough (the T-180 cars on L have 2 to 5). The runner gives every car the same one today (`harness/tools/queue987.js`:58, :92); it already takes a car, skin and level for each (`place286.js`:235).
- **Shown on a second track** once two leave Thunderhead's grid clean: a start on one with other places and no jump, and nothing changed for it.
- **The hub has the page for all of it:** how many (31 at most), each one's car, skin and strength, strongest to weakest, the grid start with him behind (T-180 `app/home/drive/session.js`:83, :175-196; `src-tauri/src/launch.rs`:388-391). It gives the skins in turn, not by chance. It writes for the game's own AI, not for ours. Joining the two is round 4 of `loop/plan_driver_next_rounds_2026-12-29.md`, not tonight; so keep the runner's words the hub's words (car, skin, level for each place).
- **Not tonight:**
  - *Difficulty.* `loop/plan_driver_difficulty_2026-12-28.md`: "The car first, then the slider". Today's level only slows the car on the same line. The number goes through, no more.
  - *What they drive.* Ours is built into one car. NOT known how it does in the others; keep what belongs to the car apart from what belongs to the race, so another can be put in.

## Added 01:3x: what our older pages hold for this (his, 01:22: "yes look into the research and journals we did more")
1. **One old rule is OUT.** `research/t180_driver_reacts_to_other_cars_2026-12-03.md`:10, :184-193: "only the car behind moves", with a check that a car ahead moves exactly 0 m. Built so, race 3 cannot differ from race 2 and there is no third line. His word of 12-28 05:53 stands instead: a car keeps its line while it can have it, and either of the two may be the one that cannot. The rest of that page holds: the road before the contact, braking straight, the braking distances.
2. **How two cars tell each other their way:** `ac.connect`, car script to car script, both sides with the same layout (same page, :167-180; read in the patch's own files, never run). It answers the first line of "Not known" on paper. First come has the side; a tie goes to the lower index.
3. **The pass on a bank is a choice between two good lines, high and low.** His, 12-04 04:25: "into a heavily banked corner, the fastest line would be on the outside riding the banking, when a conventional racer will aim for the apex of the inside" (`briefs/t180_export_ai_line.md`:257; the plan from it :263, :265). So the fan must hold the high way as a real way, not as the long way round.
4. **Each its own, but still for the test.** His, 12-05 00:35: "Not a carbon coppy each time of the exact same lap" (:274). For the measured races the habit is the same every lap (seam 2 has it so); the wandering comes back after them.
5. **The start.** Never tried with our driver (`handback/p-d706-field-C_2026-12-07.md`:165). Outside, search extracts only: a small open racing game keeps each car in its grid column for 3 s and lets go by 8 s, and its maker finds that too timid (github.com/OccupiedPorcupine/vibe-gp, issue 110). Ours lets go when the way is free, not by a clock. Players tell of cars that bounce or turn over on a sloped grid: look at the first second.
6. **A big pack needs nobody to solve it.** Starlings mind six or seven neighbours each, in flocks of thousands (`research/t180_driver_levels_and_packs_2026-12-28.md`, an extract). For after two race clean.

## Leave alone tonight
The engine that is too strong, the landing's swing, the hub. (The grid start stood here until 01:21; his word took it in: next section.) On the list: `loop/plan_driver_next_rounds_2026-12-29.md`.
A jump: nobody begins a pass from the lip until the car has settled (mine; the plans of 12-28 say the same).

## Rules for the night
- Assetto opens on his laptop for these runs: he has been told. Not while he plays. The screen must be on and unlocked.
- **His screen went black tonight and he had to force a restart** (`librarian/2026-12-30.laptop.md`). A forced restart in the middle of a run leaves his game's settings changed: whoever runs the game writes down the run folder first, and `place286.js restore` is the first thing after any restart. Commit and hand on often.
- Tracks and cars of others: only labels in the driver's repository. The car's files are the author's: never committed.
- All of it on origin before 08:00. What is not done goes on at D.

**Wrong if** a car alone drives another line than today's, or laps more than 1 % slower; or two side by side weave; or one leaves the road only to avoid the other; or a passed car jerks back to its old line.
**Then** three, four, as many as race clean: the next only when the one before did.

TIER: check it — seen at once: yes; cheap to undo: yes

# Everything we have on his driving, Black Box and the AI drivers, ready for the swarm (librarian, L, 2026-12-31 01:5x)

HIS, 01:51: "prepare the research here for the first swarm now, every single thing about my driving, blackbox, and the ai drivers"
Paths without a drive are under `exo_memory/`. **The pack:** `C:/consonance-scratch/lib-research-1231/` (scratch; never public). Nothing was started by this.

## 1. His driving, in one table (new tonight)
`data/*.tsv` in the pack, one shape for all: time, place, km/h, **slide** (nose off its way), turn_g, **hold_g** (what the tyres must hold once the bank has given its share), press_g, lean, gas, brake, steer, gear, revs, override, and on our three roads the **row** and metres **off** our line. `data/INDEX_rep.tsv`, `INDEX_new.tsv`, `INDEX_old.tsv` list them.
| | drives | km | nose | override |
|---|---|---|---|---|
| new car, recorder, Thunderhead 12-30 | 26 | 91 | yes | yes |
| new car, replay of his 101.218 s lap | 1 | 19 | yes | no |
| **older car, replays, seven tracks and a test strip** | 19 | 343 | **yes** | no |
| older car, recorder (Sakura 77, Thunderhead 32) | 109 | 526 | no | no |
- **NEW: the older drives have the nose after all, and gas, brake, gear, stick and revs.** Black Box reads place, wheels and the road's lean out of a replay; where the inputs lie in a frame I found against his own recording of the same lap (from the position's first byte: revs +170, steer +212, gear +234 less 1, gas +244, brake +245).
- **Checked, replay against recorder, 6,545 moments:** slide 0.1 degree apart in the middle, 9 of 10 under 0.7; gas, brake and gear the same; revs 6 apart. `librarian/2026-12-31_check_table.cjs`.
- **So a rule can now be tested on a whole track it was not found on.** p-l418-his-C's "one track for the nose" no longer holds.
- Whole laps: Thunderhead old 89.235, 90.513, 90.573, 92.442, new 101.218; Sakura 157.230; Centrifuge 226.209; test track 82.497; four more tracks in the pack.
- **Weak:** lean from the recorder drives is our road's, middle 3.5 degrees off the replay's; Thunderhead's last 180 rows have no lean of their own; a teleport can show as a wild speed. Two replays of one session are one witness. Black Box skips online files and one of his laps.

## 2. A first look, the same him on both cars (`his_moves.txt` in the pack; `librarian/2026-12-31_his_moves.cjs`)
- **The foot steers the angle, on every track, both cars.** Nose 15 to 60 out: on the brake it grows 14 to 79 degrees a second, foot off 11 to 72, flat it shrinks 3 to 14, flat with the stick into the bend 2 to 8, flat with the stick out 31 to 97.
- **One curve of angle.** At 340 to 460 km/h, what is left to hold against the nose, over eight track-and-car pairs: 2 to 3 g, 4.6 to 5.2 degrees; 3 to 5 g, 7.8 to 10.0; 5 to 8 g, 14.6 to 25.3. The new car lies inside it.
- **How a throw begins** (under 8 to over 25 degrees): brake first in 0.38 to 0.59, flat all through in 0.28 to 0.46.
- Moments, not bends; single drives weigh as they are long. A lead to test, not a law.

## 3. His own words
- `HIS_WORDS.md` in the pack: 289 sayings on driving, verbatim, each with its place; tonight's first. The home: `briefs/t180_export_ai_line.md` (whole).
- The ones the plan leans on: the bank and how far sideways (`loop/one_angle_held_in_an_arc_2026-12-30.md`) · the high line, foot down (`loop/his_line_the_road_and_the_foot_2026-12-28.md`) · sideways where it pays (brief :348) · the turbine (brief :232, and tonight's, which is newer) · downshifts (brief :249, :251) · **his jump design** (`librarian/2026-12-06.md`:505 to :534; brief, "THE JUMP'S SPEC", 12-27 18:37).

## 4. What was found about him
- **How he holds an angle:** `research/realtyre_fable_2026-12-07/7_hisreplays.md`:5 and :10; `8_hisinputs.md`; the driver drawn from it, `handback/p-d706-technique-B_2026-12-07.md` §2 (rotate, catch, sustain, top up, flip). **Never built on a car with real tyres.**
- Tonight: `p-l418-his-C` (his foot and throw as two rules) · `p-l418-hold-B` (what the car holds by angle) · `loop/map_his_way_flat_and_sideways_2026-12-30.md` · `loop/turbine_override_his_way_2026-12-30.md`.
- His line on a bank: `research/t180_track_mathematics_2026-09-28.md` §6 · `handback/p-d182-m2m3-C_2026-09-27.md` · against it, `handback/p-l293-least-steer-C_2026-12-05.md`. Angle by section: `handback/p-l296-drift-C_2026-12-05.md`. His best sectors joined: `handback/p-d706-envelope-P_2026-12-07.md`.

## 5. Black Box (`C:/Users/zackn/blackbox`, read only)
- `ui/acreplay.js` (the reader), `README.md`, `ui/ghosts.js` with `docs/GHOST_FIDELITY.md` (laps laid over each other by place: the gap is the time lost), `ui/roadedge.js` and `test_edgecoach.js` (room to the edge), `ui/carrender.js` (slide from the wheels), `docs/BRIDGE_NOTES.md` (the turbine's own channels).
- `samples/`: his test-track lap with 313,949 samples of telemetry stapled on. **Its times did not line up with its frames in my try;** the pack uses the inputs in the frames instead.
- What was read off his laps with it: `third_place/2026-09-02.md`:17 on · `2026-09-11.md`:42 · `2026-09-14.md`:792 on (eight lifts that bought nothing).

## 6. The AI drivers
- **December's** (scripted wheels, quick on many tracks): `loop/our_driver_how_it_works_2026-12-28.md` · its whole line of cars, `research/t180_v013_against_the_builder_2026-12-25/05_our_ai_driver.md` · what went wrong with real tyres, `research/realtyre_synthesis_2026-12-07.md` and its eight papers.
- **Today's** (the real car): `handback/p-d992` to `p-d1001-*_2026-12-30.md`, one lap each · tonight's ten drives, falls and causes, `p-l418-whole-E_2026-12-31.md` · code `C:/consonance-scratch/e-l418`, joined at bfb1493.
- **What Echo's page ends on, and I agree:** three of tonight's falls are one thing: what the car still carries from the place before decides the next, and no part of ours holds that.
- Others' work: `research/speed_racer_ai_cars_siggraph2008.md` · `research/t180_driver_levels_and_packs_2026-12-28.md` · `research/t180_third_line_two_drivers_2026-12-30.md`.
- Levels, traffic, packs are planned already (`loop/plan_our_driver_2026-12-27.md`, its list) and **wait**: the fastest first, his order of 12-30 01:31.

## 7. Not here
- His 88.534 s lap and the December parsers are on the desktop; the pack does not need them (five other old laps of that track are in it).
- Black Box's reader found nothing in one lap of the fourth track, one of the Nordic one and ours on the jump track.

**Wrong if** a helper finds slide of the other sign, or an input late, in any one replay of the pack.

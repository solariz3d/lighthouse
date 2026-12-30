# Plan: our driver, the next rounds (librarian, D, 2026-12-29 13:3x)

HIS, 13:30: "after that, make plans to do more of the AI driver, bring that up now and make the plan from our previous plans and research"
"After that" is the map's visit (D990). **Plan only: nothing opens before his GO.** It puts the six plans in one order; the detail stays in them (list: top of `loop/plan_our_driver_2026-12-27.md`). Nothing new was measured for this page.

**What he will see:** he sits on the grid of a T-180 track among ten of ours. The lights go, they leave clean, they race him and each other, and they go by where there is room. Later: the top level beats his lap, fairly.

## HIS ORDER, 12-30 01:31: the fastest first
"we should build the fastest pace, then work to make it slower with my ideas, look into my ideas for difficulty and how it should work."
The same as his of 12-03 13:10 ("once you get the AI good, like even beyond my pace perhaps, make the difficulty"). **It answers "race first or faster first" at the foot of this page.** The race of two is under way tonight (L416) and is finished first; then, in place of the rounds' order below:
1. **The honest car, then the fastest** (round 1 piece 1, then all of round 3 up to item 9), one change at a time, each driven before the next: its real push by speed · wheels that feel the bank past 4 g, with the asked speeds worked out again in the same step · the line that needs the least turning · then the 0.70 on its pace, last. It is slower after the first step; that is right.
2. **Then slower, by his ideas:** `loop/plan_driver_difficulty_2026-12-28.md`, "How it should be built". Pace and line together; easy lower on the bank and shyer of its grip, never crawling on a straight; jumps at full on every level; no help that knows where he is.
3. What is left of the grid, the field and him among them goes beside or after, as the pieces allow.
**Added 12-30 01:3x, his two, looked up the same minute (they go into step 1):**
- HIS, 01:32: "right now, the best drivers are running 1:39 right now in the S-150 or whatever, we should try using that car with the AI driver as a solid metric to see how it can drive without a turbine." It is the **S-125** (`ohyeah2389_s125`, new in v0.13.0, installed on L). Same mass, tyres, springs and downforce as the Mach 6; shorter (wheelbase 2.856 m against 3.43); no jet and no burner, only its turbo's push of about 3.2 kN (`research/t180_v013_against_the_builder_2026-12-25/02_car_numbers.md`, section 8). The 1:39 is on Thunderhead, confirmed by him at 01:35: "yes without dogbowls, if you want, i can drive a lap in the s-125 and you can measure my gear changes".
- HIS, 01:33, watching the run: "its like it isnt utilizing higher rpms, and the increasing angle you can send it reving higher, but the precision in the outer line is very good". **True, and the cause is in the code: our driver has no engine.** Each wheel is pushed 5,000 N times the gas at any speed (`t180_driver.lua`:131, four wheels = 20,000 N); sixth is held throughout (:401, :1780); the revs are written in afterwards from the wheels' speed (:1839). Over 144 km/h, tonight's E-1 run: sixth 100 % of the time, middle 4,962 rpm, over 7,000 for 7 %. His 29 practice runs on Thunderhead of 12-05 (old Mach 6, parts of laps, gears 1 to 6): middle 8,124, over 7,000 for 89 %. At 300 to 350 km/h 4,775 against his 8,239.
- **So step 1 is a real engine:** torque by revs, six gears picked to keep it in the band he uses, boost, the thruster or jet with its own fall-off (0.6 nose straight, rising with the slide). **The S-125 goes first**: no jet and no burner to model, and a time by real people beside it. By my sum from its public files it pushes 18.3 kN at 100 km/h, 11.5 at 300, 8.6 at 460; ours 20 at each. Put in that car as it is, our driver would bring its false push along and the lap would say nothing.
- **Open there:** the jump's nose is held up by the jet (`t180_jump.lua` takes the car's turbojet settings); the S-125 has none, so its jumps need their own answer.
- **Wrong if** with the real push and gears its revs still sit under 7,000 most of the lap; or the S-125 cannot reach on a straight what a person's does.
- Keep: the outer line, which he praised.
- HIS, 02:07: "also its continuously backfiring idk why, its not driving the real powertrain of the t-180". The second half is the finding above, and is step 1. The backfire: the car's own file has its flames' anti-lag on (`extension/ext_config.ini`:86-92, over a small boost); that our driver's written-in revs and false load set it off without end is a GUESS. **The real powertrain is right when it has stopped by itself**; do not hide it by turning the flames off.
- HIS, 01:44: "keep getting the jump perfect too". **Stands beside the pace, in every round.** Where it is, on L tonight and in O-8b: the lone or first car landed Thunderhead's 9 of 9, off at 438 to 439 km/h, 1.61 to 1.63 s in the air. **What is not perfect is the second after:** touch at 440 to 441, one second later 203 to 272; the nose swings 49 to 77 degrees at 0.7 to 0.8 s and is under 10 again only 3.4 to 3.9 s after the touch. Script: `C:/consonance-scratch/lib-s125/lands.js` (L).
  - HIS, 02:06, watching: "it isnt landing the jump smooth anymore, i swear it would every single time, something isnt right". **True:** of 18 landings on Thunderhead tonight 3 ended in a spin (C-2, E-2, A-4); on the 28th 0 of 3. The flight and the touch are alike to a degree; what follows is not. At the touch the car is up to 2.3 m beside its line, the steering pulls it back hard, passes the line and pulls harder the other way: the launch's swing, kicked. The December car's landing work (car19f: steer held to 0.25 at 0.5 per s for 1.2 s, and its own aim for the nose) is not in this driver, which has 0.5 s at 1.0 per s.
  - In hand by this seat: `L-2-settle-grid` (the calmer nose alone) and `L-3-land-grid` (with it: 1.2 s, steer 0.06 at 0.5 per s, the nose held to the way it travels). On the fitted model, from 2.3 m beside the line at 440: today 57 to 281 degrees; L-3 8 to 13, speed kept. The model is flat and straight; the road there is not.
  - **So the next jump work is the landing's exit:** nose and wheels the way the car travels at the touch, gas on, no swing. The driver has a rule for the half second after (`t180_driver.lua`:444-447) and no brake in it; the swing comes all the same. Its cause is not found; the weak drift loop above is the first suspect, a guess.
  - No jump is to get worse for it: the four roads of D987 are the bar (Thunderhead, Sakura, Hazen Loop, the plain road). Rules for every jump, no number for one.
  - **Wrong if** a landing is lost anywhere that is made today; or after the change a car still drops under 380 km/h within a second of Thunderhead's touch.
- HIS, 01:39: "when the ai driver floors it in the beginning, its like rocking back and forth instead of holding a straight line or riding the arch of the oversteer". **In the record** (E-1, first 3 s of full gas, 68 to 322 km/h): the slide goes -3, +12, -8, +6.5, -6.5, then +13 degrees as it lifts for the corner; a swing there and back about every 1.1 s, and it does not die out. Script: `C:/consonance-scratch/lib-s125/start.js` (L).
  - The same swing he saw on 12-03 and 12-05. December's reading (inferred by B): only the rear's drift loop turns the nose back, and too weakly; it was the driver, not the track; a stronger rate part on the pull to the line did not cure it (brief :302). Not traced further tonight.
  - **What right looks like is his, two ways:** the nose held straight, or ONE slide held and let round smoothly. So the loop needs an angle it means to hold (nought on a straight, a chosen one in a slide) and enough damping to get there once. His own launch in the S-125 shows which he does and at what angle: the recorder keeps the nose and the way it goes.
  - Before the engine or with it: a car with gears loses push while it rocks. One change, one run.
  - **Wrong if** after it the slide still changes sides more than once between flooring it and the first corner.

**Needed from him, when he likes:** a few clean laps of Thunderhead (no dogbowls) in the new Mach 6 on Classic. His 88.5 is the old car's.
No detailed plan before L416 has landed.

## READ FIRST
His words: `briefs/t180_export_ai_line.md` (whole; the newest at the end) · the six plans · `research/t180_driver_levels_and_packs_2026-12-28.md` · `research/t180_driver_reacts_to_other_cars_2026-12-03.md` · `research/t180_v013_against_the_builder_2026-12-25/02_car_numbers.md` ("Drive force by speed") · the hand-backs of the last driving night: `handback/p-d987-{jump-O,newcar-B,tracks-P,game-E,landing-R}_2026-12-27.md`. Code: the driver's repository, main 3fd4933.

## Where it stands (the record of 12-27, new car, one night, each best result one run)
| | |
|---|---|
| Alone | Thunderhead about 100 s against his 88.5 in the old car; Centrifuge 267.8; Sakura 180; Hazen Loop 300.9 |
| Jumps | worked out by itself: Thunderhead 3 of 3, Sakura 1 of 1 at the first try, Hazen Loop 8 of 8 in one whole lap |
| Ten at once | 9 of 10 finish, 26 of 26 jumps; they do not see each other and collide at the pit exit |
| Never done | a start from the grid; seeing another car; passing; a person among them; [L-S4] and [N2-3] with this jump |
| Wrong today | it never got the new car's smaller engine: over twice his push at 460 km/h (sums). Its wheels stop feeling the road's load at 4 g |

## Two orders in our papers, and the one taken
- The Third Place: the grid and the others first. The difficulty page: the car's push and corners first. His own: "it needs to start being good with other drives AI and human alike" (12-28 02:07), and "it should be faster than me if we wanted it to be, and we should" (05:41).
- **(Until his word of 12-30, see the top.) Taken: the race first, but on the fair car.** The engine comes in at the start of round 1, since it changes every speed and so every jump and every pass learned after it. Grid and seeing do not hang on it and are made beside it. Being faster than him is round 3: it needs laps of his in the new car, and there are none on a T-180 track on D (his replays since 12-24, by name).
- What would turn it: he would rather be beaten first than raced first.

## Round 1: a clean start
Four pieces that do not touch each other's files, then one evening in the game.
1. **The honest car.** The new car's real push by speed in place of the flat 20,000 N; then the wheels feel the bank past 4 g, never more than the real tyre, with the asked speeds worked out again in the same step. Two changes, driven one after the other. Before it, with no game: does the 4 g limit account for 390 to 470 km/h on Centrifuge (`Z:/consonance/e-d987/runs/B-4-newcar-centrifuge`)?
2. **It never falls off by itself.** Count from the ten-car runs how near the edge each comes and every big angle not after a landing; a margin from the edge for every road; the swing of up to 58 degrees after a touch at 435 km/h.
3. **The grid.** The runner starts a race, his empty car last. One, four, ten: do they wait for the lights, leave straight, touch? What ten cost in frames.
4. **Seeing, and not hitting what is ahead.** Each car knows how far, how far across, how fast closing. First it only writes it down (a lone lap comes out the same); then it holds its speed behind a car, stays on the road before it avoids one, and changes nothing for a car behind.
**He gets:** a film of ten leaving the grid, and a grid he can sit in.

## Round 2: racing
5. **Going by.** Its own line while it is free. When it is not: a fan of ways across the road's width, scored by time lost, struck out if off the road, too slow to hold on, unsettled at a lip, or through another car. Each minds at most four others. Never a pass from a lip to a settled landing.
6. **Him among them.** People are guessed as a widening space. Knocked, it saves itself and drives on. How hard they race him is his to feel.
7. **Jumps in a pack,** the gap made before the lip; then the exams [L-S4] and [N2-3], stabilizer as his. The two runs owed since 12-27 (O-9, the five jumps; the mend for a jump beyond reach) go with it.

## Round 3: faster than him, then the levels
8. The best lap a T-180 can do on any track, by his height rule: the way that needs the least turning.
9. The top level under his lap, and no frame that a real one could not do.
10. One slider, four names, a share of that best lap; it turns how much grip a car dares to use and how high it rides, never the jumps, never how well it sees. No rubber band.
Needed from him, here only: a few laps in the new car, on Classic, on Thunderhead.

## Round 4: in the hub
11. Pick track, cars and level, and race. Before anyone else gets it: the car stands on the mod author's files, so his leave, or each player's own copy. Online after that.

## Kept from what failed (do not walk again)
One change at a time: four stacked, twice, taught nothing. Nose further in alone did not pay. Taking the scrub away without new speeds threw it off. No number for one track. Never his inputs written into the real car in an AI slot.

## Time
The last driving night: 29 runs from 19:33 to 22:15, his screen the game's all the while. Round 1 needs about one such evening after the building. An evening when he is out or asleep, the screen unlocked; he is told first. It does not open before D990 is landed.

ABSENT: whether ours waits for the lights; what ten cost in frames; whether the cars can tell each other their side through the patch (read, never run); any test of the new driver code.
**Wrong if** after round 1 two of ours touch with no freeze and nothing had appeared inside the braking distance; or one leaves the road alone; or a lone lap changes by more than 1 % because it sees. The Third Place's list stands for round 2.
**Answered 12-30:** faster first, once L416 is in (top of this page). How hard they race him waits for round 2.

## Added 12-30 05:0x: the override, with his lap to follow
- HIS, 05:00: "we also havent added the turbine override or turbine into the ai driver, it should be, it should help it get even faster, but it needs to be balanced still. waiting till the straights to activate it, then turning past a certain angle using it is a waste scrubbing too much speed". The same as 12-04 03:25 (`briefs/t180_export_ai_line.md`:232).
- **His lap of tonight in the new Mach 6 does it** (`C:/consonance-scratch/lib-s125/burner.js`, L only): 11 holds, 24 % of the lap, always flat out; pressed as the nose comes back out of a bend, then a mean of 5 to 12 degrees; at 20 to 30 degrees held 9 % of the time, at 5 to 10 degrees 48 %. It about doubles what he gains: 62 to 89 km/h a second with it, 30 to 49 without, from 250 to 450 km/h. The longest hold 7.0 s (rows 396 to 1187).
- **Together with the real engine, never before it:** our flat push is already about 1.55 times his on the finish straight. Real push without the override, plus the override by his rule, inside the car's own heat model (`script_turbojet.lua`).
- HIS, 04:53, on the whole: "just how we have now, but it drives the real car". Order given to him: the player's seat first, then an opponent's `STEER_JOINT` standing still, then opponents. In the real car the override is simply there. (note `librarian/2026-12-30.laptop.md`, 04:52)
- **Wrong if** it is held in a bend past 20 degrees of nose, or the turbine overheats in three laps, or a lap with it is not quicker than one without.
- **HIS, 05:03: "well after the tests in motion, why dont we park this driver as the dedicated one if we cannot get the real powertrain model to work as good".** So: what L416 lands is kept whole under a name of its own (a tag in the driver repository, the built car in the private release so both machines have it) and is the opponent until the real car drives as well. Nothing of the real-car work changes it. "As good" (mine): laps, landings, no one off the road, and his eye. One thing is owed to it if it stays: its push brought down to his car's.
- **How a pass is made, HIS, 05:50 (for the parked driver, and the same craft in the real car):** "it needs to ride the line of the car infront of it for as long as it can, then cuts on the inside at the very last second, maximizing speed off of the ideal line, trading some for a quicker route infront to shut the door on them". Measured and laid out in `loop/update_l416_leave_the_line_last_second_E_2026-12-30.md`: tonight's cars leave the line 1.4 to 1.8 s before the braking, from 17 to 26 m back.

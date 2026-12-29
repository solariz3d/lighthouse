# Plan: our own T-180 driver, unparked (librarian, D, 2026-12-27 18:3x)

HIS, 18:25: "ohyeahs is bad, he said so himself, so its up to us, keep the plumbing for ours in the future, remove his, and then unpark ours and make the plan to continue where we left ours"
HIS, 17:16: "they arent meant to race on the environment, those tracks and roads are for players, the AI is for purpose made t-180 tracks"
Replaces the lean "the car maker's own opponents first" (mine, `librarian/2026-12-26.desktop.md`:166). Parked by him 12-09 01:15 (`briefs/t180_home_launcher.md`:23); that ends here.

**What he will see:** he makes a T-180 track in the builder, picks a race, and T-180s race him on it: they get round, sound right, use angle only where it pays, land the jump, and each drives a little differently.

**ALL THE DRIVER'S PLANS, from this one page** (his, 12-28 05:53: "lets keep these plans somewhere safe"):
1. This page: what it is for, the jump, the order.
2. `loop/our_driver_how_it_works_2026-12-28.md`: how it works now, and what is wrong with it.
3. `loop/his_line_the_road_and_the_foot_2026-12-28.md`: how he takes a corner.
4. `loop/plan_driver_difficulty_2026-12-28.md`: the levels, the top one faster than him.
5. `loop/plan_driver_line_among_others_2026-12-28.md`: its own line when free, a new one when it is taken.
6. `third_place/plan_driver_among_others_2026-12-28.md`: the grid, seeing, passing, him in it; the order and the counts.
7. **`loop/plan_driver_next_rounds_2026-12-29.md`: all six in one order, four rounds. Start here.** Waits for his GO.
What others have found (levels, packs), with links: `research/t180_driver_levels_and_packs_2026-12-28.md`. His words, all of them, by date: `briefs/t180_export_ai_line.md`. A new plan for the driver gets a line here in the same turn.

READ FIRST: `loop/our_driver_how_it_works_2026-12-28.md` (how it works now, from its code; what December tried; what holds it back in a corner) · `loop/his_line_the_road_and_the_foot_2026-12-28.md` (how he takes a corner: height, nose in, foot down; and where ours holds back) · `librarian/2026-12-06.md`:508 to :534 (his jump design, whole) · `research/fable_jumpsys_2026-12-07.md` · `handback/p-d706-zone-B_2026-12-07.md` · `handback/p-d706-jackfit-C_2026-12-07.md` · `handback/p-d706-exam-A_2026-12-07.md` · `handback/p-d706-field-C_2026-12-07.md` · his words `briefs/t180_export_ai_line.md` (whole; :111 sees the road live, :258 a field that improvises, :334 one slider, :379 learn the technique, :380 to :387 the last days) · `research/t180_v013_against_the_builder_2026-12-25/05_our_ai_driver.md` (whole) and `04_opponent_upstream.md` · `research/t180_driver_reads_geometry_at_runtime_2026-12-03.md` · `research/t180_driver_reacts_to_other_cars_2026-12-03.md` · `loop/handoff_t180_ai_car21_2026-12-08-D.md` · `handback/p-l311-gears-B_2026-12-09.md` · `loop/plan_t180_lines_difficulty_2026-12-05.md` · `handback/p-d697-slider-P_2026-12-05.md`

## Where we left it (checked in the record)
- On the builder's oval: 15.640 to 15.652 s against his 15.181. His: "it was amazing, just about as fast as me if i was at home on my setup" (05:lineage, brief:135).
- On TH at pace 0.70: car11 99.5 to 99.8 s, car21 about 101, against his 88.534.
- Last run (12-09): gears fixed on the bench, not in the game (second gear 45 % of a pass). His last word: "doesnt land the jump consistently enough".
- The code is whole in the private repo `t180-ai-driver`: `b-l311-gears` 754fbe661 is the newest; car10 to car17 built in release `l310-th-2026-12-07`; later cars, records and replays in `d706-to-l-2026-12-08`.

## What changed under it
- His car is v0.13.0 since 12-24. The script our driver was patched into was rewritten: a patch cannot be carried over (05, rows 1 to 8).
- What the new car offers instead: one clean place to plug a driver in. `script.lua` asks an opponent module for gas, brake, steer, throttle and afterburner, then lets it push the car (05 row 1; 04 section 1). Ours becomes a module of its own behind that door, in its own car folder. His installed cars are never touched.
- car11 was built on the mod's 12-04 head, whose shared physics differs from v0.13.0 in five files; car14 to car21 are on the old v0.12.0. So **car11's numbers are the nearest start and car21's know-how goes on top** (05 "What this adds up to"). Inferred, not driven.
- Jacks no longer run for an AI car: they must be handed to ours again (05 row 6).
- Every lap of his we measured by is on the old car.

## Why it stalled, and what is different now (my reading)
The driving held; the jump did not (his 18:30, and the record: it stopped at a jump on all three real tracks, below). The nights went into landing one jump on one track by hand, and the part that works out any jump by itself was built and never driven.

## CORRECTED 18:4x at his word
HIS, 18:30: "its the jumps that we needed to get right, im pretty sure its godlike on every track already, we still havent tested multiple at once, we should do like up to 10 at once to see, please look into what i said i wanted it to be in past plans"
My first version made him re-prove the plain driving and put the jump fourth and the field fifth. Wrong order. His words, by date:

**What it is for.** A car that holds a decent pace on any track, for people to race and overtake; his pace is the stretch (brief:107). It sees the road by itself, no training per track (:111).

**The jump, his design of 12-06** (`librarian/2026-12-06.md`:508 to :520):
- 03:24: a solid stretch before each jump at full pace, "even on easier difficulties".
- 03:26: "instead of training the driver for each tracks jump/s, we make a system for the driver that automatically figures it out first try on jumps that are made well".
- 03:34: "just like a line on the track, its line through the jump with the two parts of the function": the jack's pressure and release on the ground, then the turbine catches the nose in the air and guides it into the lip of the landing.
- 03:44: "the system should be how I do jumps from the replays of each track, then it converges into a system that does it on any future track".
- 03:46: work the trace back from the AI's own use of both.
- brief:370: [N2-3] at -3 is "the ultimate test".

**The field:** "say 12 other AIs at once, they need to not just follow my line like racing androids or something" (:258). A different line each lap, of the same calibre (:274). Two cars make "a new third line that emerges from the interaction between" (:337). It looks out for itself, "not needlessly ramming, but can if it needs to" (:131 to :133). Picked in the hub by car and difficulty like any racing game (`librarian/2026-12-06.md`:672).

## Where the jump and the field really stand (checked)
- **TH: down.** His, 18:33: "lasty time i remember, it had the thunderhead one down pretty much perfect". So it is: car19f 3 of 3 (his "close to perfect", 12-07 06:16), car21 3 of 3 on the same landing. His "doesnt land the jump consistently enough" (12-09) was the later gears test, on the layout without the dogbowls. car19f and car21 stand built on D; **their TH landing is kept, and is the bar the self-solving jump has to match**.
- **[L-S4]:** tumbled at its first jump, 36 to 50 m long: a fixed jack hold where he uses none.
- **[N2-3]:** stopped at jump 1 on both L runs, 0.77 to 0.81 s after the lip. Never got to jump 3.
- **The jump that works itself out** (car20s, the solver choosing the jack for each jump) was built offline and cut before it ever drove (`handback/p-d706-zone-B_2026-12-07.md` status; `research/fable_jumpsys_2026-12-07.md`). **This is where we left the jumps.**
- Its weak part: the sum for how the nose moves in the air held on TH's big jump and missed on his 46 no-jack flights (5.7° out, 1.6 m at the landing; `librarian/2026-12-06.md`:618).
- **New, and it helps:** on the old car the jack pushed at full force whatever the charge, so a small kick could not be asked for. On v0.13 the push grows with the charge (05 row 11): his "certain pressure and release" is now a real control.
- **Many cars:** two ran once, on a 16 s oval, no contact, but never met on track (12-03). The seeded line per car is built and tested, never merged (`c-d697-drift` 30fd82a59). The rule for a car ahead is written, not built (`handback/p-d706-field-C_2026-12-07.md`).

## The jump, the spec (his, 18:37)
HIS: "But see my plan was this, not to just tune it individually for each track with a jump, bc that would take too long, we needed to make a system that finds the perfect path for every jump, just like how it did for thunderhead, with the new cars now though, the AI driver will need to be tweaked, we will make it after the classic config, but they are slower now, which means sometimes might have to jump jack more on certain jumps. But the idea is this, the AI driver modulates the jump jacks at jump, finding the right power to jump, then turbining to pitch the nose down to land into the lip of the landing as close as possible. So it can in real time use that equation to find the right solution every time on every track"

1. **Coming up to it:** full pace. It reads the jump from the road: lip, gap, height, the landing and its slope; and its own speed now, not the speed it should have.
2. **On the ground, the jack:** just enough to reach the lip of the landing at the speed it has, and never more. HIS, 18:39: "no it shouldnt jump more than it has to, we had the downforce on -5, but now the cars are slower, it now might have to jump jack harder bc slower on some jumps". (Struck: my "a little long on purpose".) Slower means more jack; none when speed alone does it. Stabilizer stays at -5.
3. **In the air, the turbine:** worked out again at every step from where the car really is, until the nose meets the landing slope. This is what covers for a sum that is a little off: the old sum, used as one guess before the lip, missed on his 46 flights (`librarian/2026-12-06.md`:618). The start of it exists: car16 already aims in the air (:444).
4. **No track in it:** no table, no switch, no number for one jump. A jump that cannot be made at the speed it has, even at full jack, is known before the lip.

New car, checked in the read of its source (`research/t180_v013_against_the_builder_2026-12-25/01_physics_code.md` section 4; `02_car_numbers.md` section 2): the Mach 6 engine peaks at 432 Nm, was 820; the push of the jack grows with the charge, a tap barely moves the rod, so it can be metered; the shoe on the ground pushes by a new law; the plain throttle jet is halved in the air, the override is not, so the catch is flown on the override. Classic steers by the same law as before: Classic is the car it is made after. Nobody has worked out yet how high the new jack lifts: that is the first number, since it sets the slowest speed each jump can be made at.

## The steps
0. **The mod's opponents out, the plumbing stays.** `loop/piece_take_out_mod_opponents_2026-12-27.md`, with inquiry 5.
1. **Old against new.** HIS, 18:39: "i think we need to plan to just figure out the differences between the ai driver on the old version of the t-180s vs now". The section below. Nothing of the driver is changed before it is known.
2. **Ten at once, to see,** in the same sittings, with the driver as it is (car21 carries its own copy of the old car). The wide oval with 12 pits; 1, then 4, then 10 cars, each with its own line and pace: what ten cost in frames, how they leave the pits, where they get into each other. He watches. Then **onto the v0.13 car**, by what step 1 found: jacks and turbine given back to the AI.
3. **The jump that works itself out.** To the spec below. First on jumps made in our builder, short to long, jack and no jack, fast and slow approaches, each landed at the first try. Then TH, no worse than car19f lands it, then what is really open: [L-S4], and [N2-3] as the exam.
4. **A real field.** They see each other and him, hold a line or take another, look out for themselves. Ten on a track with jumps.
5. **Pace and one difficulty setting.** Gears that rev right, angle where it pays, toward his times. The slider: `loop/plan_driver_difficulty_2026-12-28.md` (its two open choices taken there, his to turn round).
6. **Into the hub**, on the grid built this week. Open: how a player gets the car (it stands on the mod author's files: his leave, or each player's own copy; `loop/plan_t180_launcher_2026-12-05.md` 3.5). Later: servers.

Small and carried along: a track gets a pit for each car (they export with 2); the speed per metre with the track (`d691-speed-profile-a`, never merged).

Wanted from him, at step 3 only: his jumps on the new car with the recorder on, since every recording is of the old one.

## Step 1: the driver on the old car against the new
**Already known, from reading both sources:** 42 things the driver leans on, each marked same or changed (05 sections 2 and 3). It is not read again.
**What reading cannot say, so it is driven:** the same driver, the same road, the same stabilizer -5; one car on the old physics, one on the new, one after the other.

| what | why it matters to a jump | from the code |
|---|---|---|
| speed at the lip, from the same run-up | how far it flies | engine torque about half, jet stronger: how much slower is not known |
| lift for each length of charge, 0 to 2 s | the least jack that makes it | old: full push for any charge; new: grows with the charge, softer at first touch |
| flight with no jack and no turbine, at 5 speeds | what -5 does now | the stabilizer is the same item; the scripted downforce by the road is weaker (200 to 150) but reaches 2 m, was 1 m |
| nose per second of override | the catch | afterburner 6,000 N, was 2,500; the override is not cut in the air |
| landing: bounce and settle | staying on after it | new dampers and bump stops |

They pull different ways: less speed shortens a jump, less downforce may lengthen it. So no jump gets more jack because we expect it to: the table says.
**Where:** a plain ramp and a landing made in our builder, then TH with car19f beside it. No track of anyone else is needed.
**What comes out:** one table, old and new, and the three relations the jump needs: charge to lift, speed to distance at -5, override to nose. Those go into the jump; the driver is not tuned by feel.
**Without the game first:** the jack law and the downforce are worked out from the source as sums, so each run checks a number written down before it.
**Not known:** whether the old build runs on CSP 0.3.1. If it does not, its own records from 12-07 stand for the old side (release `d706-to-l-2026-12-08`), and only the new side is driven.

## Prior attempts that failed, not to be walked again
Writing a driver's inputs into the real car in an AI slot (the game refuses the steer, 74,264 of 74,264, `librarian/2026-12-06.md`:880); his tyre law on the scripted wheels (car22) and his steering controller (car23), no lap; replaying his lap by rote (car21t); four changes stacked in one car (car21d); two versions sharing one session (car21g).

## When
Opens after the lighter world, his order of 12-26 22:08 (the map, then the AI) and one inquiry at a time. Step 0 goes now. No AC run without telling him first.

ABSENT: nothing of ours has met v0.13.0. Nobody has measured what a field of ours costs in frames.
Wrong if: a jump needs a number set by hand for that one track, or ten cars are first tried after everything else is polished.

## OPEN NOW, his word of 12-27 19:01 (it goes before the lighter world)
**HIS:** "having another nap. feel free to keep going on the ai driver till like 10:30pm. You can open and use assetto, and any t-180 track. But rememebr, use Thunderhead, centrifuge has no jumps but is a long track and if they can do that consistently at a fast pace they will be good af, hazen loop is long af too and has many jumps to get right, sakura speedway another track with a jump but would be good to test it on." And: "after all work in motion is done or when ever idk"
- **Assetto may be opened and driven by our driver, on any T-180 track, until 22:30 tonight.** One acs.exe at a time; closed at 22:30, his own settings put back as they were. His tunes and `_d1` cars stay shut.
- **The tracks, for what each proves:** Thunderhead (the bar: the landing it already made 3 of 3) · Centrifuge (no jumps, long: lap after lap, fast and the same) · Hazen Loop (long, many jumps) · Sakura Speedway (a jump, on a track it was never made for). No tuning per track: a change that helps one is run on the others.
- Track names stay out of T-180's public repo and its commits; labels there.
- D985's and D984's work in motion goes on beside it; the game's window and the timing runs take turns.

## Waiting beside this plan (2026-12-28)
- For steps 2 and 4, among other cars, AI and human: the Third Place's proposal, `exo_memory/third_place/plan_driver_among_others_2026-12-28.md`, with his words of 02:00 to 02:07 (the near-fall at 1:48 of the film, the cars on one line instead of the grid, aware of each other). His: "dont start any work just plan and document". Read it when the next round is planned.
- For step 5 (pace, "angle where it pays"): `loop/his_line_the_road_and_the_foot_2026-12-28.md`, his words and his lap of 12-28. What to try, and in which order: the end of `loop/our_driver_how_it_works_2026-12-28.md`.
- Difficulty, whole: `loop/plan_driver_difficulty_2026-12-28.md` (his 05:41: the top level faster than him). The car's corners come before any slider.
- From him, 12-28 06:27, for our builder and our driver both: on another author's track the car now and then clips the road in tight spirals and loses speed, "its not apparent why". Not looked at. Two suspects, mine: the road pressed the car's body onto it, or the road's facets there are long. His replay of such a lap beside the track's mesh would tell. The new car lets go of its downforce when the body is pressed within half a metre ("combats clipping", its `script.lua`), so it may be better now.

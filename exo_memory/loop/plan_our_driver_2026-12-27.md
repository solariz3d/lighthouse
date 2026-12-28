# Plan: our own T-180 driver, unparked (librarian, D, 2026-12-27 18:3x)

HIS, 18:25: "ohyeahs is bad, he said so himself, so its up to us, keep the plumbing for ours in the future, remove his, and then unpark ours and make the plan to continue where we left ours"
HIS, 17:16: "they arent meant to race on the environment, those tracks and roads are for players, the AI is for purpose made t-180 tracks"
Replaces the lean "the car maker's own opponents first" (mine, `librarian/2026-12-26.desktop.md`:166). Parked by him 12-09 01:15 (`briefs/t180_home_launcher.md`:23); that ends here.

**What he will see:** he makes a T-180 track in the builder, picks a race, and T-180s race him on it: they get round, sound right, use angle only where it pays, land the jump, and each drives a little differently.

READ FIRST: his words `briefs/t180_export_ai_line.md` (whole; :111 sees the road live, :258 a field that improvises, :334 one slider, :379 learn the technique, :380 to :387 the last days) · `research/t180_v013_against_the_builder_2026-12-25/05_our_ai_driver.md` (whole) and `04_opponent_upstream.md` · `research/t180_driver_reads_geometry_at_runtime_2026-12-03.md` · `research/t180_driver_reacts_to_other_cars_2026-12-03.md` · `loop/handoff_t180_ai_car21_2026-12-08-D.md` · `handback/p-l311-gears-B_2026-12-09.md` · `loop/plan_t180_lines_difficulty_2026-12-05.md` · `handback/p-d697-slider-P_2026-12-05.md`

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
It was tuned on one hard track by somebody else, in the game, several changes at a time, and he watched it crash. Now it starts on tracks our own builder makes, where the exact road is known; it is worked out without the game first; and it changes one thing at a time.

## The steps, each finished before the next
0. **His out, the plumbing stays.** `loop/piece_take_out_mod_opponents_2026-12-27.md`. With inquiry 5.
1. **Ours on the new car.** Our driver as its own module behind v0.13's door, car11's numbers. The builder writes the speed per metre with the track: branch `d691-speed-profile-a` 5d1086015 was never merged, and its car is v0.12, so its limits are read again from v0.13. This also cures the long straight into a tight bend. Done when it laps the wide oval clean, ten in a row, about as close to him as the old one was.
2. **Any track the builder makes, no jumps.** Bends, bowls, hills, half-pipes, the weave, the long straight into the tight bend, then a few of his own. No tuning per track: a track it needs tuning for is a fault in the driver. Tracks get a pit for each car (they export with 2 now).
3. **Drives like a T-180.** The old ladder, one at a time: gears that rev right; angle only where it pays; brakes by his slowing down, not his pedal; then grip. Here TH comes back as the hard exam, and here one new lap of his on the new car is wanted (his own offer, brief:371).
4. **The jump.** Jacks and the nose held in the air on the new jet, landing the same way every time. The test track is the one he named, [N2-3] at stabilizer -3 (brief:370).
5. **A field.** They see each other and him, each takes its own line each lap, one strength setting. The slider's two open choices are asked here, not before.
6. **Into the hub.** The grid built this week gets ours. Open: how a player gets the car. Ours stands on the mod author's files, so it is his leave or each player's own copy of the car, never our upload of his files (`loop/plan_t180_launcher_2026-12-05.md` 3.5).
Later: servers.

## Prior attempts that failed, not to be walked again
Writing a driver's inputs into the real car in an AI slot (the game refuses the steer, 74,264 of 74,264, `librarian/2026-12-06.md`:880); his tyre law on the scripted wheels (car22) and his steering controller (car23), no lap; replaying his lap by rote (car21t); four changes stacked in one car (car21d); two versions sharing one session (car21g).

## When
Opens after the lighter world, his order of 12-26 22:08 (the map, then the AI) and one inquiry at a time. Step 0 goes now. No AC run without telling him first.

ABSENT: nothing of ours has met v0.13.0. Nobody has measured what a field of ours costs in frames.
Wrong if: step 2 needs a number set by hand for any one track, or he sees it on TH before it laps our own tracks clean.

# Update, D994, Charlie: his jumps, and what our papers hold on jumping (librarian, D, 2026-12-30 12:3x)
An update: your packet stands as it is. For your point 3, the flight and the landing.

HIS, 12:29: "and then you can see my telemetry and stablizers, jumpjack power and timing, turbine override pitch down, to calculate the jumps"; then "research how the old model did the jumps maybe to see how we did it before, but just look up journals on t-180 jump philosophy"

## His big jump on Thunderhead, this car, this morning
`node C:/consonance-scratch/lib-s125/hisjumps.cjs C:/consonance-scratch/lib-s125/his_1230` (read only). Seconds count from the lip; one second after = one second after the wheels touch.
| file | stabilizer | lip km/h | jacks held | let go | override in the air, from the lip | in the air s | km/h one second after |
|---|---|---|---|---|---|---|---|
| 043030 | -5 | 413 | 0.40 | 0.07 before | none | 1.59 | 0 |
| 043346 | -4 | 411 | 0.54 | 0.06 | 0.35-0.44, 0.55-0.64, 0.76-0.85 | 1.63 | 449 |
| 043910 | -4 | 414 | 0.53 | 0.06 | 0.42-0.51, 0.93-1.07 | 1.77 | 439 |
| 044056 | -4 | 412 | 0.62 | 0.06 | 0.24-0.31, 0.78-1.06 | 1.65 | 377 |
| 044329, first | -4 | 412 | 0.55 | 0.06 | 0.36-0.46, 0.78-0.90 | 1.62 | 437 |
| 044329, second | -4 | 415 | 0.49 | 0.06 | 0.61-0.71, 1.01-1.10, 1.39-1.45 | 1.75 | 420 |
- **The run-up:** override held all the way (at least the last 2.5 s) and let go 0.06 to 0.09 s before the lip, together with the jacks.
- **In the air: two or three short taps, 0.06 to 0.28 s each,** none before 0.24 s. Not one hold.
- **The one that failed** had the shortest hold, stabilizer -5 and no tap. Three things at once, so it does not say which.
- The jacks' power is the time they are held: the recorder has no force of its own. How far the rods went is in its `tr_` columns; not read by me.

## His philosophy, from the brief (`briefs/t180_export_ai_line.md`)
1. **The stabilizer is chosen for the track's jump,** not for the laps: "if a track has a prominent jump, its best to find the aero for THAT" (:172). More negative is more pull down; 0 and up lifts (:222).
2. **The jack is not for every jump:** "usually for most jumps, the flight stablizer just needs to be a certain way to make it" (:222); it is for too little speed, or for -5: "-5 is when you need to jump jack" (:240).
3. **The override trims the nose:** "use the turbine to modulate the pitch downward to aim for the lip of the landing" (:305). The nose down onto the landing's slope, touching near its top, not deep down it.
4. **Straight at the lip:** "it needs to hit it exactly as straight as it can" (:244). The exception is a landing into a bend: a hair of steering just before the lip, so the car turns in the air (:204, :206).

## How the old model did it (`driver/jump/t180_jump.lua`, `handback/p-d987-jump-O_2026-12-27.md`)
- It read lip, gap and landing by rays, took the least hold that clears the edge with a step to spare, and in the air worked out again and again where it comes down and when to press. No number for one track: Sakura 1 of 1 and Hazen Loop 6 of 7 at the first try, 8 of 8 in a whole lap after a mend.
- `t180_air.lua` already stands on it, with this car's kick. What cost it most: braking at 440 after the touch; a hold so short that one step was 2 m; a roll read from the ground under the gap.

## Where the two part, for you to weigh
1. **Ours comes down 27 to 29 m past the edge, he -2 to 23** (`p-l417-body-A`, 5). His word is the top of the slope. The least hold allowed (0.49, `shown`) is the likely reason; his own clean ones are 0.49 to 0.62.
2. **Does our override in the air come out as short taps like his, or one long press?** Lay ours beside the table.
3. **(Answered 12:36: -3 on every track, `change_d994_stabilizer_minus3_C_2026-12-30.md`.)** Nothing of ours chooses the stabilizer. It flies with what the car has, -4 here. For a new track that is half of his way. Not this lap: say only whether an AI car's can be set at all, and what the flight sum says for -5 to 0 at one lip. It goes on the inquiry's list, for Sakura and Hazen Loop.
4. The hair of steering for a landing into a bend: not built, not now; same list.
**Wrong if** any of his times is written in as a number for this jump: they are what a right answer should look like.
SOURCES: C:/consonance-scratch/lib-s125/hisjumps.cjs · exo_memory/briefs/t180_export_ai_line.md · exo_memory/handback/p-d987-jump-O_2026-12-27.md · exo_memory/handback/p-l417-body-A_2026-12-30.md

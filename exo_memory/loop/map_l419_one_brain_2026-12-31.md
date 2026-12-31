# L419: one brain for the real car, grown from real-driver-1 (librarian, L, 2026-12-31 04:5x)
**REPLACED 2026-12-31 05:3x by `loop/map_l420_one_brain_the_plan_2026-12-31.md`, written after the research. Do not use this one.**

Takes the place of `loop/map_l419_the_house_builds_the_one_driver_2026-12-31.md`: that one built on the swarm's driver. Do not use it.

INQUIRY: a driver for the real car, on any track, that is ONE thing: all it feels goes in together, the hands and feet come out together, and it gets better by practising.
**What he will see:** first a car that drives Thunderhead, Sakura and Centrifuge round like real-driver-1 does today, but by one network. After that the same car, quicker each time it is shown.
**The usual way to do it:** a small network with a memory is first taught to copy a driver that works, then practises by itself in a quick model of the car, many cars at once, each a little different (grip, delay, bumps), and only then goes into the real thing. Published for drifting cars and for drones; see "What others did".

**HIS GO, 04:34:** "after the swarm finishes, take everything we learnt from it, and build a whole new driver with that structure we just talked about, say it back again"
Said back to him, and put right by him, 04:35: "but see it shouldnt ask itself a million different things, thats the chain of parts, it needs the whole experience to compile into one output"
04:47, the swarm ended at his word: "yes thank god, u can finish the swarm if they are working on irrelevant context now"

## READ FIRST (every seat; copy into every packet and the landing's)
**His words, all 12-31:**
- 04:31: "its like writing a function to balance a broom edge while sprinting, the interchanged algo needs to feel the whiplash of the whip before it whips"
- 04:32: "the algo that drives it, is an interconnected system, where the input is entangled with the inner structure of the system where the reasoning happens"
- 04:33: "that is what a human does when it drives, it feels the road, the grip through the wheel instantly, and can from that feedback input and correct from the feedback loop indefinitely"
- 04:35: the line above, one output.
- 04:39: "the AI driver of the real car on the last iterations that made it to the jump, it did the jump jack and turbine perfect, we just need to scale the speed at which it takes them"
- 04:39: "which version was that one, we should just have worked off of that one ffs, it was good even if it was slow as hell"
- 02:06, water: "chasing every mistakes means you lose speed"; "there is no mistakes with its movement"
- 04:18: the swarm is for research, the house develops it.
- The rest: `C:/consonance-scratch/lib-research-1231/HIS_WORDS.md`.

**The research** (`exo_memory/research/t180_one_driver_swarm_2026-12-31/`): `7.md` (a copy of him: what it could and could not) · `build/WITNESS.md` (no practice car of ours calls the game rightly yet) · `build/CAR.md` (the car learnt from drives, how sure where) · `build/JOIN.md` (the drives, how the road threw it off) · `10.md`, `9.md` (plan and doubter) · `5.md`, `6.md` (how he catches it) · `seam/THE_SEAM_read_this.md` (his lane).
**The record:** `handback/p-l418-whole-E_2026-12-31.md` (the drives) · `handback/p-l418-speeds-A_2026-12-31.md` "The jump" · `handback/p-l418-hold-B_2026-12-31.md` · tonight's talk: `librarian/2026-12-31.laptop.md` from "04:28".

## Checked
- **real-driver-1** is 6f03941 in the driver's repository (tag, local, not pushed). One car, round on all three: Thunderhead 128.571 s, Sakura 206.130, Centrifuge 298.434; jumps landed. Records of every step: `C:/consonance-scratch/e-l418-out/drive2`, `drive3`, `drive4`, folder `runs/*/rec`. What landed after it (bfb1493) has driven no whole lap.
- **It is the real car:** engine, tyres, brakes, turbine and jacks unchanged, nothing pushes it. Other: one steering rod a wheel (40 degrees at most; his rear wheels go to 59, under 40 for 98 % of his lap), and a setup (final drive, 3rd and 4th gear, stabilizer -3). List: `drive2/car/cars/e_d418_throw08.changes.txt`.
- **A copy alone does not drive:** helper 7's net, without memory, learnt from him, was lost about every 4 s in our trial. It never sees itself off.
- **The car learnt from drives** foretells the nose to 1.3 to 1.5 degrees after 1 s on tracks it never saw, place to 1.7 to 2.4 m. Thin: brake with the nose out, over 33 degrees, wheels with little weight.
- **The practice car is the weak place.** `WITNESS.md`: none of ours calls all five earlier drives; the best calls drive 2 on a smooth road only and loses drives 3 and 4, which went round. The game's car holds 1.02 to 1.35 of the car file on the gas with the nose out, the trial 0.57 to 0.97.
- **The nose is late** by 0.12 to 0.2 s in all; a driver that was not told fell with 0.1 s more.
- **The same files drove two different drives** (JOIN, drives 1 and 2). One drive proves nothing either way.
- **The swarm's driver** was thrown off Thunderhead at rows 2000 to 2175 with the nose near straight: the wheels went light. The jump is at 5322.
- **What our drivers feel:** place, speed, direction, nose, turning, weight a wheel. No tyre's slip; the game gives it (`slipRatio`, read by the harness).
- **The jumps:** 349 km/h, jack 0.57 s, 1.92 s in the air, 6.9 m/s into the road (Thunderhead). He: about 412, 1.58 s, 4.0 m/s. So quicker AND less jack.
- **This laptop:** RTX 5070 Ti, 12 GB; 16 cores; Python 3.12, numpy. **PyTorch is not here: he is asked.** Nothing is installed before his yes.

## The pieces, by what they are about (the split is the chair's)
**Nobody splits the brain.** What is split is what stands round it.
1. **The place it practises.** One quick car for thousands at once: ground, wheels light and hopping, jacks, flight, landing, gears and heat as far as they matter; grip, delay, bumps and shoves drawn anew for each. From `car.json`/`car.js`, `road.js`, `t180_jump.lua`, `t180_air.lua`. Any track, by its road file.
   Seen right when real-driver-1, put into it, comes round on the three tracks it came round on in the game, and the cars that fell in the game fall there more often than it does. **This comes first; a brain is only as good as this.**
2. **What it feels, and the door in the game.** The list of what goes in and what comes out (stick, gas, brake, override, jacks, gear), the same numbers in the practice and in the game; the network's sum in the car's script, its memory, its cost a step; a record of every step. First question, from drives we have or one new one: does the tyres' slip tell of a slide sooner than the nose does, and by how much?
   Seen right when one made-up network gives the same outputs in Python and in the game's Lua, from the same inputs.
3. **The teachers.** real-driver-1's laps and jumps, his laps, in the form of piece 2; more laps of real-driver-1 with shoves in them, so that the ways back are in it (the game, or piece 1). The coach is asked what it would do from wherever the pupil got to, not only on its own way.
   Seen right when a drive read back through it gives the presses that were pressed.
4. **The brain and its practice.** One network with a memory. First it copies the teachers, then it practises: seconds round the track and staying on the road, nothing else priced unless he says so. It keeps every version, and says of each how it does over many starts, never one.
   Seen right when it goes round all three in piece 1 as real-driver-1 does, and then in the game.
- **Who meets whom:** 2's list of what goes in and out is agreed by all four BEFORE anything else is written; it is one page. 4 may begin on the car file as it stands while 1 is made.

## The mark
**Nothing takes real-driver-1's place that does not go round the same three tracks in the game, quicker.** A version that fails goes back to practice; nobody mends one place in it by hand.

## What others did (search summaries only, none opened: open before leaning on one)
- Networks whose inside changes with what comes in, taught from a few human flights, drones in places never seen: https://news.mit.edu/2023/drones-navigate-unseen-environments-liquid-neural-networks-0419
- A policy with a memory that carries the road's grip: https://arxiv.org/pdf/2301.13313v2
- Drifting practised in a car model learnt from driving data, then a real car: https://arxiv.org/html/2410.20990v1

## Inferred, hold loosely
- That practice in our model carries over to the game. It is the usual place where this fails; the drawn differences and piece 1's test are the guard.
- That slip tells sooner. Not measured.
- That a small network is enough.

## Not in this lap, on the list
- The original as the opponent, held to the real car's push (it gains 1.55 times as hard, 12-30 04:47); his answer is not given. Tag race-driver-1.
- A second rod a wheel, past 40 degrees.
- The table of seconds as a coach; the last helper's lane trials: `C:/consonance-scratch/lib-swarm2-1231/TABLE/togo_n.js`, no page written, half its trials keep his lane.

## Rules of the night
- He is there and watches. Before the game opens, one line on the board in plain words: which track, what for, how long. No drive of the swarm's driver any more.
- No drive begins after 06:30; by 07:30 all is on origin or packed for the desktop; the laptop goes off at 08:00. This is more than one night: what is half made goes to the desktop with one line on where it stands.
- TIER for the whole: check it. The network's sum in Lua beside Python: prove it (a wrong number there would be invisible).
- Oscar and Papa rest.
**Wrong if** the driver at the wheel is again parts that hand notes to each other, or a rule for one place is in the code, or the practice says round where the game says lost and nobody goes back to piece 1.

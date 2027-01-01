# 4. How do we make practice honest, faster? (1 January 2027, about 13:20)

**Answer. Stop using whole laps in the game as the test: put the car down a few hundred metres before the hard bend, again and again, in one opening. Our own measuring road did 911 such passes in two openings of about six minutes, where this morning's driving gave 12 passes of the bend.**
**Before that, try one gear rule today: on all 12 passes this morning the gearbox went down to first with the nose 22 to 34 degrees out, and the nine with 0.8 s or more of gas in first spun or were lost.**
**We have enough data for a correction built on the four wheels, and too little variety for a free-form network; practise in two cars at once (`k_1x` and `k_1w`), because neither is right alone.**

checked = I opened or counted it; inferred = my reading; guess = nobody tried it. "The bend" = the left-right at rows 1,950 to 2,350 of the main test road. H = `exo_memory/handback/`. HA = `C:/consonance-scratch/a-d988-rec/exo_memory/handback/` (Alpha's branch, not landed when I read it). D = `C:/consonance-scratch/a-l420/driver/`.

## 2. What we already had
- `research/practice_itself_2027-01-01/5.md`: what carries over (lap time yes, place of the fall mostly no); how Swift and others mended their simulators; "weigh the drawn cars". I found no hand-back that did the weighing.
- `research/t180_one_brain_2026-12-31/R.md` (the tyre from the car's files), `7.md` section 7 (several of our cars in one session, and what must be built for it).
- H`p-d1006-real-A`, H`p-d1006-seam-B`, H`p-d1006-home2-E`, H`p-l421-quick-C`, H`p-l421-starts-B` (all `_2027-01-01.md`).
- **New at about 12:57: HA`p-d1008-car-A_2027-01-01.md`.** The learnt tables end at 45 degrees of nose and past that brought the nose home too soon. Car `k_1x` lets the four wheels take over out there: it loses 5.6 of this morning's 8, `k_1w` 0.1, the game 7.

## 3. What is new, checked

**a. The gear is the best sign we have of who falls.** From Alpha's `slide_by_gear.txt` (33 passes, both nights):
| gas in first gear with the nose over 25 degrees | passes | spun or lost |
|---|---|---|
| none | 20 | 0 |
| 0.18 to 0.24 s | 3 | 0 |
| 0.80 s or more | 10 | 10 |

- I read the moment of the change out of this morning's eight records. On 11 of the 12 passes it comes at rows 2,014 to 2,030 and on one at 2,170, at 58 to 64 m/s, **on the brake, nose 22 to 34 degrees out.** (Five more changes to first came later, four of them in cars already spinning.)
- The rule that does it is ours: `F:low` in D`real/t180_feet.lua`:280-283. It asks revs and speed, never the nose. Practice has the same rule (D`brain/place/src/gears.rs`, `down`), so practice can learn nothing else.
- The owner stays in second there (Alpha's and Echo's pages).
- Against it: long gas in first may partly be a RESULT of spinning. But three passes that left first at once came home, and all 20 that never used it did. The two nights also differ in the other gears.

**b. `k_1x` has the right rate and not yet the right order.** Its score on the 24 drives is -15.9 (log odds, `judged.txt`; nearer 0 is better). A rule that says "one in three falls" to every drive, knowing nothing, scores -15.3 (my sum: 8 lost of 24). `k_1w` scores -39.8. So `k_1x` is a big step, and still cannot say WHICH drive falls. It expects 5.6 of last night's 16, the game lost 1.

**c. This afternoon's plan of drives is too small for its own question.** `q1_as1_43-end`, the one to beat, was counted by drives. By passes of the bend it came through cleanly 3 times of 5 (one spun and went on, one was lost; two of the five with the later change up). Three clean passes of a new version would happen by luck 22 times in 100 if nothing had improved; it takes six of six to bring that under 5 (0.6 to the sixth is 0.047). And two drives from the same start mostly end alike (`practice_itself/5.md`), so they count for less than two.

**d. The game can already be used as a test bench.**
- D`measure/track.lua`:21-29 puts a car at a place, waits a few steps, gives it a speed, and answers. With ten cars, touching off: 510 passes in an opening of 6 min 14 (337 s of game) and 401 in one of 5 min 45 (`Z:/consonance/e-d987/runs/O-2-measure-full` and `O-3-measure-more`, `done.json`; counts in H`p-d987-measure-O_2026-12-27.md`:9). Those were simple cars on our own flat road, not the real one.
- The harness already moves the real car once, at the lights, from its own app, on the real road (`harness/harness/e_l286_harness/e_l286_harness.lua`:809-815). So placing works there. Giving it a speed there has not been tried.
- The driver's program has a reset for "the car was put somewhere else" (D`brain/seat/t180_brain.lua`, `M:reset`).
- The patch's own reference in the installed game has `ac.saveCarStateAsync` and `ac.loadCarState`: speeds, momentum, engine and gearbox, since 0.3.0-preview523 for any car, "in few basic modes" (`extension/internal/lua-sdk/ac_apps/lib.lua`:15480-15496). Not tried by us.
- A whole drive this morning: 4 minutes of machine for two passes of the bend (`e_d906_as43a/.../done.json`).

**e. How much data we have** (my count over 39 records): 3,537 s of driving, of it 80 s with the nose at 45 to 90 degrees, part of that in cars already lost. Alpha says his figures past 45 rest on 14 drives, mostly through one bend.

**f. What others did with that much**
| who | real data | what they learnt from it | what it gave |
|---|---|---|---|
| Swift, drone racing | 3 flights, some 50 s; 800 to 1,000 samples | only the left-over acceleration, by the 5 nearest recorded moments; then 20 million more steps | without it no baseline finished a lap once the drone was true to life, the one with random variation included. A second round: 0.02 s. [1] |
| Toyota's drifting car, 2023 | 3 minutes driven by hand, grip and drift mixed | the tyre's curve, in a form that must look like a tyre | path followed up to 3.5 times better than with the textbook tyre [2] |
| Drifting learnt in a simulator, 2024 | 17 and 21 attempts of 10 to 60 s | the same kind of tyre, plus how unsure it is, used as noise while practising | drove the real car at once, nose out to 63 degrees; on tyres it had not learnt from, it spun [3] |
| Drone, 2025 | the last 2 to 5 s, in flight | left-over acceleration, mean of 3 small networks | better within some 10 s [4] |
| MOReL (benchmark tasks) | recorded data only | four models; where they disagree the try ends with a fine | the same practice without the fine got worse after a few hundred steps: it used the model's mistakes [5] |
| DROPO | 1 to 5 trajectories, 8 to 38 s | how widely to vary the simulator, by replaying real moments | beat an even spread [6] |
| Gran Turismo Sophy | practised in the game itself | noisy versions of a few decisive situations, mixed in from start to end, no order of lessons | without those situations the skill was weaker [7] |

**What fits us.** Amount: enough (80 s far out, 3,500 s in all), IF the form is a tyre's. Variety: too little; nearly all of it is one bend, one speed, two gears. So: wheels plus a few fitted numbers, yes; a free network on the left-over, not yet. More random variation alone: no, by [1], and because no spread of hold or stick makes a table right past its end (inferred).

## 4. What to do, in order
1. **No change down to first while the nose is out.** `F:low` in D`real/t180_feet.lua` and `down` in D`brain/place/src/gears.rs`, same figure in both, by a setting; say over 15 degrees. One test each. **Small.** First in `k_1x`, same seeds with and without, a few minutes; then in the game with `q1_as1_43-end` unchanged. May cure the falls without any practice; it also takes away a moment practice models badly. The rule itself is a guess, though well founded. *Wrong if* the same version still spins there in second, or comes out of slow bends slower by more than it gains.
2. **Practise in both cars at once.** `practise` takes several road lists, parted by a comma, and gives each place one of them (head of D`brain/net/lesson/src/bin/practise.rs`); the `k_1x` and `k_1w` lists name the same roads in the same order (checked). No new code; needs the program built from `a-d1008`. Choose the version that comes home in BOTH. **Small.** Guards against learning fear from a car that is too hard, and carelessness from one that is too kind. *Wrong if* it drives the bend slower than one practised in `k_1x` alone and falls as often.
3. **The bench in the game.** An order with a list of starts (place, direction, speed) in the harness app: put down, give speed, clear the driver's memory, drive some 600 m, note the end, next. Begin with ONE car, 200 to 300 m before the bend where the nose is straight, so that no turning has to be given; vary speed by 2 m/s and place by 1 m each time. Files: `harness/harness/e_l286_harness/e_l286_harness.lua`, `harness/tools/queue987.js`, `gate286.js`, D`real/real_order.js`; the placing from D`measure/track.lua`. **Medium.** At some 15 s a pass, about 16 passes in 4 minutes for today's 2 (my sum); four cars at once, touching off, later. *First gate:* `q1_as1_43-end` put down there must reach row 2,000 as in its whole drives (68 m/s, nose 16 to 17 degrees) and fall about as often. *Wrong if* it does not: cold tyres, turbine or empty memory then make it another test; try `ac.loadCarState` before giving up.
4. **Score the practice car after every opening, by one command.** Replay the new passes in `k_1w`, `k_1x` and the next car; print the log odds beside the "knows nothing" line, and how often each is right by gear. Alpha's `pick.cjs` and `step2.sh` do nearly all of it; move them into D`brain/place/`. **Small.** A car that does not beat the plain rate is not called honest. Keep some passes back that no car was fitted on. *Wrong if* a better score does not go with a better order of versions in the game.
5. **Fit the far slide from bench passes.** Same bench, chosen moments: nose 30 to 80 degrees, second and first gear, foot flat, half and off, three speeds. Fit only a few numbers on the wheels' push (side and along, by nose and slip) in D`brain/place/src/wheels.rs`; judge on passes left out. Alpha's fade of the side push alone made the count worse, so fit both together. **Medium**, after 3. Should mend `k_1x`'s 5.6 for 1. *Wrong if* passes left out are forecast no better than by `k_1x`.
6. **End a try where the cars disagree.** Four fits on different drives; when their forecasts of nose and place part by more than a set measure, the try ends, at a smaller price than a fall. D`brain/place/src/lib.rs`, D`brain/net/join/src/lib.rs`, beside `--far`, which today ends a try at a fixed nose. **Medium**, and only if 1 to 5 leave a gap. *Wrong if* the owner's own recorded moments are ended by it: then it forbids the fast way.

**Game drives per lesson, from now on:**
- No drive until the version comes home in both practice cars.
- Judge the bend by passes on the bench, old and new in turn from the same starts, and stop as soon as it is plain. Against a version that fails 2 in 5, six clean passes settle it; against one that fails 7 in 8, two do.
- Then ONE whole lap for the time. Time carries over well and repeats within 0.6 s (`practice_itself/5.md`).
- **If the bench is not there this afternoon:** do not spend two drives on `q1_as1_43-end` as it was; its five passes are on disk. Drive it with the gear rule instead, then the new version.

## 5. Guesses
- That the gear rule alone brings `q1_as1_43-end` through most times. I would bet on it, about 2 in 3.
- That ten real cars with the whole driver run without freezes. Four of ours did, older ones (`one_brain/7.md`).
- That a bench makes a lesson cost one opening for the bend and one for the lap, in place of this morning's nine.
- That starts from the game's own moments just before the falls help practice, as Sophy's decisive situations did. Careful: the one try of ours with slide starts made the driver slower (H`p-l421-starts-B`), in a car whose tables ended there. Worth trying again only in `k_1x` or better.

## 6. What I could not find out
- Whether `setCarVelocity` or `loadCarState` works on the real road in our kind of session.
- Whether practice's own car goes down to first as often as the game's does there. Alpha asked it in his own read; I found no answer in his page.
- How fast `k_1x` practises (not measured, by his page), and how a driver practised in it does in the game.
- Swift's table of laps with and without random variation: the text says none of the baselines finished, the numbers were not in what I could open.
- Nobody I found did this at our speeds, with a jump and a turbine. All figures above are theirs, not a promise.

## Sources opened
Mostly through a page reader, not read whole. [1] Swift, Nature 2023, europepmc PMC10468397 (full text) · [2] arxiv.org/html/2306.06330v2 · [3] arxiv.org/html/2410.20990 · [4] arxiv.org/html/2508.21065v2 · [5] ar5iv.labs.arxiv.org/html/2005.05951 · [6] ar5iv.labs.arxiv.org/html/2201.08434 · [7] cs.utexas.edu/~pstone/Papers/bib2html-links/nature22.pdf (text searched)
Also opened: suresim-robot-eval.github.io: pairing real with simulated trials saves 20 to 25 % of the real ones, and only when the simulator foretells them. Ours does not yet, so that comes after action 4.
Mine: two small read-only counts over the records; no run, no game, no build.

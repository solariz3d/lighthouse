# The driver's handoff, L to D, 2027-01-01: ASSETTO (the chair)

The room's own handoff is the librarian's: `loop/handoff_lighthouse_2027-01-01-L.md`. This one is only the real driver.

## In one line
Practice did not help because its car was not the game's car: it had the wrong gearbox, its wheels never stopped under the brake, and it never bounced. Those three are put right; whether practice now pays **in the game** has not been driven, and that is D's first job.

## Where the driver stands
- **Best in the game: `n_big1-2`, Thunderhead, hotlap spawn, 113.18 s and 114.39 s**, whole laps in two of three drives with that hour's setup. His lap is 101.2. The other five roads have older drives only: Eagleton 106.130, Centrifuge 298.014, Sakura all but 47 m.
- **Everything that arrives fast is lost in one swing, rows 7,200 to 7,800.** His words for it: "keeps falling at its fav spot".
- **The early change up was the gearbox.** Ours was not his, in the game and in practice, in every car since 30 December. His: final 8//20, gears 2.5, 1.818, 1.538, 1.25, 1.0. In his box our car changes at his road speeds (216, 305, 363 km/h; he 216, 309, 367). It was not quicker for it (44.8 s over rows 1,500 to 5,190, before 44.4 to 44.9; he 40.7).
- **The redline hold and the change up by road speed earned nothing.** Not merged.
- **Practice now loses the fast cars where the game does:** of 17 drives the game lost 14; laid down just before the brake practice expects 13.9 (7.0 before), from 240 rows sooner 8.5 (3.5 before).
- **What is still false there is one number, `push_along`:** 4.8 g in the game at the swing, 3.7 in practice; the network brakes some 50 ms early on it. With the game's number put in until the brake, 12.0 for 8.5. A term in the stick was tried and made it worse. Four wheels that each push by their own load and slip are the likely cure; they run, and are not good enough yet (next).

## The four wheels (`p-l421-real-A`): built, unfinished, out of the merge
Branch `a-l421-wheels`, e374e4f. `k_1t` stays the car to practise in.
| | the game | `k_1t` | wheels |
|---|---|---|---|
| lost of 17, laid down at 7,440; at 7,200 | 14; 14 | 13.9; 8.5 | 9.9; 2.4 |
| after 1 s, Thunderhead: km/h, nose, place | | 3.4, 2.4 deg, 0.80 m | 3.4, 3.8 deg, 1.03 m |

- Known now, not fitted: how far each wheel is turned (from the car's own open script, to 0.5 degrees); that brake and engine pull at the pressed-flat radius; the load on each wheel. Read off the drives: a wheel pushes half its length behind its middle.
- **Corrects the tyre page:** there is no sign of a drag that grows with slip; that was the flat tyre.

## The last practice (`p-l421-quick-C`): it gets better, in practice, by coming home and not by pace
In `k_1t` with his gears, Thunderhead, whole laps as of 192: `n_big1-2` 64, one short practice later `lb_d0_32-end` 141, one more `q1_as1_42-end` 184, all about 115.5 s. Two steps, both up.
- **How:** it comes to the swing slower (255 km/h at 7,300, before 274; he 337) and brakes before it. Nobody brakes whole as he does.
- **The pace is there and costs cars:** flat while the nose comes back is 0.5 to 2 s quicker and loses 25 to 32 more of 192, in all six runs.
- **Against it:** on Centrifuge it got worse, 14 of 96 to 1. Chosen by Thunderhead alone; choose by both from now on. And the practice car may still be too kind in the swing, the very place it learnt.

The landing: `handback/`, Harmonia's page of L421; the driver's code is on `one-brain`.

## Files git does not hold
The driver repository's private page `l-to-d-private-2027-01-01`. Unpacked again on L and the same; **not tried on D.** All unpack in `C:/consonance-scratch`.
| file | what | bytes | sha256, first 16 |
|---|---|---|---|
| `HOW.md`, `SUMS.sha256` | begin here | | |
| `l421-versions.tar.zst` | six versions and the teacher | 16,126,532 | ee849ca4540e399b |
| `l421-cars-and-lists.tar.zst` | k_1t, k_1s, k_1q, the lists, his gearbox | 688,135 | d0c9a6db31784108 |
| `l421-practice.tar.zst` | the practice program with Alpha's car | 2,479,890 | 683aa4c354a453e3 |
| `l421-chain.tar.zst` | Bravo's chain, rebuilt with Alpha's car | 17,589,532 | 84a6caae182d0606 |
| `l421-drives.tar.zst` | nineteen drives, read | 4,411,154 | 578fe1f81c7b7697 |
| `l421-wheels.tar.zst` | the four wheels and the tyre work, tools and readings; `bash WHEELS-check.sh` has to end with ALL RIGHT | 232,688,129 | e3e37996406dc4e6 |
| `l421-quick18.tar.zst` | nine of the last 18 practices, the order below among them | 21,310,768 | 91fb42a57066efcd |

Every run of `roll_real4.exe` needs `MASS=872` before it: without it the tool takes the car for 850 kg and says nothing. Not tried: building the wheel tools again from the pack.

## First on D, in this order
1. **Check that it arrived.** The private parcel `l-to-d-private-2027-01-01` on the driver repository, its `HOW.md` first; then `node C:/consonance-scratch/c-l421-out/learn/judge_one.js`, which has to end with THE SAME (36 + 35 of 192, 113.952 and 117.396 s).
2. **`home`: the newly practised drivers in the game.** `loop/packet_l421_home_2027-01-01.md` stands as written, except for the seats, paths and bases, which are L's. **Charlie's order: `q1_as1_42-end` three drives, `q1_as1_43-end` two, `n_big1-2` two;** if there is time `q1_ho1_42-end`, 1.8 s quicker and half as sure. Charlie expects two of three round at about 113 s. Two timed laps each, hotlap spawn, his gearbox (`his_lap_1230_gears.ini`, never `his_lap_1230.ini`), the clock panel on. He is told in a line, not asked: his standing word, 02:00.
   **Wrong if** the practised version does no better in the game than `n_big1-2`, in laps and in seconds: then practice still does not carry over, and that line goes first.
3. **Finish the four wheels,** in Alpha's order (its page, part 3): the front wheels stand too seldom on the brake when light; the nose comes home too far on the gas; the bounce fitted again with this car; and if that is not done in a day's work, the push along from the wheels and nose and side from the tables. Judge by `push_along` at rows 7,435 to 7,450, then the 17 drives from 7,200, then all other places. Add the body's lean to what the car is told. In the next opening of the game, write down `fx`, `fy` and `mz` of each wheel.
4. **Practise again only when that push is right, for pace:** `--home 1` from `q1_as1_42-end`, which has laps to spare. Practise with the wide draw, judge with the narrow one. Never compare counts from two practice cars.
5. **The flick.** Ours throws the nose out nearly as fast as he does but brings it back at 29 degrees a second where he has 48, and is 54 km/h slower at the least speed. With the foot flat on the way back it is 1.2 to 1.5 s quicker in 44 and lost 92 times of 96: it has to be learnt, not ordered.

## His words that steer it
- 05:46: "it needs to correct the angle differntly the higher the speed, but the powering down fully is what gives more grip… letting off is what kills it lots"
- 06:07: "still is upshifting too soon bro" (answered: the gearbox)
- 06:33: "a lot of the 90 degree turns can be taken hella faster, but the angle needs to flick into the zone, and then flick back straightened out and repeat."
- 06:55: "it has to do with assetto and CSPs tire and suspension physics, we need to target realistic simulation to hit what we want in the test"
- 05:38: "you should let it do two laps next time"

## Asked of Bravo, never begun
Bravo's input box held text from 05:11 and the app would not deliver past it. Two packets waited:
- **`send`:** the practice chain for the desktop. The chain runs (`b-l421`, db255ce) but does not climb: one change of hands in 14 links. It was not to go unless it climbed. The program and its files are in the parcel all the same.
- **`seam`:** every rule, wait, rounding and delay between the network's seven numbers and the car, game and practice side by side. Echo answered two parts: the gearbox, and that the seat passes the brake on with no delay. **Still unread:** override, jacks, clutch, air, and whether the turbine gets all the network asks for (his question of 02:07). Packet: `loop/packet_l421_seam_2027-01-01.md`.

## Owed, small
- Branch `e-l421-push`, 5646052c: practice tells the last step, the game the mean of four. Right, worth little alone, not merged.
- Practice's tables end at 55 degrees of nose. With his box practice leaves each gear 5 to 8 km/h late: no lead of the driven wheels.
- The learnt and measured order of four drivers in `k_1t` is settled by about one standard error only.
- Older drives on five more roads, for practising on them: `l421-older-drives.tar.zst` on the same private page, 1.2 MB before packing, asked of Echo at 07:49. If it is not there: on L, `C:/consonance-scratch/lib-swarm4-0101/8/today/`. The rest of his replays are on D.
- The app reads Bravo's empty box as text. `piece.js` counts wrong. The bench test is red for `car-parts`. The old coach's memory grows; the Lua coach ends at 60 m off.
- His question whether he drives the practice car by hand: offered, not answered.

## Never push
`keep-l-main-1231`, `lib-harmonia-hand`, `lib-home-view`, the l419 and l420 record branches. The versions, his recordings and anything learnt from them go to the private page only.

**Wrong if** D needs a file named here and it is on neither origin nor the private page.

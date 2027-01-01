# 5. Two AI drivers that know of each other, with the least new work (researcher 5 of 8, D, 2027-01-01, 13:00)

Marks: **checked** = I opened the code, record or paper at the place named. **inferred** = my reasoning. **guess** = nobody has tried it. Driver code is `origin/one-brain` 357fb9e, paths from `driver/brain/`. Nothing was built, driven or trained for this page.

## 1. The answer
The eyes are finished in the game and in the practice car's page, and the saved drivers already have room for them; what is missing is a second car in practice and a price for touching it. So: put a partner (a saved solo driver, blind) into practice, begin from today's best solo driver, teach at first only the weights of the ten new numbers, so that alone it drives exactly as before, and then widen the set of partners. All of the wiring can be made now, whichever solo driver wins, because the lesson itself should be short enough to run again from each better one.

## 2. What we already had
- `research/t180_third_line_two_drivers_2026-12-30.md`: papers on two racers, and the three-race test. **Correction:** it says learning by racing needs a quick stand-in outside the game and "we have none". Since 12-31 we have one, `place/`.
- `research/t180_driver_reacts_to_other_cars_2026-12-03.md`: what a car's script can see. Its rule "only the car behind moves" was replaced on 12-28 (`loop/plan_driver_line_among_others_2026-12-28.md`).
- `handback/p-d1002-dials-B_2026-12-31.md`: the page's groups LEVEL, NEAR, TEMPER, the setting that turns them on, and "the practice car has no second car, so NEAR and TEMPER learn nothing until it has".
- `handback/p-l416-choose-B_2026-12-30.md` and `driver/race/`: **an older driver did read other cars**, by a planner. It passed cleanly in the game in one race of the last version; the effect on the other's path was not shown. It steers a driver that follows a drawn line, so it does not plug into the network.
- `handback/p-d1006-home2-E_2027-01-01.md`, section 3: today's pair from the grid.

## 3. What is new

### How the eyes stand in the code (checked)
- **Page:** numbers 150 to 157 are the nearest car within 60 m (there, ahead, left, gain, drift, nose, its room left and right); 158 and 159 the temper (`page/page.txt`). Made in both makers: `page.lua` `M:beside`, `page.rs` `beside`.
- **Game:** `seat/t180_brain.lua` `M:others` reads all cars and carries them on by the age of the picture, as soon as a version is fed NEAR. Tried with a stand-in only, never in the game.
- **Saved drivers:** `q1_as1_43-end` has the size 159-64-128-7, and its weights for 149 to 159 are all exactly 0 (read from its file). No surgery is needed.
- **Practice program:** `practise --feed NEAR` exists, and mirrored practice knows the sides of NEAR (`net/join/src/lib.rs` `turn_round`).
- **The gap is two places.** `Real::feel` in `net/join/src/lib.rs` calls `page.make`, not `make_told` with `others`; and `Real::step` pays for metres and a lost car only. Cars in `place/` share nothing.
- **A saved network already runs inside a practice place:** `net/join/src/beside.rs` (`Teacher`, `Beside`), with its own memory beside every car. A partner that drives is a small step from there.

### Today's touch, measured from its record (checked)
From `Z:/consonance/e-d1006/car/e_d906_pair/runs/.../rec`: the second stood 6.5 m behind the first and 5.5 m to its side. They pulled away at the same speed, and the one behind slid over onto the same line: 3.2 m aside after 4 s, 1.4 after 6, none after 7.5, still some 6 m behind, middle to middle. It closed by half a metre and ran into the back, 8.1 s after the first movement, at 295 and 298 km/h. The road there leaves a car's middle 18 to 24 m from side to side.
- So it was no fight for a corner: two alike drivers, one line, nose to tail at 0.07 s, on a road with room for both, and seconds in which to see it. An early and plain case to learn (inferred).
- It is what the papers find: drone racers that do not see each other choose the same line, and hit each other at the first gate in 85 % of four-racer races (Geles 2026).

### How published racers learnt traffic (papers opened as text)
| who | what they see of others | order of lessons | partners | price of a touch |
|---|---|---|---|---|
| **Sophy** (1) | place, speed, acceleration of cars within a fixed distance ahead and behind, sorted by distance; a touch flag | **mixed throughout**: alone, 1, 2, 3, 7 others, grid starts, set scenes; no fixed order | older versions, the game's slower AI, simple drivers made to keep left or right | any touch, whoever is at fault; more for running into the back, by speed squared |
| **Song 2021** (2) | 72 distance beams, 20 m; a touch flag | **alone till fast; then a car 200 m ahead; then dearer touches** | the game's AI | speed squared |
| **Geles 2026** (3) | relative place and speed of each | alone with the others unseen and untouchable; then seen and solid; grid starts from 5 % to 95 % of tries | 75 % its own older versions, 25 % a fixed set of 20, blind solo ones among them | ends the try for both, by speed; one touch in ten lets them go on; small price for being very close |
| **CRUISE 2025** (4) | the others' state | five steps of speed and strictness | frozen copies, renewed when it beats them often enough | small, later ends the try |

What they agree on, and what it cost them:
- **Solo first, then others, in the same network.** Song: clearly better than racing from the start. CRUISE: from the start it did not learn at all with three or more.
- **Racing only its copies is not enough.** Sophy was not ready for people who brake a little early. Geles: four taught together were near perfect together and fell to about 60 % with others.
- **The partners set the character.** Sophy against only the game's AI became too aggressive; against an aggressive one it lost its edge.
- **Metres alone do not teach passing.** Sophy learnt to follow a fast car and collect. Cure: pay for ground won on the other, take the same for ground lost, within 20 m behind to 40 m ahead.
- **Too dear a touch makes it timid** (Sophy on its fastest track).
- **The pace need not go.** Geles: 4.96 s a lap against 4.93 for the blind solo racer, with crashes cut from 78 % to 23 %, averaged over fields of one to eight.
- **Several others simply laid side by side as inputs did worse than blind** (Geles, up to three others, no fixed order). We feed one, the nearest: right for two cars, a question at four.

### How a trained driver is widened without losing its pace
- **New inputs at weight 0** keep the old behaviour exactly; OpenAI Five added inputs this way again and again (5). They then held the learning at rate 0 for a while and let the new thing into the games slowly, from 0 % up. Ours has the first half: `--judge 0.15` teaches the judge alone first.
- **Practising on makes a network forget** what it no longer meets. The cure that held where old situations grow rare: go on copying the old driver in those situations (6). For us those are the tries alone.
- Our own record agrees: practice gains in the first six million decisions, then levels or falls (`net/README.md`, "What bites"). Six million took 3 minutes (`handback/p-l421-quick-C_2027-01-01.md`).

## 4. What to do, in order
Echo's tree `e-l420` has unsaved changes in `net/join/src/lib.rs`, `beside.rs` and `practise.rs` now. So 1 and 2 go into **new files** first; the two hooks into old files wait for D1008's hand-back. Nobody's solo work is held up.

1. **A partner in practice.** New `net/join/src/pair.rs` and `tests/pair.rs`; one hook in `Real::feel` (`make_told`, `others`). Each learning car gets a second car driven by a saved version, put down 6 to 40 m ahead or behind, beside its line or on it, at about its speed. `cars()` stays the learners only, so `learn.rs` is not touched. If one falls, the other drives on alone. A touch = the two boxes overlap, turned by their noses; no push is reckoned, the try ends for both, and it costs the one behind more (Sophy's). Size: **medium**. Gives: everything after it. *Wrong if* a driver with NEAR at weight 0 presses anything else beside a partner than alone.
2. **The bench that says whether practice sees what the game saw.** New `net/lesson/src/bin/pairs.rs`, after `laps.rs`: two versions from the two grid places of today's record; out come touches, where, seconds, who is ahead, and both paths. First run: the two blind drivers of today. Size: **small** after 1. Cures: learning in a practice that is too kind, as at the Bus Stop. *Wrong if* in practice they hardly ever touch in the first bend; then the grid start is mended before any lesson.
3. **First lesson: only the new weights.** An option in `learn.rs` and `practise.rs` that sets the slopes of all driver weights to nought except those of the fed NEAR numbers (8 x 64). Half of the tries alone, half beside a blind solo partner; touching ends the try, no pay for passing yet, temper 0. Three seeds of six million. Alone it is then the old driver to the last digit, apart from what its memory holds just after a meeting. Size: **small** in code, minutes to run. *Wrong if* touches in `pairs` do not fall by half: then these weights are too few, go to 4.
4. **Second lesson: the whole driver, with the old one beside it.** All weights free; the parent copied (`--teacher`) only while nobody is near, which needs a new rule for when it counts. Pay as Sophy's: ground won on the other within 60 m, and the same taken for ground lost. Partners: blind solo versions, its own older versions, slower ones, and **ones told a narrower road (`in_left`, `in_right`), which gives us Sophy's keep-left and keep-right partners free**. Judge alone AND in pairs, on two tracks. Files: `pair.rs`, `practise.rs`, `beside.rs`. Size: **medium**. *Wrong if* alone it is more than 1 % slower or brings fewer cars home than its parent; or it is clean only with partners it practised with.
5. **Then one pair in the game,** from the same grid places as today, two laps, once the solo driver comes through the hard bend. The harness took two car folders today; read touches from the `coll` column of both cars, since its contact event watches only car 0. Look first that NEAR in the log agrees with the recorded places. Size: **small**. *Wrong if* they touch in the first bend again, or NEAR is more than 2 m off.
6. **The third line,** in `pairs` first: each alone; A sees and B is blind; both see; each from several starts and once more from half a metre on. It is there only if both paths move by more than that half metre moves them (the 12-30 test; the older driver did not pass it). Size: **small**. Then three and four cars, each a test of its own.

**If the solo driver changes meanwhile:** run 3 and 4 again from the new one. Do not wait for it, and do not carry old weights over by hand.

## 5. Guesses, set apart
- **Two lanes, no learning at all.** A car's settings already take `in_left` and `in_right` up to 10 m (`seat/t180_brain.lua`, `M.TOLD`). One car told it has the left of the road, the other the right, could race side by side with drivers we have. Untried: no version was ever driven or practised with told edges; it costs pace, and the told edges vanish around a jump, where the two would meet again. Try it in practice with one car first. It is a stopgap and a source of partners, not the third line.
- The first lesson's 512 weights may be enough to move over, and too few to plan a pass.
- A partner costs perhaps a third to a half of the speed of practice.
- A touch priced like a lost car is right at first, as today's touch lost both. If they become timid, let some touches pass, as Geles did, before lowering the price.
- 60 m is enough for two alike. At 100 km/h of closing speed it is 2 s; for a much faster car behind it may be too short.
- The temper waits until clean works; otherwise one cannot tell a bold driver from a blind one.

## 6. What I could not find out
- How long the car's touching box is in the game: nose to tail they touched at about 6 m between middles. The game tells a car its size (`aabbSize`, 12-03 page); take it from there.
- Whether wind shadow acts between our cars. Practice has none.
- Whether `ac.getCar` gives the network right numbers in the game: never seen.
- Anybody who froze a solo racer and taught only the inputs for others. I searched and found none; RaceMOP (arXiv 2403.07129, search extract only) adds a learnt correction on top of a planner.
- Sophy's prices as numbers: the table did not come out of the file readably.
- Anything on cars that fly or ride steep banks in a pack.

## Sources opened
1. Wurman and others 2022, https://www.cs.utexas.edu/~pstone/Papers/bib2html-links/nature22.pdf (main text and methods)
2. Song and others 2021, https://arxiv.org/pdf/2103.14666
3. Geles and others 2026, https://arxiv.org/pdf/2605.22748
4. CRUISE 2025, https://arxiv.org/pdf/2510.22570 (in parts)
5. OpenAI Five 2019, https://arxiv.org/pdf/1912.06680 (3.3, 4.2, appendix B). Their own caution: the much-widened network ended weaker than one taught afresh.
6. Wolczyk and others 2024, https://arxiv.org/pdf/2402.02868 (in parts)

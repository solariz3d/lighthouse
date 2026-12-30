# Difficulty for our driver: his ideas in one place, and how to build it (librarian, L, 2026-12-28)

HIS, 05:41: "it should be faster than me if we wanted it to be, and we should, research my ideas and goals for difficulty and how it should be implemented"
HIS, 12-30 01:31: "we should build the fastest pace, then work to make it slower with my ideas" (the order of the work: top of `loop/plan_driver_next_rounds_2026-12-29.md`)
Plan only. Nothing built or run. It gathers and updates December's two papers, which stay as the detail: the levels as data (`loop/plan_t180_lines_difficulty_2026-12-05.md`) and how a level is scored (`handback/p-d697-slider-P_2026-12-05.md`). Beside it: `loop/our_driver_how_it_works_2026-12-28.md`.

**What he will see:** one difficulty slider in the hub with four names on it. Easy cars he sweeps over up the bank; at the top, a car that beats his own lap fairly, riding the banks and hardly turning.

## His words, by what they settle (`briefs/t180_export_ai_line.md`, "brief"; `librarian/2026-12-06.md`, "notes")
| what | his words | where |
|---|---|---|
| four names | "easy, which will be a decent, but slower pace, then amatuer or whatever, then fast which would be as fast as me, then speed racer, which is like 99.5 perfect line" | brief :217, 12-03 |
| the top is past him | "once you get the AI good, like even beyond my pace perhaps, make the difficulty" · "take it even faster if it can without obviously cheating and being unfair to what real drivable t-180s can do" · tonight's 05:41 | :217 · :381, 12-07 |
| pace and line together | "Easy bot will be slower overall pace and suboptimal lines, medium will be faster and better lines, and fastest will fast and almost perfect lines, perfect being like, the max speed through geodesics and more natural turns" | :334, 12-05 |
| the top line | "will ride the banking on every turn, turning the least amount they need to to not overly scrub speed" | :280, 12-05 |
| jumps the same at every level | "a solid chunk before each jump where the pace is turned up to 100 ... even on easier difficulties" | notes :508, 12-06 |
| one setting, nothing else | "Just one difficulty setting and thats it for the tweaking"; gears and stabilizer set by themselves for the track | :382, 12-07 |
| any track | "training each car on each track would take too long, since new tracks will be made every day with the builder" | :111, 12-03 |
| who it is for | "most people will use them as background cars to make themselves feel cool overtaking them, a lot of people in the community arent the fastest" | :107, 12-02 |
| never the same lap | "Not a carbon coppy each time ... but the same calbire of lines" | :274, 12-05 |
| mistakes are rare | "should never crash like that by itself unless it his the small margin of error RNG" | `third_place/plan_driver_among_others_2026-12-28.md`, 12-28 |
| picked in the hub | "can choose the car they are and the difficulty" | notes :672, 12-06 |

## Where it stands: a slider today would not do what he wants
- **What there is:** one number times the line's speed, everywhere (`t180_profile.lua`, `p.speed[i] * skill`). So a slower car is slow on the straights as well, on the same line. That is pace without line, which he ruled out on 12-05. A take-off speed is held whatever the number: his jump rule is half there.
- **It is not the setting that keeps it behind him.** At 0.70 the driver is asked for his line in 90.1 s, or 90.6 once the speeds are held to the car's grip (`handback/p-d987-tracks-P_2026-12-27_evidence/targets.txt`); his best is 88.534. It drives 99.5 to 102. Turning the number up asks for more of what it cannot do: its wheels scrub too much in the corners. **The car first, then the slider.**

## How it should be built
1. **A perfect lap for every track, worked out from the road.** The line tool already works out the speeds a T-180's grip can hold on any track, the least speed that keeps it on an upside-down road, and the jump windows. Put his rule in it (the height that needs the least turning) and it gives the best lap that car can do there. No lap of his is needed for a new track.
2. **A level is a share of that perfect lap, not of his lap.**
   | name | what it is | on Thunderhead |
   |---|---|---|
   | speed racer | within 0.5 % of perfect | **under 88.3 s, so under his 88.534** |
   | fast | him: his own usual gap to perfect | about 88.5 |
   | amateur | about 10 % slower than him | about 97 |
   | easy | about 20 % slower, clean, and it recovers | about 106 |
   - **These times are the old car's.** The new one has about half the engine, so all four move once he has driven it; the shares stay.
   - Perfect there is 87.861 s at the slowest: his own best sectors put together (`handback/p-d706-envelope-P_2026-12-07.md`). A better line makes it less, and speed racer goes down with it.
   - The slider runs evenly in lap time; each name sits where its time falls (P's proposal, taken).
3. **What the slider turns is how much of the car's grip the driver dares to use**, not its speed. An easy car goes flat out on the straights like anyone, brakes earlier and goes round slower. It is how the trade does it: skill multiplies "the actual available grip in calculations of cornering speed and braking distances" (Tomlinson and Melder, Game AI Pro ch. 38 §38.4, as read by A). Never under the speed that holds the car on the road.
4. **And how high it rides.** Easy stays low to middle on the banks, the top level takes the least-turning height. Mine, and it falls out of his two ideas: **the high side is left open for whoever is faster**, so passing an easy car is going over it, which is the pass that feels best. At the top they all want the high side.
5. **Jumps are at full at every level,** run-up, flight and run-out. A level changes the road between jumps, never a jump.
6. **Never the same lap:** the seeded wander is built (`driver/field/`). Mistakes come from the seed, small and recoverable, about one a lap at easy, one in twenty laps at the top; none in a jump.
7. **Fair, and checked:** the top level may do nothing his real T-180 cannot. The limits by speed, gear and slide were measured from 82 of his replays, with a check for each frame (same hand-back, `check()`). That is the old car; the new one needs its own.
8. **No rubber band.** A car never speeds up or slows down because of where he is. Pure's makers rejected it: it "is not fair, and that unfairness is easy to spot".
   - They also found a fixed range for each difficulty "was usually either too hard or too easy", and people ended up racing alone. Two answers that stay fair:
   - **the field spreads around the setting** (iRacing does it with a range), so there is always somebody to catch and somebody coming;
   - **the hub offers a level from your own clean laps** against the track's perfect lap, before the race and never during it. iRacing's Adaptive AI has the same aim ("one racer's Low might be another racer's Medium"); its page does not say how it works.

## The order, one change at a time
0. **The new car's real push** in place of its flat 20,000 N, about twice his car's at 460 km/h (`our_driver_how_it_works`, last part). Until then no lap of it is a fair one.
1. The wheels feel the bank past 4 g, never more than the real tyre, with the speeds asked worked out again (`our_driver_how_it_works`, "To try"). Centrifuge first.
2. The perfect lap by his height rule.
3. **The top level first: under his lap on Thunderhead, inside the limits.** His order of 12-03: get it past him, then make the difficulty.
4. The grip share in place of the speed number. Easy against fast, five laps each: his eye says whether the lines differ.
5. The four names, the spread of a field, the hub.

Needed from him, at step 3: laps in the new car. Every lap of his that we measure by is in the old one.
**December's two open choices** (OWED): "99.5 perfect" is taken as 0.5 % off the car's best on that track, not a fixed time, since a fixed time cannot serve a new track and his word tonight wants it past him; the names sit where their times fall. He can turn either round.

**Wrong if** he can tell the levels apart only by the clock; or easy falls off a road that fast holds; or speed racer beats him with a frame the check flags; or the perfect lap on a new track is slower than a lap he then drives there.

Outside, read tonight: [Pure's AI, Jimenez](https://www.gamedeveloper.com/design/the-pure-advantage-advanced-racing-game-ai) · [iRacing Adaptive AI](https://www.iracing.com/2025-season-2-new-feature-adaptive-ai/) · [iRacing rosters, the skill range](https://www.iracing.com/ai-rosters/). Not found: a study of what players enjoy, or how Sophy's levels are made (forum talk only).

## Added 12-30 05:4x: how the top differs from the bottom in traffic
HIS, 05:35, watching the races: "i realized as well, the fastest AI difficulty and how they drive, is drastically different than the novice to ameteur ones. The fastest of the fastest drivers are basically always finding the same line, and the only deviation off of it (the highest banked line), is when overtaking around it some how in intelligent spots where the banking might not be the fastest or to cut of the car its passing, not to brake check it, but to find the gap and pass it"

- **So a level is also how a car leaves its line, not only how much grip it uses.** It goes with points 3 and 4 above and changes neither.
  | | the line | when it leaves it |
  |---|---|---|
  | top | all on the same one, the high one | only to pass, and only where leaving it costs little; crosses in front once past, never brakes there |
  | easy, amateur | each its own, lower, wandering | without meaning to |
- **"Never the same lap" (point 6) is for the lower names.** At the top the wander goes to nearly nothing; the odd small mistake stays.
- **Where leaving the line costs little can be counted for any track,** from the road alone or from one lone lap to each side. Known on Thunderhead (B-8, one drive a line, `handback/p-l416-way-B_2026-12-30.md` on Bravo's branch): 3517, 4.7 m beside costs nothing; 8862, 6673 and 2057 have a way in that is quicker. Tonight's cars weigh ways everywhere alike: 43 to 56 % of the time low on the banks.
- **What follows (mine):** two equal cars on one line do not pass each other by pace. At the top a pass comes out of the one ahead losing something: a small mistake, a bend it had to cover. The chaser's craft is to be close enough when it comes.
- **Cutting off:** over to the line only when its tail is clear by what the other needs without lifting; then it drives its own speed.
- **Wrong if** the top cars, alone in a stretch, are more than 0.5 m apart in line; or a top car is off the line on a bank with nobody within a second of it.

## Added 12-30 05:4x: the funnel, many lines at the bottom, one at the top
HIS, 05:37: "but expanding off of that, novice driver model will be different, more of the cars follow a more random sub optimal line that then creates even more variance between the drivers emergent lines, and it gets slowly more complex to ameteur drivers since the difficulties will slowly make the ai drivers fall into the fastest lines and deviate less and less as the difficulties go up. You get what I MEAN?"

- **One dial: how far a driver has come toward the fastest line.** At the bottom each has a line of its own, well off it and wandering; every step up pulls them all nearer; at the top they lie on one.
- **It feeds the third line:** cars on different lines meet more often and at more places, so the bottom has the most ways a race can go, out of simple drivers. The middle is where it gets rich: lines near enough to fight over, and drivers good enough to choose. At the top there is little to see but the pass itself.
- **December's table has the same shape** (`loop/plan_t180_lines_difficulty_2026-12-05.md` §4: lane width 1.0 to 0.25, line error 1.0 to 0) **but the wrong size: it is counted in his own lap-to-lap spread.** He is a top driver; a novice who wanders only as far as he does looks like him, slower. Counted in the road's width instead: the whole usable road at the bottom, nothing at the top (mine; the shares are to be tried and seen).
- **What a novice still must not do:** (**since his 07:04, last part: it may now and then run off by turning in wrong, seldom, never as its habit**) leave the road, or drive a height that does not hold the car at its speed; and jumps stay at full (point 5). So its lines are drawn inside what holds, and its own speed is worked out for the line it is on. Being slow then comes from the line, not from a number.
- **His line per driver, not per lap:** each novice keeps its habits for the race (always too low here, turns in early there) with a wander on top. Mine: that is what makes them look like people and not noise.
- Outside, one search tonight, abstracts only: race drivers in a simulator drive a more optimal line than others ([van Leeuwen 2017](https://pubmed.ncbi.nlm.nih.gov/29121090/)). No study found that measures how much the lines of novices spread against experts'.
- **Wrong if** a field of novices, seen from above, does not cover clearly more of the road than a field of amateurs, and those more than the top; or the novices' lines look like shaking instead of choices.

## Added 12-30 05:5x: the pass at the top
HIS, 05:50: "for the original driver model, watching it, it needs to not go inside before engaging the overtake, it needs to ride the line of the car infront of it for as long as it can, then cuts on the inside at the very last second, maximizing speed off of the ideal line, trading some for a quicker route infront to shut the door on them" · 05:51: "this is the max difficulty ai drivers racing themselves, and the best human drivers"

- **It is the top level's pass, and how the best people do it.** Ride the high line on the tail, cut inside late, shut the door. It puts right my 05:2x page to Echo, which put a pass over the top of the bank first: the high line is where the speed is kept, the inside is where it is spent, once.
- **Down the levels it comes earlier and clumsier** (mine): an amateur leaves the line too soon and arrives slower, as tonight's cars do by 1.4 to 1.8 s; a novice hardly plans one. So the timing of the cut is a second thing the one dial can turn.
- HIS, 05:51: "if someone who isnt that good tries max difficulty and they leave the outside open, they will take it without hesitation".
  - **So the top car asks one thing first: is the high line free?** If yes, it is simply its own line: it stays on it, foot down, and goes over the top, no setting up. Only when someone holds the line does it need the late cut inside. With this the 05:2x page to Echo (over the top first) is right against a weaker driver, and the late cut against an equal.
  - The parked driver has the root of it: `t180_choose.lua`, first lines, "It drives its own line while that is free".
  - **The care it needs (mine):** a person low on the bank may drift back up while it is going over. It goes by where they are heading, not only where they are, and leaves them their car's width; it does not lift for a maybe. **Wrong if** a slower person on the inside holds a top car up for a whole bend, or is hit from above without having moved.

## Added 12-30 05:5x: one brain, seen less clearly further down
HIS, 05:52: "thats just max difficulty ai brain tho, the novice to ameteur have like a semblance of that"

- **So no second brain for the lower names.** The same wants (keep the high line, take it when it is free, cut late, shut the door), carried out worse. The one dial turns how well each is done (the columns are mine, to be tried):
  | | novice | amateur | top |
  |---|---|---|---|
  | knows the fast line | roughly; own habits, wanders | mostly, misses it in the hard bends | on it |
  | sees the high line is free | late, or not at all | sees it, waits a moment | at once |
  | the cut inside | seldom; too early, from too far back | tries it, early by a second or so | the last second |
  | shuts the door | forgets, or drifts wide | sometimes leaves it half open | shuts it |
- **Safe at every level:** it holds the road (but for a turn-in gone badly wrong, last part of this page), jumps at full, does not drive into people. Being worse is being late and off the line, never being blind.
- **Tonight's cars pass about like an amateur:** off the line 1.4 to 1.8 s early. That timing is worth keeping as a setting when the late cut comes in.
- **Wrong if** a novice looks like the top car slowed down, or like a car with no idea at all.
- HIS, 05:54: "even the novice and amateur ones shouldnt do the scared bug". **It is a fault, not a level: braking hard beside a car there is room for is off at every setting of the dial.** A novice may miss the chance, leave the line early or drift wide; once beside another it holds its side and its own speed. Counted by `C:/consonance-scratch/lib-s125/flinch.js`. **Wrong if** any level, beside another with a car's width between, goes more than 25 km/h under its own lone speed there with no crossing of paths.
- HIS, 05:55: "like there can be colisions, rubbing is racing, not a forza lobby tho". **A light touch side by side is racing, and no reason to lift.** Not allowed at any level: using another car as a brake, running into its back, pushing it off the road, or hitting it at a lip or in the air. How much rubbing goes with the level is his to judge by eye.

## Added 12-30 07:0x: the mistake itself, turning in too soon or too late
HIS, 07:04: "the lower difficulty drivers can make more of this mistake, turning in the arch too soon, or too late, causing them to correct their course losing speed, or having to brake or risk over driving off the track"
"The arch": one angle, found at turn-in and held (`loop/one_angle_held_in_an_arc_2026-12-30.md`).

- **One mistake, and the rest follows by itself.** Not a slower number and not a drawn wobble: the driver starts the arc at the wrong moment, and then drives as well as it can from there.
  **(This table is for a flat or lightly banked bend. On a bank see the part after this one.)**
  | | what comes of it |
  |---|---|
  | too soon | on the inside early, runs out of road at the way out: tightens, lifts or brakes, or goes over the edge |
  | too late | more angle at once, scrubs, slow through the middle; wide if it was too fast as well |
- **The dial turns two things** (figures mine, to be tried): how far off the moment, and how often. At 400 km/h a tenth of a second is 11 m.
  | | novice | amateur | fast | top |
  |---|---|---|---|---|
  | off the right moment by up to | 0.4 s | 0.2 s | 0.1 s | next to nothing |
  | in how many bends | about half | one in four | one in ten | hardly any |
- **Each driver has its own lean:** one always early, one always late, with some chance on top. That is its habit for the race, and a person behind can learn it and use it. Early comes more often among novices (below).
- **It also opens the door to pass,** fairly: an early one leaves the outside free at the way out, a late one the inside at the way in.
- **Running off:** he allows the risk. With his 12-28 ("should never crash like that by itself unless it his the small margin of error RNG"): it sees the edge coming and saves it by lifting or braking nearly always; off the road is the rare end of a big mistake at a low level. Never at a lip or in a jump's run-up: those stay at full and clean at every level.
- **It puts December's list of mistakes in order** (`plan_t180_lines_difficulty_2026-12-05.md` §4: too fast in, brakes late, too much angle): the turn-in is the first of them, and the other two mostly come out of it.
- **It needs first** a driver that does hold one arc: a mistake is only seen against a clean one. So: the hands, the smooth line, then this.
- **Outside, one search, summaries read and not the pages:** coaches name the early turn-in as the common beginner's fault, with running out of road at the way out as its sign ([HP Academy](https://www.hpacademy.com/courses/race-driving-fundamentals/understanding-the-apex-understanding-the-apex/)); a very late one forces hard steering at once and costs speed on the way in ([Blayze](https://blayze.io/blog/do-late-apexes-need-a-late-turn-in)). No study found that measures the turn-in point of novices against experts. All of it is flat roads: on a bank, early or late also means the wrong height.
- **Wrong if** the mistakes look like a car that shakes; or the same car always goes off at the same bend; or one can tell the level only by the clock.

## Added 12-30 07:0x: on a bank the same mistake costs something else
HIS, 07:05: "but see that racing research you did could help, but it doesnt transfer 100% to t-180 tracks". The same as 12-04 04:24 ("with the cupping and banking, it breaks conventional racing theory, some lines still tranfer") and 04:25 ("the fastest line would be on the outside riding the banking, when a conventional racer will aim for the apex of the inside"). I had taken the coaches' flat road for the whole; put right here.

| | carries over | does not |
|---|---|---|
| the moment | finding the angle at turn-in and holding it; a wrong moment is paid for by a correction | |
| the place | a real apex where the road is flat or nearly so | on a bank there is no inside point to aim for: there is a height to ride |
| the way out | | on a flat road wide means off; on a bank wide means higher, where the bank turns the car more, until the top edge |

**So on a bank (mine, worked out from his words and not driven; his to turn round):**
| | what comes of it |
|---|---|
| too soon | it drops off the high line to the low, short one: turns harder, scrubs, and leaves the fast height free above it |
| too late | it rides up toward the top edge: a little is cheap, for the bank brings it back; too much, and it must lift, and lifting is what lets a car fall there (`loop/his_line_the_road_and_the_foot_2026-12-28.md`, point 4), or it goes over the top |
- **So the risk may sit on the other side:** on flat road the early one runs off, on a bank the late one does.
- **Some of the old theory does hold, bend by bend.** One lone car, each line once (B-8, `handback/p-l416-way-B_2026-12-30.md`:7): the last left bend was 14 m quicker by going in low, 7 m by going wide all through. So neither rule is written in: the road's shape decides, worked out per bend.
- **The same error in time is one number everywhere; what it costs comes from the road.** Nothing here is set by hand per bend.
- **Wrong if**, in the real car on a heavy bank, turning in 0.3 s early costs less than turning in 0.3 s late. Two laps show it, once the hands hold an arc.

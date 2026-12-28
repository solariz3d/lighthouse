# Plan: our driver among other drivers, AI and human (the Third Place, L, 2026-12-28 02:1x)

**HIS, 02:07:** "i think the AI driver itself solo is close to very good, but it needs to start being good with other drives AI and human alike, dont start any work just plan and document"

Not started. Nothing built, nothing run, no order given. The driver's plan is the librarian's (`loop/plan_our_driver_2026-12-27.md`); this page is one seat's proposal for its steps 2 and 4, written at his word, for the librarian to take or leave. Everything marked "mine" is a proposal. Everything else I opened tonight at the path given.

## What he would see
A race from the grid on a T-180 track: ten of ours and him. The lights go, and they pull away without touching. A faster one that catches a slower one waits, then goes by where there is room. When he comes up behind one, it holds its line and he picks his side. Nobody leaves the road for another car, and nobody nearly falls off by itself.

## His words this is built from
- Tonight, 02:00, on the film `ten_with_room.mp4` at 1:48: "the ai driver almost falls off there but still makes it, it is good save, but should never crash like that by itself unless it his the small margin of error RNG"
- Tonight, 02:04: "also all of them get placed on the same line and drive into each other, they should all have been put onto the starting grid, and should be aware of each others presences"
- 12-03 13:13: "if its alone, or ahead, or far behind, it is how it is now. But as soon as it meets other drivers, it needs to some how be aware of its lines in real time, like each one affects the other" (`briefs/t180_export_ai_line.md`:219)
- 12-03 04:58: "in t-180s, sometimes it is better to stay on the track then fly off to avoid traffic" (:132)
- 12-03 04:58: "it looks out for itself like a real driver, not needlessly ramming, but can if it needs to" (:133)
- 12-04 04:27: "say 12 other AIs at once, they need to not just follow my line like racing androids" (:258)

## Where it stands (opened tonight)
- **Ten have driven at once, and they do not see each other.** They keep apart by pace only; "nobody has caught anybody yet" (`handback/p-d987-tracks-P_2026-12-27.md`, items 8 and 9).
- **Every run starts in the pit boxes.** The runner's gate refuses a grid start. It was made at his own word of 12-03, for test runs where nobody sits in his car: "have the script spawn my car, the player car, in the pit so that it doesnt fuck up the AI driving" (the driver repository, `harness/tools/gate286.js`:1 to :3). In a pit session every car starts in a box, so all ten leave at once onto the one pit line.
- **What that looks like in numbers** (the film's own run, P-5b): closest pairs 0.9 m at 25 to 27 s; 8,174 contact samples between 20 and 60 s, none from 110 s on; car 5 put back three times at its box (`handback/p-d987-game-E_2026-12-27_evidence/fields.txt`; `p-d987-tracks-P_2026-12-27_evidence/two-fields.txt` and `P-5b-ten-room-by-load.txt`).
- **The save at 1:48 left no mark in the record.** I pulled frames from the film: a left-hander, the car on the outer kerb at the very edge of the deck from about 1:47.5 to 1:48.75, sideways across the road at 1:49, straight by 1:49.5. That run logged 0 freezes and no put-back there. The scoring counts laps, landings, touches and put-backs, and a save is none of those. Which of the ten it was, and why it ran wide, I cannot tell from the film; the recording is on D.
- **Our driver has never started from a grid.** The 12-07 packet says so too (`handback/p-d706-field-C_2026-12-07.md`:165). Whether it waits for the lights is not known.
- **The hub already writes a race with a grid** (D985, `handback/p-d985-opponents-B_2026-12-27.md`); it has not met the game.
- **What was thought out and never built:**
  - What a car's script can see of the others, and a four-step build: `research/t180_driver_reacts_to_other_cars_2026-12-03.md`. Every car's position, speed, heading and size can be read, one frame late: 1.7 m at 370 km/h, 4.5 m at 970.
  - A rule for a car ahead: hold its speed while the gap is under the larger of 20 m and one second of travel. No passing (`p-d706-field-C_2026-12-07.md`:142 to :146).
  - Its predictions, written before anything was built: without the rule a contact within three laps, about 70 %; with it none, about 75 % (:185 to :187).

## What is particular to these cars (mine)
A racing game's usual traffic rules do not cover these. Each one changes the order of the steps below.
1. **The road has no walls, and the line already uses all of it.** At 1:48 a car alone was on the last kerb. Giving room to another car means moving sideways, so a line with nothing to spare turns "make room" into "fall off". A margin from the edge comes before any moving aside.
2. **A car in the air cannot react, and a car that has just landed is not steady.** The record has the new car swinging up to 58 degrees after a touch at 435 km/h (`handback/p-d987-jump-O_2026-12-27.md`, item 7). So the gap has to be made before the lip, and from the lip until a car has settled nobody passes.
3. **A car at an angle is wider than a car.** They drive at angle on purpose. The test for "is it in my lane" has to use the width the car sweeps at its angle, and a car that is recovering counts as wide.
4. **Slowing is not always safe.** On road that only holds the car above a speed, it cannot slow to match a car ahead. It can only wait before the entry, so it has to see that far.
5. **He closes at 100 to 250 km/h** (the 12-03 research, section E). What helps him most is a car that does not move.

## The steps (mine; each is small, and each ends in something he sees or a count)
0. **Count what we already have. No Assetto.** From the ten-car recordings on D: how close each car comes to the road's edge, every big angle that is not just after a landing, the least gap between each pair, and where contacts begin. It makes his 1:48 a number, and it is the "before" for everything below. The frame cost of ten, owed since D987, belongs here too.
1. **A margin from the edge, as a rule for every road.** His "never by itself". The count of step 0 says where the line runs out of road; the line tool gets a margin; the solo lap is driven again to see what it costs.
2. **The grid.** A second way for the runner to start: a race, cars on the grid. His car stands last (mine: nobody is behind it, so it is in nobody's way, which is what the pit rule was for). One car, then four, then ten: do they hold for the lights, do they leave straight, who touches. On a track without a jump first.
3. **Seeing, and changing nothing.** Each car logs, for every other car: how far ahead along the road, how far across, how fast it is closing, and whether it is in its lane. Checked against the recording's own positions. Nothing in the driving changes, so a solo lap must come out the same.
4. **Do not hit what is ahead; do not move for what is behind.** The 12-07 rule for a car ahead. It also settles the pit exit when a run does start in the boxes. And by his words: it stays on the road before it avoids a car, brakes straight, and takes a touch sooner than leave the road. A car behind changes nothing.
5. **Go by.** Only the car behind moves: early, to the side with room, once, and back when clear. Never from a lip to a settled landing, never on road it cannot slow on, never where the margin of step 1 would be spent. Two of ours tell each other which side they have taken, so they do not pick the same one.
6. **Him in it.** He drives from the grid among ten. His eye is the test; the counts are beside it.
7. **Jumps in a pack**, last: ten on a track with jumps, the gap made before each lip.

Mistakes drawn on purpose (his "small margin of error RNG") come after step 5 and follow the 12-07 packet: a rate by level, never in a jump, each one recoverable. Mine to add: never while another car is alongside.

## What would show it wrong
- Two of ours touch on a run with no freeze, when nothing appeared inside the braking distance.
- A car leaves the road within three seconds of another car being in its lane.
- A car changes its line for a car behind it, by any amount.
- After step 5, a fast car sits behind a slow one for a whole race.
- A car alone, with nobody near, laps more than 1 % slower than it does today: seeing has changed the driving he calls close to very good.
- He says they drive like androids, or that they weave.
- A number is set by hand for one track.

## Open, his to say
- Whether this goes before or after what is left of the jump (the chair's order for the next round: a margin on long jumps, the swing after a landing, two owed runs). Mine: steps 0 to 2 first, since they change nothing in the driver; the swing before step 7, since a swinging car is a hazard to the rest.
- Where his car stands on a test grid when nobody is in it.
- How hard they race him: whether they pass him like any other car.
- How far "can if it needs to" goes.

## Not known
- Whether our driver waits for the lights.
- What ten cost in frames, and what seeing adds.
- Whether the cars' scripts can share a side through the patch as the 12-03 research reads it; nothing of that was run.
- Which machine: the runner's store and the ten-car recordings are on D.

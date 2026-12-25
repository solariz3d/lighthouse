# Change to D818 (Alpha): every car turns, and the shots remember across openings (librarian, D, 2026-12-25 09:12)

**HIS, 09:11:** "also fuck it, make all cars spinning at once"
**HIS, 09:10:** "also i swear idk if bad rng but i keep getting repeeated shots could be bad RNG but maybe not isnt there supposed to be over 100 lmao"

REPLACES: in `packet_d818_shots_2026-12-25.md`, What must come out, 1: "the other cars stand. A shot that cannot hold a turning car is for the other cars only." And: "The still shots stay for the other cars."

## Instead
1. **Every car in the ring turns, always,** all at the pace and the way the chosen one turns today (`turn.js` BASE), in the ordinary car select and in every idle shot, through every cut. Each from its own angle; no jump for any of them. His own hand on the chosen car (drag, fling) is that car's alone, as today. On foot they all stand, as the chosen one does today, for one walks among them. Reduced motion: all stand.
2. So there is no still car, and **the set for turning cars is for every car shot.** A shot that cannot hold a turning car comes out.
3. **Look at the cost,** when the machine is yours: a car that moves draws its shade anew, and `still.js`, `farcars.js` and the decks' mirror may count on cars that stand. Frame time before and after in the car select. If it costs, make it cheap; do not make them stand without asking.
4. **The picker forgets when the hub closes.** Measured with the shipped picker, 14 cars: 85 shots in the table (21 of one car, 12 of the row, 12 inside, 21 of the hub, 19 of the map); hub opened once, 30 shots, 30 different; opened five times with six shots each, 25.6 different of 30 and the first repeat at the 13th to 14th; the same while the places still load, 20.1 and the 9th to 10th. He goes to and fro between the builder and the hub. Keep which shots were shown lately in the store (`localStorage`, as the choice is), read at opening; nothing breaks if it is not there.
   Second cause, by reading: the 21 shots of one car look alike to him, and at least every third car shot is of the chosen car. With all cars turning, let the chosen car's share fall.
   He thought there were over 100. After the clean-up: new ones to bring it past 100, only good ones, as the set is made.

FILES: `app/home/world/idlecam.js` · `app/home/world/idleshots.js` · `app/home/world/idleplace.js` · `app/home/world/turn.js` · `app/home/world/world.js` · `app/test/world-idlecam.test.js` · `app/test/world-idleshots.test.js`

**Mine beside you:** a button in Settings that goes through the idle cameras one by one, for his screenshots. It is its own file, `idleview.js`, on `lib-d820-idle-view`, and leaves your files alone; in `world.js` it adds a few lines at the tick, the keys and `sayWalk`. It uses `idleStage` and `idleCars` as they are: if you rename them or change what `show(pick)` takes, tell me.
Wrong if one car is seen standing, or two shots repeat within twenty over two openings.

# The rev show: how the three pieces meet (Alpha D826, Bravo D827, Charlie D828)

His words, 10:16: "and back fires, and when revving to max, the turbine kicks in with turbine effects, we have those from the reflection point, and the lights turn on, headlights and tail lights" (C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_rev_show_2026-12-25-D.md:3). 10:17: "but you could rebuild them better, older model made them" (:5).

**One rule: the engine decides, the picture follows.** Nobody but Bravo works out when a bang falls or when the turbine lights, so flame and bang cannot part.

## Bravo: added to D827
1. **The bang.** On the lift from high revs and at the limiter: a real bang and its crackle, not every time, never twice alike. A blip at low revs gives none; the Talon and the Fumée give none. The bank's own short sounds first (`pops`, `sound/voice.js:79`): listen whether a real bang is among them. If not, make one, after recordings of real cars on the lift.
2. **The turbine at full:** held near the limit it lights a moment late, and its sound rises with it; it dies away when he lets go.
3. **`heard(i)` gains three values,** all at the moment that reaches the ear, as the others are:
   - `foot`: 0 to 1;
   - `burn`: 0 to 1, how hard the turbine burns. 0 to near the limit, then up; on the Talon it grows with its thrust all the way;
   - `bang`: `{ n, loud }`, n counting the bangs heard since the start, loud 0 to 1. A bang is new when n has changed.
   Commit these three first, even while the sounds behind them are rough: Charlie draws from them.
**Wrong if** flame and bang part ways.

## Alpha: added to D826
Charlie's flames and lamps ride on the body you rock. Give the body's motion out as one thing they can take (a matrix, or a node and its value: yours to choose), and post its name and file on the board when it is committed. `world.js` stays yours; Charlie adds only their own lines to it, to make, tick and drop their piece, and changes none of yours.

## Charlie: D828
Draws all of it from `heard(i)` and Alpha's body motion. Until those two are committed, write against the shape above.

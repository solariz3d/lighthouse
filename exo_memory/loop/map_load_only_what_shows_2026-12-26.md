# Map: load only what shows, and know the idle shots ahead (librarian, D, 2026-12-26 14:1x)

**HIS, 14:09:** "we dont need it to be perfect flying around in dev mode since it wont be possible for users, but having the idle shots be perfectly smooth, and all movement in the hub is perfectly smooth even faster startup, why not just do not load anything that the user cant see when they are in the hub? then load the areas that will be shown in the idle shots before by scripting them in a predetermined seed on startup, so the idle cameras are different every time, but predetermined when activated each time, seeming random, but it isnt so we know which shots will show up next, meaning we only need to load what is going to be in those shots, shot after shot, preem?"
**What he will see:** the hub opens sooner and is smooth at once; the idle shots are another run each time, and none of them hitches or shows a place missing.
**The goal is now:** the opening, all movement in the hub, the idle shots, the flight to the protos. F7 only has to be right, not fast. This goes before the list in `map_speed_what_is_left_2026-12-26.md`, point 4.

READ FIRST: his words; in T-180 `app/home/world/idlecam.js` (head, `createPicker`), `areas/index.js` (`ORDER`, `loadAreas`), `areas/arrive.js`, `outside/shotsees.js`; `handback/p-d885-shots-E_2026-12-26.md`, `p-d878-cells-A_2026-12-26.md`, `p-d921-sooner-B_2026-12-26.md`.

## Checked, in 7ed27776
- The picker already runs from a seed (`idlecam.js:158`, `:196`), but decides ONE shot ahead, as a shot begins (`plan`, `:182`). Shots last 8 to 9 s, the idle clock 30 s.
- 73 shots: 34 are inside (car 10, cars 12, inside 12), 21 round the hub, 18 out in the world.
- `areas/index.js` `ORDER` loads every place on every opening, whether or not anyone will see it.
- What a shot needs is NOT written down: `needs` is empty for 64 of 73. But the measuring is done: `shotsees.json` holds for 63 shots what is never seen, `seen_from.json` the same for the hub. Both name pieces, not places.
- The pick also goes by the chosen car, the sun and what was shown lately, so a run written ahead must be written again when he changes car.

## The pieces
1. **The table:** for the hub's inside (all he can reach there), the protos' flight and each shot: which places show at all. Made by the bench that made `shotsees.json`, with its same guard: another land, and the table is let be.
2. **The run written ahead:** at opening, a seed and the coming shots as a list, by the picker's own rules, so the variety he likes stays. A new car or a new hour rewrites what has not been shown.
3. **The loader by need:** first what shows from the hub; then, while he is still, the places of the coming shots in their order. What no coming shot shows is not loaded. F7, or anything else that goes out, asks for what it nears.
4. **The start of a run:** inside shots first if the outer ones are not ready; a shot is cut to only when its places stand, shaders made. That rule is there already (`ONE AHEAD`), it needs to look further.

## What could spoil it
- **Loading is itself what hitches.** Fewer places means fewer hitches, not none: what is loaded during a shot must be cut small (D926), or done while the hub's held picture stands. Shot after shot in 8 s may be too tight for a big place; hence several ahead.
- The land, river and roads are one piece for all and are loaded either way: how much of the opening is theirs is not known. Measure that split first; it says what this can give.
- The card's cost in the outside shots is not touched by this: a shot that shows much still draws it.
- Not known: whether a place no longer needed should be put away again. Leave it standing first; the memory of the card decides.

TIER: check it. **Wrong if** he sees a place missing or coming in during a shot or from the hub; or a hitch when a run begins; or the runs feel the same each time; or the opening is no shorter.

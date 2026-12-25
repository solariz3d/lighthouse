# My own read before the leads (L406 limits, graph L408, pane A, 2026-12-25 02:25)

Opened by me in `C:/consonance-scratch/a-l406-limits` (clean at 29eb311e) before the leads file and before the research pages: `src/validate/limits.js` whole; `src/validate/index.js:118-151`, `:176-211`, `:268-397`, `:438-449`, `:560-593`; `src/validate/raygap.js:1-56`, `:176-225`; `src/core/finish.js:150-171`; `src/core/level.js:30-99`, `:128-207`. Also the two car scripts at both tags (`script.lua` old `:374-387`, new `:476-521`; `script_turbojet.lua` new `:126-173`, old `:104-129`), and my own list and two reports of 00:55. The librarian's update I had read as part of the order: its 115 to 120 is in my head, the leads are not.

## What is there
- **The hold is written four times, each with its own `nPerMps / massKg`:** `index.js:330` feeds `:359-361` (the speed from which a road facing the ground holds, three branches by the sign of the curvature) and `:373` (`fHold_g`, read by the open track's red at `:381` and the lap proof at `:585`); `finish.js:160`, `:164`; `level.js:93`, a constant at top speed, used at `:94`, `:182`, `:200`.
- **The ray's fields have two kinds of reader.** `upM`, `lengthM`, `aheadM`: the gap check alone (`raygap.js:186`, `:216`, through `index.js:446` and `export/pitlane.js:142`) and the tube's slot (`core/document.js:153`, `:476`). `fullWithinM`, `noneAtM`: nobody. The words at `index.js:132` and `:145-149` state the old ray (1 m ahead, back in one step).
- **The acceleration table** (`limits.js:82`) is read by the ghost lap (`index.js:191-205`), which is one lap for everything: loads, crests and holds.
- No test pins the downforce or the ray as figures (my readers' report, section 4); one row pins 6.46 g at 970 km/h.

## What I would do
1. **One function for the hold** in `limits.js`, and one for the speed a road facing the ground holds from; the four places call them. For the car he has now: the ray's part at the height where the car is light, plus the body's wing (it grows with the square of speed), and never more than today's line, which his full-speed laps proved on the old car. A car given as `{ nPerMps, massKg }` alone must come out exactly as today, so old and new can be run side by side.
2. **The ray's start, the open figure.** Mine is 0.335 m over the road (wheel radius 0.395 plus BASEY -0.06), which by the cars' own comment is the height of the centre of gravity, so it already is a body point. The update's 0.40 to 0.455 has the sign of my 00:55 slip. What I will look for: what the new script's position is in the patch's kit, and whether any file gives that point's height. Not settled by a file: the lower figure, and the check's own words say that no reading in the game stands behind it.
3. **The ray's fields split in two:** the car's ray as the source has it now (ahead 0, 2 m long, none at 2.0, the stall's heights), and the gap check's own cast and reach kept as they are, so that check finds exactly what it finds today. A longer cast would call more edges gaps while the new car loses less over a shallow hole: the wrong way.
4. **The acceleration.** One table cannot be on the safe side for both dangers: loads and crests grow with speed, a loop's top needs speed. So the table stays for the lap that judges loads and crests, and a second, slower lap (the new car on gas alone) judges only the places that need speed. Where the fast lap holds and the slow one does not: an amber at that place, not a red, because with the burner held the car is near the old table. The figure for the slow lap is a model, about half; if I cannot stand behind it after the research pages, the amber's words say so.
5. **Tests, red first:** a level upside-down road at 165 km/h (good today, red after); the ray's and the hold's figures pinned; a loop after a climb that the fast lap holds and the slow one does not; the 6.46 g row unchanged.
6. **His 17 saved tracks,** read only, today's car beside the new one, by place.

## What could break
- **The speed-from-which-it-holds with a square term and a cap:** the hold is then two laws joined at one speed, and the road curving away has two roots in each; a wrong branch calls a ceiling good or bad at the wrong speed.
- **Fixtures near the hold limit:** `test/core_finish.test.js` rows 5 and 10 to 14 and 17, `app/test/overlap-lap.test.js:23`, the two sculpt-even files, `app/test/core-leveltail.test.js` rows 3 and 4.
- **`level.js` at top speed** must come out as today (the cap holds there), or To floor and Level end change their lengths.
- **A car passed without its mass** gives no number and the lift-off reds vanish silently (the merge is shallow).
- **A new amber reason** needs its words wherever reasons are listed, and a test may hold the list closed.
- **The slow lap can stall on a long climb** where the fast one does not; that must not fail the lap proof.

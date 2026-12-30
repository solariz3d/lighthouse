# Packet L416, the choosing: can I still have my line, and if not, which way: pane B: ASSETTO

LAP: L416 — each car picks its way, sees what the other picked, and picks again (graph L416)
INQUIRY: two of our own drivers race each other on Thunderhead, and a third line comes of it or does not; small finds go on its list, nobody is rung for them
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: Bravo the choosing; Alpha the race car (seeing, telling, driving the chosen way, leaving the pits, the build); Charlie the room beside the line and the picture; Echo the game and the races; Oscar and Papa rest; Harmonia the one join

## His words
- 30 December, 01:15: "no do thunderhead straight up, no sacrifice no victory"
- 30 December, 00:37: "that is good progress. Getting the jumps right with our ai driver is the end game i imagine being the hardest, learning every new jump as it comes. But i want to test the theory, of the third new line, look into the research, then we scale from 2 ai drivers on ward for an organic race"
- 5 December, 04:47, the heart of it: "Say two AIS are racing each other, depending on their line, create for both of themselves a new third line that emerges from the interaction between"
- 28 December, 05:53: "it should always take the line it has predetermined if it is un obstructed or not messed with, but if other drivers around them make it not possible they need to adapt in real time and emergently find the solution of the ever changing macro and micro line of their path."
- 3 December, 04:58: "it looks out for itself like a real driver, not needlessly ramming, but can if it needs to" · "in t-180s, sometimes it is better to stay on the track then fly off to avoid traffic"

READ FIRST (under `C:/Consonance/lighthouse/exo_memory/` where no drive is named):
- `loop/map_third_line_thunderhead_2026-12-30.md` whole · `loop/seams_l416_third_line_2026-12-30.md` whole: seam 1 is yours to fill
- `research/t180_third_line_two_drivers_2026-12-30.md` whole: your page. Open the papers you lean on: https://arxiv.org/abs/2310.00766 · https://arxiv.org/abs/1801.02302 · https://arxiv.org/abs/2403.18643
- `loop/plan_driver_line_among_others_2026-12-28.md`, "How", 1 to 8: the proposal this comes from · `third_place/plan_driver_among_others_2026-12-28.md`, "What is particular to these cars"
- his words: `briefs/t180_export_ai_line.md`:132, :133, :219, :258, :274, :337
- `research/t180_driver_reacts_to_other_cars_2026-12-03.md` (its "only the car behind moves" is OUT, here and in the Third Place's page: the map, "Added 01:3x", 1) · `handback/p-d987-tracks-P_2026-12-27.md` · `handback/p-d987-game-E_2026-12-27.md` and its `_evidence/carry.txt` · `handback/p-d987-jump-O_2026-12-27.md`
- code, `C:/Consonance/t180-ai-driver` at 3fd4933: `driver/README.md`, `driver/field/`, `driver/lines/`, `"harness/README.md"` (`queue987.js`)
Name in the hand-back what you opened.

## Known
- A way 2.5 m beside the line everywhere threw December's ten off the walls; 2.0 m where the road presses little and 0.5 m on a wall held.
- **On a bank the pass is a choice between two good lines, high and low** (his, 4 December, `briefs/t180_export_ai_line.md`:257): the high way is a real way, not the long way round. When both want the same side, who told it first has it; a tie goes to the lower index (the map, "Added 01:3x", 2).
- The research says: several settled outcomes exist and the start decides which; a chooser that starts afresh each moment can dither. Whoever only dodges is not playing: each must answer the other's answer.
- On some road a car cannot slow, or it falls off: it waits before the entry or not at all.
- A lap is about 100 s, up to 590 km/h, one jump a lap.

## What must come out
1. **Its own line while it is free: `nil`,** whoever is near. A car merely behind takes nothing from it.
2. **When it is not free,** ahead or behind: ways across the whole width it may use, its own among them, each weighed by the time it loses; struck out if it leaves the road, is too slow to hold, would be unsettled at a lip, or runs through where the other will be. The best is kept until another is clearly better.
3. **The answer to the answer:** it weighs what the other told, and what the other would do about its own way. This is the heart: with it switched off in one car only, the other must come out different.
4. **It races:** one move to cover, then it holds (`block`); how much it dares beside another (`hard`). A touch is allowed when it has the place; it never steers at a car that is off its way, and never leaves the road to avoid one. Losing the car is allowed.
5. **After, a new best way from where it is,** back to its own where that costs least.
6. **More than two:** the same file, at most four others, no special case. **The grid neither** (his, 01:21 tonight: "it could be good to start the framework for the starting spawns of the ai starting in the grid of the tracks, and that they dont ram into each other finding their lines."; seam 2b): a place on it is a way beside the line. It keeps its column, straight, until its line is free; the car ahead has the first claim; nobody cuts across one beside it.
7. **Outside the game, `driver/race/duel.js`:** two of them along Thunderhead's own line, seconds a race, with the three races of the map: this is where you tune, before a run costs minutes. Print for each race how far both are from their own lines and who came by where. What it says is a guess until the game has said it.
**The one look:** the three races of `duel.js` side by side.
**Wrong if** one alone ever gets anything but `nil`; or two side by side change sides more than once in a meeting; or both sees and one sees come out the same.

## How to work
Code in `C:/consonance-scratch/b-l416`, branch `b-l416-choose`, off 3fd4933; records in `C:/consonance-scratch/b-l405-rec`, branch `b-l416-rec`. Both are made for you. Your files are in the seams. LuaJIT outside the game: `"harness/tools/luarun.ps1"`. Commit by named paths, often: this machine went down once tonight. Push nothing. In the repository other people's tracks have labels, not names, and no lap id, room path or word of his stands in its code. The line's file is read from `C:/consonance-scratch/l416-base/lines/` and never committed.
You open no game: once Alpha's car is in `cars/`, you may put yours in it and give orders to Echo's queue. You may refuse or change any of this, the kind of chooser too: say why, with what you saw or read.
An hour, a little more. Hand on by 3:15 with what stands.

## Hand-back
`exo_memory/handback/p-l416-choose-B_2026-12-30.md` in your records checkout, headed ASSETTO, one page: `VERDICT:` first (GREEN: the branch can be merged, what missed is taken out and named); how it chooses, in five sentences he would understand; the three races outside the game in numbers, a failure said as plainly as a success; which figures in it are guesses and which way to turn them when it is too shy or too wild; what a step costs; lines for `driver/README.md` and CHANGELOG.md; what is weakest. Last, as in every lap, both BASE lines copied, and `## MAP.md lines for Harmonia` with one line for every file added, in both repositories: the app reads for them.

BASE: C:/consonance-scratch/b-l416 3fd49330c6053dec5c77b5e64bf9d11eb043f391
BASE: C:/consonance-scratch/b-l405-rec 149f809b79c43113f1fae763a4bbee91c19b8a68
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_third_line_thunderhead_2026-12-30.md · C:/Consonance/lighthouse/exo_memory/loop/plan_driver_line_among_others_2026-12-28.md · C:/Consonance/t180-ai-driver/driver/field/t180_field.lua
NEXT: B hand_on exo_memory/handback/p-l416-choose-B_2026-12-30.md when the three races run outside the game, or at 3:15 with what stands

# Start and rev the car from the car select, with its own rev gauge (librarian, D, 2026-12-25 08:4x)

**HIS, 08:44, flying the new build:** "I like the walk around mode, but when its just the regular car select, there should be little UI somewhere, top left where it shows start vehicle, then rev, a little rpm guage that measures each car right lke in game."

**What he will see:** in the ordinary car select, small and top left: **Start vehicle**. He clicks it, the car on show starts as itself; the button becomes **Rev** (held: longer is more) with a way to switch it off beside it, and a small gauge follows the engine: up as it cranks, falling to idle, up with the foot, bouncing at that car's own limit.

## READ FIRST, T-180 on f295b6dd, `app/home/world/`
- `sound/hand.js`: the hand already starts, revs and stops car `i` (`key`, `mouse`, `cars.turn`, `cars.press`). Today only the walk gives it a car: `world.js` 660, 682, and `world.js` 523 hands it the frame only while he walks or something sounds. So the panel uses this hand for the CHOSEN car; no second one.
- `sound/engine.js` `revs()`: `rpm`, `state`, `spin` (the turbine) are there each moment. Nothing hands them out to the page yet. The sound is written 0.14 s ahead (`AHEAD`): the needle shows what is HEARD, not what is written.
- `sound/start.js:28` reads the car's `ui_car.json`, its torque curve with it.
- `world.js` 685: `world-walk` tells Drive what the hand can do, in words; the panel's state can go the same way.

## The gauge is each car's own
- The game's limit is `LIMITER` in the car's engine file: Corsair 6,000, idle 600 (public source, v0.13.0, looked up 08:45). The last point of its torque curve in `ui_car.json` says 6,000 too; the Demo, Type F, Lightning and Fumee say 20,000, the Type E 10,000, the Mach 6 9,200.
- **Hold two things together:** `rangeOf` takes idle and top from the sound bank, which need not be the game's. The gauge's end and red part come from the car's own file; where the sound stops short of it or runs past, the sound's sums take the car's limit, not the gauge a false figure. Each of the 14 looked up once in a table: idle, limit, sound's top.
- Fumee and Talon have no piston engine: their gauge says turbine and reads its own revs.
- "Right like in game": the shape after the car's own dash if it has one worth following; look at the public dash app's pictures first (`BUILDING.md` item 13). Nothing copied out of it.

## Mind
- Choosing another car switches the running one off. Going to a race, another mode, or a hidden window: as today, all off.
- F and R do it in car select too, if Drive uses neither there (look first). A click on the panel never turns the camera or picks a car.
- Never in the way: small, in the look's own colours, gone where a menu covers it. The needle costs no layout: one canvas or one transform, and it stands still when nothing runs.
- A car whose sound cannot be read: the button says so, once, quietly.

## Order
Bravo, a small piece. On his screen: a picture of it over the real car select first, three states (off, idle, at the limit), then the build.
TIER: check it.

**Wrong if** the needle and the sound part ways; or two cars with different limits show the same gauge; or he revs and the camera moves.

# The start from the grid, and what the driver costs (librarian, L, 2026-12-31 01:25)

HIS, watching drive 2, 01:20 to 01:22: "watching it rn it drives rlly consistent, but super slow, i noticed, it eases off accelerator before some turns, instead of letting off for a split second and flat out some corners to be quicker" · "also the AI driver might ne using too much ram and CPU" · "i know it says at the beginning when assetto opens cpu 99% on the screen" · "also bug, when the race starts, the driver doesnt just drive from the grid, teleports ahead and then drives wtf"

## 1. The teleport is ours: the order's MOVE_CAR1
At the green the harness sets car 1 down at the order's `MOVE_CAR1`. Drive 2: from (-91.3, -40.4) on the grid to (-109.4, -50.5), some 21 m, `moved ok=true` in the same moment as `started` (`rec_0000.tsv`; `e_l286_harness.lua`, "D697: the probe's one move of car 1, at the green"). Every order of tonight's drives I opened (2 and 3) has it.
**From the next drive laid on: no move. It drives off from its place on the grid,** on every track. If the driver cannot find its line from a grid place beside it, that is the driver's fault to mend (a rule: join the line from where you stand), not the harness's to hide. Why the move was put in I have not found; Echo may know.
**Wrong if** without it the car leaves the road, or stands, before it is on its line.

## 2. What the driver costs, to be told apart from the game
- Sakura driving, 01:22, four looks of 8 s: the game 5.2 to 7.0 of 32 threads and 9.1 GB; one thread at 0.95 to 0.98 of a core all the time, the next at 0.4. Whether the full one is our driver is NOT known (the thread that draws is often full by itself).
- At the start: the car's own script is named slow by CSP once in each of drives 0, 1 and 2, 47, 31 and 32 ms, in the first seconds (`custom_shaders_patch.log`). A physics step has 3 ms. That fits his 99 % at the opening; inferred, not shown.
- **Wanted, in the drives that run anyway:** the game's own processor figure through the lap, and the milliseconds a step of our driver takes, middle and worst. Then: the first step's reading and building spread out or done before the lights.
- Beside the game our own sums took nearly 7 GB; 0.1 GB was free at 01:22:42 (Echo). Two at a time while a drive is on: Echo has asked, it stands.
TIER: check it — seen at once: yes; cheap to undo: yes

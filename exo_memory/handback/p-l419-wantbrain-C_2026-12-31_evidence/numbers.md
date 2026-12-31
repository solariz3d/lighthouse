# ASSETTO. The numbers the brain asks for: 203 in, 11 out, every 12 ms (C, L419)
Sources are lines of `driver/real/` at 6f03941. "flips": changes sign when left and right are changed over (every drive then teaches twice). **Everything is + to the left, the stick too;** the door turns it round for the game, where + stick is right and `s.slide` is minus the nose (SHAPES.md, traps 1 and 2).

## In: the car (39)
| n | what | unit, divided by | flips | from today |
|---|---|---|---|---|
| 1 | speed over the ground | m/s, 100 | | `t180_real.lua:131` v |
| 2 | nose against the way it goes: sine, cosine | - | sine | :132 slide, sign turned |
| 1 | turning | rad/s, 2 | yes | :132 yaw. **Sign to be tried on a record, I have not** |
| 3 | rolling and pitching rate; speed off the road along the road's up | rad/s, 2; m/s, 10 | roll | not read today: `Data.localAngularVelocity` x, z; vel . up |
| 2 | lean and pitch of the body against the road's face | rad, 0.3 | lean | not read today: up, look against the road's frame |
| 3 | push sideways, along, up | g, 10 | sideways | :136 ax, ay, az |
| 1 | body's height over the road, 5 where none is found | m, 1 | | :147 the ray (each picture of the log only today) |
| 4 | weight on each wheel | N, 10000 | change left and right over | :125 load |
| 4 | each wheel's slip | as the game has it | change over | not read today. Bravo's question; if it says nothing, or Alpha cannot give it: off the page |
| 2 | gear / 6; in neutral or changing, 0 or 1 | - | | :133 gear |
| 4 | rpm / limiter; boost; turbine's throttle; its afterburner now | - | | :133, :135 |
| 2 | heat of the turbine, core and frame | as today, 1000 | | :135 |
| 2 | stick last asked; wheels' angle as the car has it now | -1..1; rad, 0.7 | yes | :137; `t180_wheels.lua`, `is` |
| 4 | gas, brake, override last asked; seconds the jacks are held | -; s, 1 | | `self.o` |
| 2 | way against the road's: sine, cosine | - | sine | `road:where`, `turned(T, velocity, up)` of l-one |
| 1 | lights out, 0 or 1 | - | | :137 isStarted |
| 1 | pace: the share the teacher's table was made for (0.8, 0.9) | - | | the build. 1 in practice |

## In: the next jump (4)
seconds to the lip at this speed (4 where none is nearer); the gap's length in seconds at this speed; landing's height against the lip, m / 10; landing's slope against the lip's, rad. From the road file's `lips`. The jacks are let go some 0.02 s before the lip (`t180_air.lua:9`), and looks 0.1 s apart cannot tell that.

## In: the road ahead (16 looks x 10)
At 0, .1, .2, .3, .45, .6, .8, 1, 1.25, 1.5, 1.8, 2.2, 2.6, 3, 3.5, 4 seconds, at max(speed, 30 m/s), along the road's own middle. Of the road file's cells (`road:at(row, d)`):
| n | what | unit | flips |
|---|---|---|---|
| 3 | the push a car needs to follow the road there, at the speed it has NOW: bend x v2 + side | g, 8 | yes, and lanes change over |
| 3 | the press there at the speed it has now: press x v2 + down. May be under 0, never cut off | g, 12 | lanes change over |
| 1 | gravity along the way | g, 1 | |
| 2 | edge to the right, edge to the left, **from where the car is now** (its d) | m, 10 | change over, sign too |
| 1 | no road here: a gap | 0 or 1 | |
The 3 lanes are at 0.15, 0.5, 0.85 of the room from right to left. Needed: at one place of the first spiral the bend asks 12.4 g low on the inside and 7.7 high on the bank (THE_SEAM). The look at 0 s says how much room there is now.

## Out (11)
| n | what | how it is read |
|---|---|---|
| 1 | stick, -1..1, + left | tanh. The door moves it at most 3.1 full sticks a second (`t180_hands.lua:40`), in the practice the same |
| 2 | gas, brake | 0..1. Real-driver-1 has part gas in 0.10 to 0.17 of its log rows, so not two states at the copy |
| 1 | override | on over 0.5 |
| 1 | jacks, all four together | held over 0.5, let go = fires. The teacher never holds one alone (`t180_air.lua:354`) |
| 6 | the gear it wants, 1 to 6 | the largest. A state, not a press: easily copied, and what the seam takes. The game's own way of changing stays in the seam (`seam.lua` shift) |
Clutch 1 always, as today. Before the lights the door holds the brake whatever comes out.

## The weights: `t180_brain.txt`, plain text, read by one reader in each language
Head: version of the page; the names of the inputs in order; divisor and flip of each; names of the outputs; sizes; `every 4`. Then each table: `name rows columns`, one row a line, `%.9g`, which gives a 32-bit number back exactly. Lua and Python refuse it when a name or the order differs from their own page.
- enter: 203 -> 96, tanh. memory: 96 -> 96. leave: 96 -> 11. 76,523 numbers kept, 75,840 multiplications a step.
- The memory's sum is PyTorch's own, reset AFTER the table: `r = s(Wir x + bir + Whr h + bhr)`, `z = s(Wiz x + biz + Whz h + bhz)`, `n = tanh(Win x + bin + r * (Whn h + bhn))`, `h = (1 - z) * n + z * h`; its tables stacked reset, update, new. Its page says other makers do it otherwise. Checked: https://docs.pytorch.org/docs/2.16/generated/torch.nn.GRU.html

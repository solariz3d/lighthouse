VERDICT: GREEN
BRIEF: held
# ASSETTO. L419, what the teachers can give for the one page (E). No driver code written
**real-driver-1 can be the coach, if it is told what the pupil pressed.** Without that, its stick is worthless beside a car it does not steer.
## 1. Must be on it
A's list, units and signs (all positive to the left) suit me: nose = -`s.slide`, stick = -`o.stick`. Besides:
- **The pupil's own last presses,** every step (`seam.lua:92`); the coach needs them too: `t180_hands.lua:301-303` lays the car's turning beside its OWN stick, so from outside it drifts.
- **A word on line and speeds.** The coach steers for a line and a table of speeds (`t180_hands.lua:276`, `t180_feet.lua:132`). I would leave both off and give both edges and 4 s of road (it looks 2.9 s ahead itself at top speed). The price: the pupil copies "go back" without knowing to where, and is blurred there. **Gear:** today's box reads that table too (`t180_feet.lua:276, 287, 294`): make a rule of revs, foot and speed, or keep the table in the car for that alone.
- **Presses as they are made.** In the records the stick is 0.08 s late, gas 0.03, brake 0.014. They have some 250 rows a second, so a step of 0.009 s can be filled.
**2. Cannot be on it:** a tyre's slip angle (never recorded), a true load for each wheel at each step, the engine's boost (only his has it).
## 3. Column by column
| column | drives 2, 3, 4 | his 26 drives, 1,130 s |
|---|---|---|
| place, speed, nose, way, turning | 250 a second; nose within 0.003 rad, turning 0.04 rad/s of the car's own | 50 a second; turning by sum |
| lean, pitch, height · slip | yes · ratio only | pitch; lean from the road under him · none |
| load on a wheel | newtons 5 to 12 times a second; between, by spring travel, 3,500 to 3,900 off on 13,000 to 22,000 | none |
| stick, gas, brake · override | yes · its flame, the button in the told rows only | yes (stick = wheel / 180) · 88 presses |
| turbine's heat · jacks | told rows, can be filled · **two jumps in all, one log line each** | none · 6 presses |

**Asked from anywhere?** Run outside the game on 57, 87 and 117 s of drives 2, 3, 4, ground only (checked: `ask4.cjs`, in this page's `_evidence`). **Stick,** told the pressed one: what it asks is 0.006 to 0.012 from the told one in the middle, 9 of 10 within 0.05; not told: 0.06 to 0.25 off for good. **Foot:** the same within 0.1 s in 90 to 95 % (at the moment itself 71 to 84), override 87 to 92. **It carries memory:** begun cold the stick is right after 0.5 s, the foot after 1 to 2. So it rides along from 2 s before, on the pupil's true states; set down with a sudden new way it takes that for a push (`t180_hands.lua:260`). In a jump it counts its own jack time (`t180_air.lua:353`) and must be given the pupil's. **Not tried:** beside its way (5 m, 20 degrees), and the jump.
**4. Where it will fail:** hardly any way back and only two jumps in the records, and two paces (drive 2 a table of 0.8, 3 and 4 of 0.9), so one moment has two answers. First to look at, once a new order comes: one coach at one pace, shoved, in the practice car, then its jumps. His laps judge; they are not the first teacher (`7.md`: a copy was lost every 4 s).
Corrected: my first match (0.01) proved nothing, the stick may move only 0.012 a step; I took that limit off. Opened: packet, map, 7, JOIN, WITNESS, the seam, whole-E, A's answer, the driver's parts. Not: 5, 6, 9, 10, HIS_WORDS, speeds-A, hold-B; CAR searched only. Read before the hand-on: `change_l419_hold_for_the_research_2026-12-31.md` (all else stays shut; no driver code was written). Nothing runs.
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_l419_one_brain_2026-12-31.md · C:/consonance-scratch/a-l405-rec/exo_memory/handback/p-l419-wantplace-A_2026-12-31.md
BASE: C:/consonance-scratch/e-l419 6f03941dfd7e9543151aa836fc27a5a019ad1bef
BASE: C:/consonance-scratch/e-l405-rec 1da44167f6a0bf8d289708181b71fd7b2494ddd9
NEXT: E rest when this is handed on; the librarian reads it for the research

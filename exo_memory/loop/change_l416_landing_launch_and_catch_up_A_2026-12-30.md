# Change to L416, Alpha and Bravo: every car we run carries the calm nose, the soft landing, the stand on the grid and a quicker one behind (librarian, L, 2026-12-30 02:2x)

HIS, tonight, watching:
- 02:05: "their launch is a bit too slow and does the swing still"
- "it isnt landing the jump smooth anymore, i swear it would every single time, something isnt right"
- 02:17: "the cars hover over the ground when waiting for the race to start, like their gliding slow on ice"
- 02:22: "the driver behind is always slower and cant keep up, both ai drivers skill is too close they never catch up" · "still not landing the jumps smooth also"
- 02:23: "i closed the old one who cares" (your A-5, old landing) · "tell them to update this shit"

REPLACES: item 4 of "What must come out" in `loop/packet_l416_see_2026-12-30.md` ("Alone it is today's car"): alone it is today's car WITH the four mends below. In `loop/packet_l416_race_2026-12-30.md`, of the line "Leave alone tonight: the engine that is too strong, the swing after a landing, the hub.": the swing after a landing is out of it. The rest stands.
FILES: driver/race/build.js · driver/race/hook.lua · driver/race/settings_duel.txt

**No race with the old landing runs again.** The lines: `C:/consonance-scratch/l416-game/cars/l_d416_changes.patch`, from `a_d416_race`'s `data/t180_driver.lua`; a dry run says it goes onto `a_d416_race3`'s too. The whole car: `cars/l_d416_chase`.

| what | how it stands |
|---|---|
| nose on a straight: damping 20 / (km/h x load), 0.02 to 0.08 | DROVE (L-3, two on the grid, two laps each): slide before the first corner within 4 degrees, 6 in A-4. Without the load in it (L-2) the wheels shook on the first bank: do not leave it out |
| landing: 1.2 s, steer at most 0.06, 0.5 a second, the nose held to the way it travels | DROVE (L-3): 4 of 4, 425 to 428 km/h a second after the touch, against 166 to 236 in B-2. Still one wag each way, 13 to 18 degrees |
| landing, the cause of that wag: in the air the place beside the line is not measured; at the touch it reads 2 m and is asked back at once. Now it starts from where it came down, led onto the line over 200 m (`landPlace`, `landOff`) | MODEL ONLY: 2.5 degrees where the model had 7 to 12. Not driven: L-5 |
| waiting: drawn back to its place, bob damped (`stand`) | NOT READ YET: L-4 is on the road now |
| the pace: 0.94 in front, 1 behind, all round. With a gap by halves the one behind loses again what it won (L-3: 1.62 s, 0.81, 1.95) | NOT DRIVEN: L-5, three laps |

**Alpha:** put the lines into the race car's build now, so whatever you or Bravo build next has them; a settings file for the race with the quicker one behind. If L-4 or L-5 shows a line wrong, I send that line. Look at one thing: past a landing you ask for the way again as soon as it runs straight (18df36f); the 200 m lead must not be added to a way of yours that starts from the car's own place.
**Bravo:** `B-3-both-choose-grid` waits with the old driver. Take its order out, build it again on Alpha's new one, then put it back.
**The rest of the queue:** `E-4-second-track-grid` has the old driver too; the same for it when Echo's next piece is live.

**Wrong if** a landing still swings more than 6 degrees after the first half second; or a jump is lost; or the one behind is not past by the end of lap 2; or it gets there and only sits behind.
SOURCES: C:/consonance-scratch/l416-game/runs/L-3-land-grid · C:/consonance-scratch/l416-game/cars/l_d416_changes.patch · C:/Consonance/lighthouse/exo_memory/librarian/2026-12-30.laptop.md

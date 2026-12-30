# Change to L416, Echo, the game: the grid for any number of cars, and skins by chance (librarian, L, 2026-12-30 01:3x)

HIS, 01:24: "but remember this shouldnt just be for thunderhead. it should auto fit into any t-180 tracks grid with how many drivers they spawn in, could change the difficulty and what they drive, their skins will be randomized from their collection of that car"

REPLACES: "What must come out", item 4, of `loop/packet_l416_game_2026-12-30.md`. The rest of that packet stands, its order too: 1 and 2 first, the grid while runs go, 3:15 as before.
FILES: harness/tools/gate286.js · harness/tools/place286.js · harness/tools/queue987.js · harness/tools/spawn286.js · harness/README.md

4. **The grid as a second way in,** for any track, from its own places: `"start": "grid"` in the order. The way by the pits and what it checks stay as they are. His empty car on the last place taken; a touch of it still ends such a run.
   - **Any number:** as many as the order asks for, up to the track's places less his. More than that: refused by name, with how many would fit. Never two in one place. The T-180 tracks on L have from 12 to 48 (the map, "Added 01:24").
   - **Skins by chance:** each of ours draws one from what is there for that car, by a seed written in the answer, no two alike while there are enough. An order that names a skin gets that one. Our car's folder holds one skin; the installed car it was made from has three. Whether those fit our copy is NOT known: look once; if they do not, say so and leave it at one. In a race of two they must look different, or the film cannot be read.
   - **For each place its car, skin and level,** as `place286.js`:235 has it already: the hub writes the same three, so the two can be joined later. The level goes through, no more: difficulty is not tonight.
   - Then today's driver on it once, alone or as two: does it wait for the lights, and what does it do as it leaves? Look at its first second: players tell of cars that bounce or turn over on a sloped grid. Tell Alpha on the board and in your hand-back.
   - **If time is left, and never before the races:** the same on a second track with fewer places and no jump, nothing changed for it.

**Wrong if** anything here names Thunderhead or holds one of its numbers; or an order without `start` and `skin` runs otherwise than before.
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/packet_l416_game_2026-12-30.md · C:/Consonance/lighthouse/exo_memory/loop/map_third_line_thunderhead_2026-12-30.md · C:/Consonance/t180-ai-driver/harness/tools/queue987.js

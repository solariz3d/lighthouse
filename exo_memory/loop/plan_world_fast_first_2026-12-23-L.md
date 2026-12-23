# Plan: the world smooth and quick first, then the builder, then more detail (L, 2026-12-23 01:5x)

**HIS, 01:41:** "so after it works, whats the plan, the world was good, i thought before making it more detailed beyond what it already is, we need to optimize it to be as smooth as butter. We should research and implement the best industry standards and even our own unique intuition to optimize the render to be super fast load and high frames, especially preparing it to already run good for the assetto corsa export"

This goes before `loop/plan_world_in_builder_2026-12-23-L.md`; its step 2 moves here and grows. No new detail in the world until this is done. Starts once D760 is in main. Settle the packets after the landing, not before.

**Since 05:3x the order of work is section 5 of `research/frame_rate_standards_and_beyond_2026-12-23.md`:** a measuring run, the free speed, the pack, then what is left over. The musts below stand.

## READ FIRST
1. His words above, and 12-22 22:53: "...optimized while remianing good looking while also getting even better as its optimized".
2. `research/fast_worlds_hub_and_game_2026-12-23.md`, whole.
3. `git show origin/e-d760-rec:exo_memory/loop/look3_d760_2026-12-22.md` (timings, weak spots) and `handback/p-d760-water3-P_2026-12-22.md` ("The loading freeze").
4. `loop/plan_t180_export_drawcalls_2026-10-06.md`.
5. The bench `world/frame-times`: use it, add to it, do not write another.

## Where it stands (E on D, his preview open beside it, so rough)
Opening 15.5 and 11.8 s. Longest frame while the areas load 78 and 57 ms. Turn p95 16.2 and 5.6 ms. Nobody has measured what each part costs.

## The one idea it rests on
**The hub and the game want the same thing: fewer, bigger, simpler pieces far away.** So it is done once. One command packs the world into near, middle and far versions. The hub loads that pack and the export writes that pack.

## Must do (each can fail)
- **F0 The goal, HIS, 05:09:** "when its in assetto corsa with the full track, i want to aim above 360 frames for sure. both for the preview in hub, and within the gameplay within assetto, that is the goal". 2.8 ms a frame, script and card together. In the hub: measured with the cap off, since the web view draws at the screen's rate. In the game: the full track with the world round it, on D. F1 is a step on the way to it.
  - **HIS, 05:25, who it is for:** "keep in mind, this is for ultra PCs like ours. Most users will be in the range of 144-240hz monitors. but it doesnt mean we cant push beyond that and make it for ourselves first." So two bars. **Ours first: above 360 (2.8 ms) on D.** **Most people: a steady 144 to 240 (6.9 to 4.2 ms)** on a lesser machine; L, a smaller card with a 240 Hz screen, stands in for them. Anything that changes the look to win frames is a setting for the lesser machines, never forced on his.
- F1 **Butter:** held to the screen's rate, 99 % of frames arrive on time and none takes longer than two, in the turn, the idle cameras, a free flight over the map, and while areas load. D 144 Hz. L is 240 Hz with a smaller card: 120 there is the floor, 240 the aim.
- F2 **Opening:** at most half of today's time on the same machine, the first time and the second. A tighter bar is set once the sheet says where the seconds go.
- F3 **Same or better to look at:** all 70 fixed places in four lights, before and after, judged by someone who did not make the change. He sees the ten that changed most.
- F4 **Ready for the game:** from any point of a test road the pack shows at most 1,000 meshes and about 2 M triangles, no mesh over 32,768 points, and what is hit is separate from what is seen.
- F6 The mirror field and the solar farm keep every mirror and panel (his 01:48). Their row on the sheet splits shapes from the glass shader.
- F5 One pack for both. A test fails if the hub and the export read different files.

## Order
0. **The hub's green jumps at 55 m** (his 01:58, a bug): `loop/map_greens_mist_heat_2026-12-23-L.md`, part A. Beside piece 1. Its mist, watering and heat wait for piece 1's figures.
1. **The cost sheet, first, on L.** Each thing switched off in turn: the mirror, the screen reflections, the edge smoothing, shadows, plants, land, each area. For each: time on the card, time in script, draws, triangles, memory. And the opening, second by second. It becomes a setting of the frame-times bench. **Run first, and wrong if** a planted cost of known size does not show up in it.
2. **The pack.** One area first, the heaviest on the sheet: still pieces merged by material and by place, a far version that is one model with one baked picture. Then the rest.
3. **Loading.** Whatever is worked out at opening and never changes is worked out once and stored. Known ones: the farm's leaf picture, the solar rows, the tower's stones. The hub itself first, far places next, near versions when he goes there.
4. **The three biggest frame costs** on the sheet, whatever they are.
5. **Draw only what the shot can see** (his 01:51: "if it isnt in frame, can we just not draw it and cache it"). Off-screen pieces are skipped already; what stands behind the hub's concrete or a canyon wall is not. The hub's own view and the idle shots (many more to come, any car, any order: `loop/map_idle_shots_2026-12-23-L.md`, which lands before this piece) run on known paths, so what each can see is found once, kept as a list, and used while that shot runs. All of it stays in the card's memory: only the drawing is skipped, never the loading.
   - Skipped today: whatever is off screen, in pieces of about 160 m; the solar farm skips its near tables itself. Never skipped: its far tables, the mirror field, the shadows. Nothing tests for what is hidden behind something.
   - Prior art: Unreal stores the same list for each cell of a level. Its page warns of "Actors popping in around corners" and says "Projects with flying modes won't get much benefit".
   - Must: a hidden thing leaves the picture the same, pixel for pixel, at ten points along each shot, reflections and shadows too. The next shot's list is ready before its cut. Free flight falls back to the plain test.
   - Wrong if a thing pops in at a cut, or the list costs more to use than it saves (the sheet says).
6. **The game, early and small.** One area and its ground, exported from the pack, before the other eight are packed. On D, one drive, told to him first. Wrong if it runs worse than its mesh count says: then the count is not the cost, and the pack's rule changes.

Pieces 2 and 3 touch different files. A landing after each. The chair splits.

## Wrong if
- It got faster because something he liked is gone.
- The sheet says the time is in light and reflections and not in the pieces: then the pack helps the game and the loading but not the hub's frames, and piece 4 comes before piece 2.

## Our own ideas, not proven
In `loop/leads_world_fast_2026-12-23.md`, never in a packet.

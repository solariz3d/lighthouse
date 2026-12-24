# Packet D801, node power: pane A: the dam's power station, the power lines, the garden of old panels

LAP: D765 — power (graph D801)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: O the kit, then the west rim and south loop, then the open sand; A the mine, then the dam, the lines and the garden; B the dishes and the aircraft; C the ferry and the arch; P the breaker's yard. Yours here: power.

## His words
13:19 today: "i want even more fleshed out world in between all the areas we made, it should still be a desert, but make the whole world where the road networks traverse and all around them feel like a real world with small and large set pieces all around with more world props. you have a mega wicked base to work off of to make your own little world as neat as you want!" And: "Build confidently". (loop/map_the_world_between_2026-12-24.md)

## What must come out
1. **The dam's power station:** windows, transformers, night lights. His word, 12-23: "there should be like, a power station there instead, like the hoover dam".
2. **The power lines** from the dam, and the small ones to the town, the stations and the lamps. His word, 12-23: "intelligent powerlines that transport the electricty where it needs to go". `app/home/world/areas/lines/` already draws some: read it first and go on from it.
3. **East link and the climb by the solar farm:** an old panel graveyard grown into a garden, with a shade house, a wind pump, beehives, a workshop.
**Wrong if** a wire ends at nothing, or crosses a road where a car would touch it.

**For every piece** (the map's own rules, whole in it): one large piece in sight at a time, small things round it that say what someone did there, then quiet; when in doubt, leave it out. By night one light that draws the eye. Large shapes from far, detail where a car can stop, and a place to pull in wide enough for a T-180. Nothing on a road, on a road still to come (D799's three new ones, the river road, the drift track), in a run-off, on the tracks' sight lines or in the clear ground round the hub. No real makers' names, brands or people, and no model or picture by another author.
**Light the first time:** one area by the contract, near, far and swap, `breathe` about every 1 ms, still things frozen; from afar the stretch is one light shape. It stands on the land as it is (`land.floorAt`): no bake.

**READ FIRST,** and name in the hand-back what you opened: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_the_world_between_2026-12-24.md, whole; C:/Users/nname/Desktop/lighthouse/exo_memory/research/hub_like_butter_2026-12-24.md, whole; C:/Users/nname/Desktop/lighthouse/exo_memory/research/world_areas_refs_2026-12-22.md; C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_few_masters_many_copies_2026-12-23-L.md; C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_l405_stops_filled_2026-12-24.md; C:/Users/nname/Desktop/lighthouse/exo_memory/loop/note_l405_his_look_2026-12-24.md, 06:28 and 06:40; in your worktree `app/home/world/areas/index.js`, its head (the contract), and `app/home/world/areas/stops/visitors.js` (the piece he loved).

## Yours
the dam's station, `areas/lines/`, the garden's own new area, and their rows in the shared tables. In the shared tables add rows, change none.
Aim: 75 minutes. Half an hour over it: hand on what stands, with the rest named.

## How to work
- Code: worktree `C:/consonance-scratch/a-d801-power`, branch of that name, from branch `o-d801-kit`, in the repository of `C:/Users/nname/Downloads/t180-fresh`, which itself is never built in. Hand-back: worktree `C:/consonance-scratch/a-d801-power-rec` from `C:/Users/nname/Desktop/lighthouse/` at cb15c9bb4. The kit is on branch `o-d801-kit`; its list is in `C:/consonance-scratch/o-d801-kit-rec/exo_memory/handback/p-d801-kit-O_2026-12-24.md`.
- Three parts, a helper or two each.
- **By confidence:** up to six swarm-workers, each with files of its own. One look, by day and by night, then hand on. No test is written for a prop; a bug you see gets mended.
- **Your bench:** `world/map-stills` for the pictures, `world/land-from-above` for placing and heights once the board says it works. What a bench cannot do becomes a setting of it, never a loose script. Say in the hand-back which you used.
- While an exclusive hold stands (`node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --status`), start no process at all: write with Read, Edit and Write. Heavy work goes through `heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, started in your own checkout, with an end of its own at 6 minutes.
- He is away: no window on his screen, no sound, no question to him, nothing of his closed. Headless browsers muted, titled `zz-headless-test`, none while `t180-track-builder.exe`, `T-180 hub preview.exe` or `acs.exe` is open; `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core`.
- T-180's repository is public: no lap ids, room paths or his words in code or commits. Push nothing. Delete nothing but your own scratch; under 60 GB free on C:, no new worktree.
- **His PC while he is away** (his word, 13:30; whole in `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_the_world_between_2026-12-24.md`, the part of that name): before each heavy run, and every 10 minutes in a long one, `node C:/consonance-scratch/main-day/pcwatch.cjs --once`. Stop the run, let it cool and say so on the board at 80 C on the card for a minute, under 12 GB of memory free, or under 60 GB free on C:. Two heavy slots however many helpers; never two open hubs beside a build; frames capped at 60 outside a timing run; no change to fans, clocks, drivers or power; no restart; nothing installed but the T-180 builds. Close your own browsers after each run, by their process ids. Nothing of ours runs at 23:00.
- You may refuse or change this brief: say why, with what you saw. A file that is not yours: `raise_pull` before you hand on.

## Hand-back
`exo_memory/handback/p-d801-power-A_2026-12-24.md`, about ten lines: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; triangles near and far, draws, memory; one picture by day and one by night, by path (on the board too: the librarian and the chair look, you do not wait); the changelog line and one `MAP.md` line for each new file, under `## MAP.md lines for Harmonia`; what is weakest. What is not ready is taken out and named. This BASE line only:
    BASE: C:/consonance-scratch/a-d801-power be35658f89aabbc8dd0a6d965a7652d130d65d70

BASE: C:/consonance-scratch/a-d801-power be35658f89aabbc8dd0a6d965a7652d130d65d70
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_the_world_between_2026-12-24.md, C:/Users/nname/Desktop/lighthouse/exo_memory/research/hub_like_butter_2026-12-24.md
NEXT: A hand_on exo_memory/handback/p-d801-power-A_2026-12-24.md when the pictures are looked at and the figures written

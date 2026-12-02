# Packet: AI that drives a T-180, well and at pace. Research first, then the plan, then the build if it is ready (D, 2026-12-02 13:3x)

TIER: check it — seen at once: yes (research reports and AC lap times he can read); cheap to undo: yes (nothing lands on main; branches only)

**His words:**
- 13:29: "do you think we could start research into how we could get AIs to drive T-180s not just well, but at a decent pace?"
- 13:30: "we also have the whole open source project of the t-180 from ohyeah to look through + my racing telemetry" / "github"
- 13:33: "lets just do it now while I sleep ... keep researching extensively with the room to find out everything we need to know, then plan for the build thoroughly for the handoff to the laptop. If you feel like youre on a roll, fuck it, and just build it as well and push all to the track builder repo."
- His answers 13:3x: branch pushes so the laptop can see them (no merge to main, no release, no install); work until 23:00, then hand off;
  **AC may be launched on D** to test AI cars and time laps (race.ini backed up and restored each run; he is asleep, so no game of his
  is running); **the car's scripts: local copies only**, nothing pushed to the car's repository or shared.
- Earlier: 07:31 (L) "once we get the bones of track builder good, we can do the ai line and blow everyones minds"; 09:27 "it can also be
  coupled to the program"; 09:28 "We could even use my own telemetry to help train them from replays". Brief: `briefs/t180_export_ai_line.md`.

**Start from what is on disk (do not redo it):**
- `research/t180_car_how_it_works_2026-11-27.md` (the car's source at 4262ded, 11-26): stock AC wheels plus a Lua physics script at
  333 Hz; at the repository head, a custom AI (`Source/base/data/script_opponent.lua`) that hovers non-player cars along the AI line's
  POSITIONS only (no speed hint read), `baseSpeed = 600`, clamped 100-1000, grip scaled by `clamp(Data.gForces.y, 1, 4)`; v0.12.0 (installed)
  has only the stock `ai.ini`. Lines :42, :135-159, :225, :250.
- The builder's line: `src/export/ailine.js` (t180 main 2406936, and branch `d685-ai-line-guard-a` da00342).
- AC's load check of a line, measured today: `handback/p-d685-ai-line-guard-A_2026-12-02.md` §2 (D's AC loads lines L's crashes on);
  the librarian's AC load test, 4 of 4 loaded (`librarian/2026-12-02.md` 13:2x). Track names stay out of committed files.
- His telemetry tool: `C:\Users\nname\Desktop\blackbox` (its own repository; `fixtureaudit.js` measures how much of each replay is usable).
  His replays: `Documents\Assetto Corsa\replay`. A replay reader exists: `handback/p-l279-replay-C_2026-12-02.md` (wheel positions per frame).

## Research, five parts in parallel (one pane each; each writes `handback/p-d690-<part>-<pane>_2026-12-02.md`, cites file:line or URL)
- **R1, the car's AI.** Pull the car's GitHub head again (read-only clone, local). Read `script_opponent.lua` and everything it calls:
  how it follows the line, what sets its speed, where it gives up (banks past 90°, inverted road, jumps, the apron), what it would need
  from the line to go fast. Note the licence (what a local copy may do).
- **R2, what a line can carry.** AC's `fast_lane.ai` format (every field and the extra channels: speed, gas, brake, lateral g, radius,
  sides), `ai_hints.ini`, `ai/*.ini`, and Custom Shaders Patch's AI extensions (docs, `extension/ext_config.ini` keys). Which of these the
  stock AI reads, which the car's script reads, which the builder writes today (`ailine.js`). Official docs and CSP's own documentation
  first; forum posts only marked as such.
- **R3, his driving as the yardstick.** From his replays and blackbox: on which T-180 tracks he has clean laps, and for one or two, a
  speed-and-line profile per metre of the road (his own, not another driver's). Name the lap and its time.
- **R4, AC on D, measured.** With the installed car (v0.12.0, stock AI) and then with a LOCAL copy of the head's `script_opponent.lua`,
  run AI cars on two of his tracks (one with banks past 90° if the AI line loads there; Elysium-type). Back up `race.ini` first and restore
  it after every run. Record: does the AI finish a lap, its lap time, where it crashes or stalls (from AC's log and the replay). Nothing
  of the car is pushed or shared.
- **R5, learned drivers.** What exists for training a driver in AC (check what "Assetto Corsa Gym" actually is: paper, code, licence,
  what it needs), Sony's GT Sophy and imitation from human laps, and what it would cost here (data, GPU: D has an RTX card; time). A
  plain verdict: worth it now, later, or never, and why.

## Then the plan (the librarian, from the five)
What the builder writes into the line (path, target speed per point, any channel the AI reads) so the AI is fast and stays on the road;
what stays the car's (and so a proposal at most); the yardstick (AI lap vs his lap, same track); the order of the build. Written as a
packet with its own TIER, in time for the laptop.

## Then the build, if the plan is ready and the research says it works
On a t180 branch from main 2406936 (or from da00342 if it builds on the end fix): pushed so the laptop sees it, nothing merged, released
or installed. The prove-it parts (export files, the AI line's bytes) carry their checks; closed lines change only where the plan says.

NEXT: chair dispatches R1-R5 to five free panes when this ring lands; each pane rings the librarian with its hand-back.

## Amended 13:5x, R4 becomes a harness first (his words 13:55-13:57)
- 13:55: "when assetto launches, it doesnt auto go into the game, you need to click the drive button once the map and car load in"
- 13:57: "i think the way to go is write a custom csp script solely for the process of making this bullshit, which means we have to plan that out first"

TIER for the harness: check it — seen at once: yes (a run starts and logs, or it does not); cheap to undo: yes (a local CSP script, removed by deleting its folder; nothing shipped or pushed outside the room)

**R4 plans the harness before building it:** a Custom Shaders Patch Lua script used only for testing AI on D. The plan names:
1. **How it starts a session with nothing clicked:** the call or setting in CSP's Lua SDK (on disk:
   `G:\SteamLibrary\steamapps\common\assettocorsa\extension\internal\lua-sdk\`, read only) that presses Drive or skips the start screen;
   which script kind can call it (app, track script, car script, "online" script) and how it is enabled for a run without changing his
   own CSP settings for good (backed up and restored, as race.ini).
2. **What it records, to a file per run:** each AI car's progress along the line, speed and position per tick (or every 0.1 s), lap times,
   time in the air, stalls (no progress for N seconds), and where it left the road; plus whether the AI line loaded.
3. **How a run ends by itself:** after N laps, a time limit or a stall, the script ends the session or the pane kills acs.exe, and the
   record is flushed first.
4. **What it must never do:** touch his saved settings beyond the run (restore everything), send keys or clicks to the screen, or push
   anything outside the room.
The plan goes to the librarian (one look), then R4 builds it and runs the measurements as before. The car's AI script copy stays local.

## Amended 14:0x, the product target (his words 14:01, verbatim in briefs/t180_export_ai_line.md)
The plan ranks **(1) the general AI first:** on ANY track it finishes laps at a steady, decent pace, never stalls, and recovers when lost
(R1: the car's AI has no stuck check, reset or recovery at all), with a skill dial the user turns (R2: a track script can set the stock AI's
level, top speed and grip per car). Most users want background cars to overtake while they do stunts. **(2) The stretch: tuned to his
pace**, measured against R3's laps. R4's harness measures both: completion rate and lap-time spread for (1), gap to his lap for (2).

## Amended 14:0x, real community tracks and jumps (his words 14:03: "defintelly test real tracks ... the hardest part for [one of them] would be getting the ai to make the jumps correctly omfg didnt even think of that")
Two community tracks he named are in the test set, labelled **C1** and **C2** here; the key with their folder names is local only
(`C:\Users\nname\AppData\Local\Temp\claude\0d67fc0e125090b2\0c0c0c0b-0000-4000-8000-00000000115b\scratchpad\d690_tracks_key.local.txt`),
because other creators' track names stay out of committed files.
- **C1 has jumps and an AI line in each of its three layouts.** R1: in the air the car's AI has no drive and no grip, so a jump is decided
  at the lip: the take-off speed has to fall in a window set by the gap (too slow lands short, too fast overshoots). The plan names how
  that window is found (from the road's geometry, ballistics with the car's drag, and checked against his laps there if R3 has any) and
  how the AI is held to it.
- **C2 has NO AI line** (no `ai/` folder). The AI cannot drive it at all until one exists. The plan says where one would come from: his
  driven laps (R3's profiles) or the track's road surfaces, and that it is for local testing (a line for another creator's track is not
  ours to publish).
- The harness records jumps: take-off speed, landing point, and whether the car landed on road.

## Amended 14:1x, two more research parts (his words 14:07: "do you think it could be vital for us to research more about how assetto does AI and perhaps other projects who do racing AI")
TIER: check it — seen at once: yes (research reports); cheap to undo: yes (reading only, nothing installed or launched)
- **R6, how AC's own AI works, deeper than R2:** the stock AI's model as far as it is documented or reverse-read by the community (ai.ini
  parameters, how it brakes and picks a speed from the line, the level/aggression/caution knobs, how it handles grip it cannot see), and
  Custom Shaders Patch's AI work (its custom-AI shared-memory interface, the track-script AI setters R2 found, traffic and drift AI mods).
  Official and CSP sources first; forum posts marked as such. No AC launches.
- **R7, other racing-AI projects, ranked by how close their problem is to a T-180 (3D roads, loops, inverted sections, jumps, 800+ km/h):**
  Trackmania's AI drivers (loops, wall rides, jumps; e.g. the learned-driver projects, check names and code), BeamNG's AI (3D roads,
  jumps, recovery), TORCS / Speed Dreams robots (open-source classical racing lines and speed profiles), GT Sophy, rFactor/iRacing AI
  where documented. For each: how it gets a line and a speed, how it handles air time and recovery, what is open-source and its licence,
  and what we could take.

## Amended 14:1x, order and no AC runs while he sleeps (his words 14:13: "what about when you need to test once the scaffolding is built right? Perhaps should wait for the research to be in before building.")
- **Research first:** R4's harness PLAN (no runs), R6 and R7 (the librarian's agents), then the librarian's plan. Nothing is built until
  all of it is in.
- **No AC launches on D while he sleeps.** A guard on D (scratchpad acload/acguard3.ps1, to 23:00) closes any acs.exe not started through
  Content Manager, Steam or the AC launcher. The harness may be BUILT, and checked without AC, before he wakes; its first runs wait for him
  (tonight, on whichever machine he is at), so he can watch the first one start by itself.

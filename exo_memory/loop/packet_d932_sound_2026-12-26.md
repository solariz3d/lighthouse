# Packet D932, node sound: pane O: a car's engine at the click, and the Fumee's voice

LAP: D765 — sound (graph D932)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: Charlie the light poles' shadows (D930), his fountains (D922) finish in the line; Echo the protos in Change car and the Sports-125 (D931); Alpha the trees' bark and leaves (D929), then the wind; Bravo the frames after the hub shows (D926); Oscar the cars' sound at the click and the Fumee's voice (D932), his hub kept through a drive (D914) finishes in the line; Papa the Well and the dam in the Assetto world (D924); Harmonia the timing and the landings

## His words
26 December, 13:55: "also why does fetching sound take so long, it should be almost instant when clicking startup for the cars." 13:57: "also i like the fumee attempt for the sound, but it sounds too much like a vacuum lolll".

## Where it stands
The librarian's map, exo_memory/loop/map_car_sound_at_once_2026-12-26.md, in two parts. In short: the reading is some 50 ms of work, but the sound is asked for in 10 to 33 pieces one after the other, each through the page while the hub loads, and nothing is begun before the click. The Fumee's rush of air grows with its revs, which is what a vacuum cleaner is.

## What must come out
1. **He clicks Start on the car on show and it cranks.** The map's four points say how; the voice is made ready only from what the frame leaves, so the turning car never stops for it. Every car sounds as it does now.
2. **By its commit on the board as soon as it is seen once,** so that it can ride in the next build; the Fumee does not hold it.
3. **The Fumee:** real recordings of electric race cars measured first, then two new voices beside today's on one page of the bench `world/car-voices`: start, rev, lift. He picks by ear.
**Wrong if** he clicks Start on the car on show and waits, once; or the turning car stops while a voice is made ready; or a car sounds another way than before; or he says vacuum again.

READ FIRST: exo_memory/research/webgpu_loading_without_stops_2026-12-23.md, then exo_memory/loop/map_car_sound_at_once_2026-12-26.md.

## How to work
- Code: `C:/consonance-scratch/o-d801-race`: `git switch -c o-d932-sound 7ed2777621fdb6b52ce163accff7175fb23e09b6`. NOT `o-d809-whole`: your D914 runs read that one.
- Yours: `sound/{voice,hand,vorbis,cars,bank-worker,made,start}.js` and `bankPiece` in `world.js`. Bravo is in `outside/desert.js` with the rule for what a frame leaves (b-d926-click 6f8c3907): use it, do not write a second.
- Recordings are listened to and measured, never put in a repository.
- When D914's figures come in, write its hand-back and hand it on, then go on here.

- Runs hidden, muted, BelowNormal, through heavy-run. **His builder or his game open stops nothing: runs go on hidden and at low priority; only a frame-time figure and an install wait for it. First thing to see within 15 minutes.** Look for a timing's hold before a run; reading, writing and small tests never wait. No helpers, no new worktree. Push nothing, put nothing on his machine.
- T-180 is public: no lap ids, room paths or his words in code or commits.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d932-sound-O_2026-12-26.md` in `C:/consonance-scratch/o-d807-stand-rec`, ten lines at most: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; what came of each point; what is weakest; the changelog line. This BASE line only:
    BASE: C:/consonance-scratch/o-d801-race 7ed2777621fdb6b52ce163accff7175fb23e09b6

BASE: C:/consonance-scratch/o-d801-race 7ed2777621fdb6b52ce163accff7175fb23e09b6
SOURCES: exo_memory/loop/map_car_sound_at_once_2026-12-26.md
NEXT: O hand_on exo_memory/handback/p-d932-sound-O_2026-12-26.md when the click cranks at once and the page with the Fumee is ready for him

# Map: the hub's soundscape: cars that start, and real speakers playing his music (librarian, D, 2026-12-23 14:2x)
**HIS, 14:13:** "remember the soundscape idea, sound can come from reving the car you have chosen, starting it up. And then, i had this idea, that when hub is open, it can reroute spotify or user files music in the ub through real speakers being placed down that emit sound that reverberates around the space."
**HIS, 12-22 15:08, whole in** `librarian/2026-12-22.md:189`: a model that makes the sound flow through the world and reverb right, for the cars and for his own music low in the background.

## READ FIRST (added 14:2x after his "we had research": I had missed most of this)
1. His words above; `librarian/2026-12-22.md:184-196`.
2. **How sound travels through a place, researched and built once already, for the Dreamzone game:** `handback/p-d654-audio-C_2026-11-11.md` (rooms and openings instead of traced rays; Steam Audio, Wwise, FMOD, Hitman, Siege compared, :51-58), `handback/p-d656-sound-A_2026-11-11.md` (the echo built and measured), `loop/buildpath_sound_2026-11-13.md` (what came next, and its second reader's corrections at the end), `loop/sound_sources_scout_2026-11-13.md` (sound engines and their licences).
3. **Engine sound, solved in blackbox:** `loop/map_hub_world_all_out_2026-12-22-D.md`, last section; `C:/Users/nname/Desktop/blackbox/ui/audioengine.js`, `fsb5.js`, `eventmap.js`, `make_eventmap.js`. Making the engine sound ourselves failed twice there; playing the car's own bank by the game's own recipe worked, in a browser window like the hub.
4. `research/hub_soundscape_2026-12-23.md` (the web side: which echo, what it costs, capture, engines).
5. `consonance/src-tauri/src/capture_audio.rs`, `listen.rs` (one program's sound taken on Windows).

## What carries over, so it is not worked out again
- **The echo:** an eight-line reverb set from the size and hardness of the room the listener is in (length from volume over absorption), moving smoothly between rooms in about 0.25 s, 0.158 ms of work per 10 ms of sound (D656). Its return had to be levelled, or a long room was also a louder one. It is C++; the hub is a web page, so the method carries and the code is written again.
- **The way sound goes:** rooms joined by openings; a source out of sight is heard from the opening, duller and quieter by the way's length and turns (D654 step 2; planned there, not built). The hub has few rooms: ring, spiral, roof, under the roof, outside.
- **Engines:** the bank already holds starter, idle, turbine spool and fuel pump samples for the car that was tried. Not checked on the others.
- **His ear then:** after the first Dreamzone sound, "the sounds themselves need work" (`loop/buildpath_sound` table, item 90). So recorded sound for anything physical, made sound only for hums.

## What it is: one room for sound, any number of sources
Sources: the chosen car (start, idle, rev, off) at its engine and exhaust; speakers standing in the hub; later wind, water, his own track. Each has a place, gets quieter with distance, is dulled behind concrete, and sends a share to the room's echo. The echo comes from the hub's own shape and changes as you go from the ring to the spiral, the roof and outside.

## The music, three ways in
| | how | state |
|---|---|---|
| his files or a player's folder | the app reads and plays them through the speakers | clean, no one to ask: **first** |
| any program's sound (Spotify, a browser) | Windows hands us that one program's sound (needs build 20348 or later, Microsoft's page) | possible. **The catch:** the program is also heard straight from his headphones, so it must be made silent there while we still get it. Whether the copy is taken before or after a program's mute was NOT settled by a search: one test tells |
| Spotify's own tools | - | their developer policy forbids mixing or overlapping their music with other sound (developer.spotify.com/policy). So not for the app others download, on what I read; not read whole |

## Must do
- **S1** Turn the camera: the car and each speaker stay where they stand. *A recorded pass: level left and right follow the angle.*
- **S2** The echo in the ring, in the spiral and outside are three different ones, and the way between has no step.
- **S3** Start, idle, two revs, off: no click, no gap, the pitch follows the revs. From the player's own installed car, never copied or shipped.
- **S4** Nothing plays until he turns it on; the volume is one slider; it stops when the hub is hidden or a game starts.
- **S5** It costs the picture nothing: under 0.2 ms of the page's time a frame, sound worked out on its own thread.
**Standard way:** the first two blocks above. In a browser: its own sound engine places the sources; the echo either as our eight-line one in a worklet on the sound thread, or worked out ahead per spot, since the hub does not move. Choose by a listening test, not by taste of the builder.
**Wrong if** it sounds like a filter over the music and not like speakers in a hall; or the engine sounds like a loop.

## Order
1. **Silent work, can go now:** which of his T-180s' sound banks read cleanly and which have a starter (read only, labels only); the echo of the hub worked out from its shape; the player for files and the speakers' places. All checked in sound files, **nothing played on his machine.**
2. **One page for his ears:** one car with start and rev, two speakers with one track of the room's own making, walk between them. He listens. If he doesn't like it, stop.
3. ~~The Windows test~~ answered by reading (`research/hub_soundscape_2026-12-23.md`): the copy is taken AFTER a program's own mute, so muting it silences us too. Two ways left: send that program to a spare output, or turn it down to 0.005 and multiply our copy back up; the second leaves it nearly silent if we crash. His own files first; this after his ears say yes.
4. Into the hub, after the speed work: speakers as real objects in the room, the start button, the slider.
**His:** which track of his; whether it may be in the public app (anyone could take the file). Neither stops 1 and 2.
TIER: check it — seen at once: yes; cheap to undo: yes

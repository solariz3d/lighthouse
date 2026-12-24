# The sound goes into the hub: cars first, then music (librarian, D, 2026-12-24 13:50)

**HIS, 13:41:** "fuggg i forgot always think of things last second, but add to the list before assetto testing, the SOUNDSCAPE WORK, sound will be its own thing in assetto, but for the hub world, i want to be able to hear the cars start up, rev them, and then the music idea with the speakers reverbing around the hub, maybe it auto routes spotify if you have it on the hub and on your desktop at once, i had the idea of also uploading some of the songs i have made. but first i just want the sythesized engine sounds and reving, with a infered startup noise from each cars sythenized sound, sound good/"

**What he will get tonight:** he walks up to a car in the hub, starts it, revs it, switches it off; it stands where it stands, and it rings in the hall, on the spiral and on the roof as each of those would.
**Place in the line:** before Assetto. It shares no file with the map work, so it runs beside it, in one pane.

## READ FIRST
1. `loop/map_soundscape_2026-12-23-D.md`, whole: his words, S1 to S5, the order. This file is its step 4, for the cars.
2. `handback/p-d771-sound-B_2026-12-23.md`: **built and green, not on main.** T-180 branch `b-d771-sound` 931152bc: `app/home/world/sound/` (`bank`, `recipe`, `engine`, `echo`, `places`, `sources`), four tests, two tools. Made on 200fe70f, so the hub's shape is held against today's main once.
3. `research/hub_soundscape_2026-12-23.md`; its part 3 for the music.

## Part 1, tonight: the cars
- **What "synthesised" means here:** the engine is played live from the car's own sound bank by the game's own recipe, from the player's installed car. Making it from nothing failed twice in blackbox. Nothing of a car's sound is copied, committed or shipped.
- **The start, worked out from each car's own sound.** B found that no car has a starter or a stop of its own: the start was one sample the turbine plays. He wants one that belongs to the car: a turning-over at the car's own lowest layers, the catch, a flare of revs, down to its idle; the turbine's spool under it where the car has one. The off: revs falling away, then ticking metal. Eight different banks over the 24 cars, so eight to hear apart.
- **The hand:** beside a car one key starts and stops it, one held key or mouse button revs it, further down is more. A small line on the screen says so, in the hub's own way of saying it (walking already has "take a car").
- **One car runs at a time at full detail;** a second one started is allowed to idle. All go quiet when the hub is hidden or a game starts.
- S1 to S5 hold: it costs the picture under 0.2 ms, the sums run on the sound's own thread. Silent till he starts a car. One volume in Settings, and it starts low.
- Every car of his show, not only car 1: B put only the first through the engine. A car whose bank does not read stays silent and says so in the log.
- **Nothing is played on his machine while he is away.** Checked in sound files and pictures of the levels; his ear is the judge. B's page for his ears stands ready: `C:/consonance-scratch/b-d771-out/ears/index.html`.
- New cars are coming from their maker. The bank is read when the hub runs, so new sounds come in by themselves; a changed layout must fail quietly, for that car alone.

## Part 2, after it: music through speakers. Built if there is time before Assetto, else next
- **His own files first:** a folder he points at in Settings; the speakers are real things standing in the hub; the music dips a little under the revs. His songs live in his folder. **Whether any goes into the public app is his word:** anyone could take the file out of it.
- **Spotify, "auto routes":** possible for one program's sound, found by reading, not tried: our copy goes silent if the program is muted. So it is sent to an unused output, or turned nearly off and our copy turned up; the second leaves his Spotify almost silent if we crash. Spotify's policy forbids mixing its music with other sound for apps that use its tools; whether it reaches ours is not stated. **So: a switch, off at first, tried with him there. Nothing touches his Spotify or his sound devices tonight.**

TIER: check it — seen at once: yes; cheap to undo: yes
Bench: none on the shelf for sound; B's `measure.js` and `tools/hub-sound-page.cjs` do it. If they are needed for a second purpose, they become one.

**Wrong if** the engine sounds like a loop; or two different cars start with the same noise; or a car keeps running after he has left the hub.

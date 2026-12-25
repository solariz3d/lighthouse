# Handoff, D to L, 2026-12-24 (written 23:1x D by the librarian; the last section is Harmonia's, after the push)

## Start here
1. Pull lighthouse main, then `node consonance/tools/handoff-check.js --fast`.
2. Do "L must apply", in order, each ticked with what you saw, before new work.
3. Read `librarian/2026-12-24.desktop.md` from "18:00" on. No lap is open on D: D794 to D813 are landed or closed.

## What D did today
- **T-180 main is `29eb311e`, installed on D 22:43.** In it since L's 30cfb94f: the Ring's light, the banked race circuit, the drift track with the Hall and the Spire, his three new roads in the north-east and the way over the river, eleven or so new places along the roads, the cars' sound and the music, the canyon closed, two speed passes, and **Build in the desert**: he draws a track in the hub's world. The changelog's Unreleased part has each.
- **Speed, by the hand-backs:** the hub's camera 4.0 ms, the gate 2.7 on a line of 2.7, the drive 3.5. Every place stands after about 105 s (D811), 91 s in D812's own walk.
- **The size for Assetto** (D813): over our guess, mostly the places. Nothing has been run in the game.
- **The T-180 cars are v0.13.0 and CSP is 0.3.1 on D,** by the librarian at his word. The game has not been started on them yet.

## L must apply
1. **The track builder:** the exe D built, from the private bundle in the last section; do not build the same commit again. Hub closed, the present exe kept beside it, install, hash read back.
2. **The cars and CSP:** `loop/plan_t180_cars_013_and_csp_2026-12-24-D.md`, HIS 22:33: "we need to replace all t-180s with the update". Newest release first: v0.13.1 may be out, with a mend for CSP 0.2.11. Look at what L has before anything goes: its own skins and `_active` cars, and its free space. Back up, compare hashes, then remove. No Assetto or Content Manager open; tell him before the game opens.
3. **The private bundle:** seat memories changed on D today, by the way of last night's handoff, point 4.
4. The hooks and the core come with the pull and the launch.

## Work for L tonight (the chair there splits it)
- **FIRST, his word of 23:08: speed.** "It needs even more speed passes on the laptop during work tonight. like a shit ton". He opened tonight's build: the car on its table lags while the places load, and after it the camera has a slow pulse. The app wrote it down. `loop/map_speed_night_2026-12-24-D.md`, whole, before any split.
- **Then the cars' sound: broken on the new cars, every one.** HIS, 23:10: "i walk up and it says, the car has no sound that can be read, every car". checked 23:12, the hub's own reader over all: v0.12 banks are PCM16, all 18 of v0.13 are VORBIS (72 MB → 7 MB), and `sound/bank.js:79` and `voice.js:79` take PCM16 only. The recipes still read: an engine is found in every one. The mend is a Vorbis decoder for FMOD's banks, off the page's thread; look up first how those banks leave out the Vorbis setup header, and ask before a new dependency. Test on a bank of each kind. **L shows it as soon as its cars are v0.13**; do the swap first. The librarian did the swap on D without trying the hub's sound on the new cars.
- **For the speed work, a bench setting that is not in main:** branch `c-d807-card-rec` (4ac112105), `world/frame-times`, `flags` and `flags-only`: two ways of doing one thing timed frame by frame in one opening. Found on D only at 23:25; read it and join it before the first timing.
- **HIS YES, 23:20:** "it sounds sick put it in not the music tho, leave the music for me to do". So the cars' sound goes into the next build, beside the speed work, on a seat of its own. **The music is his:** no seat picks, makes or ships a song; the speakers and their folder setting stay as they are, silent until he chooses.
- **With that mend, one piece: each car's start is its own.** He heard the page: "these sound rlly good already, but i want each car to sound like itself". `loop/map_each_car_its_own_start_2026-12-24-D.md`.
- **Two faults he saw flying the hub, causes found, and a sweep for more like them:** street lamps in the sky (one line in `roadside/glow.js`), and the town road's broken joint. `loop/map_hub_faults_2026-12-24-D.md`.
- **Beside it, no machine needed:** the desert's own sound, a day track and a night track, and a place for the proto cars (that one waits for his yes): `loop/map_protos_and_ambience_2026-12-24-D.md`.
- **Then: the builder checks with the old car.** `src/validate/limits.js:49` has 200 N per m/s and 850 kg; the source of v0.13.0 has -150 (`Source/base/data/script.lua:497`), no drop with drift angle, and a new stall when the car is pressed low (:492). Torque, turbine and speed changed too. Read all of it from the source at tag v0.13.0, then name which limits rest on the old car. Prove it: a wrong limit passes a loop the car falls off. The limits proven by his own driven laps are the old car's too, and need his laps on the new one.
- **The solar tower and its mirrors are gone for about 5 s** when the real place takes over from the stand-in (`handback/p-d812-whole-E_2026-12-24.md`, "Weakest"). Small: keep the stand-in until the real one shows.
- **W and Shift fly, told only under "?"** in Build in the desert. One line of words.

## Open
- The gate has no room left: anything new near it needs a reading first.
- The second drive on the main road, one bad pair (4.6 → 8.9 ms) in D809, never read again. D only, 12 minutes of holds.
- The Assetto run, step 2: D only, on an evening he is away. `loop/map_first_assetto_test_2026-12-24.md`, "Added 22:20".
- D's C: is at 60 GB free, which is the limit: a clean-up before the next heavy day there.

## His to answer
- His first look at the hub is in the speed map. Build in the desert: nothing said yet.
- The proto cars in the drift paddock: yes or no.
- His ear: heard 23:19, "rlly goodf" (the engines). Not said: the turbine's level, the ticks, the speakers. The music is his to do (23:20).
- His 47 old skins: which to try on the new cars.
- The push and delete guard: his yes, then one command on each machine. The app's quieter loop waits for his restart.

## Left on D, on purpose
- `p-d813-size` 248bf7b5, the writer for the game: on D only, not pushed.
- `Z:/ac_backup_2026-12-24`: the old cars and CSP 0.2.11.

## At the close (Harmonia, after the push)
Written 23:06 D. Everything below was uploaded, downloaded again on D, and its sums agreed.

**The private release:** `d-to-l-private-2026-12-24` on solariz3d/t180-ai-driver (read as PRIVATE before and after the upload).
`gh release download d-to-l-private-2026-12-24 -R solariz3d/t180-ai-driver`, then `sha256sum -c` on each `.sha256` file.

| file | bytes | sha256 |
|---|---|---|
| `t180-track-builder-29eb311e-setup.exe` | 88,351,549 | 4bef3289c76beaad4b9ab94d15db8ecddd73396de9715a8e86b328827bf06652 |
| `t180-track-builder-29eb311e.exe` | 96,769,536 | 9785bf566be8f5be9fba5c18f26ea15c3d3bbc0ef130c9be91e2588bdca911f3 |
| `d-to-l-private-2026-12-24.zip` (seat memories) | 6,151 | ba704a3dacece32c99aefb7a3961e945a069a8fa5fe0c076801a01f76a297163 |

The two sums of the program are also in `t180-29eb311e.sha256`, the zip's in `d-to-l-private-2026-12-24.zip.sha256`.

**1. The track builder on L.** Do not build it. Pull T-180 main, close the builder and the hub, then in the T-180 checkout:
`powershell -NoProfile -ExecutionPolicy Bypass -File scripts/install-local.ps1 -Tag d812-29eb311e -Installer <setup> -Built <exe>`
It keeps the present exe beside the new one as `.before-d812-29eb311e` and must end with exit code 0. The installed file then reads
728f9f9a09be538f87be6e86971d3145a172001e1388d93686fdd8d34a3061c2, as it does on D (the installer changes three bytes of the built one).
It was built from 7bec1094; main's 29eb311e differs from that by one test file.

**2. The seat memories.** Only three changed on D today, by content; the rest of L's zip of last night stands on D unchanged.
- P's seat (`sibling-07b8a48f`): `map-lines-before-hand-on.md`.
- The Third Place: `signal-is-where-it-started.md` and `his-own-writing-gets-company-not-marking.md`.

Copy each into that seat's `memory` folder on L and add its line from `INDEX_LINES.txt` to the seat's `MEMORY.md`; look first whether L has its own newer one.
The seat `sibling-46981c3e` of L's zip has no folder on D, so its three memories were not put in here. Nothing is lost: L has them.

**3. On GitHub.** T-180 main: 29eb311e78e932896adb75129501f3371a749ef2. Lighthouse main: the commit that carries this section, on top of c15ca7cec, or a later one.
A second small push may follow it tonight, with the keeper's answers and Harmonia's record: pull again if `git log` does not show them.

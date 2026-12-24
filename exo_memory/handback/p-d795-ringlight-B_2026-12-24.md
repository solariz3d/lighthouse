VERDICT: GREEN. The landing waits for his yes: the branch puts the Ring up
BRIEF: held, two notes. The concept's pictures are on D after all: `gh release download l-to-d-private-2026-12-23 -p 'ring_redrawn*'` (they show real cars, so scratch only). And `world/frame-times` had no place at the Ring, so I added `drive` to it, one line in `cost.js`.

**Code:** `b-d795-ringlight` 4e1f5aecb36da9d55980ad49f2972b269052437f, three commits on 30cfb94f, not pushed. **For his look:** `C:/consonance-scratch/b-d795-out/pair/pair.jpg`: concept beside built, drive, loop and night, then before beside now.

- The bench is at the game's exposure; the road's dark is seen and right by day and night; palm shadows are whole fronds; the marble has the sun's line; the water falls as round drops. The night is as he picked it.
- The new light costs **+0.13 and +0.06 ms** a frame at the drive (limit 0.3). The drive is at 3.8 ms with no Ring at all, so 2.8 is not met there today.
- **Weakest:** by day the concept is still darker, warmer and its cliffs deeper orange; that is the world's light, not the Ring's.

## Row by row

1. **The bench tells the truth.** `map-stills/run.js`: outdoor daylight at the game's own exposure (af46cba68, its own commit). Older passes of outdoor day are a stop darker, so laid beside new ones they will look dark.
2. **The road's dark: seen, right.** checked: `b-d795-out/one/side_ring-close.jpg`, `one/night_ring-drive.jpg` → a dark strip at the walls' foot by day, the lamps' pools untouched by night. Taken over as files, not history; main's roads, stones and land stand.
3. **The missing part.**
   - Palm shadows: whole fronds, from a picture of the drive's own, 5 cm to a dot (was 26). The walls now shade kerb and tar too. A dot reads one shadow picture, not two. Memory: one picture more, 20 MB (inferred: 2048 x 2048 x 5 bytes).
   - Marble: the sun's line on the round edges, seen best down the loop's right leg. It is modest.
   - Water: each drop is round with a lit and a dark side, dense at the crest, breaking as it falls. The loop's inside is darker by day, its long smears broken up.
   - Night: the water keeps its old fineness. My first heavier water made white flakes of it by night; seen and mended.
4. **Its frame, by day at the drive** (21 June 17:20, 1600 x 900, grey boxes for cars; `frame-times --beside checkout --beside-places drive --frames 240`; all in `_evidence/times.txt`):
   - The new light, finished state, against the Ring before it (5f206a44's Ring on main): **+0.13 ms, and +0.06 the other way round**; on the card 0.15 to 0.17. Under the 0.3. Its own spells: 0.11 and 0.26.
   - The whole Ring against main without it: +0.39 and +0.20, both on earlier water; not repeated on the last.
   - **The drive is at 3.8 ms without any Ring and about 4.0 with it, so 360 Hz (2.8) is not met there today, and the Ring is not why.**
   - Earlier states of this morning: 0.20, 0.34, 0.20, 0.19. One run (time6) is no figure: the machine moved 0.71 by itself.
5. **Concept beside built: weakest, by my eye.** By day the concept can still be told from ours: its cliffs are deeper orange and its whole picture darker and warmer. That is the world's haze and light, outside this packet, and he likes the canyon. Ring for Ring we are close; its falling water is still denser than ours. The wrong-if is his to judge.

## Checked, corrected, left
**Checked:** `node --test app/test/roadside-ring.test.js app/test/roadside-meet.test.js` → 33 of 33; the bench's lanes and sheet tests 40 of 40. No other suite run. The loop's cars in the pictures are our stand-ins; his real ones were not seen here. `skins.js`, `kit/shadow.js` and `desert.js` serve the whole world: with the Ring up they change only what stands near it (inferred from the code; no other place photographed).

**My corrections.** I laid the script's 0.3 ms on the shadow settings being sent for every draw, and changed that; the script's share stayed at 0.30 in the next run, so the cause is not named. The change is kept, being what was timed. A comment put inside a line cut the jets' code and the Ring was gone from one run; the tests do not build that material. I told the board "the last timing" twice too early.

**READ FIRST, opened:** both L handoffs (the Ring's and D's parts), `map_l405_worlds_light` whole, `p-l405-ringlight-B` whole, the look note's Ring parts. Not opened: the two research files (`hub_lighting_two_modes`, `fountains_drives_and_dams`).

**For CHANGELOG, Changed:** The Ring before the hub stands in real light by day: palms, walls and cars throw their shadows on the drive and the stone, it is darker where things meet, and the water falls as drops with a bright and a dark side. Up close it had looked flat.
**Line in `map/B.md`:** added.
**On disk:** the two worktrees; `b-d795-out` (pictures, timings). Removed: the two timing checkouts. Nothing of mine runs.

## MAP.md lines for Harmonia

- `app/home/world/roadside/ring/cars.js`: puts the three cars in the loop, in marble, from the player's own installed cars; a place is empty until its car is cut.
- `app/home/world/roadside/ring/cars_cut.js`: cuts a car for stone: drops what is not the standing car or cannot be seen, then most of its triangles. Pure, so a worker or a test runs it.
- `app/home/world/roadside/ring/cars_find.js`: which of the player's cars stand in the loop, looked for by folder and by shown name. Pure.
- `app/home/world/roadside/ring/cars_plain.js`: our own plain car, for a place whose car is not installed or cannot be cut. Pure.
- `app/home/world/roadside/ring/cars_worker.js`: runs `cars_cut.js` off the page's thread.
- `app/home/world/roadside/ring/meet.js`: the soft dark where things meet: how much sky each point of the stone, the water and the road sees.
- `app/home/world/roadside/ring/round.js`: what the Ring's water and polish mirror: the canyon's outline and the hedge along the pools.
- `app/test/roadside-meet.test.js`: that soft dark, read off the shapes themselves.
- `app/home/world/roadside/ring/index.js` (changed): holds three shadow pictures (loop, drive, planting); a point reads the finest that covers it.
- `app/home/world/kit/shadow.js` (changed): `at(P, N, other)` reads `other` where the picture ends; `back`, m, lets tall things further toward the sun throw into it.

**Second hand-on, 11:40:** only this section changed; the code is still 4e1f5aec, nothing built or run. The librarian saw the marble's veins running over the cars' paint: not mended here, a small piece owed before the Ring installs.

BASE: C:/consonance-scratch/b-d795-ringlight 30cfb94fcfc3946b95042a715f4bea98ed0dc7c0
BASE: C:/consonance-scratch/b-d795-ringlight-rec e748440a05bb849daf0cc0b7a62f12852ea9aa54
NEXT: Harmonia land b-d795-ringlight 4e1f5aec on T-180 main when he has said yes to the pair

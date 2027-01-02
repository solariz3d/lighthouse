# The protos' hall, bigger, with the S-125 in its middle and speakers (librarian, D, 2027-01-02 01:1x). HUB

**What he will see:** he walks over the bridge into a wider, higher hall; the S-125 stands on a lit stage in the middle under open sky, the protos round it, and the song from the hub plays on in there.

**HIS, 00:54:** "No i hate the roof, the roof is for parking for human drivers. Maybe in the middle of the protos? AND give the proto hall a rework perhaps making it a little bigger"
**HIS, 01:07:** "speakers in there too?"
**HIS GO, 01:07,** after the pictures, the plan in four lines and my "keep the style": "looks good to me tho". Read as: as shown, same style, build it.
**HIS, 01-01 23:54, why it matters:** "make it more grand since a lot of people in the community really love the car, it is turbineless and people run hotlaps with it competitevly"

TIER: check it — seen at once: yes; cheap to undo: yes

## READ FIRST
1. The pictures he said yes to: `Z:/consonance/lib-sportsman/page2` (door, close, above; day and night).
2. The mock-up as a diff on T-180 8644e941: `Z:/consonance/lib-sportsman/mock.diff`. Sizes may be taken from it; `mock_stage.js` and its lines in `world.js` and `solar_carpark.js` are never landed.
3. `research/showroom_solarpunk_brutalism_2026-12-13.md` (the style), `research/hub_soundscape_2026-12-23.md` (speakers in a concrete hall).
4. Real ones before drawing: photographs of a car on a round stage under an open roof, and of a hung light ring (`BUILDING.md` item 13).

## What was shown
- Hall 58 m across for 50 (64 was tried: empty with three protos). Roof 5.5 m for 4.6 at the pillars, opening 21.8 m for 15.8, 21 pillar shares for 18, protos 15.2 m out for 12.6.
- Stage of two rounds, 11.8 m and 9 m across, its top 1 m up; a line of warm light in each; the car's name in the upper step's face; one light ring 11.2 m across, hung in the opening.
- Plain cream in the picture: I told him the build gets proper stone and lighting.
- Speakers, told him in words: four of the hub's own, between the pillars behind the protos, facing the stage; same song, same clock; M and N work there; the dip under a revving engine stays; less echo than in the hub.
- The podium under the ramp goes, its START HERE sign with it.

## Pieces, by what each touches
1. **The hall:** `app/home/world/areas/protos/plan.js`, `index.js`. Sizes stand as bare numbers in several lines of `index.js`; the diff names each. Also ask `protosPlan`: `outside/desert.js:415` (the ground cleared), `roadside/ring/jets.js`, `world.js:768`.
2. **The stage and the car's place:** today `hub/novice.js`, `hub/novice_plan.js`; `noviceSpot` is asked by `world.js:756`, `areas/protos/flight.js:54` and `themes/solar_carpark.js:155`. The camera's way to the car changes from the spiral to the hall, and it must turn round the stage under the light ring. On foot: the stage is solid, and one can stand by the car. Revving works there (lib-rev-all).
3. **Speakers:** `hub/speakers_plan.js` (`speakerSpots` knows only the hub's wall), `hub/speakers.js`, `sound/speakers.js`, `sound/music.js`, `walk/feet.js`.
Seams: 1 gives 2 and 3 the hall's numbers. 2 touches `flight.js`, which 1 does not.
Base: `lib-rev-all` 8644e941 or public main once it is in; it edits the same cars.

## Found on the way, for the same build
- The hub with his real cars gave 359 to 1,882 graphics faults a run on the bench, unchanged 8644e941 included: "Index range does not fit in index buffer". The last run gave 2, when the practice cars in the game's folder had changed. Cause not known.
- `loop/piece_monument_contact_shade_2027-01-01.md` waits for the next hub build too.
- The ring's size, and with it the hall's place, changes with the number of cars in the game's folder: cameras worked out for 14 cars missed the hall when there were 15.

## Benches
`map-stills` with `--installed` (real cars), `clean-joints`, `drive-through`; sound by ear is his.
Tests that touch it: `protos-flight`, `world-protocars`, `hub-sound-music`, `hub-walk*`, `home-controller`, `home-content`.
Absent: any picture of how the stage reads with nine protos; any measure of its cost in frames. Hub floor: above 360 frames (`loop/goal_frame_rates.md`).
Its Assetto half (the map has the hall too) is owed by name after his eyes on the hub.

**Wrong if** the camera's way to the S-125 passes through a pillar or the light ring, or the hall with three protos still looks empty to him.
The split and the time are the chair's: D1015 is open and is not stopped for this.

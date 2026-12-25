# The desert floor, different in each place (for D; nothing begun)

**HIS, 07:12:** "we should steal texture ideas from real sattelite shots to make our own texture on top of the desert floor that varies per location"

**HIS, 07:17, on the page:** "i like those different textures, but they should blend well without looking like a stark contrast between zones"

So: all in one family of colour, each place leaning its own way; the change spread over hundreds of metres, ragged and following washes and slopes, never a ring round a place. The grey badlands and the white lake are pulled toward our sand. The first picture for him is a crossing between two grounds, not one ground alone.

**What he will see:** each floor has a ground of its own, from the air and from the seat, where today one pale sand covers nearly all of them.

## Looked at
- Ours from high up, noon: one even sand from the hub to the far walls (`C:/consonance-scratch/e-l406-out/load/six-hub/noon_high.jpg`).
- Twelve real floors, 1,200 m across, 1.2 m a pixel: `node loop/handoff_lighthouse_2026-12-25-L_files/floor_get.cjs 1200` (writes beside itself: copy it to scratch first). Ten are on his private page.
- What the real ones have and ours not: a colour of their own; thin branching washes; bushes as dots; streaks along the wind; bare rock with sand in its joints.
- The pictures are NAIP, credited by the service to USGS, USDA, The National Map. The USGS download collection is listed as public domain (a search result; the record itself not opened). State pictures (Hexagon, Google) are licensed: not those.

## My first guess at the places (his to move)
Hub red flats · town dotted scrub · airfield dry lake · big solar farm wind streaks · race track scoured stone · drift grey badlands · power plant painted hills · rim tops cracked pale rock · cliffs' feet soft folds · dunes nowhere yet.

## The usual way
A large, soft colour map over the whole land, and small repeating patterns up close, the map deciding which: O3DE's macro material (https://docs.o3de.org/docs/user-guide/components/reference/terrain/terrain-macro-material/) and BeamNG's base, macro and detail (https://documentation.beamng.com/modding/levels/level_creation/section2/), which warns to keep the large map low in contrast. Both from search results, pages not opened.

## In our code (c-l406-east, off f295b6dd)
- The sand's colour is two fixed tones mixed by drift noise: `app/home/world/outside/landskin.js:77`. Pale and moist come from `cover`, a value a point (`landskin.js:80`).
- The land is 15,360 m wide (`outside/land.js:34`): one 2048 map is 7.5 m a pixel, right for colour and washes, too coarse for bushes.
- Whatever else draws the sand must change with it or a line shows: `areas/solarfarm/ground.js`, `areas/pendulum`, `areas/grandstand/rock.js`, `areas/circuit_needle`, `roadside/skins.js`, `outside/beyond.js`, `hub/shell.js`.
- Draw our own; no photograph goes in as it is: roads, houses and shadows are baked into them.

## First step
One place beside its real picture, shown to him, before the other nine. The airfield's dry lake is the simplest. Measure the frame on L with it: the ground fills most of the screen.

**Wrong if** he flies over and cannot tell two places apart by their ground; or he can point to where one ground ends; or the hub's frame time rises on the laptop.

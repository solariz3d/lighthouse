# The world between the places (librarian, 2026-12-24 13:25)

**HIS, 13:19:** "but see after all the extra map additions, i want even more fleshed out world in between all the areas we made, it should still be a desert, but make the whole world where the road networks traverse and all around them feel like a real world with small and large set pieces all around with more world props. you have a mega wicked base to work off of to make your own little world as neat as you want! but be wary of the second performance pass that needs to then happen once we add even more to the world, and if it gets chunkier, we need to post pone testing it in assetto until we get it smooth again, then once if we are done everything, then we start the assetto export problem, work till 11pm i might be up before then. Build confidently, and you will see how fast you can build without your over reliance on tests, research into assetto before doing it when the time comes as well to see what we can learn about it to opimize the map within it. any questions before i gho"

**What he will see:** he takes any road and there is always something ahead worth driving to, and small signs of people on the way there; and the hub runs as well as before it.

## The day's order, till 23:00
1. D798, the speed. Installed.
2. D799, the drift track and the new roads on top. Installed.
3. **This: the world between.** Pieces are written now by whoever is free, on their own branch; they go in after D799's bake.
4. **The second speed pass,** over the whole map with this in it. Same timing places as D798's `again`, plus one drive along each stretch below.
5. **The gate to Assetto: the hub is no slower than after D798.** While it is, Assetto waits, tonight or longer. No haggling with that line.
6. Assetto: **the research comes first** (what others learnt making big open maps run in it), added to `research/world_into_assetto_2026-12-23.md`; then `map_first_assetto_test_2026-12-24.md` as it stands.
Work runs till 23:00; nobody closes early. The last install is done by about 22:30, so that what he opens is whole.

**His free hand:** "as neat as you want". This goes in and is installed without waiting for his look. So do the dam's power station, the power lines and the roadside shadows of the earlier change. The chair and the librarian look at each piece's picture.

## What makes it one world and not scattered props (mine; the builders may better it)
Three threads run through all of it, so a thing on one road answers a thing on another:
- **The painter.** The wall at VISITORS is what he loves most (06:28, "I love this painting mural"). The same hand painted elsewhere: a water tank, a barn's side, a dead lorry's box, the back of the cinema's screen, a rock under the bridge. Each a picture of its own. The last one, far out, is unfinished, with the ladder and the tins still there.
- **The old race.** Long before the hub, people raced across this desert. A stretch of old banked road half under sand, a leaning finish arch, a timing hut on the dry lake, faded numbers on a rock. Never explained on a sign.
- **The mine and its railway.** It is why the town is there: a headframe on a slope, a narrow line down to the town, a timber trestle over a dry wash, a little train that stopped one day and stayed.

## The stretches: one large piece each, small things round it, then quiet
| stretch | the large piece | small things near it |
|---|---|---|
| west rim, hub to the west climb | the old race's banked bend, half buried | marker posts, tyres, a tin shelter, faded numbers |
| south loop, to the race circuit's gates | a drive-in cinema; its screen lit at night | speaker posts, a snack hut, a few parked cars, a caravan |
| the narrow way, by the crash site and VISITORS | a field of listening dishes, all turned one way | a watcher's camp: chairs, telescope, caravan, hand-made signs |
| to the airfield in the hidden canyon | a yard of retired aircraft in rows | engines on stands, a cut-open fuselage lived in, a wind sock |
| the town's road north | the mine, the trestle and the stopped train | ore carts, a miners' cemetery on a rise, a water tank with a painting |
| east link and the climb by the solar farm | an old panel graveyard grown into a garden | a shade house, a wind pump, beehives, a workshop |
| mountain road and the river road | a cable ferry and a landing on the river below | rowing boats, a fishing dock, old marks cut in the rock |
| spur, north, northfoot | a natural arch with a hidden pool and palms | a hikers' camp, stone piles, a fire ring |
| the drift track's side | a breaker's yard that feeds the drifters | stacked cars, a crane, tyres by the hundred, a fence of doors |
| open sand between all of them | nothing large, on purpose | fences, a lone letter box, a dead tree with shoes, wheel tracks, a sofa facing the sunset |

- **Still a desert.** On 12-23 he said the map looked too packed (`plans_all_2026-12-24.md`, "Solarpunk buildings in the landscape"). One large piece in sight at a time, quiet between them, the hub and the great rock always the strongest thing in the view. When in doubt, leave it out.
- Things stand in groups that say what someone did there, never sprinkled evenly.
- **By night** each stretch has one light that draws the eye, and not ten.
- Read at speed: large shapes from far, detail only where a car can stop. Each large piece has a place to pull in and park, wide enough for a T-180.
- Real makers' names, real people and real brands: none. No car, aircraft or picture taken from another author.

## Build it light the first time
- **A few masters, many copies:** one owner makes the shared kit first (`loop/map_few_masters_many_copies_2026-12-23-L.md`): fence, post, barrel, tyre, crate, plank, tin sheet, pole and wire, caravan, dead car, lorry, tent, sign blank. Everybody builds from it. The surfaces are the kit's own; a new one needs a reason.
- **Each stretch is one area** by `areas/index.js`'s contract: near, far and swap, `breathe` about every 1 ms, still things frozen. From afar the whole stretch is one light shape; the small things are not drawn there at all. Its paintings share one sheet.
- **It stands on the land as it is** (`land.floorAt`): no second bake. A place that needs level ground says so before D799's one bake, or picks other ground.
- Nothing stands on a road, on a road still to come, in a run-off, on the race or drift track's sight lines, or in the clear ground round the hub.
- Hand-back, one line each: triangles near and far, draws, memory, one picture by day and one by night.

## How it is built
- **By confidence.** One pane a group of stretches, up to six helpers, one look, hand on. **No test is written for a prop.** A bug that is seen gets mended. The touched tests run once, at Harmonia's landing; the scan before the push stays.
- Bench for pictures: `world/map-stills`. For before beside after: `pictures/side-by-side`. For placing and heights: `world/land-from-above`, once C has it. For time and memory: `world/frame-times`.
- A stretch that is not ready stays out by name and holds nobody.
- Split: the chair's.

## His PC while he is away (for every lap of the day, Assetto too)
HIS, 13:30: "pplease dont blow up my pc while i sleep"
- **Before each heavy run and every 10 minutes in a long one, whoever holds the slot reads:** card and processor temperature where they can be read, free memory, free space on C:.
- **Stop the run, let it cool, say so on the board:** card at 80 C or more for a minute; under 12 GB of memory free; under 60 GB free on C:. These lines are the librarian's guesses, set low on purpose.
- Never more than the lock's two heavy slots, whatever the number of helpers. Never two open hubs beside a build: one hub took 10.7 GB today.
- A frame rate with no cap only for the length of a timing run; every other open hub is capped at 60.
- No change to fans, clocks, voltages, drivers, power settings or the BIOS. No restart of the PC. Nothing new installed but the T-180 builds.
- After each run its browsers are closed: only our own, found by their own process ids.
- At 23:00: no run going, no browser of ours left open, slots free.

## READ FIRST
1. His words above, and 06:28 and 06:40 in `loop/note_l405_his_look_2026-12-24.md`.
2. `research/hub_like_butter_2026-12-24.md`; `loop/map_few_masters_many_copies_2026-12-23-L.md`.
3. `app/home/world/areas/index.js`, its head (the contract), and `areas/stops/visitors.js`: the piece he loved.
4. `research/world_areas_refs_2026-12-22.md`, `loop/map_l405_stops_filled_2026-12-24.md`.

**Wrong if** he drives five minutes and nothing makes him slow down; or it feels like a theme park and not a desert; or the hub is slower with it in and Assetto was opened all the same.

## Added 15:05 (the librarian, from A's kit): two limits every stretch shares
The kit is built (`handback/p-d801-kit-A_2026-12-24.md`, "For O, E, C, P"). I looked at its pictures by day and by night: good, and the paintings are one hand.
- **Pictures:** the hub's files stand at 87.52 of 90.00 MB (A's figure). So 2.48 MB is left for all the stretches together. A stretch wears the kit's surfaces and the painter's sheet and brings no picture of its own. One that cannot do without says its size on the board first. The 90 stays.
- **Shadow pictures:** about 20 MB on the card at 2048 for one stretch, a quarter of that at 1024 (A's figures). Use 1024 unless the stretch is too wide for it, and say so in the hand-back.
- The lit tent was turned down after the last pictures and not looked at again: the first stretch that uses it at night looks.

## Added 13:50 (his, 13:41): the sound comes before Assetto
`loop/map_sound_into_the_hub_2026-12-24.md`: cars that start and rev, in the hub tonight; music through speakers after it. Beside the map work, in one pane. Assetto stays last.

## Added 13:58 (his, 13:43): last of all, he draws in the world
`loop/map_draw_in_the_world_2026-12-24.md`: the whole world in the track builder. After Assetto, or ahead of it if Assetto is held back.

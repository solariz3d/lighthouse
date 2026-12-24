# Map: the roadside stops, filled out (librarian, L, 2026-12-24 03:58)

**What he will see:** at each stop one thing worth the drive there, and enough small things round it that it looks lived in, by day and by night.

**HIS, 03:51** (typed to the Third Place, meant for this seat; `third_place/2026-12-24.laptop.md`, "03:47 to 03:54 (L)"): "I love the designs for the gas stations, good themes as a foundation to flesh out more, add more intricacies that help carry the theme, maybe even a set piece or multiple that go around it. to make the world around them feel more full"
**HIS, 03:57** (here): "wait imagine, a ufo alien themed gasbar"

## READ FIRST
1. His two lines above. The eight pictures he answered: `C:/consonance-scratch/lib-l405-stops-out/one/`. The second round, by day and by night: `two/` beside it; the neon has been turned down since, so its colours show.
2. `loop/buildplan_places_2026-12-23.md:45-64`: the stations and the motel, their age, their small things, with sources. `:90`: what keeps one kit from showing.
3. The code, on branch `lib-l405-fill` ec3f6bfe94710d4f5f5754ad0df9d6487a9f3d7a (both rounds of the four stops, and the hook): `app/home/world/areas/stops/parts.js:1-9` (how things are put down), `things.js` (pumps, benches, a lorry), `index.js` (its head says what `more` may return).

## The pieces: one file each, none touches another's
Each writes only its own `app/home/world/areas/stops/<name>_more.js` (an empty one stands there) in its own worktree from `lib-l405-fill`. The buildings' own files (`west.js` and so on), `parts.js` and `things.js` are finished and stay as they are; a thing a piece needs goes in its own file. `index.js` is the UFO piece's. The designs are this seat's; a better idea in the same theme wins.

| | file | the thing worth the drive | what fills the ground round it |
|---|---|---|---|
| 1 | `west_more.js`, LONG HAUL, the 1970s truck stop | **a giant trucker, 7 m, holding up a wheel,** by the road; and **a lorry wash** one can drive through, striped brushes, wet floor | four or five rigs parked for the night with their marker lights on, a price board, a radio mast with a red light, a phone box, drums, pallets, a caravan selling food |
| 2 | `town_more.js`, LAST GAS, 1930 | **an air mail beacon:** the yellow concrete arrow on the desert floor and its steel tower with a turning light; **an old biplane** tied down beside it, a windsock | a 1930s pickup with its bonnet up, two tiny cabins for travellers, oil bottles in a rack, hand-painted boards along the way in, a washing line, the wind pump turning |
| 3 | `east_more.js`, HALO, streamlined | **a run of glowing rings one drives through** (the car wash); **a round drive-in counter** under a saucer roof with stalls about it | two finned cars, a star of steel spikes on a pole, cactus beds with lit edges, a row of oil cans, a photo booth, low lights along the lanes |
| 4 | `motel_more.js`, SUNDIAL | **a sundial 10 m high in the bare court, that tells the right time** | a pool slide and board, string lights, a fire ring with chairs, an ice machine and a drinks machine, a station wagon with bags on its roof, a cactus garden, a small golf course |
| 5 | **the UFO gas bar.** This seat builds it, a new file | VISITORS: the saucer is the roof over the pumps, a cow turns in its beam; on the narrow way, before the cave with the crashed craft | |

## Checked, for the builders
- **The sundial is true, not painted.** The hub's sun runs on the PC's clock, the clock's hour taken as the sun's hour, at 45 degrees north; north is +z, west +x (`app/home/world/themes/daylight.js:3-14`). So the edge that throws the shadow leans 45 degrees up toward +z, and the line for hour h lies atan(sin 45 x tan(15 x (h - 12))) degrees from north, west in the morning, east after noon. On 21 December the noon sun stands 21.6 degrees up, so the shadow is long: let the lines run out over the court, flat, to be driven over. The motel's frame is turned (heading 118): use `toLocal` in `areas/plan.js`.
- **Lamps:** a stop can hold 12 (`kit/shadow.js:46`). LONG HAUL and SUNDIAL have 12 now, HALO 11, LAST GAS 6. Past that, use what shines (`SHINES` in `parts.js:79`), which costs no lamp.
- **Triangles now:** 39, 28, 22 and 74 thousand (counted at ec3f6bf). Everything of one surface is one draw, so more shapes in the same surfaces cost no draw.
- **Past the court** the sand is not level: `ground(x, z)` gives its height. Keep within some 75 m of the stop's middle, since the shadow map spreads over all of it. Both ways in, and the lanes round the pumps, stay free for a T-180.
- **The roads will be laid anew** (his, 03:47). A stop moves whole, with all that is in its own metres.
- Letters the sign maker knows: A C D E F G H I L M N O P R S T U V Y.

## From search summaries, not opened
- Air mail arrows: 50 to 70 ft long, painted chrome yellow, a 51 ft steel tower with a turning beacon on top, a small shed, one about every 10 miles; there is one by St George, Utah ([Wikipedia](https://en.wikipedia.org/wiki/Transcontinental_Airway_System), [Smithsonian](https://www.smithsonianmag.com/history-of-flight/soundings-arrow-quest-180957833/), [Atlas Obscura](https://www.atlasobscura.com/articles/before-radios-pilots-navigated-by-giant-concrete-arrows)).
- Fibreglass giants: the common mould 20 ft, others to 26 ft, sold to garages in the 1960s and 70s ([Wikipedia](https://en.wikipedia.org/wiki/Muffler_man)). Ours is our own figure.
- A great sundial in Arizona: 35 ft high, 90 ft across ([Wikipedia](https://en.wikipedia.org/wiki/Carefree_sundial)).
- Drive-in roofs shaped like craft, starbursts, boomerangs: about 1945 to the early 1970s ([Wikipedia](https://en.wikipedia.org/wiki/Googie_architecture)).

**Time:** the four stops themselves took one hand about twenty minutes; each of these is about the same.
**One look each,** by day and by night, from the road: `C:/consonance-scratch/lib-l405-stops-out/shoot.mjs` is the picture script (copy it, change `root` and `out`).
**Not here:** no concept of his for any of these; what the set pieces cost by night; the stops' last place on the new roads.
**It goes wrong if** he sees four yards with the same things in them, or the set piece hides the building he liked.

## 05:17, all five stand and are joined
- **The join is `lib-l405-fill` 3ec9778779d88127329435fbf060244aed4785a3**: the motel (8f55a6b), HALO (cff103c), the new VISITORS (09c238a, a normal station of 1962 with its set pieces), and the motel's VACANCY board mended. No conflicts. **LAST GAS filled out is not in it yet**; it is on A's `a-l405-town`.
- His word so far: HALO, LONG HAUL and SUNDIAL yes (04:43). VISITORS new and LAST GAS filled out: shown on his page at 05:17, his word is open.
- **One thing before they go in: three stops draw nearly everything from far away** (LONG HAUL 133,952 triangles, HALO 129,736, SUNDIAL 170,234, against VISITORS 5,972). The join has the way to keep a stop's small things for close by; VISITORS uses it. The other three need the same in their `_more.js`. My helper does that now, on `lib-l405-fill`. No frame time is measured.

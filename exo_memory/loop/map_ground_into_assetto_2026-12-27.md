# ASSETTO: the desert he likes in the hub, in his game (librarian, D, 2026-12-27 03:1x)
**HIS, 03:01 (12-27):** "what about the ground texture, what stalled? what was completed?"
**HIS, 16:28 (12-26), from the RX-7, in Assetto:** "the roads are so good, i love the dirt also, cant wait for the new ground texture eventually, we should do sand". Of the hub's floor, 06:42: "i think i like the desert floor artifact". Of the ripples, 17:16: "sand looks preem".

**What he will see when it is right:** in Assetto the desert changes from place to place as in the hub, and the loose sand by the road has wind ripples from the car.

## What stalled, checked
- Done in the HUB, both in b21a750a, his app (`git merge-base`): the floor of eight grounds (D887, 11eec885), the ripples (5e749f10).
- In ASSETTO neither: 5d33a0ad has neither commit. Charlie's a5c34a42, from which the next world is written, has the floor's hub files, but nothing in `src/export/` reads them (`git grep grounds`), and it has no ripples.
- D951 called it "a piece of its own"; D969 and D970 leave it out by name. **Nobody was ever given it, and it had no row in OWED. The gap is this seat's.**

## READ FIRST
1. `handback/p-d887-floor-E_2026-12-26.md`: the floor, its table, its weak points.
2. `handback/p-d765-ripples-LIB_2026-12-26.md`: the ripples, light only, no ground moved.
3. `src/export/worldskin.js`, its head: the hub's sums painted once into a base and a mask; the ground up close is `ksMultilayer`, four scans.
4. `handback/p-d939-light-O_2026-12-26.md` point 1: how bright the ground is in the game.
5. `research/world_into_assetto_2026-12-23.md`.
Prior art for ripples at the car: the game's way is a picture with its normal that repeats, not a formula.

## Two parts
1. **The eight grounds, painted.** `leanAt` and the patterns (`app/home/world/outside/grounds.js`, `grounds.bin`) worked out in plain numbers in `worldskin.js`' base, by place. The two standing reds of `test/export_worldskin.test.js` are this. Whatever draws sand of its own leans the same, or a line shows where it meets the land.
2. **The ripples, in the sand scan** the ground wears close by (picture and normal), from `blown` in `outside/landskin.js` of b21a750a. Seam: a scan lies everywhere its mask is, so none may show on slab, clay or gravel, and no tile may be seen from the air.
Not known: whether the ground's shader in the game takes a normal for the sand. Look that up first; without one the ripples are painted light and dark, or left for later and said so.

## Order
**The world being written now does not wait for this.** It answers whether the layers are gone, and one change to judge at a time is better. This goes into the world after it, or into that one if it is done before Alpha writes.
Card memory: no more pictures than now, or say how many MB (his card was near full; `p-d970-memory-C`).
One picture out of the written file beside the hub's, near, from the car, and from the air, before he sees it.
TIER: check it — seen at once: yes; cheap to undo: yes
**Wrong if** a line shows where two grounds meet, a tile repeats from the air, or the sand reads as a beach.

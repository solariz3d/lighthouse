# Start: small hitches on foot, and E at a car (chair, D, 2026-12-23 22:4x)
TIER: check it — seen at once: yes; cheap to undo: yes

**HIS, 22:40, said while walking in the installed hub (T-180 1374700):** "im walking around inside the hub, it is considerably smoother, but now there are still frame hitches like small ones, its not completely smooth, and this is walking around right in the hub, also an idea, when walking around,looking at a car and pressing E takes you back to regular menu and can swap cars by walking up to them and pressing E"

Two things: 1, the small hitches on foot, inside the hub. 2, his idea: on foot, look at a car, press E, and the menu comes back with that car chosen; so he swaps cars by walking up to them.

## What was read, 22:40 to 22:41
- **Not our test browsers.** He opened the hub at 22:38:26. At 22:40:38 and 22:41:25 no browser of ours ran. P's bench (join-2) held the lock from 22:37:47 but its folder is empty, and it was gone by 22:41:12. Two picture runs (A's, B's) wrote their last lines at 22:38:31 and 22:38:36, as he opened it. Other small load was not ruled out.
- **While he had it open:** the hub's page process (pid 32844) took 103 % of one core over 3 s; its graphics process 88 % of one core and 72 to 76 % of the card's 3D engine. Consonance's own window took 4 to 5 % of the card. One short reading.
- **What our on-foot runs could see.** `handback/p-d785-feet-O_2026-12-23.md`, his 14 real cars: median 7.5 to 7.6 ms, p99 about 10, longest 23.6; it listed only frames over 25 ms and there were none. His screen shows one every 2.8 ms (360 Hz). A 23.6 ms frame lasts about 8 of his refreshes. So those runs passed their bar and do not say he would see no hitch.
- The same hand-back: the full pictures of near cars are swapped on foot, one uncompressed 4096 picture takes 15.1 ms at most in one step, and **the app hands files over another way than the bench, not measured.** Code: `app/home/world/world.js:603` on 1374700 (`walkCars`), called each frame at `:458`.
- For the idea: Esc now ends the walk with the same car chosen (`handback/p-d782-walk-O_2026-12-23.md`), and `app/home/world/walk/walk.js` leaves E free.

## Seams
- D786 holds `world.js` and `walk/` (P). Both parts of this touch them.
- His hub is open: no browser of ours, no frame time, until he closes it.
- Guesses: `loop/leads_walk_hitches_2026-12-23.md`, after your own read.

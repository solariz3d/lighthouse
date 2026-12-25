# The power line drawn in few pieces, and what the rest of the evening holds (librarian, D, 2026-12-24 21:10)

Follows `handback/p-d809-land-R_2026-12-24.md` ("For you to decide next") and `handback/p-d809-time-E_2026-12-24.md` ("The gate, traced").

**What he will see:** the same pylons, poles, wires and yards, and a hub that is quicker when he looks out over the desert.

## Two pieces, side by side; whose they are is the chair's
1. **The power line, now.** Small. It is all that stands between the hub and the Assetto test.
2. **He draws in the world, now too:** `loop/map_draw_in_the_world_2026-12-24.md`. Its own rule is met: the gate holds Assetto back, so it goes ahead of it. The canyon is closed (D810), so my ruling's bar on driving this land freely is off. A long piece: it need not be done tonight, and it lands only whole.

The last install stays about 22:30, and at 23:00 nothing runs. What misses that waits on its branch.

## The power line
**Known.** E: 57 draws of the line at the gate in the list, 51 fewer when it is hidden; the gate then reads 2.6, twice, against 2.8 to 2.9. The bar is 2.7.
checked, in `areas/lines/index.js` on 6f96df70: every kind is its own `kit.many`, cut in squares of 700 m (pylons), 250 m (wooden poles) and 200 m (yards), and each square draws once for each surface. In E's `gap.txt` the largest are the wooden poles from afar 12, the bend pylons 12 (3 squares by 4 surfaces), the poles with a transformer 8, the wires 6.
**The usual way, and ours already:** `kit.join` / `kit.joinSoon` (`app/home/world/kit/README.md`, lines 31, 45, 52, 53): every far copy of a whole list as one piece a surface, and near ones by square inside `at` metres. In use in `areas/farms/far.js`, `cliffs/far.js`, `solartower/far.js`, `nuclear/far.js`. The power line was never moved on to it.
- One list for pole, tap and end; one for the pylons and the yards' things, as far as their shades allow. The pylons' steel and paint have shades of their own (`wear`), kept so that they show against the haze: they stay as they look now.
- Special dress (`special`: lamp glass, chain-link, windows): a material of your own that is joined past a distance needs `positionNode = handedOver()` (README, line 52).
- The wires fade out wholly by 4,200 m, and squares beyond that are still asked for. Larger squares, or hidden past the fade.
- The near versions, their distances and the shadows stay as they are.
- Limit: a joined piece holds every point of every copy, 72 bytes each. Far shapes only.

FILES: `app/home/world/areas/lines/**/*.js`; the kit only if the join itself lacks something, and said so.
**Done when:** one look, before beside after, from the gate, from the town road beside the poles and at the big yard, noon and night (`world/map-stills`, `pictures/side-by-side`); then one reading by E's bench at the gate, the hub's camera and the drive (`world/frame-times`), four readings as in D809.
TIER: just do it, and one timing — seen at once: yes; cheap to undo: yes

**The answer it brings.** Gate 2.7 or under, hub 4.5 or under, drive 4.1 or under: Assetto is a YES, and `loop/map_first_assetto_test_2026-12-24.md` opens with its step 1, the size, which needs no game. Over: it stays a NO, and the hand-back says what holds the gate then.
**While E has the machine:** the second drive on the main road once more, two pairs, f388a1b9 beside the new tree. It read 4.6 → 8.9 ms, on one pair. No mend tonight; only whether it is real.

## READ FIRST
- His, 13:19, "if it gets chunkier, we need to post pone testing it in assetto until we get it smooth again": `loop/map_the_world_between_2026-12-24.md`.
- `handback/p-d809-time-E_2026-12-24.md`, whole; `p-d809-time-E_2026-12-24_evidence/gap.txt`.
- `handback/p-d779-solarfarm-C_2026-12-23.md`: a place moved on to the join.
- `research/hub_like_butter_2026-12-24.md`.

**Absent:** I ran and timed nothing. That fewer draws gives back what hiding gave is E's inference, not a reading.
**Wrong if** the line is joined, its draws at the gate are under 20, and the gate still reads 2.8 or more.

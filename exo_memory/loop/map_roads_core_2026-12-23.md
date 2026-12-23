# Map: the roads' core, part 1 of the road plan (librarian, D, 2026-12-23 17:35)
**Yes, part 1 is right for P now. 7.9 is right, and it is already in the file:** `outside/network.js:66` on `c-d767-ground` f5d408b says `half: 7.9`, and O's test is red on 5.9 (`p-d767-net-O`). The plan's "NET:64 gives 5.9" is the version before.

## READ FIRST
His words, 03:2x: "before you lay the roads, you need to landscape into the world mesh to prepare for the roads, then you put the roads on top". Then `loop/buildplan_road_dressing_2026-12-23.md` (The core, Five traps, How each piece knows, tests D1 to D13, and the corrections at its end) · `research/land_shaped_for_roads_2026-12-23.md` · `handback/p-d767-ground-C` (its `-rec` worktree) · `handback/p-d767-moved-E`, row 9.

## What moved since the plan was written (checked on f5d408b)
- **The land is finished,** so nothing waits for a made-up slope alone: slope first, then the real land in the same test.
- **The decks nearly meet the land.** Deck above land at the two ends: main street 0.15, 0.29; rim road 0.16, 0.15 and 0.15, 0.20; dam road 0.29, 0.26. A road without heights of its own is 0.15 over the land (`hub-ground.test.js`, SINK). So the deck's end is up to 0.14 over the road: past D4's 5 cm on the main street and the dam's road. Ease the road to the deck before the bridge; the land is not touched. The drive has its own heights (`y`) and ends level.
- **`deck` is one number for a bridge, but the drive's is a hump:** where a road has `y`, the deck is `y`.
- **`drawRoads` does not read `y` at all** (`landdraw.js`, today). It must: the drive's bridge and the mountain road have one.
- **Ditches are 5 m wide now,** so trap 4's second half is gone.
- **Far detail, trap 3, is still open and falls to this piece:** 10 tiles lie under the mountain road (6 of 2.5 m, 4 of 1.25 m). A fine tile loses every second point sooner than a coarse one: past 750 m and past 375 m. Kept whole always they are 0.33 M triangles at most. The river's banks look like saw teeth from afar for the same reason (P's bare page): 18 tiles of 2.5 m, 16 of 5 m. Say what both cost in a view from the hub before keeping either; the mountain road's first.

## Must do, as tests
D1, D2, D3, D4, D5, D6, D7, D11 as far as core shapes go, and D13, each with its planted fault, in `app/test/hub-roadside.test.js`: first on the slope, then once on the land. D8 to D10 and D12 belong to later parts. And two more:
- The road as drawn and `layLine` give the same height to 1 cm at 1,000 points: one function, used by both.
- No road of today's hub moves by more than 1 cm but on a bridge.

## Files
`app/home/world/roadside/lay.js`, `roadside/place.js`, `app/test/hub-roadside.test.js`, `app/home/world/outside/landdraw.js`, and in `outside/desert.js` only the call to `drawRoads`.
**Left out of part 1:** `kit/surface.js` (options `lift`, `lamps`). B may take `list` out of main or mend it, and that file is part of it. It goes with part 2.
**Beside E (D777):** no file in common. E hands row 9, the road under the deck, to this piece. E may move a line in `network.js`: read it, never copy it (D13). A's lake branch also changes `landdraw.js`, in `drawLake` only.
**Base:** T-180 e25878b with `c-d767-ground` f5d408b merged, as E's.

## Before a helper goes out
Half a page: the two signatures, `layLine` and `strip`/`copies`, and what a station holds. A second pane reads it, since parts 3 to 7 all stand on it. O or C, whichever is free first. The core is one hand's work; the tests may go to a helper.
**No road is shown in the hub before his yes on the bare land.** All on the branch.
**Wrong if** a later part has to ask for a height, a side or a distance the core does not give.
TIER: prove it — seen at once: no; cheap to undo: yes

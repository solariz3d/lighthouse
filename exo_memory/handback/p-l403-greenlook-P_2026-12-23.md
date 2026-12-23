VERDICT: GREEN
BRIEF: held

# L403 greenlook (P): the slow flight out, old green and new

Joined: `p-l403-greens` c234d76 (d34b89c + `b-l403-greenhub` + `a-l403-greenfar`, no conflict; my own commit is the changelog). `kit/thin.js` is as B wrote it: I saw no plant change, so no number was turned.

## What I could point at
Ten paths, each backing away from the plants at 20 m/s, the speed his free camera starts at (`noclip.js:32`), a picture for every metre, noon. Old (d34b89c) and new flew the same paths.

| path | old: one metre to the next | new |
|---|---|---|
| farms, palms | at 172 m the row by the canal turns from feathery to spiky, trunks thicker | nothing |
| farms, fruit trees | at 189 m every tree turns from a round crown to a dark spiky bush | nothing |
| the hub's middle tree and the bushes by it | at 114 m on one path, 119 m on the other, the leaves turn larger and coarser | nothing |
| the hub's vines | at 129 m the upper ring's vines turn into rows of beads | nothing |
| reactor, palms and trees | no single moment; coarser from far nearer in | fine to the end |
| desert, grandstand tufts, tower field, tower fence, solar farm | nothing I can point at | nothing |

**The last row proves nothing about the new green:** I could not see the old switch there either. At his speed and from these paths, neither would he.

**How blind it was.** I had opened both hand-backs with the packet, so I knew the old distances: my slip. So every clip got a random code, and I wrote down what I saw before I opened the key (`seen_before_key.txt`, on disk). I named five clips as the old code; the key says all five are.

**How I found the moments.** By strips of 40 pictures alone I saw no switch in the first five sheets, old or new. I found them where one twin changed in a frame and the other did not, and then looked at those frames. So "I can point at it" is said of the frames, not of a film seen once.

Far off (300 to 490 m) the two look alike. The desert's bushes near the horizon are a little fuller in the new; I like it better. No shimmer: the new moves within about 0.1 of the old from frame to frame past 200 m (of 255 steps of grey).

## Pictures (`p-l403-greenlook-P_2026-12-23_evidence/`)
In each: old above, new below; left and right are one metre apart.
- `palms_172m.jpg`
- `fruit_trees_189m.jpg`: the clearest
- `hub_tree_119m.jpg`

## The timing
**The new green costs frames in the turn of the ring.** One round, machine alone, 14 boxes, uncapped, L. checked: `bench.js use frame-times --phases turn --times 1` → `C:/consonance-scratch/p-l403-out/times/times.json`.

| turn | old | new |
|---|---|---|
| median, ms | 9.1 | 10.4 |
| p95, ms | 14.2 | 19.7 |
| longest, ms | 36 | 47 |
| most triangles | 4.20 M | 4.87 M |

One round is a direction, not a figure: this bench swings between rounds, the p95 most. The triangles do not swing. The bar of 7.2 ms was missed before this change too. While the areas load, the longest frame was 75 ms, then 150. The lever is B's: `FULL` in `kit/thin.js`, 160 m by the map's A2. I left it, because I saw no plant change and the packet gives me the number only for that. **For the chair: weigh this against the speed work.**

## Would I show it to him?
Yes, and I would tell him what it costs. The fault he named is gone everywhere I could see it before, and nothing else in the look moved.

## Weakest
1. Noon only, and backing away only. The rule goes by distance alone, so flying in should be the same; inferred.
2. The farms' crops still change close up, within 88 m (A's list, left on purpose). I saw the front rows go from leafy to striped; it is soft.
3. The solar rows and the tower yard hardly show a plant from my paths.

## Checked
- checked: `node --test` on hub-garden, hub-green-far, hub-green-thin, hub-areas, hub-wild on the join → 58 pass, 0 fail.
- I first wrote two more moments (137 and 182 m) from the numbers alone; I looked, saw nothing there, and took them out.
- The reactor pool has ripples in one clip and not in the other: its wind patches drift with time (`areas/nuclear/water.js:14`), not this change.

## Changelog
Two entries, committed in `CHANGELOG.md`: Fixed, "Plants no longer change shape in front of you as you fly away"; Added, "An area's close version can be asked for before the camera is there".

## MAP.md lines for Harmonia
- `app/home/world/kit/thin.js`: the one rule for how green thins with distance: whole to `FULL` metres, then fewer leaves, each larger, no step
- `app/home/world/kit/green.js`: a plant whose leaves are all in one shape, thinned by `thin.js`'s rule, no far version (`kit.many(part, places, { thin })`)
- `app/test/hub-green-thin.test.js`: the rule itself, and that the sun's picture keeps every leaf
- `app/test/hub-green-far.test.js`: the areas' and the desert's plants follow the rule and none swaps
- `consonance/benches/world/green-jump/bench.json`: the card: does one plant change in one frame as the camera draws away
- `consonance/benches/world/green-jump/run.js`: the flight and its figures, one plant at a time
- `consonance/benches/world/green-jump/check.test.js`: its check on the stand-in hub
- `garden_wild.js`'s line: "near and far" now holds for its stones only (A)

The `map` gate goes red on these; the chair has accepted that one red by name.

Opened: all of READ FIRST but `research/INDEX.md`; both hand-backs, too early. On disk: `C:/consonance-scratch/p-l403-out/look/` (6,400 pictures, the key, the script). Nothing running.

BASE: C:/consonance-scratch/p-l403-greens d34b89cb05a716946a24622430fa385409da5497
BASE: C:/consonance-scratch/p-l403-greens-rec 0a5d91b1fa5409c8c05dfdbae05ff2144b88fdc5
NEXT: Harmonia lands p-l403-greens and p-l403-greens-rec when the pass is in

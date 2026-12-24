# Seat P's scratch of the night, compiled (2026-12-24, L405)

A reader's compile, for the question "did we do anything worth a bench".
Read only. Nothing was run but one `git status` in each worktree and a file count.

## What was there
- `p-l405-out`: 764 files. 211 are scripts: 95 `.cjs`, 63 `.mjs`, 33 `.sh`, 8 `.pl`, 7 `.js`, 2 `.py`, 2 `.sed`, 1 `.ps1`.
- What the scripts left: 333 jpg, 44 png, 71 logs, 51 txt, 34 json, 6 md, 4 `.out`, 2 `.diff`, 2 `.new`, 1 ppm, 1 cpuprofile, 1 html page of six pictures.
- By folder (all files): roads 133, valley 111, join 105, hidden 101, outside 76, look 40, plants 35, clock 27, edits 22, look2 15, near 11, shaders 11, six 7, retake 7, river1 7, flight 4.
- The eight worktrees (`p-l405-rec`, `-land`, `-loading`, `-roads`, `-plants`, `-valley`, `-join`, `-outside`): no untracked script in any. `p-l405-join` holds staged app files only. All of P's throwaway code is in `p-l405-out`.
- `p-l405-valley-hidden-before.bin` at the scratch root: one file found, not two. 7.6 MB, the valley worktree's land file as it was before the hidden canyon was dug. No script writes it (an inline copy, most likely). Four scripts read it as "the land before": `hidden/board.mjs`, `hidden/eyes.mjs`, `hidden/find_lots.mjs`, `hidden/ring.mjs`. It was kept so the canyon's roads and lots could be judged on ground the bake had not yet cut, and so "before" eyes stand on the old ground. P's hand-back lists it as left on disk.

## The short of it
- About 75 of the 211 scripts are **edit scripts**, and 33 are **wait-and-launch wrappers**. Over half the folder is not about the land at all.
- The same seven lines that open the land file stand at the top of some 35 scripts.
- "Pictures from eyes I choose" was written 8 times, and "where the eyes stand" 5 times.
- Benches were used where they fit: `map-stills` (`look/`, `retake/`, `same/`, `same2/`), `frame-times` (`flight/`, `join/time.sh`). The scripts start where the benches end.

Marks: **READ** = opened by this reader. **READ-H** = opened by a helper reader, whose notes are used here. **LISTED** = name and head line only.
Sizes are in bytes: these scripts are a few very long lines each, so a line count says little.

## The table

| purpose | scripts | times written | takes / gives | existing bench and the gap | worth a bench? | what would be lost |
|---|---|---|---|---|---|---|
| **1. Change source by exact match** | top: `lakefix`, `aim`, `lines`, `lines2`, `rivermend`, `shadowmend`, `fill`, `mapline`, `shape` (READ). `edits/` 16 with `swap.cjs` (READ-H; `swap.cjs` READ). `outside/e1`..`e13`, `line.cjs` (READ-H). `join/ed.cjs` and 10 lists (READ-H; `split1` head READ). `valley/earth_fix`, `tar_edit.py`, `tar_conv`, `ends.cjs`, six `.pl` (READ-H; `set.pl` READ). `hidden/ends/fix.js`, `meet.pl` (READ), `dirt.pl` (LISTED). `roads/patch1.py`, `conv`, `patch2`, `patch3`, `e` (READ-H). `shaders/edit`..`edit4`, `plants/edit1`..`3` (READ-H). `edits/*.sed` (one READ) | about 75 scripts; the helper itself written 9 ways | a file and pairs of was/now in; the file changed, or an error | none | **yes** | see "Wrappers and edit scripts" |
| **2. Wait for the hold, guard, launch** | `r.sh`, `held.sh`, `guarded.cjs`, `clock.sh`, `pair.sh`, `fly.cjs` (READ). `roads/g.sh`, `turn.sh`, `turn2.sh`, `first.sh`, `last.sh`, `shoot.sh`, `both.sh`. `valley/go.sh`, `bake.sh`, `all.sh` (READ), `both.sh`, `look.sh`, `last.sh`. `hidden/bake.sh`, `look.sh`, `look2.sh`, `both.sh`, `again.sh`. `join/bake.sh`, `look.sh`, `ask.sh`, `again.sh`, `frame.sh`, `time.sh`. `outside/both.sh`, `plants/look.sh` (READ-H) | 33 | a command in; the command run when the machine is free, or exit 75 | none; the room's `heavy-run` tool gives the slot but does not wait, retry or guard | no bench: **settings on the `heavy-run` tool** | see "Wrappers and edit scripts" |
| **3. Pictures from eyes I choose** | `look2.cjs`, `near.cjs` (READ). `roads/shoot.cjs`, `valley/shoot.cjs`, `hidden/shoot.cjs`, `join/shoot.cjs`, `join/ask.cjs`, `plants/pair.cjs` (READ-H) | 8 | a checkout and a list of poses in the world's metres in; one opening of the hub, a jpg for each pose, the page's faults | `map-stills`, partly. It has fixed cameras only. Tonight needed: any pose; an eye given as "this road, so many metres along"; wait for one named thing, not the whole world; only some areas loaded (quicker); hour of day; a picture 2048 wide; a real walk with the keys; a list of what stands within 12 m of a point in place of a picture | **a setting on `map-stills`** (the librarian's first bench) | the poses file shape `[light, name, cam, look, lens]`; lens to field of view on a 20.25 mm frame; "wait for the roadside to have children, then 40 drawn frames"; loading only the named areas by patching the order as served |
| **4. Where a driver's eye stands** | `roads/eyes.mjs`, `valley/eyes.mjs`, `hidden/eyes.mjs`, `join/eyes.mjs`, `outside/eyes.mjs` (READ-H) | 5 | the land and the roads in; `eyes.json` out | none | **a setting on `map-stills`**: `eye road:metres` | right-hand lane (1.6 m off the middle), 1.15 or 1.25 m over the tar, taken from the road's own bed so it follows the road; the "before" eye lifted onto the old ground; at joins: every place where one road ends on another (`join/meets.mjs`) |
| **5. Two pictures side by side** | `hidden/pairs.ps1` (READ-H), and the `before/` `now/` `pairs/` folders in roads, valley, hidden | 1 script, the folders made 3 times | two jpgs in; one with a word under each | `map-stills` `against`, partly: it pairs its own fixed cameras only | **a setting on `map-stills`** | little |
| **6. Old and new in one opening** | `plants/pair.cjs` (READ-H) | 1, run twice | a commit of the old file in; before and after png of the same frame, how many pixels differ | `map-stills` `same`, partly: two checkouts, two openings | **a setting on `map-stills`** | the old material served under another name beside the new, then swapped on the same meshes: both are seen at the very same moment |
| **7. What is that pixel** | `join/near.mjs`, `join/near2.mjs` (READ-H) | 2 | an eye and a pixel in; the point on the ground it looks at, its tile, its slope, what lies near | none | a setting on **land-from-above** or `map-stills` | the camera's ray rebuilt from the pose and marched down to the land in 5 cm steps |
| **8. The land as numbers** | `valley/grid.mjs`, `sect.mjs` (READ), `earth_look`, `tar_look`, `ends.mjs` (READ). `hidden/grid.mjs`, `ring.mjs`, `ends/ground.mjs`, `lots/plan.mjs`. `join/spot.mjs`, `along.mjs`, `look.mjs`. `rimeyes.mjs` (READ), `outside/tile0.mjs` (READ-H) | 14 | a land file and a box, a point or a road in; heights as a table | none yet; the librarian's **land-from-above** has "heights as numbers" and "a section along a line" | **a setting on land-from-above** | what it must offer: which land file (the tree's, a kept one, two at once); sections ACROSS a road at given metres along it, old beside new; a table turned to a place's own frame; heights along a road beside the road's own height; heights round the rim by bearing; the seam between two tiles |
| **9. The land from above, as a picture** | `valley/relief.mjs` (head READ), `valley/preview.mjs`, `join/map.mjs` (READ), the picture end of `valley/earth_check.mjs` | 4 | a land file, a box, metres a pixel in; a png | none yet; **land-from-above** | **a setting on land-from-above** | height lines each 5 m; roads and the river drawn on; a line that is not built yet drawn over it; **the earthwork shown before any bake** (`preview.mjs` asks the baker's own earthwork for the shape); a png written with no library |
| **10. Can a car leave the map** | `join/map.mjs` (READ), `rimsee.mjs` (READ) | 2 | a land file in; "edge cells" (ways off the map) and a picture of the ground reached | none yet; named in the librarian's note | **a setting on land-from-above** | the flood: from the hub on an 8 m grid, a step is allowed where the ground changes 8 m or less (45 degrees), 40 m in from the edge; 0 edge cells means shut. And `rimsee`: from low eyes on the roads, the angle where open sky begins, by bearing (under 2.2 degrees counts as a gap in the rim) |
| **11. Is the land the same where I did not dig** | `valley/same.mjs` (READ), `join/spot.mjs`, part of `valley/tar_check.mjs` (READ-H) | 3; `same.mjs` run at least twice | two land files and the road that changed in; places that moved over 2 cm, the worst, tiles by step | none. `map-stills` `same` compares pictures, not ground | **yes** | see proposed bench 1 |
| **12. Lay a road and judge it** | `valley/board.mjs`, `rooms.mjs`, `tiles.mjs` (READ), `hidden/board.mjs`, `hidden/find_lots.mjs`, `roads/check.mjs` (READ-H) | 6; the valley line tried 5 times (`l1`..`l5`) | corners and heights in; each bend, straight, grade, cut; is there room before each corner | none yet; nearest is the librarian's **land-to-ride** | **a setting on land-to-ride**: "judge a line before it is built" | room before a corner by walking the easing curve; tightest turn as the circle through points three apart; how many fine tiles a road will cost; a level lot: rise under 1.6 m, 3 m clear of every road |
| **13. A build cut into steps: same as before, and how long it holds the thread** | `roads/measure.cjs`, `late.cjs`, `parts.cjs`. `shaders/same.cjs`, `hold.cjs`, `dam_time.cjs`, `clear.mjs`, `sends.cjs`. `edits/sameway.mjs`, `sameshape.mjs`, `layout_time.mjs`. `hidden/ends/timed.mjs`, `warm.mjs`. `shade_time.mjs` (READ; the rest READ-H) | 14; `measure.cjs` kept four outputs with equal hashes | a checkout, or two, and a thing that is built in; a hash of all it makes, the longest stretch without a pause and its line, bytes sent a frame | `frame-times`, partly: it times frames in a browser. `compare-versions`: tests only. Neither says "the numbers are the same", neither names the line | **yes** | see proposed bench 2 |
| **14. Is the made shape sound** | `hidden/lots/check.mjs`, `lots/faces.mjs`, `lots/hook.mjs`, `hidden/ends/check.mjs`, `ends/look.mjs`, `ends/los.mjs`, `dish_faces.mjs`, `kink.mjs`, `holes.mjs`, `mouths.mjs`, `mouths_old.mjs`. `valley/tar_check.mjs`, `earth_check.mjs`. `outside/shape.mjs` (head READ), `mirrors.mjs`, `mirrors2.mjs`. `plants/hidden.mjs`, `count.mjs` (READ-H) | 18 | a place's builder in; counts, NaN, faces the wrong way, buried or floating parts, parts on a road | none. `break-code` asks the tests, not the shapes | **yes** | see proposed bench 3 |
| **15. The opening, long frame by long frame** | `clock.cjs`, `group.cjs`, `stretch.cjs`, `stamps.cjs` (READ) | 4; run 9 times (`clock/names1`, `q1`..`q4`) | a checkout in; every frame over 20 ms with the step of the start it fell in, what the page did, MB sent | `frame-times` `opening`, partly. It is built on that bench's own parts. The gap: steps of the start marked by name as the page is served; long frames grouped by what held them; median by two seconds; a "somebody is here" tick so the idle cameras never start; his window's size | **a setting on `frame-times`** | the grouping rule in `group.cjs`; the wheel tick each 4 s; the lesson in P's map note: a runner that asks the card for its heat every 5 s can make the hitches it is there to time |
| **16. Two branches changed one long line** | `join/wm.sh` (READ), `wu.sh`, `kept.sh` (READ), `resolve.cjs`, `v_res.cjs` (READ), `edits/clash.cjs`, `clash2.cjs` (READ-H) | 7 | clashing files in; the merged file, or the pieces that still clash | none. `compare-versions` shows where a trial merge clashes, and stops there | **yes** | see proposed bench 4 |
| **17. A big file in two halves** | `join/cut.cjs`, `open.mjs` (READ), `join/split1.cjs` (head READ) | 3 | the land file in; two halves under the 10 MB a pushed file may be; proof the loader joins them to the very bytes | none | no, one-off. It lives in the app now, with tests | the cases `open.mjs` tried: two, two slowly (a trickling stream), one whole, a half missing, empty, twice, the wrong way round |
| **18. One-offs** | `river.mjs` (the river by rows: depth, broken share), `roads/sketch/sketch.cjs` and `rule.cjs` (the sand rule drawn with the hub's own noise, no browser), `six/index.html` (a page of six pictures), `hitches_draft_for_O.md` (READ or head READ) | 1 each | | none | no | `hitches_draft_for_O.md` is a ranked list of what could cause small hitches, each with the figure that would prove it. It is a finding, not a script, and belongs in the record |
| **19. Kept copies of app source** | `riverwater.mjs`, `plants/leaf_check.mjs`, `outside/d6.js`, `d7.js`, `b7.js`, `keep.js`, `desert_all.js`, `beyond_all.js`, `valley/hub-land.before.cjs`, `hidden/roadside_copy.cjs`, `roadside_was.cjs`, `join/frame.cjs` (a copy of seat O's frame sheet) (heads only) | 12 | | `compare-versions` covers the two test copies: the same test on the old tree and the new | no | nothing: git has them |

## Proposed benches from this seat

**1. `world/land-same`** : did the land change only where it was meant to.
- Settings, from tonight: the two land files (two trees, or a tree and a kept file; one file or two halves); what was meant to change (a road by name with a width each side, a box, or nothing); the step of the grid (10 m); how much counts as moved (2 cm); with tiles by step, before and now; at one point, both lands side by side (`spot.mjs`).
- Gives: places looked at, places that moved, the worst and where. Exit 1 when ground moved outside.
- It would end the kept `.bin` at the scratch root: the bench keeps "before" itself.
- Could be a setting on land-from-above if the librarian wants one bench for the land. It differs in kind: it is a check that can fail, not a look.
- First real use: `valley/same.mjs` on the valley road's bake, then the hidden canyon, then the join.

**2. `world/build-in-steps`** : a build was cut into steps or made quicker. Does it make the same thing, and how long does it hold the thread.
- Settings: what is built (the roads, a named area, one function); against what (an old checkout, a kept hash, or the whole-at-once build against the stepped one); what is counted as "the same" (every array, draw range and box, hashed); stretches (longest without a pause, with the source line); bytes sent to the card a frame over a ride; closed half way; a second build after a warm one.
- No browser: it runs in node with a stub light, a stub sky and a fake card queue that records each write.
- First real use: `roads/measure.cjs`, whose four kept outputs carry the same three hashes; then `shaders/same.cjs` on the dam.

**3. `world/shape-sound`** : is what a builder made sound, asked of the real triangles.
- Settings: the builder (an area, a road's mouths, the far desert); checks to run: NaN; more than 65535 points; faces turned inward (winding against normals, and the volume of each closed part: negative is inside out); buried or floating over the land; nearer than so many metres to a road or a join; a gap across a road mouth over 8 cm; seen or hidden from an eye (line of sight); two things drawn in the wrong order from an eye; `bad`: move one part onto a road first, to show the check can fail.
- A picture with no browser as a setting (`hidden/ends/look.mjs` draws the triangles itself).
- First real use: `hidden/lots/check.mjs` with and without `--bad`.

**4. `code/merge-long-lines`** : two branches both changed inside one long line.
- Settings: the files; the base to merge from; keep both where both only added; say what a branch added that is not in the tree now (`kept.sh`).
- Gives: the file merged by words, or each clash as OURS / WAS / THEIRS. Line ends kept.
- The app's source has lines hundreds of characters long, so git's merge by lines clashes where the two changes never touch. P met this at every join.
- First real use: `join/wm.sh` at the join of the land branches.

**5. `code/exact-edit`** : change files by exact match, all or nothing. See the next section.

Not proposed, already named by the librarian: map-stills made wider, land-from-above, drawing-to-lines, land-to-ride. What P's scripts need from them is in rows 3 to 10 and 12.
One thing all four need under them: **one way to open the land file** (gunzip, one file or two halves, the tree's or a kept one). It is retyped in some 35 scripts, and it broke once in the night when the file became two halves.

## Wrappers and edit scripts

**The wrappers (33).** They do four things, in different mixes:
- wait while the data folder's `heavy-run.hold` stands, or a lock says exclusive or timing (`r.sh`: up to 80 s, then exit 75; `turn.sh`: up to 26 minutes; `g.sh`: no wait, refuse);
- try again on exit 75 (5, 6 or 8 times);
- take a slot below normal priority and run the thing (`bake.sh` x3: the land tool, then the lake tool, then `git status`; `look.sh` x4: the picture script);
- guard the run (`guarded.cjs`: nothing starts while one of his programs is open or the card is at 80 C, and the run is ended when one opens or the minutes are up; `pair.sh` waits for the card to fall under 70 C).
- Chains: `all.sh`, `last.sh`, `again.sh`, `first.sh` (bake, compare, eyes, pictures); `both.sh` x4 (two openings: before and now, or day and night).
- None commits. No `commit_rec.sh` or `guard.cjs` by those names in this slice; `guarded.cjs` is the guard.
- **One tool replaces all of them**: the room's `heavy-run` tool with three settings more: `wait` (how long), `retry`, and `guard` (minutes, his programs, the card's heat). Then a chain is a list of commands. This is better as part of that tool than as a bench.
- Worth keeping from them: `held.sh` and `r.sh` use no node, so asking costs nothing while a timing runs. `guarded.cjs` is 12 lines and the only place the "his program opened, end it" rule is written down.

**The edit scripts (about 75).** All do the same: read a file, replace exact text, write it.
- Helpers written tonight: `edits/swap.cjs` (10 users), `join/ed.cjs` (10 lists in join, 13 in outside), and a private `sub`, `one`, `put` or `edit` in most of the rest. Also 8 perl and 2 sed scripts, which do not notice a miss, and 2 python files used as lists of pairs and read by a node script (`roads/conv.cjs`, `valley/tar_conv.mjs`).
- The best of them is `join/ed.cjs`: a tree and a list of `[file, was, now]`; every `was` must be there exactly once; every miss is named; nothing is written unless all fit; line ends kept as the file has them.
- What one shared tool needs to replace all: that, and a `$` in the new text taken as it stands, pairs applied in order, any kind of file (source, tests, `.md`), and an "add after this line" for notes.
- It would not replace the five that mend a clash (`resolve.cjs`, `v_res.cjs`, `clash.cjs`, `clash2.cjs`, and the word merge): those go to bench 4.
- Why they exist at all: the source's long lines and mixed line ends make a hand edit fail on a miss by one space. The scripts are the edits, kept as a record. The lists (`e1`..`e13`) read as the history of the far desert's look, change by change.
- Faults seen: `hidden/ends/fix.js` has one line that replaces a text with itself and one that goes round its own check; `roads/e.cjs` replaces without a check; the perl and sed ones are silent on a miss.

## Not read
- Bodies of the 12 kept copies of app source (row 19): heads only.
- `hidden/dirt.pl`, `edits/fixroads.sed`, the `.new` and `.diff` files, `roads/p.cpuprofile`, the four files with no ending in `join/`: listed only.
- The logs and txt files, but for the heads of two. The run counts above come from numbered outputs and log names.
- No picture was opened.
- Most scripts in the subfolders were opened by five helper readers, not by this reader; their notes were checked against the heads in the listing and against some 45 scripts this reader opened whole.
- Whether the benches the librarian is making already carry any of the settings asked for here: not checked.

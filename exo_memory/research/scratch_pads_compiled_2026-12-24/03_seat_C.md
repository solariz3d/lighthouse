# Seat C's scratch of 2026-12-24 (L405), compiled

By a reader, read-only. Folder: `c-l405-out` (top level, `gooseneck/`, `streets/`, `ringroad/`, `skywork/`, `chk/`, `page/`).
Jobs of the night, in order, by the files' times: shots (01:16), meter (01:54), night (02:15), sky (02:45), beams (03:30), shade (03:43), halo (04:13), streets (04:40), gooseneck (05:08), ringroad (05:48, still going while I read).

READ = I opened the script. LISTED = name and first lines only.

## The short answer

- The purpose written most often is **a change to source files by exact match** ("each piece found once or it stops"): about 33 scripts, each with the same four-line helper typed again.
- Next: **the same helper on the records** (carry, hand-back, map line): about 16 scripts.
- Next: **the same frozen frame with and without a change** (`beams_pair.cjs`, then `shade_pair.cjs` copied five more times): 7 scripts. No bench does this.
- Next: **pictures from eyes that stand in no table** (4 shooters, 8 wrappers). By the ring road (05:54) C had stopped writing shooters: `ringroad/look.sh` calls `map-stills --eyes`, with a new `eyes.js` in the bench (untracked in `c-l405-rec`). So the drift ended in this seat by itself; the bench half is not on main yet.
- Next: **a line over the baked land, in numbers and from above** (about 14 scripts), which is the librarian's `land-from-above`, and **a place built in node before any browser** (5 scripts), which no bench has.

## How the gooseneck script does "before beside after, day beside night"

It is two files, not one.

1. `gooseneck/shoot.mjs` (READ, 21 long lines). One opening of the hub through the benches' own `lib/hubworld.js` (`openHub`).
   - Arguments: checkout, out folder, lights with commas, eyes with commas. The **checkout is an argument**, so the same eyes are shot from the tree before the change (`before/`) and the tree after (`now/`).
   - An eye is `[x, z, metres over the ground]` and a look-at written the same way; the ground's height is asked of the page (`__desert.land.at`). Or `drive(metres along the road, metres ahead, stop, back)`: the driver's seat, 1.5 m right of the middle, 1.19 m up, looking at a point further on in the lane.
   - Day and night **in the one opening**: after the day's eyes it puts the exposure back and turns the hub's own clock (`__W.solar.clock(date)`), waits 1.5 s, and shoots again. Night takes only the eyes that have a lamp to show (a filter on the eye's number).
   - Each eye may name the stop that must stand first; it waits for that area's near version, then for 40 more drawn frames, then takes the picture through CDP.
   - It cuts the areas' load order down to the stops it needs, so the opening is about a minute.
   - If the checkout has no gooseneck (the before tree) it does not wait for the stops. Exit 4 on any page fault.
   - The road's points are read from the **after** tree even when the before tree is shot, so both stand on the same spot.
2. `gooseneck/pairs.sh` (READ, 5 lines). ffmpeg: each half scaled to 1280 wide, a 12 px white line between, `hstack`. It pairs `before/<eye>_day` with `now/<eye>_day`, and `now/<eye>_day` with `now/<eye>_night`. All pairs run at once.

What the bench lacked for it: an eye that is not in `places.json`; a driver's eye along a road; a second light without a second opening; a pair of day and night (its `against` pairs passes, not lights); waiting for one named stop.

## The table

| purpose | scripts | times written | takes / gives | existing bench and the gap | worth a bench? | what would be lost |
|---|---|---|---|---|---|---|
| Change source files by exact match, each piece once or stop | READ: `beams_edit.cjs`, `skywork/edit.cjs`, `edit2.cjs`, `gooseneck/fixdraft.cjs`, `ease.cjs`, `ease2.cjs`, `halo_trim.cjs`, `halo_tail.cjs`, `halo_fix.cjs`, `fix1.cjs`, `draft2.cjs`. LISTED: `shade_edit.cjs`, `shade_edit2.cjs`, `shade_edit3.cjs`, `rollat.cjs`, `table.cjs`, `noroll.cjs`, `halo_two.cjs`, `skywork/edit3.cjs`, `ringroad/edit1` to `edit6.cjs`, `streets/apply.cjs`, `fix1` to `fix3.cjs`, `row.cjs`, `gooseneck/lines2.cjs`, `flow.cjs`, `round.cjs`, `mend1.cjs`, `signs.cjs`, `touch.cjs`, `wire.cjs`, `merge2.cjs` | about 33 | a file and pairs of old text and new text in; the file changed, or an error naming the piece and how many times it was found | none. `break-code` holds the same idea for faults (`from`, `to`, `nth`, `also`) but puts the file back | yes, or one small shared tool (see below) | the helper itself is four lines. What differs: keeps CRLF or not; "found once" or only "is there"; replace all; cut the file's tail and add a text file; a row found by pattern; `node --check` after; the function form of replace so `$` in the new text is safe |
| The same on the records: carry, hand-back, map line, MAP.md | READ: `carry.cjs`, `close.cjs`, `fill.cjs`, `fill2.cjs`, `beams_carry.cjs`, `beams_map.cjs`, `halo_rec2.cjs`, `gooseneck/map.cjs`, `map.cjs`. LISTED: `shade_carry.cjs`, `halo_rec.cjs`, `maprows.cjs`, `streets/carry.cjs`, `streets/map.cjs`, `gooseneck/mapfix.cjs`, `ringroad/mapfix.cjs` | about 16 | the seat's pinned page, the hand-back, the map file; text swapped once, a line appended; the byte count printed against the page's limit | none | a setting on the same tool: a byte limit, "try" without writing, fill `@@CELL@@` and fail if one is left open | the checks: the carry's size is weighed **before** anything is committed; the hand-back's first block is counted in lines; a line is added or renewed, never said twice |
| One commit of named files, tree clean, then records and carry | READ: `gooseneck/final.cjs`, `skywork/close.sh`. LISTED: `streets/commit.cjs`, `halo_mend_commit.cjs` | 4 | a list of files, a message file, hand-back and map line with `SHA` left open; three commits out (code, records, carry) | none | yes: `room/close-a-job` | the order: carry tried on paper first; the branch checked; **stops if a changed file is not on the list or a listed file is not changed**; the short sha written into the hand-back, the map line and the carry |
| The same frozen frame with and without a change, by a switch only in the served copy | READ: `beams_pair.cjs`, `shade_pair.cjs`. LISTED (copies with other views): `shade_kit.cjs`, `shade_both.cjs`, `shade_last.cjs`, `shade_base.cjs`, `shade_eye.cjs` | 7 | a checkout, patches of the served file (old code kept beside new, a uniform chooses), views; three PNGs a view and a count of pixels that differ | `map-stills` `same` compares two checkouts in two browsers and allows edge noise. `frame-times` `beside` does a served change but for time. Neither draws old and new on **one frozen frame in one browser**, so neither can say "0 pixels moved" | yes: `world/same-frame` | hard-won, all of it: `openHub`'s `patches` and `hub.applied()` (stop if a switch did not go in); `__hand = true` then `__W.tick(0)` then `__W.render()` by hand; the order before, after, **before again** so the frame's own standing noise is measured; pixels over 3, 10, 25 and the three worst 160 px cells; a pointer event every 3 s so the hub does not go idle; five-minute self-end; refuses if his hub or game is open |
| Pictures from eyes that stand in no table | READ: `night.cjs`, `gooseneck/shoot.mjs`, `streets/shoot.mjs` (head), `halo_shoot.mjs` (head). LISTED: `halo_last.cjs`, `night4.cjs` | 4 shooters | a checkout, lights, eye names; `<eye>_<light>.jpg`, a faults line | `map-stills`, partly. It had no free eye, no road eye, no named date, no day-and-night pair. `eyes.js` (untracked, `c-l405-rec`) now gives: `x,z,up to x,z,up [lens]`, a point in a place's own frame, `<road> @ <metres> [back] [ahead <m>]`, a json file of eyes | a setting on `world/map-stills` (already begun) | the eyes themselves (ten for the gooseneck, nine for the town, three a stop for the gas stations, thirteen for the night); the dates: a thin moon and no moon (`night.cjs` has five named dates, the bench has four lights); exposure 0 in the dark, -1 by day; lens as a 24 mm on a 20.25 mm gate |
| Pictures laid side by side | READ: `gooseneck/pairs.sh`, `streets/pairs.sh`, `strip.sh`, `skywork/close.sh` | 4 | jpgs in; one jpg out | `map-stills` `against` lays two passes side by side. Not: two lights of one pass; start, middle, end of a shot in rows (`strip.sh`, 3 by n tile); a crop with the darks lifted five times (`close.sh`, for night pictures nobody can read on a screen) | a setting on `world/map-stills`: `pair` (passes or lights), `strip`, `lift` | the ffmpeg lines; the lift (`lutrgb`, red and green times 5, blue times 3, on a 700 by 420 crop) |
| A page of pictures for him to choose from | READ (head): `page.cjs`, `seepage.cjs`. Output: `page/index.html`, `pick.json` | 1 + 1 | picture folders (later wins) and `pick.json` (order, notes); one html; `seepage.cjs` opens it headless and says whether every picture loads | none | maybe: one setting, `page`, on `map-stills` | the check that the page's pictures really load before it is handed to him |
| A line over the baked land: numbers, and a picture from above | READ: `gooseneck/draft.mjs`, `ringroad/plan.mjs`, `ringroad/survey.mjs`, `ringroad/heights.mjs`, `streets/same.mjs`, `streets/differ.mjs`. LISTED: `streets/plan.mjs`, `streets/fit.mjs`, `streets/joint.mjs`, `gooseneck/ground.mjs`, `heights.mjs`, `room.mjs`, `marks.cjs`, `fine.cjs`, `weigh.mjs`, `ringroad/tiles.mjs`, `gate.mjs`, `oldnew.mjs`, `shift.mjs`, `loopends.mjs`, `seats.mjs` | about 21 | a checkout's `land.bin` (or the two halves `land_1.bin`, `land_2.bin`), its `network.js`, a line file; words and a png | none yet; this is the librarian's `land-from-above` | no new bench: settings on `land-from-above` (list below) | every one of them opens the land the same way (gunzip, `parseLand`, `land.at`), typed 15 times; the png is written without a library |
| A place built in node before any browser | READ: `gooseneck/check.mjs`, `gooseneck/plates.mjs`, `halo_count.mjs`, `halo_where.mjs`. LISTED: `streets/check.mjs`, `halo_mend.mjs`, `ringroad/plates.mjs` | 7 | a checkout and a place's name; one json line a place: reached or not, lamps, bad points, triangles, lowest and highest point, ground there. Exit 3 on a fault | none. `map-stills` finds the same faults a minute later, in a browser, through the run lock | yes: `world/build-dry` | the trick: run the area's own `build()` with a fake context whose `shadow()` throws `REACHED`, and wrap `Works.prototype.put` to collect every shape. Then count: non-finite points, more than 12 lamps, triangles. `halo_where.mjs` names the source line each triangle came from (from a stack trace). `plates.mjs`: a road without a sign plate strips all roads, and the sheet holds 18 rows |
| Is the land the same away from my work | READ: `streets/same.mjs`, `differ.mjs`. LISTED: `same_base.mjs`, `gooseneck/weigh.mjs` | 4 | two checkouts' lands, a mask (60 m round my roads and site); places, how many moved over 2 cm, the most and where | none | a setting on `land-from-above`: `same` with a mask | the 11 m grid over the whole map and the 2 cm line |
| Paper check of a shader's maths | LISTED: `shade_sim.cjs`, `shade_sim2.cjs`, `shade_sim3.cjs`, `shade_math.cjs`, `beams_sizes.mjs`, `moon.cjs` | 6 | nothing in; a table: how far a soft edge wobbles, its width, the largest jump, distance from today's reading | none | no, one-off (but keep `shade_sim3.cjs`: the carry named it as the way to weigh a filter) | a seeded picture of lit and dark texels with slanted edges and leaf litter |
| An asset tool, old against mended, on the same input | READ: `skywork/run.cjs` (head), `skywork/dds.cjs`. LISTED: `skywork/spots.cjs`, `run.sh`, `again.sh` | 3 + 2 | two checkouts' `tools/hub-stars.cjs`, one panorama; pngs of both results, logs, `fit.json` | `compare-versions` runs tests on versions, not a tool's output | no, one-off | `dds.cjs`: reads BC7 mode 6 back into pixels in 9 lines, so a written `.dds` can be looked at. `run.cjs` loads a tool as text, cuts off its `main`, adds an export line and runs it with `new Function`, with a patch to log from inside. The slow fit is kept in `fit.json` |
| Tests and a compile beside the pictures | READ: `check.sh`, `round.sh`, `sky.sh`, `time.sh`, `tests.cjs` (head). LISTED: `tests2.cjs`, `rolltest.cjs`, `sweep.cjs` | 8 | a list of test files; `.tap` files, a one-line count; `cargo check` in a target folder of its own | `compare-versions`, `one-branch`, covers the tests. It has no "run these while the browser is busy" | no | the touched tests run in the background **while** the one browser shoots, and their exit joins the picture's |
| Where a camera may stand | READ: `gatespot.cjs`, `probe.cjs` (head) | 2 | hub size; which points lie inside a solid or under 0.3 m from one | none; uses the app's own `world-solids.test.js` | no, one-off | that the test file's `openSolids`, `within`, `nearest` can be called from outside |
| Waiting for the slot, the hold, his game | see "Wrappers" | 12 | | each bench takes its slot itself | a shared tool | |

Re-use inside the folder (from numbered outputs and logs): the halo shooter ran at least four times (`halo1.log` to `halo4.log`, plus day and night logs). The shade pair ran six times, once a copy (`shade_pair.log`, `_kit`, `_both`, `_last`, `_eye`, `_base`). `night.cjs` ran at least three times (`n1.log` to `n3.log`) and was re-used for the sky job through `sky.sh`. The gooseneck and streets shooters ran twice each (`before.log`, `now.log`). `ringroad/plan.mjs` ran three times (`draft0.png` to `draft2.png`). The bench itself was used for the first job (`draft1`, `draft1n`, `draft2`, `bench/first`).

Size: nearly every script is 3 to 40 lines, but the lines are 200 to 900 characters wide. The shooters are 4 to 5 KB, the shade pair 6.5 KB, the land plans 4 to 8 KB.

## What the librarian's four benches must offer, from this seat's scripts

**`world/map-stills`, wider**
- eyes as words (the `eyes.js` in `c-l405-rec` has this; it must land on main);
- a light as a date (`day=2026-06-21T10:30` is already used by `ringroad/look.sh`), so a thin moon and no moon can be asked;
- more than one light in one opening, by turning the hub's clock;
- wait for one named stop to be near, and only load the areas named;
- `pair`: before and after, and day and night; `strip`: start, middle, end; `lift`: a crop with the darks lifted;
- a check to run first, and stop before the browser if it fails (see `build-dry`).

**`world/land-from-above`**
- the land from one file or from the two halves, and from another checkout than the one whose line is drawn (`LAND=`);
- a line file to try that is not in the checkout yet (`plan.mjs`'s third argument);
- along a line, every 60 m: radius, height, ground, free floor to left and right until the ground stands 3 m over (`draft.mjs`); highest bank, deepest cut, steepest metre;
- for each degree round the middle, where the rock's foot stands (`survey.mjs`); what each road's end meets;
- heights to begin from: the ground eased over a length, pinned where something comes in at a height of its own, up over bridges (`heights.mjs`, both of them);
- across a road at five places, ground over or under the tar (`tiles.mjs`);
- the plane nearest the ground under a site (`streets/fit.mjs`);
- `same`: two lands, with a mask round the work (`same.mjs`);
- three colours in the picture: what is there, the draft's line, mine; a window given as x, z, metres.

**`world/drawing-to-lines`**: nothing from this seat.

**`world/land-to-ride`**: nothing from this seat.

## Proposed benches from this seat

1. **`world/same-frame`**. One purpose: does this change alter the picture, on the very same frame. Settings: checkout; the patch (file, old text, new text) or a patch file; the switch's values (old, new, none); views (the hub's own camera, a `map-stills` place, an eye); lights; how many times to redraw; the lines (3, 10, 25); `again` to measure the frame's standing noise. Out: three PNGs a view, a json of counts and the worst cells; exit 1 if a switch did not go in. First real use: the beams (0 pixels by day was the claim of `beams_pair.cjs`), then the shadows' four readings against nine.
2. **`world/build-dry`**. One purpose: build a place in node and count what it put down, before any browser. Settings: checkout; places (names, or all of an area); the lamp limit (12); what to report (triangles by draw, by source line; bad points; lowest and highest against the ground; farthest point from the middle); `plates` (every road has its sign, nothing off the sheet). Exit 3 on a fault. First real use: the next stop or place on the map; `map-stills` could call it first.
3. **`room/edit-once`** (or a tool beside `bench.js`, not a bench: see below). One purpose: change files by exact text, every piece found once, or nothing is written. Settings: a json of `[file, old, new]`; `nth`; `all`; keep line ends; `try`; `check` (run `node --check` after); a byte limit for a page; open cells (`@@NAME@@`) that must all be filled. First real use: any builder's next edit; tonight it would have replaced about 49 scripts.
4. **`room/close-a-job`**. One purpose: one commit of exactly the named files, then the hand-back, the map line and the carry with the new sha in them. Settings: worktree and branch; the files; the message file; the hand-back, map line and carry edits; `try`. It stops when a changed file is not named or a named file is not changed, and when the carry would be too long. First real use: the next hand-back of any seat.

No fifth. The land scripts belong on `land-from-above`, the shooters on `map-stills`.

## Wrappers and edit scripts

Wrappers that only wait, lock or launch (all READ):
- `shoot.sh`: takes a run slot (`heavy-run.js --run --priority belownormal --cmd "<words>"`), then `run6.cjs`.
- `run6.cjs`: refuses if his hub or his game is open, or the graphics card is at 80 degrees or more; then `bench.js use map-stills`; kills it after six minutes.
- `draft1.sh`: one call of `shoot.sh` with seventeen shot names.
- `night.sh`, `round.sh`, `sky.sh`: slot, then the touched tests in the background beside `night.cjs`.
- `halo.sh`: slot, then `halo_shoot.mjs`, the log's tail.
- `streets/look.sh`, `gooseneck/look.sh`: the node check first ("STOPPED BEFORE THE BROWSER"), then slot and shooter, then the log with the browser's warnings filtered out.
- `gooseneck/go.sh`, `ringroad/bake.sh`: wait until the hold file is gone (poll every 3 s), bake the land through a slot, then look.
- `ringroad/look.sh`: wait out the hold, refuse if his game is open, then the bench with `--eyes`.
- `halo_edit.sh`: an edit, `node --check`, the file's tail.
- `rd.sh`: one line, prints a range of a file cut to 900 columns (a way to read files with very long lines).
- `check.sh`, `time.sh`: tests then `cargo check`; two timing programs one after the other.
- `streets/open.sh` (LISTED): makes the worktree off a handed-on head.

Every one of them sets the same environment line for the browser library by a path on this machine, and seven of them type the same slot line. One shared launcher would replace all of these: wait out the hold, refuse when his hub or game is open or the card is hot, take the slot with a sentence, end after n minutes, filter the browser's warnings from the log, pass the exit code on. The benches already take their slot themselves; what is missing is the same for a seat's own script, and the browser library's place read from one setting instead of typed in ten files.

Edit scripts: one shared tool would replace all of them (proposal 3). The same helper appears under five names (`edit`, `swap`, `once`, `put`, `one`). The real variations are listed in the table's first two rows. Two things it must keep: the function form of replace, and CRLF put back as it was. Whether it is worth it is a fair question: an edit script is a workaround for the editor's exact-match tool on files with 900-character lines, and each is two minutes of typing. The saving is in the 16 record edits and the 4 commits, where the checks (size, branch, file list) are the hard-won part.

## The `chk` folder

Four copies of the app's own modules with the ending changed to `.mjs` (`desert`, `sky`, `sun`, `solar_carpark`), made 02:24 to 02:33 during the night job. Their imports still point at neighbours that are not in `chk/` (`./sizes.js`, `../areas/links.js`), so they cannot run from there. Inferred, not confirmed: they were copied so that `node --check` reads them as modules (a `.js` file under the app is taken as a plain script), a syntax check after an edit. No script in the folder names `chk/`; `halo_edit.sh` and `skywork/close.sh` later use `node --check` on the file in place. If that is right, the need is one setting on the edit tool (`check`), not a bench.

## Other files, by kind

- Pictures: about 700 jpg and png. Folders of bench passes (`draft1`, `draft1n`, `draft2`, `bench/first`), the night views (`night`, `sky`, `base`), `beams`, `shade`, `halo1` to `halo4`, `streets/before`, `now`, `pairs`, `gooseneck/before`, `now`, `pairs`, three land drafts each for streets, gooseneck and ring road, the star pictures in `skywork`.
- Logs: one per run (`n1` to `n3`, `halo1` to `halo4`, `shade_*.log`, `before.log`, `now.log`, `bake.log`, `look1.log`), and `.tap` files of test runs.
- Json: `stills.json` of each bench pass, `pick.json`, `skywork/fit.json`, `streets/carry.json`.
- Messages and records: `*.msg` (commit messages), `handback.md`, `mapline.md`.
- `gooseneck/without/`: a whole copy of the app's world and tools without the gooseneck (about 300 files), the "before" tree for the pictures. Not scripts of the seat. `gooseneck/land_before.bin` and `line_before_flow.js` are kept states of one file.
- `streets/new/`: five new source files written in scratch and then put in by `apply.cjs`.
- Worktrees: the listing shows two untracked files only: `eyes.js` in the `map-stills` bench of `c-l405-rec` (the widening, not yet committed there), and `ring_line.js` in `c-l405-ringroad` (the job in hand). The other nine worktrees show none.

## Not read

- Bodies of the scripts marked LISTED (their first one to twelve lines only).
- `night1.cjs`, `night2.cjs`, `night3.cjs`: first lines only; they look like edits of the night's source, not shooters. Not checked.
- `page.cjs` and `seepage.cjs` past their heads; `page/index.html`.
- Any log, `.tap`, json or picture: counted by name, not opened. So "ran n times" is from file names, not from the logs' contents.
- `gooseneck/without/`: listed only.
- The worktrees: I did not run git; "untracked" is the listing's word.
- `_tools_dump.txt`, `_lib_dump.txt`, the single-letter `.txt` files in `gooseneck/`: not opened.
- `ringroad/` was still being written while I read; `seats.mjs`, `loopends.mjs`, `plates.mjs`, `mapfix.cjs` came after the listing.

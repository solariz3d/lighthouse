# 11. What the scratch folders PRODUCED (outputs, not scripts)

Independent read, 2026-12-24, by the Third Place seat as a reader. Read-only. No shell was run, so times below come from
clock lines and "since" stamps inside the logs, not from file times. I did not read the other readers' compile.

## What I sampled

READ = opened. LISTED = name only (from a file list).

| folder | READ | LISTED |
|---|---|---|
| `r-l405-out` | all four build logs, `look.out`, `try1-valley.out`, `try2-look.guard`, `try2-eyes.out`, `try3-merge.out`, `try3-eyes.json`, `tests.txt` | the rest (about 230 pictures, `.tok` merge folders) |
| `a-l405-out`, `a-l405-cars-out`, `a-l405-paddock-out` | `commit_rec.log`, `README.txt`, `merge.txt`, `fifth.log`, `look2.log` | the rest |
| `a-l405-mirror-out`, `a-l405-town-out` | none | all |
| `b-l405-out` | `ring_count.md`, `ring_shed.md`, `lap.txt` | about 110 logs and json |
| `c-l405-out` | `streets/handback.md`, `halo1_day.log`, `mountain/bake3.log`, grep of run times | about 95 |
| `e-l405-out` | `breaks.txt`, `westrim/bake1.log` | about 36 |
| `o-l405-out` | `places_read.md`, `probe2/probe2.md`, `loop/pics/README.txt`, `sheet3b/card_sheet.md`, `cargo1.log` | about 70 |
| `p-l405-out` | `hitches_draft_for_O.md`, `clock/q1-before.txt`, `hidden/seams_was.txt` | about 180 |
| `lib-l405-ufo-out`, `lib-night-out` | `nine.log`, `mix.log` | the rest |
| `lib-l405-circuit`, `lib-l405-stops-out`, `lib-l405-roads-out`, `lib-l405-map-tools` | none | top level |

The workshop: READ the head of `benches/bench.js` and the `use_when` line of all five cards
(break-code, compare-versions, frame-times, green-jump, map-stills). I did not read their settings.
So "a bench lacks X" below means "the outputs show seats doing X by hand", not "I checked the card".

About one file in fifteen was opened. Counts across all seat folders come from one search, named where used.

## 1. Worth keeping, ranked

| # | what | kind | why |
|---|---|---|---|
| 1 | **Before / now / pairs pictures of one place from named eyes** | bench: widen `map-stills`, or a sibling | Every seat made it. See 1a. |
| 2 | **The try build** (merge, look, build, look, with a record) | bench, new | R did it three times by hand with no script. See 1b. |
| 3 | **The queue for heavy runs: say how long, and let cheap work pass** | change to the shared `heavy-run` tool, not a bench | The largest visible cost tonight. See 2. |
| 4 | **"Does it load in node" before the browser opens** | small shared helper, called by 1 and 2 | Three failures I read would have been caught in a second. See 2. |
| 5 | **What a view costs to draw: triangles and draws, by thing, no browser** | bench, new | B's count ran in 5 s and overturned a figure the room was steering by. See 1c. |
| 6 | **The card sheet: one piece on and off in one page, rows thrown out by rule** | check it against `frame-times`; a setting if missing | O made sheet1, 2, 3, 3b and five pairs. The rules for dropping a row are the value. |
| 7 | **Loading timeline by place** (`clock/` in P's folder) | setting of `frame-times`, if missing | Names which place makes long frames while coming in. Ten runs kept. |
| 8 | **Same land or not** (`same.json`, "none moved 2 cm") | small shared helper | P twice, O once, C once, each to prove a change left the rest of the land alone. |
| 9 | **Road seams and falls** (`seams_was.txt` / `seams_now.txt`, C's `joint.mjs` numbers) | small shared helper, or a test | Found the real cause of the sand strip after a named cause was wrong. |
| 10 | **Four written findings** | notes for the record | See 1d. They are in no tool and no tracked file that I saw. |
| 11 | Hand-back and commit message drafts (`msg*.txt`, `handback*.md`, `mapline*`, `carry*.md`) | nothing new | About 30 of them. The form is already fixed (VERDICT, BASE, SOURCES, NEXT). A template would save little. |
| 12 | The librarian's road drawing drafts (`plan0`..`plan6f.json`, `his_lines.json`, `today.png`, `new.png`) | unsure, see 4 | Seven plan versions is a loop, but I opened none of them. |

### 1a. The picture loop (item 1)

The same output, made again and again, by every seat:

| seat | folders that show it |
|---|---|
| R | `look`, `look2`, `look3`, `try1-look`, `try1-valley`, `try2-night`, `try2-stops` |
| A | `look1`..`look3` (paddock), `look`, `look2` (town, mirror), `first`..`seventh` (cars) |
| B | `rim/look_before2`, `look_after`..`after3`, `dive/before6`, `after6`, `motel/one`, `two`, `west/one`, `two`, `top1`..`top4` |
| C | `draft1`, `draft1n`, `draft2`, `ringroad/before1`, `look1`, `look2`, `mountain/look1`, `look2`, `streets/before`, `now`, `gooseneck/before`, `now` |
| E | `before`/`after` under `skin`, `peak`, `westrim`, `building`, `foot-before`, `foot-after`, `foot-after4` |
| O | `loop/pics` with `before`, `now`, `pairs`, `trial`, `side` |
| P | `roads/before`, `after1`..`after3`, `valley/before`, `now`, `last`, `hidden/before`, `now`, `night`, `join2/day`, `tar`, `west` |
| lib | ufo `one`..`four`, `joined`, `far6`, `far7` (each with `_before`, `_after`, `pair_`); night `now`, `a`, `b`, `b_first`, `page` |

What one turn costs, from the logs:

- R's full look: 74 pictures in each of noon and night, 267 s, 20 s of it the opening.
- A small look: 61 to 147 s for 2 to 14 pictures (C's logs: 61, 71, 82, 87, 98, 116, 125, 147 s).
- **The pictures themselves take 1 to 2 s each. The wait for the far places takes 60 to 75 s.**
  A's paddock look: open at 11 s, first picture at 71 s, all fourteen done by 85 s.
  R's night look: open 12.8 s, "the canyon stands" at 79 s, three pictures by 83 s.
  O's note says the same in words: 91 s for a trial, 75 of them waiting for the places.

So the turn is short only if one opening serves many pictures, and long because every seat opens again for each look.
What would shorten it:
1. **Wait only for the places the eyes can see.** An eye on a gas stop does not need the dam. This is the largest saving and no script has it.
2. **Before and now in one run**, same eyes, with the pair made at the end. O's `look.sh` does this (two trees, `--only`, `--trees`, `--back`, exit codes that name the reason). It is the best-specified one I read and its README is already a bench card in all but name.
3. **Eyes as a file.** `eyes.json` appears in R, O, P, E (`eye.json`), each in its own shape: pos and look, or metres along a named road, or a stop's name. One shape, with "metres along road X" and "at place Y" as ways to write an eye.
4. **Lights as a setting.** Seats used noon, night, 11:00 on 21 December, 08:00 on 21 June. The librarian's log even scored which hour puts the sun on a face best. That score is worth keeping as a setting ("best sun").

The `map-stills` bench exists for "stills from fixed cameras in four lights, beside the last pass". The logs show seats calling its
library (`benches/lib/hubworld.js`) from their own `shoot` scripts instead. Read that as: the bench's fixed cameras did not fit a
place that did not exist yesterday. The missing settings are the four above.

### 1b. How R builds and makes a try build (from logs only; R left no script)

Worktree: `r-l405-land`. Outputs: `r-l405-out`. Every heavy step goes through the heavy-run queue first.

**Tests** (twice: `tests`, `tests2`). One run writes three files: `.out` (empty when clean), `.tap`, and `.txt`,
a table of "pass fail skip file" a line. The second run waited for two slots.

**Look.** The full set once (`look`: 74 pictures x 2 lights, seven contact sheets, `stills.json`), then two short ones
(`look2`, `look3`: ten pictures, one sheet). This looks like the `map-stills` bench itself: the hold is labelled "map stills r-l405-land".

**Build**, the same every time:
1. Wait for the queue. (The first try build waited on R's own look, which held the tree.)
2. From try 2 on: print the shell's own cargo target folder, then the one used, which is the worktree's own `src-tauri/target`. So R points the build away from the shared target on purpose.
3. The Tauri release build. Full compile the first time: 2 m 19 s. After that only the app's own crate: 1 m 04 s to 1 m 21 s.
4. The installer is made (NSIS, one bundle).
5. Both files are scanned and printed with size and "no private paths".
6. From try 2 on: clock at begin and end, return code, the tree's hash after the build with the count of uncommitted files, a listing, a SHA-256 of both files, and a `RESULT build: rc=0` line.

Sizes grew each time: 81.3, 83.6, 86.1 MB for the app; 73.2, 75.4, 77.9 MB for the installer.

**Install: I found no install line in any R log I opened.** Either it was not done, or it was typed and left no trace. Unknown.

**A try build**, as the three show it:
1. Merge the seats' branches into the worktree. Try 3: plain git merge stopped on two files, `MAP.md` and `app/home/world/outside/desert.js`.
2. Each conflicted file was resolved in a folder holding `base.tok`, `ours.tok`, `theirs.tok`, `merged.tok`, `merged`: a three-way merge by tokens, not by lines. Done once as a trial (`try3-trial`), then for real (`try3-merge`).
3. Work out the eyes for the new places with a node one-liner that loads the tree's own modules and prints each stop's plot and how far the land is off its plan (`landLessPlan`), then the eyes as JSON (`try2-eyes`, `try3-eyes`).
4. Look with those eyes. The guarded form writes begin, exit code, seconds, the card's highest temperature, then the look's own log, then end and `RESULT`.
5. Build (above).
6. Look again at the built tree.

One turn of try 2, by its clocks: look 05:45:33 to 05:46:59, build 05:47:01 to 05:48:44, look two 05:49:58 to 05:51:18.
**Under six minutes of work.** Try 1's hold began 10:49 UTC, try 2's 11:45, try 3's build 12:31: about 45 to 55 minutes between tries.
The work is a tenth of the gap. The rest is merging, waiting and reading.

`build-try3.out` stops at the installer step with no sizes and no RESULT. It was cut short or still running when I read it.

Why a bench: it was done three times in one night by one seat from memory, the record lines were added partway (try 1 has none,
try 2 has all), and the steps do not vary, only the branches and the eyes. Settings: branches to merge, eyes file, lights,
target folder, whether to make the installer. The token merge is the part I would not fold in blind: see 4.

### 1c. The count that changed the question (item 5)

`ring_count.md` in B's folder. A script counted triangles and draws for 1,276 views in about 5 s with no browser.
It found that the figure the room was working against, 478 thousand, was **a sum of three views that never meet**; the true
worst view with all three in it is 291 thousand by night. And "roads 225,518" was not the road surface at all.
`ring_shed.md` then ranks ways to get lighter, and finds a piece nobody had counted (a 22,472-triangle shadow sheet).

This is the clearest case tonight of a cheap tool saving exploration. A bench "what does this view cost, by thing" with settings
for the view rule, day or night, and which things to count, would be used every time something is added to the world.

### 1d. Findings written down that live in no tool

| note | what it holds | where it should live |
|---|---|---|
| `hitches_draft_for_O.md` (P) | Eight causes of small hitches, ranked, each with the log figure that would prove it and the one that would rule it out; one timed and ruled out; a list of "looked at, and not it" | the record, as a research page; the "proves it / not this if" columns are worth copying as a form |
| `places_read.md` (O) | How a far place comes in, nine steps, with which step hands the frame back; that a shadow slice is drawn twice in one frame; that a leafed plant with over 7 named attributes builds its own shader each time | beside the vendored library's `PATCHES.md`, or a research page. It is knowledge about the library, costly to find again |
| `ring_count.md`, `ring_shed.md` (B) | the cost table and the ranked ways to shed it | the record; the table's numbers belong in the test that guards the budget |
| `probe2.md`, `card_sheet.md` (O) | The app's own processor bursts come every 2.02 s; a 1 ms node timer is useless on this machine (it ticks at 15.6 ms); rows are void when the card's load reads low or another seat's bake runs beside | the timing rules belong in the `frame-times` card as "what makes a row void" |
| `streets/handback.md` line 7 (C) | three corrections in the seat's own words, each one a tool gap: no node check before the browser; a cause named before measuring; small reads run inside another seat's hold | already in a hand-back; the first is item 4 here |

## 2. What cost the most time, as the outputs show it

**First: waiting in the queue.** One search over the seat folders: **179 "heavy-run: waiting" lines in 94 logs.**
(The librarian's folders are not in that count and show the same lines.) Nearly every picture, bake and build began with one to seven.
R's two-picture valley look took 21 s and waited through four holds first, from 11:02 to after 11:06 UTC.
Two slots, eight seats, and each look holds a slot for one to five minutes mostly to wait for places to load.
I cannot turn the lines into minutes: I do not know how often a waiting run prints. That is worth measuring.
Short jobs queue behind long ones. A 40 s bake with no browser waits behind a four-minute look.
Timing sessions take the whole machine: at least six exclusive holds are named in the logs I read.

**Second: opening the world again for every look.** 60 to 75 s of each look is the wait for far places (1a).

**Third: failures that a one-second check would have caught, found only after the queue.**
- E's west rim bake waited through three holds, then died at once: an identifier declared twice in `network.js`.
- C's halo stills waited through four holds, then died: the browser library was not found where the run looked (an environment variable was unset). Day and night both.
- C's first street look went out with the whole town missing, for want of one letter in an alphabet (its own hand-back).

**Fourth: the same file conflicting for different seats.** `outside/desert.js` conflicted in A's merge and again in R's try 3,
with `MAP.md` beside it. Both files are places where every seat adds one line.

**Fifth: a reading spoiled by a neighbour.** O had to withdraw three rows and one mean because B's bake ran beside the timing;
O's first probe text was wrong because an edit had commented out a loop. Both caught by another seat within minutes.

Small but everywhere: a four-line node warning (package has no module type) repeats once per import in the bake logs.
`mountain/bake3.log` is twenty lines of it before anything else. It hides real errors.

## 3. What a compile that looked only at scripts would MISS

1. **R's whole way of working.** No script exists. The try build, the build record, the token merge, the eyes one-liner are visible only in `.out` and `.guard` files.
2. **The queue.** Scripts call the queue tool in one line. Only the logs show 179 waits and who was waiting on whom.
3. **Where the time inside a look goes.** A script says "open, wait, shoot". Only the timestamps say the wait is 75 of 91 seconds.
4. **The findings.** The hitch ranking, the place-loading steps, the cost table and the timing rules are prose in `.md` files. No script holds them.
5. **Corrections and withdrawn figures.** "The first text of this file was wrong, and mine." A script shows the fixed version only.
6. **Failures.** A script that failed and was fixed looks like a script that worked.
7. **How many times.** Seven `plan` files, nine ufo logs, seven mountain bakes, four sheets. A script folder shows one tool; the outputs show the loop.
8. **Kept states.** `land_as_is.bin`, `land_valley10.bin`, `rimland.bin`, `p_join_land.bin`, `index.before.js.txt`, `look_a.patch`, `look_b.patch`, `look_mix.patch`, `map_rows.patch`. Why kept: to compare against later (the land), or to hold two looks side by side for him to choose (the three patches, with a page `index_three_ways.html`). The need: "keep this state under a name and put it beside another". The shelf in the workshop may already meet the first half. The second half, three ways shown on one page for pointing, is its own small purpose and I would make it a setting of the picture bench.
9. **Which workshop pieces were used around, not through.** The logs show `benches/lib/hubworld.js` called from scratch scripts. The library is the reused part; the bench's fixed settings were not enough.

## 4. What I am unsure of

- **File times.** I ran no shell command, so every duration is from a log's own clock. Loops whose logs carry no clock (the librarian's plans, the mountain bakes) I could count but not time.
- **How long the waits were.** Lines counted, not minutes.
- **What the five benches already take.** I read one line of each card. Items 6 and 7 may already be there.
- **Whether R installed anything.** No trace in what I opened. I did not open `tests2.txt`, `look2.out`, `look3.out` or `try1-look.out`.
- **The token merge.** I saw its folders, not the tool. It may be a shared tool already. If it is not, it resolves real conflicts and nothing I read shows the result was checked beyond a build that follows.
- **The librarian's folders.** Top-level names only, bar two logs. The circuit folder holds outside data with a licence file; whether that data may go in a tracked bench is for someone who reads the licence.
- **A's mirror and town folders, and most of B, C, E, P.** Listed, not read. A fuller read could change the ranking below item 5.
- **Sampling.** I chose notes by name (`.md`, `README`, `handback`), so findings kept in plainly named `.txt` or `.json` files are under-counted.

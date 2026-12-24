# 12. The older nights: what is left of them, and what they rewrote

Read 2026-12-24 by one independent reader. Read-only. Tonight's folders (l405, dated 12-24) were not opened.
READ = opened. LISTED = name, size or head only. TABLE = known only from the librarian's audit table, the folder itself is gone.

## The first thing: the older nights are gone

The scratch root was cleared on 2026-12-23 between 01:11 and 01:29, at his word (`lib-clear/old.js`, head line, READ).
`lib-clear/log-old0.txt` (READ): 168 folders listed, 168 gone, 0 failed. A second log holds the other half.
So there is no d76x, l39x, l38x or November folder to open. I could not sample fifteen to twenty-five old "out" folders. Nobody can.

What is left of them:

| What | Where | What it tells |
|---|---|---|
| The list of old folders with size and date | `lib-audit/scratch-L.txt` READ | 340 names, 12-03 to 12-23 |
| File kinds and bytes per folder | `lib-audit/look-L.json` READ (by a count script) | which nights held scripts, replays, models, tables. No file names |
| Unfinished work saved as patches | `lib-kept-2026-12-23/unfinished/` LISTED | 17 patches of app code from 10 old folders, with their base commits. Not scratch scripts |
| Replays found nowhere else | `lib-kept-2026-12-23/replays/` LISTED | 40 replays, 12-03 to 12-10 |
| The bench cards' "past variations" | `benches/*/*/bench.json` READ | each variation names the old lap it came from |
| The head of `bench.js` | READ | "at least 75 scripts that break code to test a test, in 55 folders", 12-02 to 12-22 |

The oldest scratch date in the table is 12-03. Nothing from November was in this root on 12-23.
The old script BODIES are lost. Every claim below about nights before 12-23 is from names, kinds and the cards. It is weaker than a reading.

## The old folders, grouped (TABLE)

339 folders in the audit table. 188 were small (under 400 files): real scratch pads. The other 151 were checkouts of the app or build output.
156 of the small ones held at least one script.

| When | Laps | Small folders | What the kinds say |
|---|---|---|---|
| 12-03 to 12-05 | l286 to l299, d690, d697, a-ls*, e-ls*, a-n23, a-ladder, p-grip | about 60 | the track builder and the car: track and car models in 40 folders, replays (3 GB in one), tables of driven laps (360 MB of .tsv), game .ini, .lua, .lut, .ai files |
| 12-06 to 12-10 | l300 to l324, d706 | about 45 | the room's own app and its tests: .tap test output starts here (p-l300 to p-l316) |
| 12-12 to 12-16 | l326 to l391, h-l377 to h-l390 | about 45 | the hub begins (l349, l359, l365: pictures and big scripts); small "h" folders of a few KB each |
| 12-21 to 12-22 | l392 to l401 | about 40 | the heaviest script nights: l393 2.2 MB of script in 10 folders, l398 1.8 MB, l401 1.6 MB. Folders named -ev, -evidence, -critic, -work |

File kinds across the small folders, by how many folders held them:
.js 121, .txt 105, .out 87, .json 81, .md 56, .cjs 43, .sh 38, .png 31, .log 29, .ini 24, .csv 24, .tap 22, .jsonl 22, .kn5 20, .lua 16, .cmd 12, .ps1 10, .py 9.

## What I could really read: the night of 12-22 to 12-23

This is the first night after the workshop began. It is "older than tonight" and it survives. About 20 places READ by head (first five lines), a few by body:

| Folder or loose files | Scripts | How read |
|---|---|---|
| b-l404-out | edit.js to edit7.js, edit_test.js, send.js, noise_same.mjs | heads READ |
| c-l404-out | count.js, pics.js, where.js, cause.js, pack.js, shadow.js, trial.js, green.keep.js | heads READ |
| o-l404-out | find.js, pair.js, pics.js, both.js, end.js | heads READ |
| a-l404-out | time_makers.cjs, time_lip.mjs, same.sh, pairs.sh, card.sh, finish.cjs | heads READ |
| p-l404-out | crop.cjs, two.cjs, rejudge.cjs, fill.cjs, go.sh; edit.cjs to edit7.cjs LISTED | heads READ |
| e-l404-out, e-l403-out | logs only: green-1, lanes-1, same-1, cars-1, sheet1, plant2 | heads READ |
| loose lib-* files in the root | about 60 scripts: -edit, -look, -spots, -lies, -sheet, -diff, -cost, -picks | 20 heads READ, the rest LISTED |
| lib-drive | drive.py to drive7.py, canyon.py, fix.mjs to fix7.mjs, page7.mjs, chk.cjs, prof.mjs | 4 heads READ |
| lib-pages | sheet.js | READ |
| lib-clear, lib-audit | clear.js, old.js, keep.js, his.js, wt.js, look.js, laptime.js, boardlap.js | old.js and look.js whole, the rest heads |
| c-l404-palms, p-l404-noland, lib-railgap, lib-shots | whole checkouts of the app | skipped |

## Purposes written more than once, ranked

Counts are files on the night of 12-22/23 only, unless a row says otherwise. One night, after the workshop existed.

| # | Purpose | Copies | Where | How the copies differ | Best copy to start from |
|---|---|---|---|---|---|
| 1 | Change a file by exact text: the old text must be found once, or stop; keep the line endings | about 40 files | b-l404-out edit*.js (8), p-l404-out edit*.cjs (7) and fill*.cjs (4), c-l404-out edit.js, lib-*-edit*.js (13), lib-split.cjs, lib-drive fix*.mjs (6) and page7.mjs | The same five-line helper, typed again in every file under a new name: `edit`, `rep`, `one`, `once`, `sub`, `r`, `cut`. Some count the matches and name the file in the error, some only say "missing". Two (c-l404 cause.js, shadow.js) use it to make a changed copy of another SCRIPT and run that | b-l404-out/edit.js: takes a list of pairs per file, counts matches, names the file, keeps CRLF |
| 2 | A small script that runs one or more heavy jobs in one machine slot, with its own log, its own exit code and a clock that ends it | about 10 | a-l404-out same.sh, pairs.sh, card.sh, go.sh, run6.sh; p-l404-out go.sh, two.cjs; o-l404-out both.js, pics.js; lib-lie-job.sh | All re-type the browser's path setting, the log name and the minutes. lib-lie-job.sh also waits for the timing hold by hand | p-l404-out/two.cjs: several named runs in one slot, each with its log and exit code, tail printed |
| 3 | Stills from cameras placed by hand, old against new | 8 | lib-rail-look, lib-ramp-look, lib-hub-look, lib-hub-look-road, lib-hub-theme-look, lib-lie-look, lib-roof-look, lib-lot-look | Each works its own camera poses out from the hub's sizes, then calls the shared page opener. The poses are the only real difference | the map-stills bench, if it takes a pose given on the line. lib-rail-look.js shows the shape of what is asked |
| 4 | A measurement made in the live page, a change switched on and off in pairs in chance order, no file changed | 8 | b-l404-out send.js; c-l404-out trial.js, pics.js; o-l404-out find.js, pair.js; lib-still-trial.js, lib-frame-profile.js, lib-lot-when.js | All use the shared page opener (good). All re-type the same three camera places (hub, outside, map) with the same numbers, and the same "end myself at 5 min 40" line | o-l404-out/pair.js for the paired trial; the frame-times bench's "beside" setting already grew out of this on 12-23 |
| 5 | Numbers worked out in node from the world's own modules, no browser: timings of makers, triangles, land heights, sizes | about 14 | a-l404-out time_makers.cjs, time_lip.mjs; lib-cost.cjs, lib-patches.mjs, lib-hub-theme-measure.mjs, lib-ramp-num.mjs, lib-spots*.cjs (3), lib-lot-spots.mjs, lib-close.cjs, lib-picks.js; lib-drive prof.mjs, grid.mjs | Reading the land file and parsing it is typed out at least three times (lib-patches, lib-hub-theme-measure, lib-drive/prof). Loading the 3D library in node is typed twice | a-l404-out/time_lip.mjs: says what it prints, takes the checkout as an argument |
| 6 | Read a PNG by hand (unpack, undo the row filters), then compare, crop or mark | 3 in one night | c-l404-out where.js; p-l404-out crop.cjs, rejudge.cjs | The same reader typed three times. where.js reads pictures with and without see-through; the other two only without. The bench's own same.js already holds picture code, and two of the three import part of it and still re-type the reader | c-l404-out/where.js: where two pictures differ, as a dimmed picture with red dots, or a crop of was, now and dots side by side |
| 7 | One sheet of many pictures, before beside after, made with a headless browser | 5 | lib-hub-sheet.cjs, lib-lie-diff.cjs, lib-lie-diff2.cjs, lib-pages/sheet.js, lib-pages.js | Two only lay pictures in a grid. lib-lie-diff measures each pair first and puts the worst pairs on the sheet. lib-pages.js puts the pictures inside one page file | lib-lie-diff.cjs |
| 8 | Finish a job by script: fill the gaps in the hand-back page, add the map line, run the last tests, commit by path | about 8 | p-l404-out fill.cjs to fill4.cjs; o-l404-out end.js, fin.js; c-l404-out fin.js; a-l404-out finish.cjs, mend.cjs | Each is tied to its own lap. They are row 1 again plus a test run | o-l404-out/end.js: says each step and its condition in the head |
| 9 | Break code to see whether a test notices; run the same tests on two versions | 75 scripts in 55 folders, 12-02 to 12-22 (bench.js head; not seen by me) | the old folders, now gone; 22 old folders held .tap output | Already benches: break-code (10 variations from laps D081 to D752) and compare-versions (9). On 12-23 no l404 script re-typed either | the two test-proof benches |

Rows 1, 2, 6 and 8 are not about the world at all. They would show up in any kind of night.
The table of old kinds agrees for rows 1 and 2: .sh in 38 old folders, .cmd in 12, .ps1 in 10, and .js or .cjs in almost every folder with a script.

## Written once, worked, worth a shelf

| Tool | Where | What it does | Why keep it |
|---|---|---|---|
| The frame profile pair | lib-frame-profile.js, lib-profile-read.js READ | Takes the browser engine's own profile over frames at the three places and with an empty scene; the reader sums self time by function | The only script that says WHERE the script time of a frame goes. Its result files are still in lib-frame-profile/ |
| Which checkouts are safe to delete | lib-clear/wt.js READ | Finds every checkout in the scratch root, asks git: changed files, commits not on the server, remote | Needed at every clearing. It is what let 168 folders go with none lost |
| The audit look | lib-clear/look.js READ whole | Per folder: bytes, files, kinds, a hold, and whether a hand-off page names it | The only record the old nights left. Next time it should also write the file NAMES of scripts; then a compile like this one could be done after a clearing |
| Replays found nowhere else | lib-clear/keep.js, his.js READ | Matches scratch replays against his own replay folder by size, keeps the ones that exist only in scratch | Track and car nights make replays; this is how 40 were saved |
| Two 3D site files, shape by shape | lib-lot-same.cjs READ | A sum per node of points and materials, old against new: which shapes changed | Any change to a built site file wants this |
| Where the hours of a lap went | lib-audit/laptime.js, boardlap.js READ | From the seat files and the board: each order to the hand-on that answers it, wall minutes and minutes waiting on tools | The room's own time, measured. Written 12-22 |
| Which objects ever move | o-l404-out/find.js READ | Runs the hub through a day in flight and lists what moved | The base fact under "leave still things alone" |
| Renders for a design page | lib-drive/drive.py to drive7.py LISTED, head of the first READ | Blender renders of a place in several versions and views, on the hub's own land | Seven versions of one 30 to 56 KB file in one sitting: it grew by copying. A render bench with version and view as settings would have been one file |

## A good old tool the later night did not know

I can show this only inside 12-23, because older bodies are gone.

- The picture reader. The map-stills bench has same.js with picture code since 12-23. In the same night c-l404-out/where.js, p-l404-out/crop.cjs and p-l404-out/rejudge.cjs each typed the reader again. P imported the bench's `png`, `diff`, `judge` and still re-typed the reading half. The reader is not offered by the bench, only the writer and the judge.
- The three camera places. Five scripts carry the same three poses as numbers. One wrong digit in one of them would not be seen.
- lib-lie-diff.cjs (measure every pair, show the worst) was written at the root as a loose file; lib-hub-sheet.cjs and lib-pages/sheet.js, the same night, made plain grids with no measure.

From the cards: the "past variations" of break-code run from D081 to D752. That is the clearest sign of a good tool unknown for weeks: ten forms of one purpose, each found again by a different seat.

## Kinds of work a world-building night does not show

All from the TABLE and the kept folders. No script was read, because none is left.

| Kind | Nights | Sign | What those nights most likely rewrote (my guess, marked as a guess) |
|---|---|---|---|
| Exported tracks and the car | 12-03 to 12-09 (l286 to l297, a-ls*, e-ls*, a-n23, d706) | models in 40 folders, game .ini in 24, .lua 16, .lut 10, .ai 12 | unpack and read a track or car folder; change one car value and drive again |
| Replays and driven laps | 12-03 to 12-10 | 40 kept replays named run1 to run15, check6, check7, f1ref; .tsv tables 360 MB, .csv 58 MB | read a replay or a lap table into numbers; compare run N with run N+1. Fifteen numbered runs in one folder is the same loop a bench settles |
| His own records | d697 | a kept archive with aim, jump_practice, replay | read his laps as the bar to match |
| Tests of tests | 12-06 to 12-22 | .tap in 22 folders, .out in 87, folders named -critic, -ev | now the two test-proof benches |
| The room's own app | 12-14 to 12-22 (h-l377 to h-l390, l395 to l401) | small folders, test output, .rs in 11 | unknown. Folder names: paneverb, deletegate, lapgates, hooks, lock, selfinstall |
| Documents and pages | l349, l359, l392, lib-drive | .html in 11 old folders | build a page with pictures inside it, then check it opens. lib-pages.js and lib-drive/chk.cjs are the 12-23 copies |
| Audio | none found | the audio files in the table sit only inside whole checkouts | nothing to report |

## Did the workshop change anything after 12-22?

Yes, for world work. Not yet for the small tools round it.

Signs it changed:
- A uses log exists: 104 lines, the first on 12-23 at 09:08. It is NOT under the scratch root named in the task. It sits under the OS temp folder, in `benches/`, beside three station folders (frame-times, green-jump, map-stills).
- On 12-23: 52 uses by seven seats. map-stills 28 (A, B, C, O, P, R), frame-times 12 (A, E, P, R), green-jump 12 (A, B).
- E's two l40x "out" folders hold no script at all: only bench logs (green-1, lanes-1, same-1, cars-1, sheet1, plant2).
- Eight scratch scripts of that night open the hub through the bench's shared page opener instead of typing a browser launch.
- The cards grew the same night: frame-times gained the cost sheet, the opening by second, the lanes and "beside"; map-stills gained any-car and same-pictures. New need went into a setting, as he asked.
- No l404 script breaks code to test a test.

Signs it did not reach:
- break-code and compare-versions have no line in the uses log on this machine. Either nobody needed them on a world night, or they are used another way. I do not know which.
- The benches are borrowed across seats by path before they land (scripts name another seat's checkout for the shared opener). A copy by path goes stale and breaks when that checkout is cleared.
- Rows 1, 2, 6, 7 and 8 above were all typed again after the workshop began: about 65 files in one night.
- The librarian's own work that night is about 60 loose scripts in the root, none through a bench.

## What a one-night compile would miss

- The room's work is not only the world. A week of track, car and replay work (12-03 to 12-10) left no script to read, only kinds. A compile of tonight will rank world tools first and may propose nothing for the track builder.
- The clearing itself. The best source for "what did we keep rewriting" was deleted the day after the workshop began. The audit kept sizes and kinds, not names.
- The plain helpers (rows 1 and 2) look like nothing in one night. Over a night they are the largest count by far.
- Tools used once a fortnight (checkout safety, replay keeping, lap time) never repeat inside one night, so a one-night count scores them zero.

## Unsure, and not sampled

- Every count for nights before 12-23 comes from the audit table or from the head of bench.js. I read none of those scripts.
- The 12-23 counts are from names and five-line heads. I read few bodies. "About 40" edit files is a count of names like edit*, fill*, fix*; some may do more than edit.
- I did not open the 17 kept patches. They are app code, not scratch scripts.
- I did not open the second clearing log, the 35 MB sweep list, or any checkout.
- I do not know why the uses log is under the OS temp folder and not the scratch root. If the room's sweeper clears that temp folder, the log goes with it. Worth one look by someone who holds the tools.
- 24 lines of the uses log dated 12-24 carry no bench or seat name. They are tonight's; I left them.
- Whether map-stills already takes a hand-given pose (row 3) I did not check in its run.js.

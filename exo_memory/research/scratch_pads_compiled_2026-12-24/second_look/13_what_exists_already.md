# 13. What exists already

Second look, one independent reader, 2026-12-24. Read-only. About twelve minutes.
I did not read the compiled list this checks. Nothing was run except `git worktree list`, `git branch --list`, `git diff --stat` and `git status --short`.

Marks: READ = I opened the file (often only its head). BY NAME = seen in a listing or a search hit, not opened.
Builder paths are from the builder repo's root. Lighthouse paths start `consonance/` or `exo_memory/`.

## The short answer

Most of the twelve purposes have something already. Four have it fully. Six have a real piece that is buried inside one bench or one test file and is not offered as a thing to call. Two have nothing.

The pattern: the code exists, but it is a private function inside a `run.js` or a `.test.js`, so a seat who searches for a tool by name finds none.

## The table

| # | Purpose | Exists? | Where, and how to call it | What is missing |
|---|---|---|---|---|
| 1 | Edit by exact match, once or nothing | partly | `consonance/benches/test-proof/break-code/run.js` lines 32-50 (READ): `swap(text, {from, to, nth})` and `plan(tree, row)` | Not exported, not in `lib/`. No command that writes your own file. See below |
| 2 | Wait for the machine | partly | `consonance/tools/heavy-run.js` (READ, head and CLI) | No card temperature anywhere. His-app guard is split in two places. See below |
| 3 | Commit named files, fill hand-back and map line with the sha | no | `consonance/tools/commit-gate.js` (READ head) only refuses a commit that takes another seat's file | Nothing does the commit, nothing writes the sha into a hand-back or a map line |
| 4 | Hub headless, pictures | yes | `bench.js use map-stills ...`; `consonance/benches/lib/hubworld.js` `openHub()` (READ) | Own cameras, driver's view, before-beside-now are on a branch, not on main. See below |
| 5 | Read the baked land | yes for reading; partly for the rest | builder `app/test/landfile.js` (READ): `openedLand()`, `landBytes()`, `FILE` | No compare of two land files. Flood and top-down picture exist only as one records script |
| 6 | Build a place in node, count triangles | partly | builder `app/test/world-solids.test.js` (READ head): `openSolids()` is exported | It answers "how near is a face" and "what am I inside". No triangle count or bad-number check offered by it |
| 7 | Frame timing | yes | `bench.js use frame-times ...` (READ card): 30 settings | Nothing found missing |
| 8 | Compare two pictures, side-by-side sheet | partly | `map-stills` settings `same` and `against`; `same.js` `diff()` and `judge()` (READ head) | Only for pictures of the hub that the bench itself took. No command for two arbitrary picture files |
| 9 | A page of pictures to choose from | no | Nearest: `map-stills` contact sheets (`sheet_<group>.jpg`, `beside_<group>.jpg`), which are one picture, not a page | No generator or template found. Not searched deeply (see "could not check") |
| 10 | Merge where two branches changed the same long line | no for the merge; yes for the trial | `bench.js use compare-versions --versions main,main+one+two` (READ card) | It tests a trial merge and names the conflict. It does not resolve one |
| 11 | Build and install with a way back; try build | yes for install and release; no for "try build" | builder `scripts/install-local.ps1` (READ head), `src-tauri/release.cjs` (READ head lines) | No tool named for a try build. `landing-train.js` stages a checked build (README, READ) but is for landings |
| 12 | Quotes against sources; what was said; page or PDF to text | partly | `cite-check.js`, `haiku-reader.js`, `lineage-rip.js`, `sourced.js`, `job-context.js` | No quote-against-source checker for prose. No PDF or page to text in either repo |

## 1. The edit script

What is there (READ, `break-code/run.js`):

- `swap(text, {from, to, nth})` returns `{ text }`, or `{ why }` "when the place is not exactly one place".
  The reasons it gives: "the text is not there"; "the text is there N times; make it longer, or say which with nth".
- Line ends: "Line ends follow the file." If the file has CRLF, `from` and `to` are turned to CRLF before matching. So CRLF is kept.
- `plan(tree, row)` does several swaps over several files in memory and collects every reason first. The card says: "Rows that do not fit the code are all named before anything runs." That is the all-or-nothing rule.

What is not there:

- `swap` and `plan` are not exported from `run.js` and are not in `consonance/benches/lib/`. `lib/tree.js` has no swap.
- The bench only writes into its own standing checkout, never into the caller's files ("Your own files are never written").
- So a seat cannot call it to edit its own worktree. It has to retype it.

Other helpers of the same kind, each private to one file (search hits, BY NAME):

- `consonance/launch.open.test.js` line 61: `function swap(text, swaps)`.
- `consonance/tools/jev-variants.js` line 86: `once(s, m)`, true when `m` is in `s` exactly once.
- `hubworld.js` `patches: [{ id, file, from, to }]` with `hub.applied()` naming "those whose line was found once and changed". This is the same rule for files as they are served, never on disk.
- No `replaceOnce`, `swapOnce` or `exactlyOnce` anywhere in `consonance/`.

Judgment: the function exists three or four times. A new edit bench should lift `swap` and `plan` out of `break-code/run.js` into `lib/` and add a writer, not write a fifth one.

## 2. Waiting for the machine

`consonance/tools/heavy-run.js` today (READ: head lines 1-140, CLI lines 856-1063):

| Call | What it does |
|---|---|
| `node heavy-run.js --run [--exclusive] [--timing] [--priority belownormal\|idle] --cmd "<what>" -- <program\|script.cmd> [args...]` | Takes a slot, runs the program, releases. Quoted from its usage line |
| `--exclusive` | Writes `heavy-run.hold`, waits until every slot is free of others, then runs alone. Others wait while the hold stands |
| `--timing` | "marks a timing session: another seat's --status exits 1 while it runs" |
| `--priority` | belownormal or idle only; "set before anything starts, so all the run starts inherits it" |
| `--status` | Who holds what |
| `--pause --cmd "<why>" [--minutes N]` | A hold with no slot, default 180 minutes, at most 12 hours. `--resume` ends it |
| `--wait-game [--max-minutes N]` | Waits while a game of his runs. Reads the process list every 30 s. Exit 0 clear, 3 gave up (default 240 minutes), 2 list unreadable |
| `--profile [key]` | This machine's `heavy` settings: cpus, concurrency, slots, timing, games |
| `require('./heavy-run.js').hold({ cmd, exclusive, timing })` | The same from node |

Built in, with no flag: the wait itself. A second runner waits, names whom it waits on, polls every 2 s, and after 30 minutes fails loudly with exit 3 (`CONSONANCE_HEAVY_WAIT_MS` changes it). There is no flag called "wait" and no retry setting. A disk guard refuses under 20 GB free (exit 4). `CONSONANCE_HEAVY_CPUS` caps the cores.

The hold file: a hold older than 90 minutes is ignored loudly. A pause carries its own length.

"His app or game is open", in two places that do not agree:

- `heavy-run.js --wait-game`: `starcitizen` and `acs` always; `dz-world`, `dz-gym`, `dz-view` with a visible window; anything under `steamapps\common` with a window; the profile's `games`. The builder app and the hub preview are NOT in this list unless the profile names them.
- `consonance/benches/world/frame-times/run.js` line 19 and `felt.js` line 19 (search hit and READ lines): `HIS = ['acs.exe', 't180-track-builder.exe', 't-180 hub preview.exe']`, with `running()` (tasklist) and `watch(HIS, ...)`, which stops the run "within seconds when one of them is opened". `run.js` exports `watch` and `HIS`.
- Builder `scripts/install-local.ps1`: waits for the builder to close, `-WaitSec 3600`, never closes it.
- `consonance/tools/landing-train-dz3-guard.cmd` (BY NAME): a game guard for another project's landings.

The graphics card:

- Load, yes: `frame-times/run.js` `gpu()` and `quiet(log, minutes)`: "three calm looks at the graphics card in a row", calm is 15 % or less, gives up after the minutes. `felt.js` `card()` reads load and memory.
- Temperature, no. A search of `consonance/` for `temperature` and `nvidia-smi` finds only those load and memory queries. No hook, no lib, no tool reads heat.

Judgment: a "wait until free" bench would duplicate `--run`, `--exclusive`, `--wait-game` and `quiet()`. What is really missing is small: card temperature, one shared list of his programs, and `quiet()` and `watch()` moved out of `frame-times/run.js` so other runs can use them.

## 3. Commit with checks, hand-back, map line

- `consonance/tools/commit-gate.js` (READ head): refuses a commit that would take another seat's in-flight file. It was written because `git add -A` was used after a rule against it.
- `consonance/tools/stamp.js` (search hit): appends a dated entry to a master "with the time READ from the clock, never typed". Same idea, for time and not for a sha.
- `consonance/tools/lap-row.js`, `landed-live.js`, `chain-status.js` (search hits): they read state. None commits.
- Hooks `push-gate.js`, `sources-gate.js`, `send-gate.js` (BY NAME): gates, not doers.

Nothing found that commits named paths and then writes the new sha into a hand-back and a map line. I did not grep file bodies for it, only names and heads.

## 4. Hub pictures: main, and the newer version

On main (READ, `map-stills/bench.json`): `checkout`, `places`, `lights` (noon, low, dusk, night), `against`, `same`, `plant`, `cars`, `car`, `turned`, `at`, `body`, `scale`. Fixed cameras only: "The cameras are fixed on purpose."

Files on main: `run.js`, `same.js`, `standin.js`, `places.json`, `check.test.js`, `same.test.js`. There is no `eyes.js` on main.

`consonance/benches/lib/hubworld.js` (READ): `openHub({ root, cars, px, scale, date, hold, log })`, plus `ac`, `before`, `patches`, `carDraws`, `window.__hand`. Needs Chrome and a `puppeteer-core` in any scratch folder (`CONSONANCE_CHROME`, `CONSONANCE_PUPPETEER`).
`lib/standinhub.js` (READ head): a tiny fake hub for the benches' own checks.
`map-stills/standin.js` (READ head): the made-up car, `carKn5(root, {...})`.

Newer, COMMITTED on branch `c-l405-rec`, not on main (git diff --stat main...c-l405-rec):

```
consonance/benches/world/map-stills/bench.json    |  19 ++-
consonance/benches/world/map-stills/check.test.js |  14 +++
consonance/benches/world/map-stills/eyes.js       |  81 +++++++++++++
consonance/benches/world/map-stills/run.js        | 136 +++++++++++++++-------
```

Its card (READ in that worktree) adds four settings and widens one:

- `eyes`: "cameras of your own". A point `x,z,up to x,z,up`, a point in a place's own frame, or on a road "at driver's height in the right-hand lane: `<road's name> @ <metres along it> [back] [ahead <metres>]`", with a name and a lens. Or a small .json file.
- `roads`: the checkout whose roads and places are read.
- `before`: an older checkout photographed "from the very same spots", each place as one picture, before beside now.
- `areas`: all, near (within 2500 m of an eye), or names. "Far quicker where few are needed."
- `lights`: also any moment, `day=2026-06-21T10:30`.

Uncommitted changes under `consonance/` in the seven l405 worktrees: none (git status --short was empty for all of them).
The other six l405 branches change nothing under `consonance/benches` or `consonance/tools` against main.

Judgment: "a camera at any point" and "a driver's view along a road" and "before beside after" are done and waiting on a branch. A list made from main alone would call them missing.

## 5. The land file

One shared reader exists (READ):

- Builder `app/test/landfile.js`, ten lines: `FILE`, `landBytes()` (gunzip, as an ArrayBuffer), `openedLand(mouths)` (parsed). Its head: "THE BAKED LAND FOR THE TESTS, read in one place."
- It requires `app/home/world/outside/land.js` with plain `require`, so a node script can do the same. `tools/hub-land.cjs` also requires `land.js` directly (READ).
- Height at a point: the parsed land's `at(x, z)`; the solids helper also names `floorAt(x, z)`.
- `app/home/world/outside/landfile.js` is the page's side: `export async function openLand(from)` (search hit).

So a script does not have to retype the reader. `exo_memory/loop/map_l405_flood.mjs` (READ) retypes it anyway, on its line 3: its own gunzip, its own slice, its own import of `land.js`.

The rest:

| Want | What exists |
|---|---|
| Can a car leave the map | `exo_memory/loop/map_l405_flood.mjs` (READ). Usage in its first line: `node map_l405_flood.mjs <builder repo> <out.png> "[[[x,z],[x,z]], ...]"`. A flood from the hub over ground of 45 degrees or less, the ways out, the shortest way out. One-off: the walls are typed into it |
| A picture of the land from above | The same script writes a PNG with its own writer. Not a tool |
| Heights along a road | `tools/hub-roads-probe.cjs` (READ head): `node tools/hub-roads-probe.cjs [N ...]`, "does it fold, where does it end, how steep is it?" It is the hub's own drive only (loop, S-bend, spiral, landing), not the roads of the map. `app/test/hub-roads.test.js` "reads the same lay" |
| The map's roads | `app/home/world/outside/network.js` gives `ROADS` and `BRIDGES` (seen through `eyes.js` on the branch, which reads them). Tests `hub-network.test.js`, `hub-land.test.js`, `hub-river.test.js`, `hub-lake.test.js`, `roadside-*.test.js` (BY NAME, not opened) |
| Make the land | `node tools/hub-land.cjs [out file]` (READ), `--lean`; then `node tools/hub-lake.cjs` (MAP.md line 163) |
| Two land files compared | Nothing found |

## 6. Shapes in node, no browser

Builder `app/test/world-solids.test.js` (READ head). It is a helper as well as a test: `module.exports = { openSolids }`.

- `const W = await openSolids()`: "the land and the area builders (under a second)".
- `await W.area(name)`, `await W.hub(N)`, `await W.wild()`: lists of pieces as real triangles, built "by their own builders ... with a renderer that draws nothing".
- `nearest(pieces, points, reach)` and `within(pieces, points)`, and `W.land`.
- It carries the shims node needs (a `fetch` for the builders' own files, frames).

A script can require it today and get every area's triangles. What it does not offer by name: a triangle count per place, or a check for bad numbers. Those would be a few lines over its pieces. I did not open `hub-areas.test.js`, `hub-pack-list.test.js`, `hub-sizes.test.js` or `world-desert.test.js`, which may already count.

The cost sheet of `frame-times` (`sheet yes`) reports "draws, triangles and the bytes of its shapes" for each thing, but in a browser.

## 7. Frame timing: every setting on main

From `frame-times/bench.json` (READ). Thirty settings:

`checkouts` (required), `times`, `phases` (turn, idle, flight), `rate` (uncapped, paced), `quiet` (yes, no), `spike`, `cars-from`, `cars`, `window`, `scale`, `clock`, `idle-seconds`, `p95-bar` (7.2), `flight-speed` (400), `flight-bar` (6.9), `flight-pace` (2.78), `same-browser`, `sheet`, `places` (hub, outside, map), `frames` (40), `plant`, `settle-seconds`, `opening`, `opening-until` (areas, open), `opening-plant`, `opening-keep`, `car-draws`, `lanes`, `beside` (green:<metres>, cars:<draws>, checkout), `beside-places`, `pictures`.

Four modes in place of the phases: `sheet`, `opening`, `lanes`, `beside`. And `felt.js` beside `run.js`, "by its own command": the hub as he meets it from its first second.
Files: `run.js`, `cost.js`, `sheet.js`, `opening.js`, `lanes.js`, `flight.js`, `felt.js`.

Also on main: `world/green-jump` (READ card), for greenery that pops as the camera draws away. Settings: `checkouts`, `green`, `one`, `near`, `from`, `to`, `step`, `rise`, `bearing`, `light`, `cars`.

## 8. Pictures compared

| What | Where | Note |
|---|---|---|
| Pixel-for-pixel, with a verdict | `map-stills/same.js`: `diff(a, b, w, h)`, `judge(d)` gives 'same', 'edge noise' or 'DIFFERENT' (READ head) | Takes RGB bytes. Reached through `--same <old checkout>` |
| Side-by-side sheet | `map-stills/run.js` line 98 `sheet(browser, file, title, cols, rows)`; outputs `sheet_<group>.jpg`, `beside_<group>.jpg` | `--against <folder>` with no checkout "lay two finished passes side by side without drawing anything" |
| A look-match number | builder `scripts/lookmatch.js` (READ head): `node scripts/lookmatch.js diff --ref <folder> --ours <folder>`, mean CIEDE2000 with the 95th percentile (`src/lookmatch/metric.js` `compareImages`) | For track views against game shots |
| PNG reader | builder `app/test/png.js` `decode(buffer) -> { w, h, px(x, y) }` (READ); `src/texture/png.js`, `src/texture/image.js` `decodeImage` (BY NAME) | |
| PNG writer | builder `src/export/trackfiles.js` `encodePng` (seen in lookmatch's requires) | Also retyped inside `hubworld.js` `boxCar` and inside `map_l405_flood.mjs` |
| ffmpeg | No use found in `consonance/` or in the builder's `tools`, `scripts`, `app/test`, `src`, `src-tauri` | |
| `consonance/tools/imprint-measure.js` | Search hit for a PNG word; not opened | |

Judgment: a "compare two pictures" bench would duplicate `same.js` and the `against` setting. What is missing is only a way to hand `diff` two arbitrary files.

## 10. Merging

`bench.js use compare-versions` (READ card): `versions` (join several with + for a trial merge), `node`, `cargo`, `expect`, `take`, `append`, `overlay`, `repo`, `cargo-dir`, `home`, `minutes`. Variation `trial-merge`: "several branches joined, and where they conflict".
`consonance/tools/landing-train.js` (README, READ): merges every READY branch in its own worktree; "a conflict is named by file".
Neither resolves two edits to one long line. Nothing found that does.

## 11. Build and install

- `scripts/install-local.ps1` (READ head). Usage: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/install-local.ps1 -Tag <name> [-Installer] [-Built] [-InstallDir] [-WaitSec 3600] [-Token]`, plus `-Take` and `-Release -Token`. The way back: it "backs the installed exe up as .before-<Tag> (refusing if that backup exists)". It checks the installed exe is the built one. It has its own install lock, which "is not the heavy-run lock". Exit codes 0 to 8 are listed in its head.
- `src-tauri/release.cjs` (READ head lines): `node src-tauri/release.cjs`, builds the installer and scans it for the machine's paths, exit 2 if found.
- `scripts/prove_render.ps1`, `prove_render.js`, `build_platform_test.js`, `platform_test.js`, `soak.js`, `bench.js`, `test-fast.cjs`, `mutation-sets.cjs` (BY NAME).
- No restore command that puts `.before-<Tag>` back; the backup is made, the way back is by hand. No "try build" by that name.

## 12. Words and sources

| Tool | What it does | What it does not |
|---|---|---|
| `consonance/tools/cite-check.js` (READ head) | `node consonance/tools/cite-check.js <file.md>` lints which figures carry a command; `--run` re-runs each command and checks the figure is in its output | Figures only. It does not check a quoted sentence against a source file |
| `consonance/tools/haiku-reader.js` (usage line) | `--path <file> --question <text>`: "an EXTRACTIVE reader: Haiku chooses the lines, this code quotes them" | A reader, not a checker |
| `consonance/tools/lineage-rip.js` (READ head) | His own words, verbatim, from every seat's conversation files. `--dry-run`, `--seat`, `--root`, `--min`, `--json`. Its rules for what counts as his turn are written out | Writes to a private store; prints counts only |
| `consonance/tools/sourced.js` (usage lines) | `--file <jsonl>`, `--show unsourced`: turns with and without a source | |
| `consonance/tools/job-context.js` (usage line) | `<transcript.jsonl> ... [--json]`: where one job's context went | |
| `consonance/tools/librarian-cite.js`, `librarian-route.js`, `claim-replay.js`, `essay-provenance.js`, `pane-status.js` (search hits) | Resolve a citation; pull claims from a commit message; replay turns; who wrote what; what a pane last said | |
| Hooks `sources-gate.js`, `sourced-stop.js`, `claim-check.js` (BY NAME) | Gates on sources at send time | |
| PDF or page to text | Nothing in `consonance/` (search for pdftotext, pdf-parse, pdfjs: no hits) | |

`exo_memory/` holds some 5,900 script files, most under `handback/*_evidence/` (the glob stopped at 100). Names seen there: `find.js`, `turn.js`, `dump.js`, `extract.js`, `ghost-extract.js`. These are the hand-written transcript readers, written again per job. `claim-replay.js` says it runs `find.js / turn.js` "as they are".

## Tools that exist and seats evidently do not know

1. `swap` and `plan` in `break-code/run.js`: exact match, once or nothing, CRLF kept, many files, all reasons first.
2. `heavy-run.js --wait-game`, `--pause`, `--resume`, `--priority`, `--timing`, `--profile`. The README in `consonance/tools/` does not mention `heavy-run.js` at all.
3. `quiet()`, `watch()`, `HIS` in `frame-times/run.js`: the card-is-calm wait and the his-program watch.
4. `app/test/landfile.js` in the builder: the land in three names. The flood script next to the records retypes it.
5. `app/test/world-solids.test.js` `openSolids()`: every area as triangles in node in under a second.
6. `map-stills --against <folder>` with no checkout: a side-by-side sheet of two finished passes, nothing drawn.
7. `map-stills --same`: the pixel compare with a verdict.
8. `eyes.js` on `c-l405-rec`: own cameras and the driver's view, finished, not landed.
9. `hubworld.js` `patches`: change a file as it is served, found once or not applied.
10. `consonance/tools/scratch.js`: `lap`, `run`, `keep`, `hold`, `seal`, `snapshot`, `same`, `tools`. The scratch folders the seats write into already have a tool.
11. `consonance/tools/dupe-scan.js`: finds code written twice. It could be pointed at the scratch folders to count the very thing this list is about.
12. `consonance/tools/touched-tests.js --base <sha>`: the tests that read what changed.

The README problem: `consonance/tools/README.md` (READ, whole) describes five tools out of about 130 files, and four fifths of it is one tool. `bench.js find` covers benches only. There is no index of the tools.

## Where a new bench would duplicate

| Proposed purpose | Already there |
|---|---|
| Edit script | `break-code` `swap`/`plan`: lift into `lib/`, add a writer |
| Wait for the machine | `heavy-run.js`: add temperature and one list of his programs |
| Own camera, driver's view, before beside after | Land `c-l405-rec` |
| Compare two pictures | `same.js` `diff`/`judge`, `against` |
| Land reader | `app/test/landfile.js` |
| Shapes in node | `openSolids()` |
| Frame timing in any form | `frame-times`, 30 settings |
| Try a merge | `compare-versions` trial merge |
| Install with a backup | `install-local.ps1` |

Truly new: commit-and-fill (3); a page of pictures to choose from (9); resolving a same-line merge (10); two land files compared, and the flood and top-down picture as a kept tool (5); quote against source, and PDF or page to text (12); card temperature (2).

## consonance/benches/lib/, one line each

| File | For |
|---|---|
| `tree.js` (READ head) | A standing checkout in the station, one way to run tests and read results; `refuse`, `list`, `ownEnv`, `openTree`, `insideTree`, `testSpec` |
| `hubworld.js` (READ) | Opens a checkout's hub page headless under the app's content policy: `openHub`, `findChrome`, `findPuppeteer`, `boxCar`, served-file patches |
| `standinhub.js` (READ head) | A tiny fake hub for the benches' own checks |
| `shelf.js` (READ head) | Heavy inputs kept outside git: `bench.js shelve`, `shelf:<name>` |
| `fixture.js` (READ head) | A tiny real project with git history for the short examples |
| `no-hooks/README.txt` | BY NAME |

Benches on main: `test-proof/break-code`, `test-proof/compare-versions`, `world/map-stills`, `world/frame-times`, `world/green-jump`.
`bench.js` (READ head): `find`, `show`, `use`, `new`, `check`, `reset`, `report`, `shelve`.

## consonance/tools/, one line each

From each file's own first comment line (search hit) unless marked. Test files (`*.test.js`) and mutant files (`*.mutants.js`) are left out; nearly every tool has one.

Runs, locks, scratch, checks

| File | For |
|---|---|
| `heavy-run.js` (READ) | One heavy runner per tree; the hold, the pause, the wait for his game |
| `scratch.js` | Where temporary folders are made and the one way they are removed; lap folders, seal, snapshot |
| `janitor.js`, `janitor-task.ps1` | What the room leaves on disk, removed on a schedule; dry run by default |
| `leftovers.js` | Counts of what runs leave on the machine; read-only |
| `worktree-sweep.js` | Removes worktrees whose work is in main; dry run by default |
| `js-suite.js` | Runs every JS test in the repo |
| `touched-tests.js` | Runs the tests that read what changed |
| `mutant-harness.js` | The older mutant harness (before the `break-code` bench) |
| `dupe-scan.js` | Blocks of JavaScript written twice |
| `portable-paths.js` | Fails when a new machine-specific path lands |
| `text-census.js` | Fails when a tracked text file carries a raw NUL |
| `guard-census.js` | How many guards have ever been shown to fail |
| `commit-gate.js` (READ head) | Refuses a commit that would take another seat's in-flight file |
| `landing-train.js`, `landing-train-dz3-check.cmd`, `landing-train-dz3-guard.cmd` | Merges READY branches, checks, pushes; another project's check and game guard |
| `landed-live.js` | Is what landed on main live on this machine |
| `launch-hookcheck.js`, `launch-selfinstall.js` | The launch's hook check; puts a landed hook live at next launch |
| `relaunch.js` | Waits for one process to end, then opens the app again |
| `app-src.js` | The app's own Rust source as one text |

State, sync, ledgers

| File | For |
|---|---|
| `state-manifest.js` | Reads the state manifest, walks the data folder; also gives `dataDir` |
| `state-sync.js` | Moves the state set between two machines with proof |
| `state-block.js` | The room's current state as pointers |
| `ledger-union.js` | Unions the live ledgers with displaced copies |
| `handoff-check.js` | What this machine owes the other |
| `live-host.js`, `live-follow.js` | Which machine is the live host; the follower half of the live mirror |
| `close.js`, `close-small.js` | The last act before closing; which seats a compact would cut |
| `trip-check.js` | One row per trip (launch, union, close) |
| `seed-status.js` | What the seeder would decide for each bundled file |
| `chain-status.js` | One line: whose turn, and is anything uncommitted |
| `lap-open.js`, `lap-row.js` | Which lap is open; one row per lap |
| `open-items.js`, `whats-live.js` | BY NAME (open items; what is live) |
| `pane-status.js` | Is that pane still working, and what did it last say |
| `baton-wake.js` | A baton handed to a seat that was never told |
| `stamp.js` | Appends a dated entry with the time read from the clock |
| `ask.js` | The questions the automations put to him, with the fact attached |
| `d423-letters-swap.js` | A one-time correction of one data file; dry run by default |
| `consumer-relabel.js`, `gen-consumer.js` | The consumer tree: relabel, and (BY NAME) generate |
| `identity-diff.js` | "Identical except the one modification", made mechanical |

The board and conversation files

| File | For |
|---|---|
| `board-audit.js`, `board-bursts.js`, `board-compact.js` | The board's duplication numbers; burst forensics; remove launch replays once |
| `head-watch.js`, `replay-check.js` | The falsifier for the replay diagnosis; score a relaunch against transcripts |
| `tell-index.js` (README) | Counts five lexical tells on the board; never diagnoses |
| `catch-ledger.js` | BY NAME; the README calls it the room's only maturity computation |
| `deference-unit.js`, `order-parameter.js`, `vicsek-phi.js`, `agreement-spread.js`, `coupling-test.js` | Measures over the board: deference, alignment, agreement, coupling |
| `residue.js`, `balance-check.js`, `root1-score.js`, `contamination.js`, `imprint-measure.js`, `l039-power.js`, `forget-rate.js`, `corpus-age.js`, `shelf-reach-score.js`, `tj1-k-render.js` | Scorers for single experiments (several BY NAME) |
| `read-before-edit.js` | How much a pane reads before it first changes a file |
| `read-ledger.js` | Classifies a structural read before its outcome is known |
| `job-context.js` | Where one job's context went, from its transcript |
| `usage.js`, `usage-ledger.js`, `usage-median.js`, `tier-time.js`, `credit-pace.js`, `credit-switch.js` | Token use per seat; the 7-day figure; medians; tier time; the monthly credit |
| `prompt-events.js` | Every time the session survey appeared |
| `agent-first-call.js` | A check on a reader agent's first call |
| `lineage-rip.js` (READ head) | His own words, verbatim, across seats |
| `memory-sweep.js` | Sweeps per-seat memory for registered wordings |
| `label-watch.js` | The label-rule watch over hand-backs and replies |

Claims and sources

| File | For |
|---|---|
| `cite-check.js` (READ head) | A figure ships with the command that reproduces it |
| `sourced.js` | Turns with and without a source |
| `haiku-reader.js` | An extractive reader: a small model picks lines, code quotes them |
| `librarian-cite.js`, `librarian-route.js` | Resolve a citation; pull claims from a commit message |
| `claim-replay.js`, `claim-check-adapter.js`, `mistake-bench.js`, `mistake-bench-toolstub.js`, `reply-slot-replay.js` | Replay harnesses for claim checks |
| `carrier-drift.js` | A withdrawn claim whose carrier still asserts it goes red |
| `boundary-check.js`, `boundary-reminder.js`, `corrections-gate.js`, `dispatch-gate-report.js` | Did work leave without a sealed guess; reminders; gates' reports |
| `ferry.js` | Makes the un-ferried artifact visible |
| `essay-provenance.js` | Who contributed what to the essay folder |
| `second-vantage.js`, `vantage-disposition.js`, `vantage-sealed-scope.js` | The clock-fired blind reader and its bookkeeping |
| `curate.js` (README) | Routes atoms into topic documents |
| `swell-head.js`, `groove.js` | Music measures (README; BY NAME) |
| `jev-ask.js`, `jev-judge.js`, `jev-room.js`, `jev-shadow.js`, `jev-shadow-runner.js`, `jev-variants.js` | A second judge, mostly retired |
| `actors.js`, `pair-ledger.js`, `offramp-check.js` | BY NAME, not opened |

Builder `tools/` (BY NAME unless marked): `hub-land.cjs` (READ), `hub-lake.cjs`, `hub-roads-probe.cjs` (READ), `hub-walk-tape.cjs` (READ head), `hub-assets.cjs`, `hub-stars.cjs`, `kn5.cjs`, `kn5-move-gate.cjs`, `piecewise.cjs`, `bank-ramp-candidates.cjs`, `vendor-three.cjs`.
Builder `scripts/`: `install-local.ps1` (READ), `lookmatch.js` (READ head), `bench.js`, `soak.js`, `test-fast.cjs`, `mutation-sets.cjs`, `prove_render.js`, `prove_render.ps1`, `prove_render_dialog.ps1`, `platform_test.js`, `build_platform_test.js`, `export_words.js`, `texture_tiles.js`.
Builder test helpers that are not tests: `app/test/landfile.js`, `png.js`, `palette-fakedom.js`, `sky-fixture.js`, `soundrender.js`.

## What I could not check

- I ran nothing. Every "how to call it" is quoted from a head or a card, not tried.
- Tool lines marked BY NAME are from the file name alone. About fifteen tools have no first-line description that my search caught.
- Purpose 9 (a page to choose from): I searched `consonance/` for sheet makers only. I did not search `exo_memory/` (some 5,900 script files) or the builder for an HTML page generator. "No" there means "not found in the tools and benches".
- Purpose 3: names and heads only. A commit helper could be inside a tool I did not open (`close.js`, `landing-train.js`, `lap-row.js`).
- Purpose 6: I opened one test file. Whether `hub-areas.test.js`, `hub-pack-list.test.js`, `hub-sizes.test.js` or `world-desert.test.js` already count triangles or check for bad numbers is not known to me.
- Purpose 5: I did not open `land.js` itself; its exported names beyond `parseLand`, `HALF`, `pathAngle` and `at` are not confirmed. I did not open the land and network tests.
- Builder `MAP.md`: only the lines naming tools and scripts; four of them were too long to show.
- Builder `src-tauri/`: only `release.cjs`. The Rust side was not searched.
- Hooks: names only.
- The `c-l405-rec` version of `run.js` was not read, only its card and the head of `eyes.js`. Whether its checks pass is not known.
- Worktrees other than the seven named l405 ones were not compared with main.
- The private folder was not opened, as told.

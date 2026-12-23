VERDICT: GREEN
READ FIRST opened: 1, 2 (three hand-backs), 3. All before the first merge, whole.
BRIEF: held

# D764 second landing (Harmonia): the bench shelf is on main and works on D

**Pushed main 08c3aedbf** (`0058fa957..08c3aedbf`). checked: `git ls-remote`; gate row `allow`, 18:56:28Z.

## On main
| what | commit |
|---|---|
| the shelf (O, bd1c22bee; its fix 247de33b0) | c90a99443 |
| B's reading and retry (9d01671cd) | the merge after it |
| MAP.md, two lines | 08c3aedbf |
| the two local commits | e1fd3a0e0, 2003480a3 |

One conflict, `bench.js`: A's `find` line and O's `show` line kept. checked: no line any side added is missing.

## Tests, on the merged tree, base 0058fa957
- checked: `touched-tests.js --no-cargo`, driver named: 16 of 16 files. The cargo filter it names: 472 pass, 0 fail, 2 ignored. `portable-paths`: green. No reds.
- Not covered: the Rust code outside the filter that names COMMITTEE.md and MAP.md; no full suite, as told.

## Scan
checked: 14 commits, 1,625 added lines: no key, password, server address or real email. The control caught four planted lines of four.
checked: the shelf's repository is PRIVATE; its one release file, the copy on Z: and C's tar are all ca968cd8…5bb8.

## Settings and install, D
- `~/.consonance.json`: `bench_shelf_dir`, `bench_shelf_repo` added, the 26 old keys unchanged. Undo: `~/.consonance.json.bak-d764`.
- COMMITTEE.md to the release folder, blob 0d63f9c49, equal to main's. `install.ps1 -Check` exit 0. App not restarted.
- checked: `bench.js use map-stills --against shelf:hub-pass`, for real: found in 0.2 s, two pictures laid side by side, exit 0, nothing left in scratch.

## What L does
1. Pull main.
2. Add only `"bench_shelf_repo": "<the account>/bench-shelf"` to its `~/.consonance.json`. No `bench_shelf_dir`: without it, L fetches.
3. `gh auth status` must show that account.
4. Try: `node consonance/benches/bench.js use map-stills --against shelf:hub-pass --out <a folder with a finished pass>`.
5. COMMITTEE.md to its release folder.
L itself has not run it.

## Removed, left
- Removed after a look (no links, nothing uncommitted): O's and B's worktrees and branches, the five `*-d764-*-ev` folders, and mine once this is up.
- Left: `o-d764-t.txt` (a test log of O's); `r-d760-land`.
- `leftovers.js`: 0 fake roots, 0 orphan browsers, 0 long-running; tab proxies UNCALIBRATED.

## My correction, and one for the list
My first test run ran nothing: `heavy-run.js -- <cmd>` without `--run` prints nothing and exits 0. I caught it by the missing logs. It should refuse.

Wrong if: `shelf:hub-pass` is refused on D, or a car's file goes up from any folder.

BASE: C:/Users/nname/Desktop/lighthouse 0058fa957
SOURCES: exo_memory/loop/packet_d764_landing_shelf_2026-12-23.md; exo_memory/handback/p-d764-shelffix-O_2026-12-23.md; exo_memory/handback/p-d764-retry-B_2026-12-23.md
NEXT: librarian verify and give the all-clear when this is read

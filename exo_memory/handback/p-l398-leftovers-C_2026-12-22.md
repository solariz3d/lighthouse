VERDICT: GREEN
READ FIRST opened: packet `loop/packet_l398_leftovers_2026-12-22.md` (whole, his words in it); `loop/map_swarm_laps_2026-12-22-L.md` (:1-60 and :88-110; its middle, on models and rules, not read); `loop/map_suite_speed_2026-12-21-D.md` (whole); `research/INDEX.md` (scanned: one hit, `api_credit_lane_2026-12-21.md`, not opened).

# L398 leftovers (C): the credit figure in the status line, and the small JS debts

Branch `c-l398-leftovers`, worktree `C:/consonance-scratch/c-l398-leftovers`. Not installed.

## What he will see
checked: `node C:/consonance-scratch/c-l398-leftovers-ev/show.js` (the installed layout, a made-up home, 6 runs each; whole process, node's start included)

| State | Line | First run | Later runs |
|---|---|---|---|
| switch off | `7d 41% · cache warm` | 57 ms | 53-55 ms |
| on, no ledger | `7d 41% · cache warm` | 79 ms | 59-68 ms |
| on, one call | `7d 41% · credit $0.0035 of $200 · cache warm` | 62 ms | 58-64 ms |
| on, a normal month (17,486 calls) | `7d 41% · credit $61.20 of $200 · cache warm` | 92 ms | 58-63 ms |
| on, the whole credit (57,000 calls) | `7d 41% · credit $199.50 of $200 · cache warm` | 119 ms | 53-56 ms |

On L today the switch key is absent from `~/.consonance.json` and there is no API ledger (checked 01:03), so after the install the line looks the same until he turns the switch on and a call is made.

## The six items
1. **The figure.** `hooks/usage-ledger.js` `creditText`, placed after `7d N%`. It reads the switch from the config the hook already reads, so one installer row is enough: `tools\credit-pace.js`, `By = 'usage-ledger.js'`. The usage row is written before the credit is read, so a slow or failed credit read costs no row.
   - The ledger never rotates, and reading a full month's (21.6 MB) took about 140 ms. So the hook keeps a mark in `<data>/usage-ledger-state/credit-mark.json` and reads only what was appended (`paceSince`). It reads the whole file again on a new cycle, a merged-in or removed row, or a damaged mark.
2. **$0.00 on the first calls.** Under $1 the used figure shows four places, six under $0.001. If rows cannot be read, the status line says how many.
3. **Day 27.** The tool's line now ends `(assumed: only one credit date has been seen, so the 27th may not be a monthly day)`. **2026-12-27 is five days off:** the billing page's next date after it settles this, and `CYCLE_NOTE` in credit-pace.js can then go. The status line itself does not carry the caveat; there is no room for it.
4. **Comments.** Lap ids and room paths are out of haiku-reader.js's header, credit-pace.js, and the two app.js comments.
5. **The stale dream-gate comment** is corrected: log-trim.js has its guard at :28.
6. **The false green.** claim-check's test clears the variable before it loads the hook: 1 of 1 → 30 of 30 with `CONSONANCE_DREAM=1`. A new row runs one named row in a child under the variable.

## Red, then green
- Items 1 and 2: `node --test consonance/tools/{credit-pace,usage-ledger}.test.js` with the new rows on the old code → 10 and 3 failed; now 18/0 and 40/0. The later "rows unreadable" row was also seen red (17/1).
- Item 6: the new row without the fix → 29/1; with it → 30/0.
- `node .../mut.js`: 10 mutants, each red on a named row, control green. Run before the outside read's changes, not repeated after them.

## Seconds per test file
The same command both times: all five files at once, `node --test --test-reporter=tap consonance/<file>.test.js` (01:03 and 01:28; other seats' runs were going). Sum 29.0 → 5.0.

| File | Before | After | Rows |
|---|---|---|---|
| dream-gate | 23.5 (alone, by a helper: 33.0 and 34.2) | 1.5 | 101 → 101, the same names |
| usage-ledger | 3.7 | 1.4 | 34 → 40 |
| claim-check | 1.0 | 1.2 | 29 → 30 |
| credit-pace | 0.4 | 0.5 | 10 → 18 |
| haiku-reader | 0.4 | 0.4 | 37 → 37, test file not touched |

- **dream-gate:** two hooks were working on the live checkout. carrier-drift-watch scanned all of it (11 s and 15 s), and precompact ran `checkpoint.py --write` in it. They now get a small fixture room, and hooks run up to six at a time.
- **usage-ledger:** one row waited out a real 3 s watchdog. Timers of 5 s or less now fire at once, and a longer bound fails at the 5 s kill (checked with a 7 s copy: red).

## Two things found on the way
- **The old dream-gate test overwrote the live `exo_memory/loop/CHECKPOINT.md` on every run** (gitignored). My baseline and a helper's timing runs did it tonight, last at 01:11:12. The new one leaves it alone (checked: same mtime before and after a run). The next real compaction rewrites the file.
- **claim-check's row 3 was flaky, about 1 run in 500.** It looks for the figure `412` in the ledger, and a row stamped `.412Z` matched. It went red on me once. With the clock pinned to .412 it was 29/1 before and is 30/0 after.

## Tests changed because the rule changed
- credit-pace: three rows pin the printed line, which now carries item 3's words.
- `dev/shell/install-holds.test.js`: nine library rows became ten. That file is outside my list; the new installer row makes it red otherwise.

## Tests that read the changed files
- install-manifest, install-only, install-holds: 16/0. install-fresh-home, install-failclosed, launch-hookcheck: 20/0. credit-switch-wiring, portable-paths: 50/0. No lock, three files or fewer at a time; I withdrew a queued ten-file run because A and B held both slots.
- `gen-consumer.js --dry --json`: ships credit-pace.js; the unportable count is 64, as on the base. It exits 1 on the base too, because PRIV_PATTERN is not set here.

## Helpers
- **swarm-worker, dream-gate:** the speed-up and the comment. Its mutants are in `.../dreamgate/mutants.sh`.
- **swarm-worker, claim-check:** the fix, and which other files share the fault.
- **swarm-worker on Fable, outside read:** no must-fix, nine points. Five changed something: the watchdog bound my test no longer held, a comment that claimed more than the mark checks, `$0.00` shown over unreadable rows, the missing-newline case now written down, and leftover folders.
- **Findings only one helper had:** all of them, since no two had the same question. I opened each one I acted on. One did not hold: that dream-gate still writes the live `return_ledger.jsonl` (its mtime did not move across my run).

## Not checked
- The real installer into `~/.claude`, and the line inside a live Claude Code window.
- `gen-consumer.test.js`: a helper stopped it at 112 s. It is the landing suite's.
- Known and left: a ledger row edited in place, same length, more than 1 KB back, is not seen by the status line until the cycle turns. The command-line tool always reads the whole file.

## MAP.md lines for Harmonia
No file added or deleted. Two existing lines went stale:
- `credit-pace.js` (:238-242): "10 node tests" is 18, and "not yet shown in the status line" becomes: `Also the status line's credit figure: brief() and paceSince(), called by consonance/hooks/usage-ledger.js creditText; installed to ~/.claude/shell/tools/.`
- `usage-ledger.js` (:216): add `With the API-credit switch on, the status line also shows the month's credit used.`

## For the landing
- Install: `pwsh dev/shell/install.ps1 -Only usage-ledger.js,credit-pace.js`. Both names are needed; with the hook alone the line simply has no credit figure.

## Outside my piece
- **29 more test files pass with nothing run when CONSONANCE_DREAM is set,** delete-gate, push-gate and send-gate among them, and gen-consumer's in part. I re-ran push-gate, sources-gate and wake-gate and saw it. List: `.../claimcheck/table.txt`. One line in `js-suite.js` that clears the variable for its children would cover the suite; it does not today.
- Any other test that runs precompact.js ungated will overwrite the live CHECKPOINT.md: its only seam is the home folder.

## Left on disk
- Evidence: `C:/consonance-scratch/c-l398-leftovers-ev/` (the `...` above). The worktree stays until the landing.
- Eight small `usage-ledger-home-*` folders in `%TEMP%`, made by an early draft of my tests at 01:06. Safe to delete; I did not.
- Nothing left running.

BASE: C:/consonance-scratch/c-l398-leftovers bb6badbb880053c2ba0ca093f06e677485c6103e
NEXT: Harmonia land c-l398-leftovers when the pass is in

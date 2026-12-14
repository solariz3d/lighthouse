# L366 S0: the token baseline the graph lap must beat (pane E, L, 2026-12-14)

The order: the chair, 10:53Z, L366 S0, "THE BASELINE (E)". It rests on his 04:36 ("dont you think it is kind of absurd how fast we blow through our weekly limit for what we actually build?") and his 04:51 (`loop/plan_graph_workchain_2026-12-14.md` :3-4).

The plan's falsifier (:55-60): the graph lap fails if its tokens per landed change are not at least 30 % under this baseline.

Tier: just do it. Read only, no build.

## How the windows are bounded

**`usage.js` cannot split by lap.** It reports per seat per day or per week (`consonance/tools/usage.js` :10-14, `build` :227).
- So `p-graph-baseline-E_2026-12-14_evidence/base.cjs` calls usage.js's own exported reader instead: `readResponses` (one count per API response, each field its maximum over the rows that share a message id, orphaned files and subagents included), and `seatNamer` for the seat names.
- It keeps the responses whose time falls inside a window taken from `C:\Consonance\data\lap.jsonl`.
- `table.cjs` regroups the seats and divides by landed changes.

**The lap ledger has no close row.** Its stages are open, map, opened and chain rows only. checked: a node count over lap.jsonl → `open 379, map 340, opened 326, chain:dispatched 1183, chain:working 1159, chain:filed 314, …`, with no landed or closed stage.

So a lap's end is the next lap's open on this machine:

| window | from | to | why |
|---|---|---|---|
| **L365 so far** | 2026-12-14T06:34:58.904Z, L365's first row | 2026-12-14T10:52:43.092Z, L366's first row (S0 starts) | |
| **L364** | 06:20:30.626Z, its first row | L365's first row | the only lap on L with a `landed` row in `loop/LAP.md` (:35, landed 7423c5f4d) and a window of its own |
| **12-12, L322-L360** | 2026-12-12T06:31:58.726Z, L322's first row | 13:39:00Z, L360's last row 13:38:59.936Z | finished and landed laps, taken as one block |

- **Why the 12-12 laps are one block:** they overlap each other. L349 runs 10:01-13:01, and L351-L354 all open at 11:01-11:11 and run to 13:01. A token cannot be given to one of them by time.
- **No rows fall between the two days:** checked: the lap.jsonl rows between 12-12 13:39:30Z and 12-14 06:20Z → 0.
- **Cross-check against usage.js itself:** checked: `node consonance/tools/usage.js --json --days 3` → its 12-14 rows give pane B 1,056 / 477,420 / 1,156,372 / 141,575,103, the same as B's L365 window below. B did no work outside it. The librarian's and E's day rows sit just above their windows.

## 1. L365 so far, tokens per seat

checked: `node base.cjs 2026-12-14T06:34:58.904Z 2026-12-14T10:52:43.092Z L365 > l365.json; node table.cjs l365.json` → `_evidence/l365.table.md`. All in `C:\consonance-scratch\e-graph`, with `BUILDER=C:/consonance-scratch/e-l365` for the builder repo.

| seat | calls | input | output | cache write | cache read | all four |
|---|---|---|---|---|---|---|
| LIBRARIAN | 553 | 1,120 | 326,492 | 2,874,273 | 101,090,882 | 104,292,767 |
| MAIN | 248 | 498 | 120,006 | 503,917 | 40,507,624 | 41,132,045 |
| pane A | 244 | 488 | 280,211 | 713,167 | 82,627,024 | 83,620,890 |
| pane B | 519 | 1,056 | 477,420 | 1,156,372 | 141,575,103 | 143,209,951 |
| pane C | 429 | 886 | 400,995 | 1,197,527 | 95,200,739 | 96,800,147 |
| pane E | 298 | 602 | 263,250 | 701,950 | 92,723,615 | 93,689,417 |
| pane O | 488 | 996 | 392,071 | 1,144,431 | 65,087,045 | 66,624,543 |
| pane P | 146 | 296 | 73,580 | 213,330 | 18,057,793 | 18,344,999 |
| THIRD-PLACE | 28 | 56 | 27,407 | 129,304 | 3,889,777 | 4,046,544 |
| **all** | 2,953 | 5,998 | 2,361,432 | 8,634,271 | 640,759,602 | 651,761,303 |

## 2. One finished lap

**L364 is the only finished lap with a window of its own.**

checked: `node base.cjs 2026-12-14T06:20:30.626Z 2026-12-14T06:34:58.904Z L364` → `_evidence/l364.table.md`.

| seat | calls | input | output | cache write | cache read | all four |
|---|---|---|---|---|---|---|
| LIBRARIAN | 38 | 80 | 23,595 | 189,064 | 7,048,209 | 7,260,948 |
| MAIN | 6 | 12 | 2,997 | 6,829 | 962,061 | 971,899 |
| pane P | 25 | 52 | 10,590 | 81,836 | 2,120,817 | 2,213,295 |
| **all** | 69 | 144 | 37,182 | 277,729 | 10,131,087 | 10,446,142 |

**It cannot be the bar.**
- It landed no merge: it built and installed a branch that was already made. checked: `l364.merges.json` → builder 0, lighthouse 0.
- So it has no "per landed change" figure.
- inferred: P's install may also have run on past L365's open, which would put its tail in L365's window.

**So the finished bar is the 12-12 block (L322-L360):** seven hours of laps on L that all landed, with 11 builder merges.

checked: `node base.cjs 2026-12-12T06:31:58.726Z 2026-12-12T13:39:00.000Z "12-12 L322-L360"` → `_evidence/d1212.table.md`.

| seat | calls | input | output | cache write | cache read | all four |
|---|---|---|---|---|---|---|
| LIBRARIAN | 530 | 1,082 | 336,544 | 1,255,979 | 163,834,389 | 165,427,994 |
| MAIN | 335 | 672 | 175,129 | 569,410 | 87,384,529 | 88,129,740 |
| pane A | 355 | 734 | 487,297 | 1,885,206 | 82,533,610 | 84,906,847 |
| pane B | 487 | 1,018 | 522,182 | 1,256,810 | 120,682,313 | 122,462,323 |
| pane C | 432 | 880 | 398,439 | 1,403,194 | 101,147,670 | 102,950,183 |
| pane E | 476 | 982 | 417,208 | 1,486,139 | 88,254,774 | 90,159,103 |
| pane O | 481 | 996 | 460,574 | 1,149,711 | 96,226,905 | 97,838,186 |
| pane P | 295 | 602 | 269,234 | 979,847 | 73,828,410 | 75,078,093 |
| THIRD-PLACE | 120 | 240 | 128,087 | 631,207 | 26,768,688 | 27,528,222 |
| **all** | 3,511 | 7,206 | 3,194,694 | 10,617,503 | 840,661,288 | 854,480,691 |

## 3. Build turns against hub turns

- **Build** is panes A, B, C, E, O and P. There was no D seat on L in either window.
- **Hub** is MAIN and the LIBRARIAN.
- The Third Place is kept apart; it is neither.

checked: the same `table.cjs` runs.

| window | group | calls | input | output | cache write | cache read | all four | share of all |
|---|---|---|---|---|---|---|---|---|
| L365 | build | 2,124 | 4,324 | 1,887,527 | 5,126,777 | 495,271,319 | 502,289,947 | 77.1 % |
| L365 | hub | 801 | 1,618 | 446,498 | 3,378,190 | 141,598,506 | 145,424,812 | 22.3 % |
| 12-12 | build | 2,526 | 5,212 | 2,554,934 | 8,160,907 | 562,673,682 | 573,394,735 | 67.1 % |
| 12-12 | hub | 865 | 1,754 | 511,673 | 1,825,389 | 251,218,918 | 253,557,734 | 29.7 % |
| L364 | build | 25 | 52 | 10,590 | 81,836 | 2,120,817 | 2,213,295 | 21.2 % |
| L364 | hub | 44 | 92 | 26,592 | 195,893 | 8,010,270 | 8,232,847 | 78.8 % |

(The share is the group's "all four" over the window's.)

**Hub turns.** A hub turn is one real prompt in a hub seat's own transcript: a user row that is not a side chain, not meta and not a keep-warm ping, and that carries text, not only tool results. That counts every delivered ring and order, and each of his own messages.

| window | MAIN | LIBRARIAN | together |
|---|---|---|---|
| L365 | 63 | 122 | 185 |
| 12-12 | 77 | 146 | 223 |
| L364 | 1 | 6 | 7 |

- checked: `base.cjs` `hubTurns` → `_evidence/*.merges.json`.
- The hub's calls run about 4 to 1 against its turns (L365: 801 calls / 185 turns), which is the tool calls inside each turn.

## 4. Hub turns per landed change

**A landed change is a first-parent merge on builder or lighthouse main.**
- checked: `git log origin/main --first-parent --merges --since --until`, inside `base.cjs`, for both repos. The merges are listed in `_evidence/*.merges.json`.
- **L365:** builder 10, lighthouse 0.
- **12-12:** builder 11, lighthouse 0.
- **Lighthouse lands by direct commits on main, never by merge:** checked: `git log origin/main --first-parent [--merges] --since --until | wc -l` → L365 110 commits, 0 merges; 12-12 136 commits, 0 merges. By the order's definition its landings count 0. Counting every lighthouse commit as a "change" would make the hub look about ten times cheaper per change, so I did not.

| per landed change | L365 (10) | 12-12 (11) | the graph lap must reach (30 % under the better of the two) |
|---|---|---|---|
| **hub turns** | **18.5** | **20.3** | at most **12.95** |
| tokens, all four | 65,176,130 | 77,680,063 | at most 45,623,291 |
| hub tokens, all four | 14,542,481 | 23,050,703 | at most 10,179,737 |
| output only | 236,143 | 290,427 | at most 165,300 |
| all but cache read | 1,100,170 | 1,256,309 | at most 770,119 |

checked: `table.cjs` "per landed change" lines. The last column is 0.7 × the L365 figure, inferred by arithmetic.

## What the figures say, and do not

- **Cache read is 98 % of every window's tokens.** L365: 640.8 M of 651.8 M. So "tokens" depends on what the weekly limit counts, and `usage.js` does not know that: it prints no percentage until `--limit-counts` is set (:44-46).
  - That is why the table gives all four, output only, and all but cache read.
  - The falsifier should say which of these it is held to. inferred: if the limit counts cache reads at a discount, the "all but cache read" and "output" rows are the ones that move the week.
- **Per call, a hub turn re-reads the seat's whole context.** inferred: so the hub's cost is set by its turn count and its context size, not by what it writes (hub output in L365 is 446 k of its 145 M). Fewer hub turns per change is the lever the graph pulls.
- **Subagents are counted in the seat that ran them,** since usage.js reads `<session>/subagents/` under the seat's folder (:16-17).
- **A window counts everything a seat did in it,** including work for another open lap. In both windows only one lap was open on L at a time, except 12-12, which is counted as one block.
- **Keep-warm is negligible:** L365 1 call, 12-12 none.

## Corrections

- **My first table put every pane under "other".** usage.js names a pane `pane B`, not `B`, and my build set held bare letters. `table.cjs` regroups from the per-seat rows, which were right. The grouped rows above are from `table.cjs`.

## Falsifier for this baseline

Wrong if either of these holds:
- `node consonance/tools/usage.js --json --days 3`'s day rows for a seat come out lower than that seat's window above (a window cannot hold more than its day);
- the builder merge lists in `_evidence/*.merges.json` are not on builder origin/main.

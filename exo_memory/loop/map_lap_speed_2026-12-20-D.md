# Where D749's 4 h 40 went (librarian, 2026-12-20 11:2x D)

HIS, 11:20: "it has been working good, but dont you think the time it takes to do these things still takes too long?"
The timeline comes from commit times (`git log 43afac990..origin/main`, local time) and the `r-d749-land-ev/run3`, `run4` log times.

| span | what | time |
|---|---|---|
| 04:41-05:01 | five builders, items 1-8 | **20 min** |
| 05:02-06:3x | pass 1 land: a full check to land item 7 alone; A and P red only on the verdict-line form; B's two merged-tree reds | ~1 h 30 |
| 05:22-06:37 | A's and P's one-line fixes waited for pass 1's land. **My slip:** my 05:22 ring said "when Harmonia's B+O land is in" | ~1 h 15 of that |
| 06:37-07:26 | pass 2 fixes (13 min), C's baton wiring, E's review | 50 min |
| 07:28-08:14 | pass 2 check: JS suite 28 min, then cargo test 15, build 2, run one after another | 46 min |
| 08:18-08:34 | pass 3: C's fix (a), E's review | 16 min |
| 08:34-09:17 | pass 3 check, the same chain | 43 min |

Building took about 1 h 10. Landing checks took about 2 h 15, three full checks. Waiting and passes that landed little took about 1 h 15. Only pass 3 caught a real bug (item 8). Pass 2 existed because of form reds and merged-tree reds.

## The levers (the chair splits; each is small)
1. **A form-only red goes back to the same pane at once.** Today a verdict-line or map-line form red at hand_on goes down the graph as "record only". It should come back to the pane, which can fix it in seconds. That would have saved A's and P's pass.
2. **Fixes start when the red is known.** A red map dispatches its fixes at once, in parallel with any land in flight that touches other files. That one is mine: no more "when the land is in" on a fix that doesn't depend on it.
3. **No full check for a pass that lands one item.** When most nodes are red, hold the land until their fixes are in, then land once.
4. **The merged tree's named tests run first.** Harmonia runs the touched files' tests on the merged tree before the full check, so B-style reds show up in minutes, not 45.
5. **cargo test and the JS suite run side by side.** heavy-run has two slots (both free at the pass 3 push). 46 min becomes about 28. The full check at landing stays, under his 12-02 rule ("we cant let it erode our build quality").

Estimate, inferred: with 1-5, D749 would have been build 20, one review, one land ~30, plus the real item-8 pass ~45: **about 1 h 45, not 4 h 40.**
TIER for a lap on 1-5: 1 and 4 change gate and landing behaviour, so prove it. 2 and 3 are routing text in the briefs, so just do it. 5 is heavy-run config plus check, so check it.

Written by the librarian seat.

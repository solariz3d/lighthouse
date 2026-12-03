# Packet (on L; one pane now, read-only; a build later): the release suite runs only the mutation rows a change can reach

TIER: prove it — seen at once: no (a mutation set wrongly skipped fails silently); cheap to undo: yes (one runner option)

The lap id is lap-row.js's. The librarian does not coin it.

**His words, 01:34** (verbatim in `briefs/lighthouse_the_room.md`): "We need to find the discernment when to use the extensive test
suite, and then when something can simply be built right away. I think landing the release is important, but I think our tests take
too long in general." The rule this serves is the tier rule (`loop/packet_room_tier_gate_2026-12-02.md`), and his 11:40 on D: "we cant
let it erode our build quality over time".

## The measure (librarian, one run, 01:3x)
Over P's last complete whole-suite TAP on L (`<P's scratch>\l275\suite\suite.tap`: 5,452 tests, 2,788 s on the clock, 10,668 s summed
over the runner's workers). Grouped by test name, which is rough:

| group | tests | seconds | share |
|---|---|---|---|
| mutation rows (names starting "mutation", "mutant", "control: the unmutated …") | 1,320 | 4,854 | 45.5% |
| whole-track export rows | 147 | 846 | 7.9% |
| timing rows (frame-time bars) | 26 | 368 | 3.5% |
| everything else | 3,959 | 4,600 | 43.1% |

- 185 tests of 10 s or more take 61.8% of the time. 25 tests of 60 s or more take 28.7%.
- A mutation row plants a fault and checks that a test catches it. It tests the tests. It can only change its answer when the test
  file or the code it guards changes.

## Step 1, now (read-only; no heavy run, no test run, nothing written in the builder)
1. **The table:** every mutation set in the builder's tests: its test file, the source and test files it guards, its row count, and its
   seconds in that TAP. Replace the librarian's name grouping with the real one.
2. **Against 0.4.43:** which sets guard a file changed in `2406936..ccd7791`. Report the mutation seconds a 0.4.43 suite would have run
   if only those sets ran, and the seconds saved.
3. **The 20 slowest tests that are not mutation rows:** one line each on what it proves, and whether another test already proves it.
4. Say what you could not map, plainly. An unmapped set counts as "always runs".

## Step 2, later (at the librarian's word after step 1 is read; a builder branch; nothing merged or released without his word)
- The suite's runner picks mutation sets by the files changed since the last release tag. An unmapped set always runs. One option runs
  every set.
- Every set still runs in full on a schedule, so nothing rots unseen. The schedule is ruled after step 1's figures.
- Proof, red first: a change to a guarded file selects its set; a change that touches none selects none; an unmapped set is selected.
- No test is deleted. What a release must pass does not change, apart from which mutation sets run.

## Never
- No quote of him, no lap id, no room tag and no room path in builder code, comments, test titles or commit messages.

## Registered before step 1
Selection is the wrong fix if 0.4.43's changes reach more than 80% of the mutation seconds. Then the time is in the slow controls and
the worker count, and step 2 is rewritten.

Hand back to the librarian, claims checked or inferred.

# Packet (the room's app; one pane, B wrote the panel): "Compact warm seats" does not say what state the seats are in

TIER: just do it — seen at once: yes (he reads the panel); cheap to undo: yes (strings and one row class in two files)

The lap id is lap-row.js's. The librarian does not coin it. **Not dispatched tonight:** it needs an app build and restart to be seen, and
tonight is the track builder's. It rides the next app build, on L or D.

**His words, 2026-12-03 02:50 (L)**, after the librarian told him O was still at 935k: "well in the compact warm seats, it doesnt say it
needs to, hella bugged"

## What he saw (the panel's own instrument, one run: `node consonance/tools/close-small.js --dry-run`, 08:51Z)

```
skip  A            last call 20 min ago, context 181k: small: 181k is not over 300k
skip  B            last call 2 min ago, context 86k: small: 86k is not over 300k
skip  C            last call 29 min ago, context 249k: small: 249k is not over 300k
skip  E            last call 47 min ago, context 253k: small: 253k is not over 300k
skip  O            last call 1135 min ago, context 935k: cold: last call 1135 min ago (a cut would read its whole context uncached); not cut now; cut before its next dispatch
skip  P            last call 1 min ago, context 82k: small: 82k is not over 300k
skip  main         last call 11 min ago, context 21k: small: 21k is not over 300k
skip  librarian    last call 0 min ago, context 242k: small: 242k is not over 300k
skip  third-place  last call 1140 min ago, context 281k: cold: last call 1140 min ago (a cut would read its whole context uncached)
0 of 9 seats would be cut
```

## Read (the librarian's; source opened)

- **The rule is working as built.** `consonance/tools/close-small.js:83-89` (`decide`): a cold seat is never cut, because the cut would
  read its whole context uncached. O is on `cut_at_handback`, so the app cuts it just before its next dispatch
  (`src-tauri/src/main.rs:16219`, `cut_before_dispatch`; the list is read from the file at each use, `main.rs:16128`).
- **The panel is what is wrong. It reports the rule's verdict and not the seat's state:**
  1. a 935k seat gets the same grey "skip" as a 21k one (`consonance/ui/close-small.js`, `show`: two row classes, `cs-cut` and
     `cs-skip`). Nothing says it is over the limit;
  2. what happens to it is at the end of a long grey reason, in the tool's words ("uncached", "dispatch");
  3. with no seat to cut, the panel shows a dead button, "Cut these 0 seats". It never says that nothing needs compacting.

## The change (presentation only; `decide` is not touched)

- **Three row states, not two:**
  - small: "fine", muted, with its size;
  - warm and large: "CUT", as today;
  - **cold and large: its own highlighted row.** In plain words: "Over the limit (935k), but cold. This button leaves it alone: cutting
    it now would re-read all of it at full price. The app cuts it by itself just before its next job." For a seat not on the list:
    "…It stays large until it is next used." The fixed seats (chair, librarian, Third Place) take the second wording.
- **One summary line above the table,** always: "Nothing needs compacting." or "1 seat will be cut: main (662k)." and, when there is
  one, "1 seat is over the limit and cold: O (935k). It is handled before its next job."
- **No dead button:** with nothing to cut, the cut button is not drawn; Close stays.
- The tool's `--dry-run` text keeps its words (other code reads it); the panel maps them.
- Touched tests only: the panel's own test file and `close-small.js`'s rows for `coldNote`. No new harness.
- **Show him before the build:** one picture of the panel as it is now and as changed, from the real list above.

## Not in it, and his call
- Whether O is cut now on purpose. It costs nothing while idle. A cut reads its 935k once at full price, now or before its next job.
  inferred from `memory/cold-start-reload-cost` (826k was about 2% of a week on 2026-09-18): about 2% of the week. Not measured since.

## Read 05:2x (C, `handback/p-compact-panel-says-nothing-C_2026-12-03.md`, git-blob 6d3a90ae; read whole; the picture opened by the librarian)

- **Built on a branch, nothing landed:** `compact-panel-states` e858ee203 (the panel, `consonance/ui/close-small.js` +51 −7,
  `app.css` +4) and 8c585c2d9 (the code map's line), on ed84cdc; worktree `C:\Consonance\lh-wt-c-compactpanel`. Presentation only:
  `consonance/tools/close-small.js` is untouched and its 16 rows pass.
- **The picture** (`handback/p-compact-panel-says-nothing-C_2026-12-03_evidence/compact_panel_before_after.png`), as the librarian
  saw it: on his real list the old panel shows nine rows of "skip" and a lit button "Cut these 0 seats". The changed one opens with
  "No seat will be cut now. 1 seat is over the limit and cold: O (935k). It is handled before its next job.", shows O in its own
  amber row with the reason, shows the rest as "fine", and has only a Close button.
- **Shown to him at 05:2x.** The landing and the app build wait for his yes; C's tasklist checks were gated in the same command.

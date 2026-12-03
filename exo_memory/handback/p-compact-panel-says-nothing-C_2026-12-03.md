# L290 (pane C, L): the "Compact warm seats" panel now says each seat's state: fine, CUT, or over the limit but cold in its own lit row, under one summary line, and with no dead button

Seat: pane C (seat 0845a868, L). It answers the chair's L290 order (2026-12-03T11:13:26Z) and
`loop/packet_room_compact_panel_says_nothing_2026-12-03.md` (librarian ed84cdc), read whole.
TIER: just do it.

## 0. The answer first

- **Branch `compact-panel-states`, in my worktree `C:\Consonance\lh-wt-c-compactpanel`, on ed84cdc:**
  - **e858ee203** (e858ee203c5a62a0006daece9c9e137a373d9cd8): `consonance/ui/close-small.js` +51 −7 and
    `consonance/ui/app.css` +4;
  - **8c585c2d9**: the code map's compact-warm-seats line (`consonance/src-tauri/src/MAP.md:31`) names the panel's new parts.
- Nothing is landed, built, installed or restarted. Those wait for his word.
- **The picture:** `evidence/compact_panel_before_after.png` (sha256 head 68c51d0ae375f692). It shows the panel as it is now
  (left) and as changed (right), from the packet's real list of 9 seats.
- **What changed:** presentation only.
  - checked: `git diff ed84cdc..8c585c2d9 --stat` names those 3 files only. `consonance/tools/close-small.js` is untouched, so
    `decide`, `coldNote` and the `--dry-run` words are as they were.
  - **Three row states.** These map what the tool already sends (`action`, plus the `note` that `coldNote` puts in `--json`):
    - **fine:** muted, "181k, not over the 300k limit";
    - **CUT:** as before;
    - **over, cold:** its own amber row. For O it reads: "Over the limit (935k), but cold. This button leaves it alone: cutting it
      now would re-read all of it at full price. The app cuts it by itself just before its next job." A cold large seat not on
      `cut_at_handback` (the fixed seats included, via coldNote's HOUSED) instead ends "It stays large until it is next used."
  - **One summary line above the table, always.** On his list it reads: "No seat will be cut now. 1 seat is over the limit and
    cold: O (935k). It is handled before its next job."
  - **No dead button.** With nothing to cut, the cut button is not drawn, and the other button reads Close. With seats to cut it
    reads "Cut this seat" or "Cut these N seats", with Cancel.

## 1. Checks

- checked: the tasklist check gated every run in the same command:
  `T=$(tasklist | grep -i -c -E "acs.exe|AssettoCorsa.exe|Content ?Manager"); [ "$T" = 0 ] && <run>`. It read 0 each time.
- checked: `node --check consonance/ui/close-small.js` → OK.
- checked: **the panel has no test file of its own.** No `*.test.js` names `ui/close-small.js`. `ui/next-move.test.js` names
  close-small only in titles about next-move.js. So per the tier there was nothing to run for the panel, and no new harness was
  added.
- checked: `node --test consonance/tools/close-small.test.js` on the branch → 16 of 16, including the two coldNote rows (:157,
  :165) (`evidence/tool_tests_e858ee2.tap`).
- checked: the summary line in four more cases, with the panel's real file in a stubbed DOM (`evidence/cases.js`, output
  `summary_cases.txt`). It is a check, not a test:
  - nothing large → "Nothing needs compacting." and only Close;
  - one cut → "1 seat will be cut: main (662k).";
  - one cut plus two cold seats, one listed and one not → "…O is handled before its next job; librarian stays large until it is
    next used.";
  - two cuts plus an unknown-size seat → "2 seats will be cut: B (500k), main (662k)." The unknown-size row is labelled "-" with
    the tool's own reason, never "fine".
- **The picture's run:**
  - headless Chrome with `--headless=new --mute-audio`, which takes no focus. The page sets `document.title` to `zz-headless-test`
    first (`evidence/panel.html`, `both.html`). Its profile was in my scratch and is deleted.
  - Tab proxies by `node consonance/tools/leftovers.js`, as printed, before and after: "UNCALIBRATED (read 0, and the control made
    none (0 → 0 → 0))" both times.
  - checked: `tasklist | grep -c chrome.exe` → 0 after.
- **One correction, mine, before the commit.** The first shot wrapped "20 min ago" and "over, cold" onto two lines beside the
  long sentence. I added `white-space: nowrap` to every cell but the last, for the three list row classes only, and took the
  picture again. The run view's classes (`cs-done`, `cs-failed`, …) are untouched.

## 2. For the reviewer (just do it, read at the next release review)

- `rowState` treats a skipped seat as "over, cold" when it has a note, or a known context over `big`. Under `decide` the second
  can only be a cold seat, so the two agree. I kept the second as a guard so a large seat is never shown as "fine".
- The plan's `big` comes from the list (`list.big`), falling back to 300000.
- Not in it, his call: whether O is cut now on purpose.

## Evidence

`p-compact-panel-says-nothing-C_2026-12-03_evidence/`:
- `compact_panel_before_after.png`;
- `panel.html` and `both.html`, the harness. Its `before/` and `after/` copies of the two panel files are in my scratch, not
  here; they are ed84cdc's and e858ee203's files;
- `cases.js` and `summary_cases.txt`;
- `tool_tests_e858ee2.tap`.

BASE: C:\Consonance\lighthouse ed84cdc8d64ee60c2ddd7767f59967a23bce1a80

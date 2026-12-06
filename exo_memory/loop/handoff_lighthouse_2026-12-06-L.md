# Lighthouse handoff, 2026-12-06, machine L (for D)

Started by the librarian at 02:2x L, before the night's close, so D never again picks up from a branch only. Read it from
origin/main (`git show origin/main:exo_memory/loop/handoff_lighthouse_2026-12-06-L.md`). Each item says done or not done,
with its sha.

## D must apply, in order
1. **Pull main, then rebuild and restart the app** (`launch.ps1`). D's running exe is the 12-05 10:59 build, so none of the
   three below is live on D until then.
   - D694, the native door for B (already on main from D).
   - **L300: O's open-dialog guard**, ported onto D694 (`o-l300-dialog` 4970f3256,
     `handback/p-l300-dialog-O_2026-12-06.md`). It stops a paste or an Esc going into a pane that shows a question or a
     permission prompt.
   - **L301: B's three native-door holds** (`b-l301-native` 7904df61c, `handback/p-l301-native-B_2026-12-06.md`):
     - slash text such as the cut's `/compact` is pasted, never posted natively;
     - a paste fallback writes a "NATIVE NOT SENT" board row;
     - a cut pending, or a slash command, holds the native door.
   - Merged at b0891c271, pushed at 58320db6a (`handback/p-l301-land-P_2026-12-06.md`).
2. **L's own state since 12-05:** L main was reset to origin/main and L's 22 notes commits were picked back (P,
   `handback/p-l300-sync-P_2026-12-06.md`). L299's code commits stay on branch `l299-close` (baeb2b074) and are NOT to
   be merged: D694 covers them and is better on 6 points (`handback/p-l300-native-diff-B_2026-12-06.md`).
3. **Not done yet (L owes D):** the L-S2 / N2-3 line files for car15-17, by private release, checked by D against the
   sha256s in `handback/p-d697-handoff-L-A_2026-12-05.md` §2 item 4.

## Rules added on L tonight (his catches)
- Handoffs and notes go to origin MAIN even when code is held on a branch. The close check reads this file from
  origin/main. Root cause of 12-05: `librarian/2026-12-06.laptop.md` 00:3x.
- A landing runs the full test set of the language it changed, plus the JS tests that read the changed files. Not the
  other language's whole suite (`librarian/2026-12-06.laptop.md` 01:5x and its correction).
- A collated hand-back that another pane is waiting for is rung to the chair in the same turn
  (`loop/stall_trace_ring_to_lib_not_pane_2026-12-06.md`).

## Open on L after the 02:21 restart
- The full Rust set (`cargo test --bin consonance`, every row) on the landed code. Not run at the landing.
- P's second-vantage re-run (EPERM on a temp folder held at launch).
- The live check of B's first native ring and first cut: does the board show one "NATIVE NOT SENT … pasted instead"
  row, and does B's context fall?
- The Third Place's fused-sense record (`third_place/2026-12-06.laptop.md`, "02:14" and "02:16"). It is to be planned
  at his word, and is not started.

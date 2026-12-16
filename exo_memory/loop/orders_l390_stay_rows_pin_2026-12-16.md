# L390 orders: pin STAY_ROWS (test-only)

LAP: L384 (the LAP.md row, the pane scroll). LEDGER ID: L390. This follows on from L389's landing; it is a new lap because L389 is filed.

The source is Harmonia's finding, `exo_memory/handback/p-l389-land-Q_2026-12-16.md:58-63`. Under the mutant `STAY_ROWS = 0` (term.js:1316), pane-reopen.test.js stays 37/0, so the wider half of the hysteresis has no test. The mutant `RESTICK_ROWS = 0` goes red (35/2), so that half is guarded.

### pin — C
TIER: just do it (one assertion, test-only)
Allow: `consonance/ui/pane-reopen.test.js`
Hand-back: `exo_memory/handback/p-l390-pin-C_2026-12-16.md`
BASE: <your own worktree> <graph base sha>

Add the assertion Q names: **a scrollbar drag let go 5 rows above the input, then a write: the view follows.** If a better case pins STAY_ROWS, use it and say why. Then give these counts:
- the mutant `STAY_ROWS = 0` (apply it in scratch, never commit it): red, with the count;
- the real term.js: `node --test consonance/ui/pane-reopen.test.js` → 38/0, or whatever the true count is.

term.js is not yours on this lap. If the test shows the code is wrong, hand on red with the line.

### Harmonia — Q
Land C's branch. Run `node --test consonance/ui/pane-reopen.test.js` and the mutant once, then the scan and push-gate, and ring LIB. It is test-only: no rebuild, and it doesn't hold L384's restart.

NEXT: Harmonia (Q) lands C when the app rings [graph:L390 →Harmonia]; MAIN gets any red.

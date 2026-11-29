# D679b role 3: the timings of A's bank-plan memo, 5602380 against 0ba1da9 (pane E, machine D)

**The order** (the chair, 02:15:55Z, delivered 02:25:47Z on 11-29): packet D679b, role 3 (`exo_memory/loop/packet_t180_bankplan_cache_on_D_2026-11-28.md:72`).
- B's read of A's cache is CLEAN (`p-d679-bankplan-read-B_2026-11-28.md`). The only fix left is a CHANGELOG sentence, with no code.
- So time **5602380** (`origin/d679-bankplan-cache-a`) now:
  - `fixstep.js` ×3 on the four rows, with the 298eaf6 control;
  - then the drag-frame and sculpt-frame pairs, and D642, against **0ba1da9**.
- Register first; one `--run --exclusive --timing` hold through heavy-run's queue.

**Second-vantage was not mid-run when this arrived.** It had ended and was rung (branch `e-d679-second-vantage`, 0cfbc2d4), so nothing was stopped for this.

## REGISTERED BEFORE ANY RUN (02:3xZ on 11-29)

### What 5602380 is

- **Two commits on 0ba1da9** (`git log 0ba1da9..5602380`):
  - d7d57d8 "plan the built bank once per document";
  - 5602380 "say what a write into a frozen bank plan does".
- **The code change is `src/core/adapter.js` alone,** +22 −3:
  - `bankPlan(doc)` keeps the plan of a document frozen all the way down (`frozenDown`, remembered in a WeakSet). It keeps them in a Map of the 8 asked most recently, by identity, and freezes every plan it returns.
  - `docSamples` keeps a piece's bank samples only when its bank channel and knots are frozen.
  - The rest is CHANGELOG, MAP and two new test files.
- **The timed test files are the same blob at both shas** (`git rev-parse <sha>:<file>`):
  - `app/test/drag-frame.test.js` 2cc2dc0;
  - `app/test/sculpt-frame.test.js` 860ecbe;
  - `test/core_sculpt_modes.test.js` 0ce4e23;
  - `test/even_fixtures.js` 3842b1a.
- So a pair reads A's change alone. Unlike D679's combined tree, a told case here can be laid on this one change.

### The trees

Each is a detached worktree of mine under `G:/consonance-scratch/e-d678t/`, with 0 changes, read just before this commit:
- `wt-0ba1da9` at 0ba1da9;
- `wt-5602380` at 5602380 (new);
- `wt-298eaf6` at 298eaf6.

| session | what | trees |
|---|---|---|
| S12 | Even's fixture rows ×3, then the timer's positive control ×1, then D642 15 + 15 | fixtures on 5602380; the control on 298eaf6; D642 0ba1da9 against 5602380 |
| S11 | drag-frame, 5 + 5 | 0ba1da9 against 5602380 |
| S13 | sculpt-frame, 5 + 5 | 0ba1da9 against 5602380 |

### The bars, unchanged (the rules at `p-d678-timings-E_2026-11-27.md` :400 and :498)

- **Fixtures:** D421a's 20.7 ms (`STEP_BAR_MS`), read by A's `fixstep.js`, unchanged (a byte copy is in D678 A's evidence).
  - A row is **within** if all three medians are at or under 20.7, **over** if all three are above it, and **at the bar** otherwise.
  - The packet's bar: B- left and B- right within, and flat within.
  - **The positive control:** 298eaf6 must read all four rows over 20.7 ms, or the fixture verdicts are void.
- **drag-frame and sculpt-frame:** B's rule. That is a one-sided exact MWU at p < 0.01, with the median past the case's margin. Across the board means 14 of 17 for drag-frame and 8 of 9 for sculpt-frame. n is 5 + 5, final, alternated with the base first.
  - **Row 9 is read**, on the A/A of D679's S8, which met its NULL control in all 17 cases. No new A/A is run. That A/A is the latest on D, run on this machine the same evening.
  - **"Slower" is the verdict.** A case told faster is reported as information, not scored against a bar.
- **D642:** "slower" is a one-sided exact MWU at p < 0.05 and the median more than 0.10 higher. "At its bar" means the base's own runs both pass and fail at 2×. 15 runs each, alternated, base first.
- **The round check and the void rules stand as registered at :400.** A round starts only if the hold's age plus its runs at 210 s each stays at or under 88 min. A session with fewer than 5 whole rounds is void, and run again whole in a new hold.

### One hold for all of it: refused again, as the packet allows

The packet keeps the three-hold form ("E's chain679.js form (three holds, queued) stands", role 3), for the two reasons at :498:
- sculpt-frame cannot time under `--exclusive` (a child re-enters the holder's one slot, `heavy-run.js:433-436`);
- heavy-run ignores a hold at 90 min.

`chain680.js` queues them in the chair's order, each through heavy-run's own queue, with no polling:
1. **S12**: the fixtures, the control, then D642, under `--run --exclusive --timing`;
2. **S11**: drag-frame;
3. **S13**: sculpt-frame.

His game is checked before each hold, before every run and every 30 s during. A game stops the chain, and nothing of his is closed.

**`hold680.js` is new** (S10's `hold679.js`, reordered so the fixtures go first). Because the fixtures now come first, it checks before every fixture run that **my own exclusive hold stands**: a hold labelled "E D678 N3" with a start time, and the hold's token. Without both, it runs nothing.
- **Its control** (no hold on the machine, 02:27:07Z) wrote "STOPPED before any run: no hold readable in C:/Consonance/data (ENOENT)", and no fixture ran.
- A child exiting other than 0 also stops it.

### Predictions, registered now

12. **The fixture rows: all four within 20.7 ms.**
    - **Basis:** A's own three runs on the tip (A's hand-back §2.4): B- 14.2 to 17.2 ms, and flat 11.0 to 13.5 ms.
    - **Against it:** any row over or at the bar. **The outcome I would not want for the builder:** a B- row at the bar, that is, A's 17.2 ms run reproduced 3.5 ms higher.
13. **The control on 298eaf6: all four rows over.**
    - **Against it:** any row within. That would void 12.
14. **S11, drag-frame: not told slower in any case, and not across the board.**
    - **Basis:** for each new candidate document, the memo adds one `frozenDown` walk of its objects not yet seen. Every piece already seen is a WeakSet hit. It also adds a freeze of the plan. drag-frame's turn drag plans every new ghost document once, as before.
    - **The likeliest way it fails:** the walk on a long track's new document, per move.
    - **Against it:** any case told slower.
15. **S13, sculpt-frame: not told slower in any case.**
    - **Basis:** a grab's step plans its new documents once each, as before, plus the walk. A step that plans one document more than once now keeps the plan, so a case may be faster. Faster is not scored.
    - **Against it:** any case told slower.
16. **D642: not told slower, and 0ba1da9 at its bar on D.**
    - **Basis:** S10 had 0ba1da9 fail 2 of 15 at 2× and c522ea6 fail 6.
    - **Against it:** told slower; or 0ba1da9's 15 all on one side of 2×, in which case "at its bar" is refuted and said so.

BASE: C:\Users\nname\Downloads\t180-fresh 5602380 against 0ba1da9 (control 298eaf6)
SOURCES: the chair's ring of 02:15:55Z; `exo_memory/loop/packet_t180_bankplan_cache_on_D_2026-11-28.md:72`; `p-d679-bankplan-cache-A_2026-11-28.md` §1.4 and §2.4-2.5; `p-d679-bankplan-read-B_2026-11-28.md`; `git diff 0ba1da9 5602380 -- src/core/adapter.js`; the evidence folder's `hold680.js`, `chain680.js` and `ctl_hold680.log`

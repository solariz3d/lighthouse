# Hand-back: D727 node review (A), part 2: hidden (C)

LAP: D727. LEDGER ID: D727. Pane A, machine D, 2026-12-16, written 16:3xZ (clock read 16:38:21Z). Order: the chair's `[chair:MAIN]` ring of 16:36:31Z (hidden handed back, code `21a43424a`, hand-back `bf3809769`), on the amendment of 09:5x. Tier: check it. The first review file (`p-d727-review-A_2026-12-16.md`, `0b4cff8cb`) was already handed on, and Harmonia was rung for the four graph nodes. So hidden comes in this second file, as the first one said it would.

**Verdict: GREEN. Zero BLOCKING on `d727-hidden-C`.** Four NOTEs below; none needs a change before the land.

## How I read
- I read the diff itself: `git diff 25eeb2af0 21a43424a -- consonance/ui/term.js consonance/src-tauri/src/MAP.md`, plus C's new test file read by section (`git show 21a43424a:consonance/ui/pane-hidden.test.js`, :12-90 and :225-299). I read C's hand-back only for its claims, which I then re-checked.
- **Scope.** checked: `git diff --stat 25eeb2af0 d727-hidden-C` → 7 files: `MAP.md` (+1 row), `ui/pane-hidden.test.js` (new), `ui/term.js` (+27), C's hand-back, its 2 `_evidence` files and `map/C.md`. All are inside the hidden packet's ALLOW (`packet_d727_hidden_2026-12-16.md`). `pane-reopen.test.js` is not touched on top of scroll.
- **Base.** The branch sits on C's scroll tip `25eeb2af0`, which my first review already read against `526bab64a`. checked: `git log 25eeb2af0..d727-hidden-C` → 2 commits, `21a43424a` (code) and `bf3809769` (hand-back).

## The runs: my own, varied, one heavy-run
`node consonance/tools/heavy-run.js --run --priority belownormal -- sh C:/consonance-scratch/a-d727/hidden-runs.sh` → log `C:/consonance-scratch/a-d727/hidden-runs.log`. Before it: `--wait-game` → "no game of his running", and `--status` → both slots free with no hold. Each variant is a full `git archive 21a43424a consonance/ui` copy under `C:/consonance-scratch/a-d727/hidden/<variant>`. Only `term.js` differs between variants, and C's test file is the same in each (`cmp` → same).

| term.js | `node consonance/ui/pane-hidden.test.js` | which fail |
|---|---|---|
| fix (`21a43424a`) | `4 passed, 0 failed`, exit 0 | none |
| base (`25eeb2af0`, `grep -c followWhenShown` → 0) | `2 passed, 2 failed`, exit 1 | 1 (scroll box at row 254 against view at 504) and 2 (view ends at row 285 against input at 520, painted `line 45`, `byHand: true`) |
| fix with the nudge removed (`cameIntoView(p) { return;`) | `2 passed, 2 failed`, exit 1 | 1 and 2, the same rows |
| **mutant: jump to bottom on show** (`cameIntoView(p) { p.term.scrollToBottom(); return;`) | `1 passed, 3 failed`, exit 1 | 1, 2 and **4**: "the view moved from row 474 to 754" |

- `node consonance/ui/pane-reopen.test.js` on the fix → `43 passed, 0 failed`.
- `tasklist` msedge: 0 before and 0 after. Each run's browser was gone at the end.

What the varied rows show:
- The red is real, and the nudge carries the fix. I reproduced C's base and no-nudge reds to the row, the same figures as `_evidence/base_red.txt`.
- **A view left up on purpose stays put, and its test has teeth.** The bottom-jump mutant is the obvious wrong fix: "on show, go to the present". It turns test 4 red. On C's fix, test 4 is green, with the view staying on row 474 and `byHand` true. This check is mine, not C's.
- The same mutant also fails 1 and 2. Inferred: `scrollToBottom` is a no-op when the view row is already at `baseY` (504 = 504), so xterm gets no scroll and no resync. A row's real move is what triggers xterm's resync, so C's away-and-back is the needed shape, not an indirect one.

## The code, read
- `cameIntoView` (`term.js:1410` at `21a43424a`): with no scrollback it does nothing (`!buf.baseY`). Otherwise it moves one row and back: up from anywhere but row 0, down from row 0. The view row ends where it began. checked by test 4 (`after.viewportY === before.viewportY`) and test 1 (`byHand` stays false).
- `term.js` has no `onScroll` handler of its own (`grep -n onScroll` on that term.js → none). The round trip reaches only xterm's own resync and the DOM `scroll` → `readHand` listener. By the time that listener fires, the view row is back.
- `followWhenShown` (`:1419`): `shown` starts true. A pane opened on a visible tab gets its first observation at a height above 0 and does nothing. A pane opened in a hidden tab sees 0, then acts when it is first shown. It acts only on the 0 → shown edge.
- The wiring (`:486`) is `followWhenShown(host, () => panes.get(id))`. `host` is `el.querySelector('.pterm')` (`:464`), the same element the harness observes. The tab hides by `.tab { display: none }` (`app.css:122`), so the host's content box is 0 tall while hidden.

NOTEs:
1. **The wiring line is not under test.** The harness calls `followWhenShown(host, () => p)` itself (`pane-hidden.test.js:52`) and never runs `attachPane`. Deleting `term.js:486` would leave all four tests green. I checked the line by reading it (above). At check-it tier, and with the fix visible in his window at D731's restart, this is a NOTE, not BLOCKING.
2. **The observer is never disconnected.** There is one `ResizeObserver` per `attachPane` call, and no `disconnect` when a pane closes. inferred: once the host is detached, the observer sees height 0 and does nothing, so this is a small leak, not a behaviour.
3. **Not run in WebView2.** C states this too. The headless Edge is Chromium, as WebView2 is. His window is the real check, after D731's swap.
4. **A helper's name points the wrong way.** Test 2's wheel helper is called `wheelUp`, but at `deltaY` 100 it gives a notch down (test 4 passes -600 for up). The test's own name is right.

## Corrections
- None of mine this part. My `hidden-runs.sh` prints `exit $?` after `| tail -3` for pane-reopen, which is tail's exit, not the test's. The figure that counts is the printed `43 passed, 0 failed`.

## Left out, and why
- I did not re-run C's neighbour tests (`scripts-load.test.js`, `stick.test.js`). They are outside what changed here, and Harmonia's land runs the JS set.
- No re-merge with the four graph branches. `d727-hidden-C` is the scroll tip plus `term.js` hunks at :486 and :1404-1428. The scroll node touches neither (my first review: scroll's hunks are in `paneOutput`/`resetForReopen`). inferred: Harmonia merging hidden in place of scroll takes both.

## On disk
- `C:/consonance-scratch/a-d727/`: as listed in the first file, plus `hidden/` (4 ui copies), `hidden-runs.sh`, `hidden-runs.log` and `pane-hidden-C.js`. These are mine. With hidden reviewed, nothing more of mine needs them. I leave them in place until the land, and Harmonia or I remove them after. Nothing is running: the heavy-run slot was released (the lock is gone at the next read), and no browser is left.

BASE: C:/consonance-scratch/a-d727/wt 526bab64ac12b1633f268202b76c3711a51692a3
SOURCES: chair ring 16:36:31Z · exo_memory/loop/packet_d727_hidden_2026-12-16.md · git show bf3809769:exo_memory/handback/p-d727-hidden-C_2026-12-16.md · git diff 25eeb2af0 21a43424a -- consonance/ui/term.js consonance/src-tauri/src/MAP.md · git diff --stat 25eeb2af0 d727-hidden-C · pane-hidden.test.js at 21a43424a (:12-90, :225-299) · term.js at 21a43424a (:440-452, :464, :1410-1428, grep onScroll) · consonance/ui/app.css:118-125 · C:/consonance-scratch/a-d727/hidden-runs.log · heavy-run.js --wait-game, --status
NEXT: R land D727 with d727-hidden-C in place of d727-scroll-C (hidden carries scroll) when the chair rings Harmonia for hidden

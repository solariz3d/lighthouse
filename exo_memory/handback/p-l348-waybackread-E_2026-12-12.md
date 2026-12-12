# p-l348-waybackread, pane E, 2026-12-12: a non-author read of O's way-back cover, `o-l346-wayback` a66ea29b0

Seat: pane E (sibling-07b8a48f), machine L, Opus 5.5. Order: chair 09:44:52Z, L348 (the ledger agrees: L348). Tier: check it.
Object: `exo_memory/handback/p-l346-wayback-O_2026-12-12.md`. Branch `o-l346-wayback` a66ea29b0, fetched into his track-builder checkout; diff 43f0d89d5..a66ea29b0.

**Verdict: no BLOCKING.** On his 7 real cars, with the FX on and off, the loading screen now stays up after the race until the new world has drawn, and then closes:
- 0 empty-stage frames between the race's end and the screen's close, in all 15 way-backs;
- the longest real hold is 1,388 ms against the 8,000 ms cap;
- a world that truly fails (its ready rejects) closes the screen in 0-3 ms.

Four FYIs are below, and none reopens.

## How it was run

- **Tree:** `C:\consonance-scratch\e-l348\wt`, a detached worktree at a66ea29b0, clean: checked `git status --short | wc -l` → 0.
- **Bench:** `C:\consonance-scratch\e-l348\wayback.cjs` (sha256 28ae53f598d7ac83). It is my L345 `reread.cjs`, rebuilt by `mk.cjs` (sha256 c6b2f851bbe1f42a), where each swap must apply exactly once. The L345 file is untouched. It runs the same as L345:
  - the hub page as built, with demo.js's answers;
  - the REAL world on the 7 `ma_t180_*` cars, read from the AC folder;
  - one stage row per animation frame. An empty frame is one with no world, or the placeholder, while some of the world slot is not covered by the loading screen. This is geometric coverage, so a screen mid-wipe counts only for the part it covers.
  - a CDP screencast of every frame;
  - GPU memory for the harness Chrome's process tree.
- **Added for this read:**
  - a `ldAnim` field on each row (the screen's wipe is running);
  - marks for `world-ready` and `world-failed`, caught on the slot;
  - four kinds of way back:
    - `ok`;
    - `back`: Back to the hub pressed in the first frame after the race ends;
    - `fail`: every world read refused;
    - `hang`: every world read never answers.
- **The figures:**
  - hold = the race's end (the first row with the launch `done`) to the screen's close (the first row with the wipe running or the screen gone);
  - gone = the screen hidden.
- **A second bench**, `wayback2.cjs` (sha256 bace8734513036e7, built by `mk2.cjs` f80f6cc8d0ff61b1), adds the `reject` kind: the page's fetch of `looks.json` is refused on the way back. See "The forced failure" for why.
- **Conditions:** both ran under the heavy-run EXCLUSIVE timing hold, which each first waited out behind P's train-2 set. Headless Chrome, `--mute-audio`, 1707×1040 at 1.5. checked: each mode's `title` → `zz-headless-test`. checked: `tasklist` acs.exe → 0 before each run.
- **Raw output:**
  - `out/wayback.log` (sha256 9b4cfe1513dbd8ec) and `out/wayback_2026-12-12T09-48-13-245Z.json` (3ac8ad384d0dbeae);
  - `out/wayback2.log` (58d4ef49340b268a) and `out/wayback2_2026-12-12T09-54-20-179Z.json` (c7aabe07ba3fe5c2);
  - frames in `out/cast_<fx|nofx>_<k>/`.

## (1) No empty-stage frame after the race

checked: the per-row split of both JSONs, by `node -e` over `rows.back`, at the first `done` row and the screen's close.

| run | mode | way-backs | empty frames, end → close | empty frames after the close |
|---|---|---|---|---|
| wayback | FX on | ok ×3, back, fail, hang | **0** in all 6 | 0 for ok and fail; 191 after Back; 345 after the cap (hang) |
| wayback | FX off | ok ×3, back, fail | **0** in all 5 | 0 for ok and fail; 204 after Back |
| wayback2 | FX on | reject, ok | **0** in both | 346 after the reject; 0 for ok |
| wayback2 | FX off | reject, ok | **0** in both | 244 after the reject; 0 for ok |

- The frames after the close are the placeholder in the three cases where O's design shows it: Back, a world that never came, and a world that failed. Back is FYI 1 below.
- In every `ok` way-back the world is in the same row the screen closes in. checked: `doneToWorldMs` equals `holdMs` in every ok cycle (e.g. FX on 1: 1,388 and 1,388).

**The pictures.** `cast_fx_1/back_01565.jpg` is the loading screen, L-S1, over the stage during the hold. `back_01923.jpg` is the wipe out, with the hub sliding in from the left and car A already drawn on the turntable. `back_02419.jpg` is the hub settled. Before this fix the same moment was an empty blue stage (L345, `e-l345/out/cast_fx_1/back_00902.jpg`).

**Not the way back:** wayback2 FX on, cycle 2, has 162 empty frames *before* the race's end. Those are the next DRIVE's lights and wipe-in, with no world on the stage because cycle 1's world had failed. That is the placeholder as designed; the way back that followed was 0.

## (2) The cap is never reached; the real hold times

The race's end to the screen's close, in ms:

| mode | ok 1 | ok 2 | ok after Back | ok after reject | world-ready event, the same cycles |
|---|---|---|---|---|---|
| FX on | 1,388 | 1,223 | 1,239 | 1,213 | 1,358 / 1,191 / 1,206 / 1,176 |
| FX off | 1,211 | 1,246 | 1,153 | 1,219 | 1,175 / 1,214 / 1,121 / 1,188 |

- **Hold length:** 1,153-1,388 ms against `HOLD_CAP_MS` 8000 (loading.js:22). `capReached` is false in every way back but one.
- **Hold to first frame:** the hold ends 30-36 ms after the world's `world-ready` event, about a frame.
- **Wipe:** with the FX on the screen is gone 424-430 ms after the close (the wipe); with them off, in the same row.
- **The cap itself:** in the `hang` way back (every read never answers) the screen closed at **8,012 ms** (`capReached` true) and was gone at 8,433 ms. So the cap does end a hold that never answers, on the real page.
- **Order of listeners:** the hold reads the NEW world's `ready`, not the stub's settled one. `page.js:251`'s `() => world.ready` is asked a microtask after the race ends, and `restoreWorld` (:238) has replaced the stub (:231) by then. If the order were wrong the screen would have closed at once, and it held 1.1-1.4 s every time.

## (3) A failed hold still closes the screen (forced)

**First try, recorded because it did not force what I meant (`fail`).** Refusing every world read did NOT fail the world:
- each car failed alone: checked, the console has 8 lines of `the world could not show t180_car_<x>: E L348 forced: the world read refused`, by world.js:360 `failedCar`;
- the world still fired `world-ready`, at 304 ms with the FX on and 257 ms with them off, with no cars;
- so the hold *resolved*, and the screen closed at 306 and 286 ms. FYI 3.

**The real rejection (`reject`).** The world's start throws only at `looks.json` (world.js:196; the other throw at :194 is a disposal). So wayback2 makes the page's `fetch` of `looks.json` reject on the way back:
- checked: console `the world did not start: E L348 forced: looks.json refused` and `the world did not load, so the Drive page keeps its placeholder: …`, once per mode;
- `world-failed` fired at +1 ms with the FX on and −1 ms with them off (the same frame as the race's end);
- **the screen closed 3 ms after the race's end with the FX on (gone at 424 ms, the wipe) and 0 ms with them off**, and the placeholder showed;
- the next race in each mode came back clean: a new world after a failed one, hold 1,213 / 1,219 ms, 0 empty frames.

## The diff, read (43f0d89d5..a66ea29b0)

**Files:** loading.js +27/−6, page.js +2/−1, home-loading.test.js +43, CHANGELOG.md and MAP.md one line each. Nothing else is touched.

**loading.js, the hold (:80-90):**
- At a race's end it holds: `holding = true`, and the ticket is noted.
- One microtask later it races `holdUntil(ended)` against a `holdCapMs` timer.
- `.catch(() => null)` makes a rejection a close.
- The `then` clears the timer, then returns if the ticket moved (Back, or a new race). Otherwise it closes with `ended`.
- With no `holdUntil` it closes at once (row 6 unchanged).

**The guard:** `if (!state.on || holding || ACTIVE…) return` (:81) stops a second hold from starting while one is pending.

**Back during a hold:**
- `leave()` (:96) closes at once and moves the ticket, so the stale hold changes nothing.
- It leaves `holding` true, because :89 returns before `holding = false`. The next `open()` clears it (:57: `if (holding) { holding = false; close(null); }`). FYI 2.

**The tests:** rows 13 and 14 match the claims. Row 14 checks Back but not the race after it; the bench's `ok after Back` cycle does, in both modes (hold 1,239 / 1,153 ms, 0 empty frames).

**CHANGELOG** says the way back never shows an empty stage now. That is true of a normal way back. After Back during the hold, or a world that fails or never comes, the placeholder shows by design. The CHANGELOG's own sentence covers only the normal case, which is fine for a user note.

## FYI (none reopens)

1. **Back during the hold shows the stage empty until the world arrives.** It lasted 1,137 ms with the FX on and 1,079 ms with them off (191 and 204 frames), then the world came in at 1,147 and 1,087 ms. This is O's design: Back means "now". It is said here only so nobody mistakes it for the old gap in his testing.
2. **The `holding` flag stays set after Back** (loading.js:89 returns before clearing it). It is cleared by the next `open()` (:57), and the race after a Back came back clean in both modes. It is harmless as written. A later edit that asks `holding` anywhere else would inherit a stale true.
3. **A world whose every car read fails is "ready" with no cars**, not failed (world.js:360 `failedCar` per car; `world-ready` still fires). It is world.js's, not this diff's. The hold behaves right either way, because the screen closes and the stage shows the bare room. Memory on Drive afterwards: 1,170 MiB with the FX on and 1,240 with them off. A world whose reads never answer is the only path to the cap.
4. **GPU memory, B's NIT 2 (pre-existing).** The hub's figures (MiB) on Drive / race out, from `out/wayback.log`:
   - FX on: 1772 → 109 → 1778 → 108 → 1778 → 113 → 1808 → 145 → 1810 → 140.
   - FX off: 1777 → 109 → 1810 → 141 → 1842 → 172 → 1846 → 178 → 1882 → 214.
   
   Race out stays 1,663-1,670 MiB below Drive, so O's L329 falsifier (:131, within 200 MiB) does not fire. With the FX off the creep is +105 MiB on Drive over 4 races here, against +1/+4/−4 over 2 in L345. The cause is not checked, and this diff does not touch the world's memory.

## Left in place

- Scratch `C:\consonance-scratch\e-l348\` holds the benches, `out/` and the screencasts.
- The worktree `e-l348\wt` is linked from his track-builder checkout, clean, at a66ea29b0. Remove it with `git worktree remove C:\consonance-scratch\e-l348\wt`.
- Console, apart from the forced lines: 404s only (7/6 in the first run, 3/2 in the second) (not looked into, as in L345).

## Corrections

My first "forced failure" (`fail`, every world read refused) did not fail the world, as said in (3). I did not count it as the forced failure. The forced failure is `reject`.

Also, my bench's `emptyBeforeClose` counts every row before the close, including rows before the race ended. It read 162 for wayback2 FX on cycle 2, which is the next DRIVE's wipe-in over a world-less stage, not the way back. The table in (1) is from the split at the race's end, not that field.

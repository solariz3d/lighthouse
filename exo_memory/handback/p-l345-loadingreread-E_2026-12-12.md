# L345 (ledger L344) hand-back, E on L: short re-read of O's BLOCKING-1 fix on the loading screen, in the real world

Seat: pane E, machine L. Tier: check it.
- The object: `o-l329-loading` 43f0d89d5, O's hand-back `p-l329-loading-O_2026-12-12.md` §blocking-1 (:146 on), and its diff (`git diff 13da503df 43f0d89d5 -- app/home/loading/loading.js app/home/page.js`).
- checked: `git fetch origin o-l329-loading` → FETCH_HEAD 43f0d89d58462f5b0a03c8c18c88d8e42f152c46.

## Verdict: BLOCKING-1 is fixed, in the real world. No BLOCKING.
- With the FX on, the car draws under the whole start lights and the wipe. The world is released only once the loading screen covers the stage, 2,552 / 2,531 ms after DRIVE (O: 2,533 / 2,529).
- With the FX off, it is released in the same frame the loading screen comes up, 319 / 326 ms after DRIVE.
- On the way out, no frame in 4 cycles showed an empty stage.
- One NIT, not from this fix, is the same defect on the WAY BACK: after every race the hub shows an empty stage for 1.0-1.2 s before the car comes back (below).

## How it was run (varied from O's page check)

- **Bench:** `C:\consonance-scratch\e-l345\reread.cjs` (sha256 6c2ffff344afc8b6).
  - Built from B's L333 `race.cjs` (its server, demo swaps, car listing and GPU memory reader copied; B's file untouched).
  - The hub page as built, from a worktree at 43f0d89d5 (`C:\consonance-scratch\e-l345\wt`, clean).
  - **The real world on L's 7 T-180 cars,** read only. DRIVE is pressed on the page's own button.
- **Conditions:** headless, `--mute-audio`, title zz-headless-test (checked: `page.title()`), the heavy-run EXCLUSIVE timing hold.
- **Per cycle:**
  - a per-frame stage log (rAF): whether a world is in `#drive-world` (not the placeholder), and how many pixels of the slot are NOT covered by the loading screen. **An empty-stage frame is no world while any of the slot shows.**
  - the release, taken from a MutationObserver on the slot;
  - a CDP screencast of every frame, out (from DRIVE) and back (from the race's end);
  - GPU memory: Windows' `\GPU Process Memory(*)\Dedicated Usage` over this Chrome's processes (B's reader, not O's board total).
- **Modes:** FX on (the default) and FX off (`window.__home.setFx(false)`, the hub's own switch; checked `home.fxOn(...)` → true / false). 2 cycles each.
- **Output:** `out/reread.log` (sha256 86a4e8a573f7cbbf), `out/reread_2026-12-12T09-03-43-283Z.json` (sha256 a9ffecefe89b9435), frames in `out/cast_<fx|nofx>_<k>/` (`out_<ms after DRIVE>.jpg`, `back_<ms after the race's end>.jpg`).

## (a) the real world: pictures, and the stage frame by frame

| mode, cycle | waiting, ms after DRIVE | released, ms after DRIVE | stage-log rows under the lights | of them with no world | empty-stage frames on the way out | uncovered px in the first row after the release |
|---|---|---|---|---|---|---|
| FX on, 1 | 342 | **2,552** | 596 | **0** | **0** | 0 (lights and lines off, loading screen on) |
| FX on, 2 | 322 | **2,531** | 602 | **0** | **0** | 0 |
| FX off, 1 | 327 | **319** (same task as `waiting`) | — | — | **0** | 0 (loading screen on) |
| FX off, 2 | 331 | **326** | — | — | **0** | 0 |

**Pictures** (opened and looked at, FX on, cycle 1, `C:\consonance-scratch\e-l345\out\cast_fx_1\`):
- `out_01402.jpg`, **under the start lights** (three reds): T-180 car A drawn on its turntable under the lights' veil.
- `out_02548.jpg`, **4 ms before the release:** the wipe in flight. The hub slides out left with the world still drawn at its edge, and the loading screen covers the rest.
- `out_02556.jpg`, **4 ms after the release:** the loading screen over the whole stage. No stage is visible, so no empty stage.

In the last log rows before the release, the uncovered part of the slot falls 167,855 → 69,666 px with the world still in it. In the first row after, it is 0, with lights and lines off.

## (b) the GPU memory the hub holds, two race cycles (MiB, this Chrome's processes)

| mode | Drive | race out 1 | back 1 | race out 2 | back 2 |
|---|---|---|---|---|---|
| FX on | 1,770 | 109 | 1,818 | 146 | 1,850 |
| FX off | 1,783 | 113 | 1,784 | 109 | 1,788 |

- **O's falsifier (:131, wrong if the hub holds within 200 MiB of Drive while a race is out) does not fire.** The race-out figures are 1,661 / 1,672 MiB below Drive with the FX on, and 1,670 / 1,675 below with them off.
- **B's NIT 2 reproduces with the FX on, and not with them off:**
  - FX on: Drive +48 then +32 MiB a cycle, race-out +37.
  - FX off: Drive +1 and +4, race-out −4.
  - inferred, from 2 cycles a mode: the creep sits on the FX path (the lights, lines, wipe and loading screen's animations), not in the world's release and reload.
  - The release and reload themselves give the memory back.

## (c) the FX off
- Covered above: released in the same frame the loading screen opens (O's design), with no empty-stage frame on the way out.
- The memory stays flat.

## NIT: the empty stage on the way BACK (not from this fix; the mirror of BLOCKING 1)

**What happens:** when the race ends the loading screen goes, but the new world is still being read from disk. For 1.0-1.2 s the hub shows the placeholder (the look's sky and ground, no car), and then the car appears.

| mode, cycle | empty-stage frames on the way back | first to last, ms | race end (`done`) → new world in, ms |
|---|---|---|---|
| FX on, 1 | 183 | 1,188 | 1,227 |
| FX on, 2 | 185 | 1,139 | 1,146 |
| FX off, 1 | 201 | 1,096 | 1,124 |
| FX off, 2 | 201 | 1,036 | 1,067 |

- Pictures: `cast_fx_1\back_00902.jpg` shows the panels over a bare blue sky and dark ground, with no car. `back_01694.jpg` shows the car back.
- **It is O's L329 design, not this fix:** "a new world is started and comes in when ready, as at the open" (page.js comment; B's NIT 7 and FYI 3).
- I mark it NIT because the order's rule was for the lights and the release, and BLOCKING-1 is about the way out. **His 00:52 words ("then when it closes, it comes back") are about this moment, though**, so the chair may want it raised.
- **The cheap fix** (inferred, not built): keep the loading screen up after the race's end until the new world's first frame (`world.ready`), then wipe it out. The screen stays ~1.1 s longer on L.

## FYI
- **404s:** 3 console 404s a page session in both modes (O saw 1-2, B 2). Not chased. inferred: the favicon, asked more than once. **No other console error in either mode.**
- **The release clock:** O's in-page clock gave 2,533 / 2,529 ms; mine, from the page's DRIVE click to the slot's mutation, gave 2,552 / 2,531 ms. They agree.

## Scratch left in place
- The worktree `C:\consonance-scratch\e-l345\wt` (detached at 43f0d89d5, clean) is linked from the builder checkout. No commit, no branch.
- Remove it with `git worktree remove` when the lap closes.

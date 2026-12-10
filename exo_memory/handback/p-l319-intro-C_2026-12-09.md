# L319 C: the intro, and the mount (D708), pane C, 2026-12-09

Packet: `exo_memory/loop/plan_l319_world_in_hub_2026-12-09.md`, "C: the intro, and the mount" (chair 04:56Z), plus the chair's 05:04Z item from E's
filter hand-back (the header's track count). TIER: check it. Base: t180-track-builder `p-l315-land` a0929345c.

stopped at: nothing (D707's revision was handed back and idle). At 05:04Z: "stopped at: the L319 intro and mount, mid-edit of home.css, nothing
committed; this order adds to that work, so both go on."

## 1. What was built

Builder branch `c-l319-intro`, one commit on a0929345c:

    checked: git ls-remote origin refs/heads/c-l319-intro → 055b53146ae54f473138ad4e8f408b3f4ad04f3b
    checked: git diff --stat a0929345c 055b531 → 8 files changed, 282 insertions(+), 68 deletions(-)

- **The intro**, `app/home/intro/intro.js` (new). In the spirit of Consonance's signal intro (`consonance/ui/intro.js`: three dissonant waves resolve
  into one signal, then the name), three lines resolve into one racing line drawn across like a lap trace. A light runs along it, and "T-180 HUB" comes up
  under it. It is in the look's colours and font, read from hidden spans that `home.css` colours, so the file names no colour.
  - It covers the stage (not the title bar, so the window controls stay usable) while the first scan and the world's load run.
  - It ends as soon as both are done. A load already done shows nothing (removed before any fade).
  - It is skippable: a click anywhere or any key. The key is the intro's while it is up, so Ctrl+G cannot press DRIVE under it.
  - It respects reduced motion: one still frame, no animation frames, no fade. It does the same when the hub's Racing FX switch is off (my reading: the
    switch is his "no motion" choice too).
  - It never hides an unbounded load: at `CAP_MS` = 4000 it ends whatever the load does. The page logs one warning, and the Drive page shows its placeholder
    until the world is ready.
  - It is silent. The signal intro has sound; the hub plays none of its own, and I added none.
- **The mount**, `app/home/page.js`. The page makes the world slot `#drive-world` itself (class `dm-world`, so drive.css's full-bleed placeholder look)
  and hands it to the layer as `mount({ world: worldSlot })`. The layer's own placeholder path (`layer.js`, not touched) is then unused in the app; it stays
  for its own test.
  - **The contract I mount A's world against, A's to rename:** `window.T180World.create(slot, { invoke, home, store }) -> { ready: Promise, dispose?() }`.
    The world puts its own elements in the slot.
  - Until `ready`, the slot keeps `data-placeholder="true"` and the world's elements are hidden (`home.css`: `#drive-world[data-placeholder="true"] > *`),
    so a half-loaded world never shows.
  - A world whose `ready` rejects, or whose `create` throws, is disposed and its elements taken out, so the placeholder stays. This is logged as an error,
    and the intro ends at once.
  - A world later than the cap comes in when it is ready.
  - **The stub:** with no `window.T180World` (today, until A lands), `ready` resolves at once and the slot stays the placeholder.
- **P's leftovers** (P's L318 landing hand-back, `handback/p-l315-landing-P_2026-12-09.md`:413):
  - `home.css` loses the rules nothing has drawn since the mode layer. I found them by listing every class and id the hub's markup and scripts make, then
    checking each one flagged by hand: `#left` and the race column's own rules, the second grid column, `.drive-page`, `.pair`, `.obj*`, `#car-stage`,
    `.view`, `.strip*`, `#conditions*`, `#result*`, `.state*`, `.center .fx`, and the narrow window's rules for those.
  - Kept, because still used or meant for the world: `.mode`, `.picker .num`/`.level`, `.grid-list` with `li.you`, `.go`, `.checker`, `#drive`, `.chooser`,
    `label.ck`, and `.sweep`, which page.js's `sweep()` runs across a `.sweep` element the world may carry.
  - `demo.js` answers `home_stats` with placeholder laps and distances, and stands in for the world: `&world=<ms>` is ready after that long, `never` never
    is, and `fail` fails.
  - `page.js`'s head comment now says the sweep has had no picture to cross since L318, and describes the world and the intro.
- **The header** (05:04Z): `page.js` `paintScan` now reads `${cars} T-180 cars · ${tracks} T-180 tracks`. The header text lives in my file, so this is
  done; picture 01 shows "7 T-180 cars · 5 T-180 tracks".
- **Outside the named files: `app/home/index.html`, one line**, `<script src="intro/intro.js"></script>` before `page.js`. Without it the intro's file is
  never loaded.
  - The intro's CSS went into `home.css`, not its own stylesheet, because `home-windows.test.js` holds the hub's stylesheet list exactly.
  - A's world will add its own script lines in the same place, so P may meet a small merge there: two adjacent additions, both kept.
- `MAP.md`: the `app/home/` line names the world slot, the contract, `demo.js`'s six commands and the header. There is a new `app/home/intro/` line.
- `CHANGELOG.md`: one Added entry (the intro and the world slot) and one Changed entry (the header, the stats in the pictures, the dead rules).

## 2. Checks

    checked: node --test app/test/home-intro.test.js (on 055b531's tree) → 8 / 8 pass
    checked: same file with `timer = timers.set(() => end('cap'), cap);` removed → the cap row RED, "ends at its cap" timed out at 2009 ms; restored, 7 / 7 then
    checked: node --test app/test/home-windows.test.js app/test/design-tokens.test.js app/test/home-intro.test.js → tests 36 / pass 36 / fail 0
    checked: node --test app/test/home-drive-page.test.js app/test/home-drive.test.js app/test/home-controller.test.js → tests 55 / pass 55 / fail 0
    checked: node C:/consonance-scratch/c-l319/shot/check.js wt shot/out (the real app/home/index.html with demo.js, headless Chrome through
             app/test/soundrender.js launchChrome: --headless=new, --mute-audio, titled zz-headless-test) → 15 / 15 PASS (evidence check.txt)
    checked: keyscan680.js … . a0929345c HEAD (builder) → {"terms":9,"lines":282,"hits":{},"control":3}
    checked: git diff a0929345c | grep -i -c for the reserved names (the car author's handle, the AC track's and the L-S2 folder's names; terms in scratch) → 0

The headless rows (`check.txt`), each read from the live page:
- ready at 2.5 s: up at 1.25 s, gone after, the slot no longer the placeholder, no error or warning;
- never: still up at 3.75 s, gone by 4.65 s with the placeholder kept, the cap said once ("ended at its cap (4002 ms)");
- skip: Escape ends it within 0.35 s, and so does a click;
- fail: gone, the slot empty and the placeholder, said as an error;
- reduced motion: up with 0 animation frames requested, gone when loaded;
- stub: gone after the scan, the placeholder kept;
- 900 × 600: up mid-load.

No heavy-run lock was set (checked the lock file before each run). Each run was 3 test files or fewer.

## 3. Corrections

- **A bug the headless check caught, and the test that now holds it.** My first `settle()` called `timers.set(...)` with the default
  `{ set: setTimeout }`. Chrome throws "Illegal invocation" for `setTimeout` called as another object's method; node does not. So in the page the
  intro never ended (the first headless run: 10 of 15 rows FAIL), while the node test was green. Fixed with arrow wrappers. A new row runs intro.js in a
  context whose `setTimeout` is as strict as a browser's: red on the first version (1 fail of 8), green on the fix.
- My first cap row had no timeout, so with the cap removed the test run hung (127 s) instead of failing. I stopped that run by its exact PID and gave the
  row `{ timeout: 2000 }`. It now fails in 2 s.
- Two of my edit scripts failed loud before writing: CRLF working copies, then a comment line I had misread. One partial edit, the CHANGELOG's Added
  entry, was written before the script's next step failed. I added the Changed entry on its own, checked once.
- In the evidence, pictures 03 (after the cap) and 05 (the stub) were byte-identical to 02 (sha256 `caae81c99968f098…`). The slot shows the same
  placeholder in each, because the stand-in world draws nothing. I dropped them and kept 02.

- My first copy of this hand-back quoted my own name grep, with the reserved names in it, in its checked line. The lighthouse key scan hit it (1 hit) on the local commit before any push; I masked the line and amended that unpushed commit, so the names never reached the remote.

## 4. Pictures (`p-l319-intro-C_2026-12-09_evidence/`)

| file | what | sha256 |
|---|---|---|
| `01_intro_mid_1400x860.png` | the intro at 1.1 s: the one line, the light on it, the name; the header's new count | `c768feda234791e6…` |
| `02_after_ready_1400x860.png` | the hub after the intro: the Drive layer over the placeholder slot, the stats line answered | `caae81c99968f098…` |
| `04_intro_reduced_motion_still_1400x860.png` | reduced motion: the still frame (no light) | `fe8188db07b41018…` |
| `06_intro_mid_900x600.png` | the intro at the smallest window | `176ba28d0d572579…` |

`check.js` (`214c21d113186ed2…`) is the scratch check, and `check.txt` (`ed904601f2e530e3…`) its output. Demo placeholders only: no real car or
track name is in any picture.

## 5. Open, and for whom

- **A:** rename or reshape the contract above as you like. `page.js` reads `window.T180World` in one place (`startWorld()`). If your world needs the
  slot before `ready` (to size its canvas), it has it at `create`. `contain: strict` holds its size to the layout.
- **P (landing):** merge after E. `index.html` may take A's script lines next to mine.
- **Him:** the cap (4 s) is one constant, `CAP_MS`, which A's timing table may move. The intro being still when the Racing FX are off is my reading; one
  line changes it.
- Not done: no sound, by choice (above).

BASE: C:\Users\nname\Downloads\t180-fresh a0929345c
SOURCES: git ls-remote origin refs/heads/c-l319-intro → 055b531; node --test (the two runs above); node C:/consonance-scratch/c-l319/shot/check.js → check.txt; exo_memory/loop/plan_l319_world_in_hub_2026-12-09.md (Desktop checkout); git show origin/main:exo_memory/handback/p-l315-landing-P_2026-12-09.md
NEXT: librarian read this when the L319 hand-backs are in; P lands c-l319-intro after E and before A, per the plan

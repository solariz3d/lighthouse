# D682 role 1: the checker panel counts the pit lane's problems (pane O, 2026-11-30)

Packet: `exo_memory/loop/packet_t180_apron_build_and_checker_lane_2026-11-30.md`, "Role 1" (31b9d37f). Tier: check it. His word, 08:55: "4. yes?", the checker counts the lane too.
Base t180 `fb28063`. Branch **`d682-checker-lane-o`**, pushed at **`ec5864a`**, one commit on the base.

## 1. What it does

- **One source for the words.** `app/preview/edgelayer.js` `laneText(red, closed)` gives `pit lane: N problems the export would refuse` on a closed lap and `… a Test export would list as warnings` on an open track. The HUD now takes its line from it, so the HUD and the panel cannot word it differently.
- **The preview announces its lane.** `preview.js` `laneNow()` → `{ state, red, closed, text }`, sent to `onLane` when it changes. `index.js` sends it as `'t180:lane'` and answers `'t180:lane-request'` with `p.lane()`. The states:
  - `'none'`: no pit lane, no edge (no worker), or a lane the job could not lay;
  - `'checking'`: the edge on screen is not the shown lap's, or it is still building (the D680 rule);
  - `'current'`: the shown lap's reds, with the HUD's text.
- **The panel lists and counts it** (`app/validate-ui/index.js` `paintLane`, `laneCounts`, `headText`).
  - The panel asks for the lane once at mount, then follows the event.
  - A current lane's line sits under the summary, in its own `ul`, so a lane change repaints only the summary and that line. It never re-sends `'t180:validation'`.
  - **Closed lap:** listed red and added to the red count.
  - **Open track:** listed in amber and added to the amber count, as warnings, never called a refusal.
  - **Checking:** the line says `pit lane: being checked…` and nothing is counted.
  - **No lane:** nothing.
- **My reading of "lists them as red":** on an open track I count them as amber, not red. The packet says to list them there as what a Test export would warn about, and amber is this panel's warning colour. If the keeper wants them red there too, it is one line in `laneCounts`.
- **One thing is unchanged:** the panel's own red list (`r.red`) and what the panel hands the shell for Close (`shell.noteCheck`) do not include the lane. The lane is added to the shown counts only.

## 2. Red first

checked: `scratchpad/d680/g-r6red.out`. The two rows were written before the code and ran under the guard (min free 45.7 GB). Both were red for the reason they name:
- **"checker lane: the checker panel counts the pit lane's problems with the HUD's count and words: 1611 … (open …), 3 on F1 with its lane (closed: red)"** → `the checker panel lists the lane`: actual null.
- **"checker lane: while the edge is being built … being checked … no pit lane shows nothing new"** → `the preview announces a lane being checked, and no lane`: actual `[undefined, undefined]`.

checked: `scratchpad/d680/g-r6green.out` → both pass after the code, and so does the existing HUD row.

What the first row asserts, on the real panel mounted on a fake page beside the real preview:
- the panel's line equals the HUD's `pit lane: N problems …` word for word;
- the panel's summary moves by exactly N: amber on the open track, red on the closed lap;
- the line is coloured by the token for its level;
- the two N are `[[1611, open], [3, closed]]`.

Only the summary counts and the short strings are compared, never an object whole (§5.9 of the D680 hand-back).

## 3. Check it

- checked: `scratchpad/d680/r6touched.tap`, the 27 test files that load `preview.js`, `index.js`, `edgelayer.js` or the checker panel (list in `r6files.txt`, harnesses excluded), through heavy-run under the guard → **408 / 408 pass**, min free 35.5 GB.
- The harnesses were not run (tier "check it"). Anchors:
  - In `edge-preview_mutation`, L8 (the HUD's lane expression) and H4 (open/closed wording, now inside `laneText` in `edgelayer.js`) were **RE-ANCHORED BY NAME**, with a comment. `anch.js` → all 42 anchors occur exactly once.
  - The other five harnesses naming these files: none anchors on a changed line. I grepped the old text of each changed line: 0 each.
- No build, nothing on G:, no install, no landing.

## 4. Pushed

- checked: keyscan of `fb28063..HEAD` → `{}`; push-gate → `allow`; privacyScan → `{"ok":true,"found":[]}`.
- checked: `git ls-remote origin d682-checker-lane-o` → `ec5864a9` (a new branch).
- The commit carries the CHANGELOG entry (Fixed: "The checker panel counts the pit lane's problems, with the status line's count and words") and both MAP.md lines (the edge line and the `app/validate-ui/` line).

## 5. Corrections

- My first edit of the fix script used a `sed` that matched nothing. The `&&` chain then skipped the fix, and the "loads" check that followed ran on unchanged files. I caught it from the count `0`, redid the edit with the Edit tool, and re-ran. Nothing was committed from that state.

## 6. Not built (the chair: "Not now")

- Slope above 25.4° giving up the wheel catch, which goes to him in plain words.

## Role 1b: three harness copies (the chair 16:59Z; the packet's "Ruling on P's stop", 49ccca3a)

Tier: check it, with the three harnesses run whole. **Only test files changed.** t180 **`3e4c4e4`** on `d682-checker-lane-o` (pushed).

### The fixes (each AMENDED BY NAME, with a comment at the line)
- **`app/test/edge-preview_mutation.test.js` `tree()` and `test/core_apron_tunable_mutation.test.js` `copyTree()`:**
  - Both now copy `app/test/palette-fakedom.js`.
  - My ec5864a made `edge-preview.test.js:402` require it. The file requires nothing.
- **`app/test/mutation.test.js` `runMutant`:**
  - It now copies `app/export/exportjob.js`.
  - `exportjob.js` requires nothing at load: it reaches its exporter modules through `loadCjs` at run time (`grep -n require app/export/exportjob.js` → none).

### This is wrong in the ruling and in P's account: the third break dates from f1f4936, not 46a00ca
checked: `git show <c>:app/preview/edgerunner.js | grep -c "require('../export/exportjob.js')"` gives:

| commit | count |
|---|---|
| 46a00ca | 0 |
| 398f130 | 0 |
| 1520a7d | 0 |
| **f1f4936** | **1** |
| ec5864a | 1 |

- The require came with my D680 role-4 commit `f1f4936`, 2026-11-30 03:41 local (`packSet` for the page's set; `edgejob.js` takes `unpackSet` from the same file).
- checked: my lane-check lap ran this harness on 398f130 (`scratchpad/d680/lane-mutation.test.tap`): **114 / 114**, with A15-A20 "applied, and caught".
- P traced the chain `index.js → edgerunner.js` correctly. That chain exists from 46a00ca, but it only reached `exportjob.js` at f1f4936.

### How long each named row tested nothing (inferred from the commits above, not from runs at each one)
- **A15-A20** (`mutation.test.js`): from f1f4936 to 3e4c4e4, about 7.5 h.
  - **My miss:** role 4's §5.10 ran seven harnesses "that name the touched files". `app/test/mutation.test.js` names `preview.js` and `index.js` too, and I left it out. That run would have shown the break at once.
- **W5** (`core_apron_tunable_mutation`): it tested nothing twice:
  - from 398f130 (2026-11-29 10:29) to 37ddc15 (2026-11-30 05:06), the `geom_fixtures.js` copy (§5.10);
  - then from ec5864a (09:03) to now.
- **The edge harness:** its CONTROL was red from ec5864a to now. Its mutants did not report as caught in that time (P's TAP shows only the CONTROL row red).

### Red first, then green
- checked: `scratchpad/d680/r7red.tap`: the three control rows alone on ec5864a's tests, under the guard (min free 43.4 GB) → **all three `not ok`**:
  - the edge CONTROL and the apron control fail on `MODULE_NOT_FOUND` at `app/test/edge-preview.test.js:402`;
  - the core control fails on "the unmutated copy fails: … render_proof.test.js".
- checked: `scratchpad/d680/r7green.tap`: the same three rows after the fix → **all three `ok`** (min free 42.7 GB).

### The three harnesses WHOLE, one at a time, under the guard
checked: `scratchpad/d680/r4guard.js` sampled every 2 s through heavy-run at BelowNormal (`r4-<harness>.tap`, `r4-mem-<harness>.log`). No run came near the floor.

| harness | tests / pass | controls and stand-ins | mutants: applied / caught / NOT APPLIED | min free |
|---|---|---|---|---|
| `edge-preview_mutation` | 44 / 44 | 2 | **42 / 42 / 0** | 43.0 GB |
| `core_apron_tunable_mutation` | 30 / 30 | 1 | **29 / 29 / 0** | 43.3 GB |
| `app/test/mutation.test.js` | 114 / 114 | 4 | **110 / 110 / 0** | 42.6 GB |

**Read, as ordered:**
- A15-A20 each read "applied, and caught by" the row it names (DPR, DPR edges, keys, keys in the frame loop, mount failure, probe), TAP 19-24.
- W5 reads "applied, and caught by "edge options:…"", TAP 26.
- No row reads NOT TESTED or NOT APPLIED. The only matches for those strings are in the stand-in rows' names.

### Pushed
- checked: keyscan of `ec5864a..HEAD` → `{}`; push-gate → `allow`; privacyScan → `{"ok":true,"found":[]}`.
- checked: `git ls-remote origin d682-checker-lane-o` → `ec5864a9` before, **`3e4c4e42`** after.
- The diff is 3 files, +10 lines, all in tests.

### Parked, as ruled
The process gap is not built: a change that adds a require to a file a harness copies should run that harness's CONTROL. This lap's three breaks are all that class, and all three were mine.

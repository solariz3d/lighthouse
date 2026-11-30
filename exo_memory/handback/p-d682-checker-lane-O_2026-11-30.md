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

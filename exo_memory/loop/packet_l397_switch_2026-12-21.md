# Packet L397, switch (O, root): the Settings switch for the monthly API credit, and the pace line

LAP: L397 (the LAP.md row, the credit lane) … LEDGER ID: L397. Map: `exo_memory/loop/map_credit_lane_2026-12-21-L.md`, piece 1.
TIER: check it — seen at once: yes; cheap to undo: yes (off by default, every path fails open)
SPLIT: four nodes (`exo_memory/loop/graph_L397.json`). Roots: O switch (piece 1), C client (piece 2), B paneverb (piece 6, and the switch's Config field, so main.rs has one owner). E reads all three adversarially once all three are in (a join), then Harmonia lands. A and P: no piece. Pieces 3, 4 and 5 wait for his credential line and the piece 3 spike, by the map.

## READ FIRST (copied from the map :5-21, and the librarian's ring)
His, 2026-12-21, verbatim:
- 05:1x "but see, remember we get monthly 200 credits, we still forgot to put that into the lighthouse work, is that something we can utilize"
- 05:2x "another detail, this will be just for me, and other users who have the 200 api creds, this should be a thing in the settings, which can auto turn off the plumbing to auto use the api credits, you know? so you can turn it off and on at a button click in the settings, will start off normally, but can be turned on. Will be on for us, understand? Off will mean everything uses claude usage, then on will be the things we chose to use the api creds for within consonance"
- 05:28 "well the way i think of it now, what would we rather have, 40 reads a monthish from sonnett, or infinite haiku implementation, the most we can scale efficiently, you see the shape of what I mean? Even with how cheap haiku is, if we implement it right, we can use up the 200 a month in creative ways"
- 05:3x "i had an idea, if we ever have to update what a builder is doing, why ring the orch and waste tokens if we had the routing to send it straight to the builder from the lib?" Then: "yes new tool to send directly to a pane"
- 05:36 "but i am thinking, shouldnt the effort for haiku be higher? since it wouldnt make it that much more expensive, and we need it to reason as best as it can". Then: "high sounds good"
Research: `research/api_credit_lane_2026-12-21.md` (the credit's rules :19-26; his switch :38-44; Haiku at scale :45-58; effort :67-end); `research/haiku_helper_prior_art_2026-12-21.md`; `research/haiku_seams_claude_code_2026-12-21.md`; `research/haiku_seams_consonance_2026-12-21.md` (:61-78); `loop/map_token_plumbing_2026-12-21-L.md` (piece 6, the falsifier).
The librarian's READ FIRST for this lap: `loop/map_credit_lane_2026-12-21-L.md`; `research/api_credit_lane_2026-12-21.md`; `handback/p-l396-land-R_2026-12-21.md` §4. Also scan `exo_memory/research/INDEX.md`. Your hand-back's opened line names what you opened.

## The contract shared by the three roots (fixed here, so nobody waits on anybody)
- **The config key:** `api_credit_helpers` in `~/.consonance.json`. A JSON `true` is ON; absent, `false`, or any other type is OFF (the `usb_mode` rule, main.rs:73-78, :141-153). B adds the field to main.rs `Config`; O wires the Settings tab; C reads it from the tools.
- **The ledger:** the reader's file, `<data dir>/experiments/haiku-reader/usage.jsonl` (haiku-reader.js:41-42, :254), one JSON row per API call. Every row carries `ts` (ISO), `usd` (number), `status`. C adds `job` and `effort`. The pace line reads `ts` and `usd` only.

## The job
1. **The checkbox.** In `consonance/ui/index.html`, a Settings field right after the USB checkbox (:289-292), worded "Use my monthly API credit for helper jobs". Its settingsnote, in plain words: off unless you turn it on; on sends the helper jobs Consonance picks (Haiku reads, trims) to the API credit instead of Claude usage; off means everything uses Claude usage; it needs the API key set on this machine. In `consonance/ui/app.js`, load and save it beside `usb_mode` (:36, :59), the same way: checked only when `state.api_credit_helpers === true`.
2. **Its test,** `consonance/ui/credit-switch-wiring.test.js`, in the style of the USB wiring test beside it in `ui/`: the label is there; `true` checks it and every other value does not; the save writes it before `save_config`.
3. **The pace line,** `consonance/tools/credit-pace.js` (+ `credit-pace.test.js`): reads the ledger and the cycle date; prints dollars used this cycle and the per-day pace to spend the rest by the cycle's end. The cycle day and the $200 come from `research/api_credit_lane_2026-12-21.md` :19-26; keep each in one named constant with its source line. With no ledger it says so ("no ledger yet"), never $0 as if measured. Tests with a fixed clock: a mid-cycle ledger, an empty one, a missing one, a last-cycle row left out.
4. **Where it shows.** The map says "where the usage meter shows". Find that place and name it path:line in the hand-back. Do not wire it there in this pass: it is owed to the next one, with its path.
5. **MAP.md is yours** (`consonance/src-tauri/src/MAP.md`): a row for each file you create. C and B put theirs in their hand-backs for Harmonia.
6. One smoke run: `node --test consonance/ui/credit-switch-wiring.test.js consonance/tools/credit-pace.test.js`. Push. `hand_on`.

## Files (disjoint; every other file belongs to C, B, E or Harmonia)
- Yours: `consonance/ui/index.html`, `consonance/ui/app.js`, `consonance/ui/credit-switch-wiring.test.js`, `consonance/tools/credit-pace.js`, `consonance/tools/credit-pace.test.js`, `consonance/src-tauri/src/MAP.md`.
- Not yours: main.rs (B adds the Config field); `haiku-reader.js` (C).
- Your map line: `exo_memory/map/O.md`.

## Measure against
- The smoke run's count, printed.
- `git diff --name-only b4b48ed50 HEAD` in your worktree: only the paths above, your hand-back and O.md. Print it.

## Standing
- "Trust the process; build" (his, 12-21): build, one smoke run, hand on.
- No API call and no credential from any pane. The credential line is his, through the librarian.
- No pane writes `~/.consonance.json`. Turning the switch on for us is his click, once the app is rebuilt.
- Never edit C:/Consonance/lighthouse itself. His game never pauses a run.
- **You may refuse:** `VERDICT: HOLD`, with the reason.
- Work in a new worktree, `C:/consonance-scratch/o-l397-switch`, branch `o-l397-switch` from b4b48ed503e42308a64cfcea31be4990a05e9380.

## Hand-back
- Path: `exo_memory/handback/p-l397-switch-O_2026-12-21.md`. First line: `VERDICT: GREEN|RED|HOLD`. Then an opened line naming what you read.
- Its BASE line: `BASE: C:/consonance-scratch/o-l397-switch b4b48ed503e42308a64cfcea31be4990a05e9380`
- Commit it on your branch, push the branch (`git push origin <branch>`), then `hand_on`.

BASE: C:/Consonance/lighthouse b4b48ed503e42308a64cfcea31be4990a05e9380 (the graph's base; your hand-back's BASE names your worktree)
SOURCES: C:\Consonance\lighthouse\exo_memory\loop\map_credit_lane_2026-12-21-L.md · C:\Consonance\lighthouse\exo_memory\loop\collation_l395_2026-12-21-L.md · C:\Consonance\lighthouse\exo_memory\handback\p-l396-land-R_2026-12-21.md · C:\Consonance\lighthouse\consonance\ui\index.html · C:\Consonance\lighthouse\consonance\ui\app.js · C:\Consonance\lighthouse\consonance\src-tauri\src\main.rs · C:\Consonance\lighthouse\consonance\src-tauri\src\mcp.rs · C:\Consonance\lighthouse\consonance\tools\haiku-reader.js · `git rev-parse HEAD`
NEXT: O hand_on exo_memory/handback/p-l397-switch-O_2026-12-21.md when the branch is pushed and the hand-back is committed on it

# Packet L397, client (C, root): the reader becomes the one Haiku caller, and it obeys the switch

LAP: L397 (the LAP.md row, the credit lane) … LEDGER ID: L397. Map: `exo_memory/loop/map_credit_lane_2026-12-21-L.md`, piece 2.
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

## Already landed (L396, 00573c76b), so not re-done
- `haiku-reader.js`: model `claude-haiku-5-5`, EFFORT `high` (:69), MAX_TOKENS 32000 (:70, a proposal awaiting his word; leave it), the 100K split, one ledger row per call.

## The job
1. **The switch.** `consonance/tools/credit-switch.js` (+ `credit-switch.test.js`): one function that reads `api_credit_helpers` from `~/.consonance.json` (home dir and file read through seams the tests stub), true only on a JSON `true`; a missing or unreadable file is OFF and says why.
2. **The reader obeys it, first.** In `haiku-reader.js`, the switch is read before anything else, and before the key: today `const key = env[KEY_VAR]` (:242) comes first. With the switch off the reader prints "off: the API-credit switch is off in Settings; no call was made" and exits as a refusal, with zero fetch calls and zero reads of the key's variable. Test: fetch stubbed and env a Proxy that counts reads of the key; assert 0 and 0.
3. **The shared caller.** Export one function the later jobs (trim, pre-reads, sweeps) will call, beside the CLI: it takes the job's name and returns the result or a refusal. Each ledger row gains `job` (the reader's own calls write `job: "read"`) and `effort`.
4. **On, no key.** The job falls back to today's behaviour and says so once in its output (the map's must-do 2). The map also asks for one board line: find how a tool posts to the board today and name it path:line. If there is no such path for a tool, the board line is owed; say so, and do not build one.
5. **MAP.md is not yours** (O writes it). Put your rows in your hand-back under `## MAP.md lines for Harmonia`, one per created file, by file name: `credit-switch.js`, `credit-switch.test.js`.
6. One smoke run: `node --test consonance/tools/haiku-reader.test.js consonance/tools/credit-switch.test.js`. Push. `hand_on`.

## Files (disjoint; every other file belongs to O, B, E or Harmonia)
- Yours: `consonance/tools/haiku-reader.js`, `consonance/tools/haiku-reader.test.js`, `consonance/tools/credit-switch.js`, `consonance/tools/credit-switch.test.js`.
- Not yours: mcp.rs and main.rs (B); the Settings tab (O). The `haiku_read` verb returns your stdout unchanged (mcp.rs:491-496), so the "off" line reaches the seat without an mcp.rs change.
- Your map line: `exo_memory/map/C.md`.

## Measure against
- `node --test consonance/tools/haiku-reader.test.js`: print its count at base, then after.
- `git diff --name-only b4b48ed50 HEAD` in your worktree: only the paths above, your hand-back and C.md. Print it.

## Standing
- "Trust the process; build" (his, 12-21): build, one smoke run, hand on.
- No API call and no credential from any pane. The credential line is his, through the librarian.
- No pane writes `~/.consonance.json`. Turning the switch on for us is his click, once the app is rebuilt.
- Never edit C:/Consonance/lighthouse itself. His game never pauses a run.
- **You may refuse:** `VERDICT: HOLD`, with the reason.
- Work in a new worktree, `C:/consonance-scratch/c-l397-client`, branch `c-l397-client` from b4b48ed503e42308a64cfcea31be4990a05e9380.

## Hand-back
- Path: `exo_memory/handback/p-l397-client-C_2026-12-21.md`. First line: `VERDICT: GREEN|RED|HOLD`. Then an opened line naming what you read.
- Its BASE line: `BASE: C:/consonance-scratch/c-l397-client b4b48ed503e42308a64cfcea31be4990a05e9380`
- Commit it on your branch, push the branch (`git push origin <branch>`), then `hand_on`.

BASE: C:/Consonance/lighthouse b4b48ed503e42308a64cfcea31be4990a05e9380 (the graph's base; your hand-back's BASE names your worktree)
SOURCES: C:\Consonance\lighthouse\exo_memory\loop\map_credit_lane_2026-12-21-L.md · C:\Consonance\lighthouse\exo_memory\loop\collation_l395_2026-12-21-L.md · C:\Consonance\lighthouse\exo_memory\handback\p-l396-land-R_2026-12-21.md · C:\Consonance\lighthouse\consonance\ui\index.html · C:\Consonance\lighthouse\consonance\ui\app.js · C:\Consonance\lighthouse\consonance\src-tauri\src\main.rs · C:\Consonance\lighthouse\consonance\src-tauri\src\mcp.rs · C:\Consonance\lighthouse\consonance\tools\haiku-reader.js · `git rev-parse HEAD`
NEXT: C hand_on exo_memory/handback/p-l397-client-C_2026-12-21.md when the branch is pushed and the hand-back is committed on it

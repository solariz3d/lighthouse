# Packet L397, paneverb (B, root): the librarian-to-pane verb, its address row, and the switch's Config field

LAP: L397 (the LAP.md row, the credit lane) … LEDGER ID: L397. Map: `exo_memory/loop/map_credit_lane_2026-12-21-L.md`, piece 6 (and piece 1's Config field).
TIER: prove it — seen at once: no; cheap to undo: yes. It is a gate: the address table decides who may speak to whom.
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
1. **The verb.** A new MCP verb, callable from the librarian's mount only, to a pane that holds a packet in the live registered graph (a node of a registered, unfinished graph whose packet was delivered to that pane). Refused otherwise: from any other mount, to a pane with no live packet, to MAIN, Harmonia or the Third Place. Every refusal is posted to the board. It carries an update as a pointer to a file (research, a correction), never a new work order: the delivered text names the file and the lap, and says the pane's packet and graph are unchanged. Every send is also posted to the board, so the chair sees it without a turn. Name the verb in the hand-back.
2. **The address row.** One row in `ADDRESS_TABLE` (main.rs:17699-17714), approved by him 05:3x (READ FIRST). Its `to` is a pane chosen from the live graph, not one fixed sid, so the row's shape may need a variant: design it, and name the design and its reason in the hand-back.
3. **The row-count test** (main.rs:26948-26951, "A fourth row lands with its own tests") is a guard on purpose. Amend it by name, `AMENDED L397 (pane B)` with his 05:3x word, to 5 rows, and add the new row's own tests in the `harmonia_row_tests` style (:26996): delivered from the librarian to a pane with a live packet, and posted; refused and posted to a pane with none; refused and posted from every other mount.
4. **The Config field.** `api_credit_helpers: bool` in main.rs `Config`, by the `usb_mode` rule (:73-78, :141-153): `#[serde(default)]`, ON only on a JSON `true`, any other present type named as bad and read as OFF. Rows beside `usb_mode_tests`: absent is off, `true` is on, `"true"` is off and named, and a save keeps it.
5. **MAP.md is not yours** (O writes it). If you create a source file, put its row in your hand-back under `## MAP.md lines for Harmonia`. Name every main.rs and mcp.rs region you changed with path:line, for the code map.
6. One smoke run: the new and amended cargo rows only, under `heavy-run.js` at BelowNormal with your own CARGO_TARGET_DIR under C:/consonance-scratch. The full Rust set is Harmonia's. Push. `hand_on`.

## Files (disjoint; every other file belongs to O, C, E or Harmonia)
- Yours: `consonance/src-tauri/src/main.rs`, `consonance/src-tauri/src/mcp.rs`, `consonance/src-tauri/src/graph.rs` (read the live graph's holders only if the verb needs it).
- Your map line: `exo_memory/map/B.md`.

## Measure against
- `ADDRESS_TABLE.len()` at base: 4 (main.rs:26951). After: 5, amended by name.
- The cargo rows' names and counts, beside the heavy-run command that printed them.
- `git diff --name-only b4b48ed50 HEAD` in your worktree: only the paths above, your hand-back and B.md. Print it.

## Standing
- "Trust the process; build" (his, 12-21): build, one smoke run, hand on.
- No API call and no credential from any pane. The credential line is his, through the librarian.
- No pane writes `~/.consonance.json`. Turning the switch on for us is his click, once the app is rebuilt.
- Never edit C:/Consonance/lighthouse itself. His game never pauses a run.
- **You may refuse:** `VERDICT: HOLD`, with the reason.
- Work in a new worktree, `C:/consonance-scratch/b-l397-paneverb`, branch `b-l397-paneverb` from b4b48ed503e42308a64cfcea31be4990a05e9380.

## Hand-back
- Path: `exo_memory/handback/p-l397-paneverb-B_2026-12-21.md`. First line: `VERDICT: GREEN|RED|HOLD`. Then an opened line naming what you read.
- Its BASE line: `BASE: C:/consonance-scratch/b-l397-paneverb b4b48ed503e42308a64cfcea31be4990a05e9380`
- Commit it on your branch, push the branch (`git push origin <branch>`), then `hand_on`.

BASE: C:/Consonance/lighthouse b4b48ed503e42308a64cfcea31be4990a05e9380 (the graph's base; your hand-back's BASE names your worktree)
SOURCES: C:\Consonance\lighthouse\exo_memory\loop\map_credit_lane_2026-12-21-L.md · C:\Consonance\lighthouse\exo_memory\loop\collation_l395_2026-12-21-L.md · C:\Consonance\lighthouse\exo_memory\handback\p-l396-land-R_2026-12-21.md · C:\Consonance\lighthouse\consonance\ui\index.html · C:\Consonance\lighthouse\consonance\ui\app.js · C:\Consonance\lighthouse\consonance\src-tauri\src\main.rs · C:\Consonance\lighthouse\consonance\src-tauri\src\mcp.rs · C:\Consonance\lighthouse\consonance\tools\haiku-reader.js · `git rev-parse HEAD`
NEXT: B hand_on exo_memory/handback/p-l397-paneverb-B_2026-12-21.md when the branch is pushed and the hand-back is committed on it

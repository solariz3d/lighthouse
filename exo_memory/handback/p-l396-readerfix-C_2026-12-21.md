VERDICT: GREEN
READ FIRST opened: loop/packet_l396_readerfix_2026-12-21.md; research/api_credit_lane_2026-12-21.md :60-80 (his 05:36 and 05:37, effort high); loop/collation_l395_2026-12-21-L.md :1-12 ("The fix pass"); handback/p-l395-reader-C_2026-12-21.md :25-68; platform.claude.com/docs/en/build-with-claude/effort and /docs/en/models/overview (through a web-fetch reader); main.rs :1101, :1480-1520, :5450-5462, :6225-6260, :9478-9490, :9550-9580. Not opened: map_token_plumbing, map_credit_lane, Harmonia's land hand-back, research/INDEX.md (the packet's job named the reds; I took them from the packet's own §, not R's file).

# L396 readerfix (C): EFFORT high, room for thinking, the two lines reworded

Branch `c-l396-readerfix` off a23576435, in `C:/consonance-scratch/c-l395-reader`. The L395 files came in with `git checkout c-l395-reader -- <the five paths>`.

## What changed
- `consonance/tools/haiku-reader.js`:
  - `EFFORT` goes from `'low'` to `'high'`, his word at 05:37 (api_credit_lane :73).
  - `MAX_TOKENS` goes from 8000 to 32000.
  - The header's list of the keeper's proposed numbers drops EFFORT and now says it is his word already.
- `exo_memory/handback/p-l395-reader-C_2026-12-21.md`:
  - :31 names the forms by description ("the Third Place's folder form (the forms mcp.rs's rule tests for)", and "a sibling folder whose name only begins with the private folder's name").
  - :65 says "a missing file under the private folder".
- `consonance/src-tauri/src/mcp.rs`, `haiku-reader.test.js`, `fixtures/haiku-reader/sample.txt`: carried from 7f13ed11f, with no change. `git diff 297e4b05c a23576435 -- mcp.rs haiku-reader.js haiku-reader.test.js` → empty, so main did not move them under me, and the carried copies are 7f13ed11f's exactly.

## MAX_TOKENS: the figure and its source
- Haiku 5.5's max output on the synchronous Messages API is 128K tokens. Source: platform.claude.com/docs/en/models/overview, the "Max output" row, with the footnote "Max output: Synchronous Messages API limit."
- The effort page's Haiku 5.5 section says: "Thinking is on by default and counts toward `max_tokens` ..., so leave room for it." It also says Haiku 5.5 "supports all five effort levels, and `medium` is the default."
- The page gives no Haiku-specific figure at `high`. For other models it says "At `high` and above, set a large `max_tokens`. It's a hard limit on total output (thinking plus response text)" (the Fable 5.2 section).
- I chose 32000, a quarter of the limit:
  - The answer itself is a short JSON list, so nearly all of the 32K is room to think.
  - The worst case per call is 32,000 × $0.50/M = $0.016 at the under-100K price (haiku-reader.js PRICES).
  - A cut-off is still loud: `checkAnswer` turns `stop_reason: max_tokens` into an ERROR that names the figure (test :92).
  - It is a keeper's number, and the first live run is what tests it.

## The test (step 4)
- No test pins either constant. `grep -n "'low'\|8000\|effort" consonance/tools/haiku-reader.test.js` → 0 hits. The max_tokens test (:92) reads the stop reason, not the figure. Nothing amended.

## The allow-list (step 7): where it is, and what I had wrong
- checked: main.rs:1499 → `cmd.arg("--dangerously-skip-permissions")` when `skip_perms`. main.rs:9485 → `let skip_perms = !is_fresh_cwd(&cwd);`. So every committee pane that is not a fresh pane runs in bypass mode, and no allow-list stands between it and `mcp__consonance__haiku_read`.
- checked: the builder launch settings (main.rs:6152, `denyInsteadOfPrompting` plus a deny list) name no `mcp__` verb. `sed -n 6125,6160p main.rs | grep mcp__` → 0.
- The MCP-verb allow-lists that do exist:
  - **main.rs:9570, `write_body_perms`** (fn at :9562). This is the sandboxed committee body's `.claude/settings.json`: `"allow": [..., "mcp__consonance__post_board", "mcp__consonance__read_board", "mcp__consonance__raise_pull"]`. It is the one list a `haiku_read` row would join.
  - main.rs:1101, `FRESH_READONLY_TOOLS` (`--allowedTools` at :1514), for fresh panes. It names no MCP verb at all.
  - A room (main.rs:5455-5458) never gets bypass, and its permissions are its scoped design.
- Not changed, per the packet.
- **Correction, mine:** my L395 hand-back :52 said a pane would need `haiku_read` on its allow-list or "the first call prompts or is denied". It was marked inferred. Checked now, it is wrong for builder panes, which bypass. It holds only for sandbox bodies and fresh panes. The collation's "Add `mcp__consonance__haiku_read` to panes' allow-lists" therefore concerns `write_body_perms` alone, if anything.

## A risk I left in place, for the first live run
- `CALL_TIMEOUT_MS` is still 60000 (haiku-reader.js:71). mcp.rs:486 states the verb's bound as "at most 4 calls ... of at most 60 s each".
- At effort high with up to 32K output tokens, a call that thinks long could hit the 60 s timeout before `max_tokens`. That gives a `network` ledger row and an ERROR, never a wrong answer.
- I did not change it: the packet names only EFFORT and MAX_TOKENS, and mcp.rs carries no new change. The first live run (high, xhigh, max, compared for picks and seconds, api_credit_lane :71) is where its seconds get measured. inferred: no output speed for Haiku 5.5 was read.

## Figures, each with its command
- `node --test haiku-reader.test.js` (from consonance/tools) → tests 24, pass 24, fail 0.
- `grep -c -iE 'consonance[/\\]private|private[/\\]third_place' exo_memory/handback/p-l395-reader-C_2026-12-21.md` → 0.
- `grep -c -iE 'consonance[/\\]private|private[/\\]third_place'` on this file → 0 (run before the commit; the result is below in "Checked at commit").
- `git diff --name-only a23576435 HEAD` → printed below in "Checked at commit".

## MAP.md lines for Harmonia
- `haiku-reader.js`: consonance/tools. Extractive Haiku reader. The model picks line ranges as JSON, and the code quotes those lines verbatim. It applies the private gate (a port of mcp.rs `points_into_private`), refuses on a credential shape, writes a cost ledger row per call, and takes its key only from CONSONANCE_HAIKU_API_KEY. Effort high, MAX_TOKENS 32000. Backs the `haiku_read` MCP verb.
- `haiku-reader.test.js`: consonance/tools. 24 node tests for haiku-reader.js, with fetch and env stubbed at the boundary: guards, the private rule's forms, chunking, answer checking, the ledger, CLI refusals.
- `sample.txt`: consonance/tools/fixtures/haiku-reader. A 12-line fixture the reader's tests quote from.

## Corrections, mine
- My first comment on EFFORT paraphrased his 05:36 line. Code comments carry no paraphrase of his words, so I cut it to "the keeper's word (2026-12-21)" before the commit.
- The L395 :52 allow-list claim, above.

## Left out, and why
- MAP.md: O's in this pass. The rows are above.
- The allow-list: named, not changed, as the packet says.
- No cargo run: mcp.rs is unchanged from 7f13ed11f, and Harmonia runs the cargo rows.
- No API call; no credential touched.

## On disk
- Worktree `C:/consonance-scratch/c-l395-reader`, now on `c-l396-readerfix`. Branch `c-l395-reader` stays (7f13ed11f). Nothing left running.

## Checked at commit (with everything staged)
- `git diff --cached --name-only a23576435` → 7 paths: `consonance/src-tauri/src/mcp.rs`, `consonance/tools/fixtures/haiku-reader/sample.txt`, `consonance/tools/haiku-reader.js`, `consonance/tools/haiku-reader.test.js`, `exo_memory/handback/p-l395-reader-C_2026-12-21.md`, `exo_memory/handback/p-l396-readerfix-C_2026-12-21.md`, `exo_memory/map/C.md`. These are the five, C.md and this file, as the packet expects.
- The step 5 grep → `p-l395-reader-C…:0`, `p-l396-readerfix-C…:0`.
- The credential scan over the added lines of `git diff --cached a23576435` (sk-ant ≥20, ghp_, AKIA, private-key block, xox, AIza) → 0. The keeper's email → 0. Correction, mine: I ran that email check with a fragment of the address typed in the grep. It stayed local, but the rule is no email in a command, so next time I use `git config user.email`-free patterns, or none.

BASE: C:/consonance-scratch/c-l395-reader a23576435481b8fcecb215e17eb0025cf839ab09
NEXT: Harmonia land packet_l396_land_2026-12-21.md when both L396 roots are in

# Map: the API-credit lane (Haiku at scale) and the librarian-to-pane verb (librarian, L, 2026-12-21 05:4x)

Lap id: the chair's next free one at dispatch. **Opens after L395 lands** (it builds on C's reader, branch c-l395-reader). Lighthouse work only; no T-180 file is touched. His go: 05:38 "go".

## READ FIRST (his words, then the research, with lines)
His, 2026-12-21, verbatim:
- 05:1x "but see, remember we get monthly 200 credits, we still forgot to put that into the lighthouse work, is that something we can utilize"
- 05:2x "another detail, this will be just for me, and other users who have the 200 api creds, this should be a thing in the settings, which can auto turn off the plumbing to auto use the api credits, you know? so you can turn it off and on at a button click in the settings, will start off normally, but can be turned on. Will be on for us, understand? Off will mean everything uses claude usage, then on will be the things we chose to use the api creds for within consonance"
- 05:28 "well the way i think of it now, what would we rather have, 40 reads a monthish from sonnett, or infinite haiku implementation, the most we can scale efficiently, you see the shape of what I mean? Even with how cheap haiku is, if we implement it right, we can use up the 200 a month in creative ways"
- 05:3x "i had an idea, if we ever have to update what a builder is doing, why ring the orch and waste tokens if we had the routing to send it straight to the builder from the lib?" Then: "yes new tool to send directly to a pane"
- 05:36 "but i am thinking, shouldnt the effort for haiku be higher? since it wouldnt make it that much more expensive, and we need it to reason as best as it can". Then: "high sounds good"

Research (every pane opens the ones its piece names; its hand-back names what it opened):
- `research/api_credit_lane_2026-12-21.md`: the credit's rules from the docs :19-26; his switch :38-44; Haiku at scale and the seven jobs :45-58; the expedition together :59-66; effort, his word high :67-end.
- `research/haiku_helper_prior_art_2026-12-21.md`: extractive beats summary :31, :73-74; summaries' failure modes :40, :58-59; Haiku 5.5 behaviour at low effort :56; Haiku specs (1M, images, effort default) :64-67.
- `research/haiku_seams_claude_code_2026-12-21.md`: PostToolUse `updatedToolOutput` §1 (:8-19); hook timeouts §2; output limits §3; status-line token counts for pacing §6.
- `research/haiku_seams_consonance_2026-12-21.md`: Consonance's homes, ranked :61-70; what is absent :72-78.
- `loop/map_token_plumbing_2026-12-21-L.md`: piece 6 and the token falsifier this lap answers to.

## The finding (from the files)
- The credit is $200 a month, linked Oct 29, next Dec 27, expires unused; it covers the API and the Agent SDK, never Claude Code (api_credit_lane :19-26).
- Haiku 5.5 at 30K in / 1K out is $0.0035 a call, about 57,000 calls per $200; at high effort (up to 6K out) $0.0060, 33,000 (api_credit_lane :67-end). The money is not the limit; seconds a seat waits are.
- Proven shape: Haiku picks lines, code quotes them verbatim; never a Haiku summary (prior_art :31, :73-74). C's reader is already that shape (haiku-reader.js on c-l395-reader, :8-11).
- Claude Code lets a PostToolUse hook replace what a seat sees from a built-in tool (seams_claude_code §1); the shape is documented for Bash only.
- Consonance has no API call and no SDK on main today; single calls need only fetch (seams_consonance :72-78).
- `call_chair` reaches only MAIN; the address table has no librarian-to-pane row (main.rs:17699-17714).

## Pieces (the chair splits; packets name no panes)
1. **The switch and the meter.** A Settings checkbox, "Use my monthly API credit for helper jobs", following the USB checkbox (ui/index.html:290-291) and Save (:296-299) into `.consonance.json`. Off by default; on for us. One ledger row per API call (job, model, effort, tokens in/out, dollars at list price). A pace line: dollars used this cycle and the daily pace to spend the rest by the 27th, shown where the usage meter shows.
2. **One Haiku client.** C's reader becomes the shared caller every job uses: model `claude-haiku-5-5`, EFFORT `high` (his word, 05:37; today :69 says `low`), MAX_TOKENS raised to fit thinking, each call under 100K in. Reads the switch; with it off it returns "off" and makes no call.
3. **Automatic trim of long Bash output.** `hooks/log-trim.js` (decide :139, trimStream :103): when output is over TRIM_OVER and the switch is on, Haiku picks the lines that matter for the command, the hook returns them verbatim through PostToolUse `updatedToolOutput`, with the full log path. Fails open to today's mechanical trim. **First, a one-line spike:** does `updatedToolOutput` replace Bash output on Claude Code 2.1.353? If not, this piece stops and says so.
4. **Big reads.** The `haiku_read` verb from L395, offered to every seat. Automatic on Read only after a spike finds Read's output shape (absent today).
5. **Ambient jobs, at max effort where nobody waits.** In this order, each its own small piece: hand-back pre-reads (the lines a collation needs, quoted); claim sweeps (a figure in prose against its file); a nightly Batch run (half price) that checks research/INDEX and the shelf index against disk. Each writes its ledger row.
6. **The librarian-to-pane verb.** A new MCP verb from the librarian's mount only, to a pane that holds a packet in the live registered graph; refused otherwise, and the refusal posted. It delivers an update (research, a correction) as a pointer to a file, never a new work order; each send is also posted to the board, so the chair sees it without a turn. One address-table row (main.rs:17699), approved by him 05:3x. The row-count test guards the table on purpose ("A fourth row lands with its own tests", main.rs:26948): the new row is added there by name, AMENDED with his 05:3x word, and lands with its own tests. The row's `to` is a pane chosen from the live graph rather than one fixed sid, so the table's shape may need a variant; the building pane names the design in the hand-back.
7. **Not this lap:** Sonnet jobs for what Haiku leaves on the table. Opened after a week of ledger rows shows what is left.

## Must do (each a test)
- With the switch off, no request reaches the API and no credential is read (a test with fetch mocked, asserting zero calls and zero env reads of the key).
- With it on and no key present, every credit job falls back to today's behaviour and posts one line on the board saying so; it never fails silent.
- Every Haiku call goes out at effort `high`, under 100K input tokens, and writes one ledger row.
- The trim hook's output contains only lines that exist in the original, in order, plus the log path (a test against fixtures); on any Haiku error it returns the mechanical trim.
- The pace line reads the ledger and the cycle date and gives dollars used and per-day pace (a test with a fixed clock).
- The pane verb: from the librarian to a pane with a live packet, delivered and posted to the board; to a pane with none, or from any other mount, refused and posted (tests in the address-table style, `harmonia_row_tests`).

## Standard way (looked up)
- Messages API by fetch, `anthropic-version` header, key from the environment only (reader :28-29, :57-69).
- Effort levels low..max, medium default, compare on your own evals (platform.claude.com/docs/en/build-with-claude/effort).
- Message Batches: 50% off, most done within an hour (api_credit_lane :19-26).
- Extractive pruning over summarising (SWE-Pruner, prior_art :31).
- PostToolUse `hookSpecificOutput.updatedToolOutput` (seams_claude_code §1).

## Falsifiers (live)
- The token falsifier in `map_token_plumbing_2026-12-21-L.md` (builder median context per request down 30%, weekly % per hour down, Harmonia's first-pass green rate not down).
- **The omission signal:** if a seat re-runs a command or re-reads a file within 3 turns of a Haiku-trimmed result more than 1 time in 10, the trim is dropping what mattered; the trim goes back to mechanical until fixed.
- **The credit signal:** if by the 27th under half the credit is spent, the ambient jobs are too few; if it runs out before the 25th, the pace line is not working.

## Prior attempts
- Second reader via `claude -p` (hooks/second-reader-worker.js:177): the lock, ledger and no-tools pattern to copy; its billing was the subscription, not the credit.
- Autodistill/Scribe picked the good model on purpose (PROGRESS.md:21); not moved to Haiku without his word.
- 12-14: he weighed dropping the chair; ruled the chair routes its own plan (librarian/2026-12-14.laptop.md:118-119). Piece 6 sends updates only, so the split stays the chair's.

## Absent, said plainly
- No balance API: dollars come from our own ledger at list price; the Usage & Cost API needs an Admin key.
- Read and Grep output shapes for `updatedToolOutput`: not documented.
- No published omission rate for an extractive helper on tool output: our own falsifier measures it.
- That the key from the linked org draws the credit is inferred, not shown; the first live call checks it on the Console's usage page.

## His calls
- The credential on L and D: his to make (C's hand-back names the line, `loop/packet_l395_reader_2026-12-21.md:65`). Nothing calls the API until he does.
- Which Sonnet jobs take the remainder (piece 7, after a week).

## First run
`node --test consonance/tools/haiku-reader.test.js` on the landed L395, then the piece 3 spike.

TIER: check it — seen at once: yes; cheap to undo: yes (the switch is off by default and every path fails open). Piece 6 touches the address table: Rust tests run at landing.

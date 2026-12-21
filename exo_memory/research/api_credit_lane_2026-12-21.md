# The monthly API credit: where it pays, measured (2026-12-21, L)

His words, verbatim:
- 05:1x: "but see, remember we get monthly 200 credits, we still forgot to put that into the lighthouse work, is that something we can utilize"
- 05:1x: "its free, we get it every month, i only pay for the ultra sub which is like 300 cad. But where do you see we MUST capitalize off the api credits with consonance, its literally free shit"
- 05:15: "wouldnnt the api creds spent on big agent hunts be exponentially more expensive than simply using haiku as a passive ambient reader? I feel like a small swarm of agents reading will take up like 50+ usd at a time"
- 05:22: "from what we know now, what would you suggest, and then from that point, lets do some more research from there to see where this will actually benefit us in an efficient way that will use up our 200 throughout the month and reset at a good time to use it all, u know?"

His billing page (pasted 05:1x): linked Oct 29, monthly $200, next credit Dec 27.

## Measured (each priced at API list rates: Opus 5.5 $4/$20, Sonnet 5.5 $2/$10, Haiku 5.5 $0.10/$0.50 under 100K prompt and $0.50/$2.50 over; cache write 1.25x, read 0.1x. Prices from third-party pages citing Anthropic, not yet read on the official pricing page)
- All helper agents (subagents) across every seat, last 7 days: 23 runs, **$11.36**; $11.20 of it the librarian's four token readers tonight. Helper agents are rare in this room; moving them alone does not use the credit.
- Tonight's four token readers: R1 $2.33, R3 $3.09, R4 $1.99 (Opus), R2 about $0.03 (Haiku). About $7.40.
- Every seat's own session, 06:00Z to 11:25Z (about 5.4 h): **about $106** (live transcripts $39.06; gone-fresh transcripts in `~/.claude/consonance-attic` $67.48). An undercount: the attic keeps one transcript per session id (sync_launch.rs:503).
- Single pane jobs tonight: $0.78 to $24.21; B's stills job (renders and review) $9.78; the librarian $21.38 live + $3.37 attic.
- So $200 is about two nights of the whole room, or 15-20 Opus pane jobs, or about twice that on Sonnet.
- Instrument: `C:\Users\zackn\AppData\Local\Temp\claude\0d67fc0e125090b2\0c0c0c0b-0000-4000-8000-00000000115b\scratchpad\seatcost.js` (streams; usage: `node seatcost.js <projectsDir> <sinceISO>`). Scratch; piece 1 of map_token_plumbing should absorb it.

## From the docs (official pages; a docs reader on Haiku, 05:2x)
1. **The Agent SDK bills the key's org.** The credit covers "the Claude API, Claude Managed Agents, the Claude Agent SDK, and playground", all drawing "from the same balance" (platform.claude.com/docs/en/about-claude/api-credits-for-subscribers). `ANTHROPIC_API_KEY` outranks the subscription login (code.claude.com/docs/en/authentication), and the SDK may not use claude.ai login at all (code.claude.com/docs/en/agent-sdk/overview). That a key from the linked org draws the credit is inferred: no single sentence says it. **First check: one small SDK call, then his Console billing page shows the draw.**
2. **`claude -p` with a key is NOT the route.** Claude Code is "No" on the credit page, and a Claude Code session on a credits-only org shows "Credit balance too low". Credit jobs must run through the SDK, not the CLI.
3. **The SDK carries Claude Code's tools:** Read, Write, Edit, Bash, web, hooks, MCP, sessions; settings and memory load from `.claude/` and `~/.claude/` by default (`settingSources`; `[]` turns them off). The model is chosen per job (`haiku`, `sonnet`, or a full ID). So a read-only pane job can run there with the room's own hooks, or deliberately without them.
4. **No API reads the remaining balance.** It shows on the Console Billing page ("Promotional credits"). Spend history comes from the Usage and Cost API with an Admin key (`sk-ant-admin01-...`), daily and UTC; whether credit draws appear there was NOT FOUND. So the room keeps its own ledger from each job's returned usage.
5. **Batches:** 50% of standard prices, most done within 1 hour, expire unbilled at 24 hours; prompt caching works best-effort (use the 1-hour cache for shared context). Whether 50% stacks with cache-read pricing: NOT FOUND.
6. **His weekly limit resets at a fixed time assigned to his account**, shown in Settings > Usage; the credit does not change it.

## What this means (the librarian's lean, weighed against the figures above)
- The Haiku reader (map piece 6) costs cents a day. Right to build, but it will not use the credit.
- To use $200 a month, the credit has to carry **whole pane jobs** through the Agent SDK: the read-only and review kinds (adversarial reads like O's, picture reviews like B's stills, research readers, the map readers), on Sonnet, each with a cost cap. At about $5 a Sonnet job that is about 40 jobs a month off the weekly meter.
- **Pacing:** the room's own ledger tracks month-to-date spend against $200 and the days left to the 27th. Daily allowance = remaining / days left. In the last days of the cycle any remainder goes to a spend-down queue of reviews the room skips for usage (re-reads of old landings, deep research, adversarial passes). Credit jobs are preferred on the days before his weekly reset, when the weekly meter is tightest.
- **Needs his word:** the SDK is a new dependency (`@anthropic-ai/claude-agent-sdk`, not in any package.json today); the key or sign-in on L and D is his to make, never in the repo.

## Not reached
- The official pricing page itself (rates above are third-party).
- Whether batch and cache discounts stack.
- His weekly reset time (his Settings > Usage).

## His requirement: a switch in Settings (05:2x)
His words: "another detail, this will be just for me, and other users who have the 200 api creds, this should be a thing in the settings, which can auto turn off the plumbing to auto use the api credits, you know? so you can turn it off and on at a button click in the settings, will start off normally, but can be turned on. Will be on for us, understand? Off will mean everything uses claude usage, then on will be the things we chose to use the api creds for within consonance"
- **Off (the default for everyone):** everything runs on the plan's Claude usage, exactly as today. No key is read, no SDK job starts.
- **On (his machines):** the jobs the room chose for the credit (the Haiku reader, review and read-only pane jobs, batch reads) route through the API key; everything else stays on Claude usage.
- **Standard way here:** the Settings tab already has this shape: `consonance/ui/index.html:290-291`, the USB-drive checkbox, "Off unless you turn it on", saved to `.consonance.json` by Save settings (:296-299). The credit switch follows it.
- **Must:** with the switch off, no request reaches the API and no credential is read (a test). With it on and no key present, the credit jobs fall back to Claude usage and say so on the board, never fail silent.

## His reframe (05:28): Haiku at scale, not 40 Sonnet jobs
His words: "well the way i think of it now, what would we rather have, 40 reads a monthish from sonnett, or infinite haiku implementation, the most we can scale efficiently, you see the shape of what I mean? Even with how cheap haiku is, if we implement it right, we can use up the 200 a month in creative ways"
- **Scale:** a Haiku call of 30K tokens in and 1K out costs about $0.0035 at list price (under 100K), so $200 is about 57,000 calls a month, about 1,900 a day. Cached room documents make each call cheaper still.
- **The shape that works for Haiku:** many single bounded calls, each under 100K, never long agent loops (Harbor: Haiku 40 turns to Sonnet's 14, 70 of 150 trials capped; outside :107-108). Code quotes, Haiku chooses: every returned line is checked verbatim against the file, so Haiku can miss a line but cannot invent one; the seat can always open the file itself.
- **Haiku-shaped jobs in this room (the librarian's list, unweighed):**
  1. The ambient reader (map piece 6): big Reads and greps go through a Haiku extract.
  2. Long Bash output condensed to its relevant lines (the 111k Bash share in this seat tonight).
  3. Hand-back pre-reads: each seat gets the lines of a landing that touch its job.
  4. Ambient watchers: a stall check on each pane's scrollback every few minutes (the stall-trace rule), board digests.
  5. Falsifier sweeps: one call per claim in a hand-back or map, each checked against its cited line (verify by varying, at scale).
  6. Nightly batch, half price: rebuild the shelf index and map lines (the shelf was 60 commits behind HEAD at this wake), doc-against-code drift.
  7. Picture checks on renders, if Haiku 5.5 takes images (not checked).
- **Order:** Haiku jobs first; whatever is left near the 27th goes to Sonnet review jobs and the spend-down queue.

## The expedition, put together (05:3x; readers H1, H2, H3)
Files: `haiku_helper_prior_art_2026-12-21.md` (H1, outside), `haiku_seams_claude_code_2026-12-21.md` (H2), `haiku_seams_consonance_2026-12-21.md` (H3).
1. **Outside, what worked is our shape.** Keeping original lines beats summarising: SWE-Pruner cut tokens 23-38% for under 1 point lost and scored 64% to LLM summaries' 56% on a 50-task table (H1 :31, :74); masking old tool output halved cost at equal solve rate (H1 :73); abstractive summaries hallucinate more (22% vs 5% in a dialogue study, not agent data, H1 :40). "Haiku picks, code quotes" is the proven design; a Haiku summary is not.
2. **Claude Code has the seam to make it automatic.** PostToolUse `updatedToolOutput` replaces what the seat sees, built-in tools included (H2 §1). Shape documented for Bash only; community reports of ignored replacements on some versions; first test on 2.1.353. The status line gives free per-turn token and 7-day-limit percentages for the pacing meter (H2 §6).
3. **Consonance's homes for it:** C's `haiku_read` verb (L395, built); `log-trim.js` for long Bash output; the `call_librarian` digest; the Settings checkbox pattern; no SDK needed for single calls (H3).
4. **Haiku 5.5 itself:** 1M context, images yes, default effort medium; at low effort on long agent prompts it "skip[s] a check" and stops early (H1 :56, :64-65). C's reader sets effort low (haiku-reader.js:69 on c-l395-reader): fine in principle for one line-picking call, but the first live run compares low against medium on the fixtures. Separate helper calls do not break a seat's cache; switching a seat's own model does (H1 finding 5).
5. **Gaps:** no measured omission rate for extractive helpers on tool output; no data on cascades for multi-turn coding agents; Read/Grep output shapes for the hook (H1 "Not reached", H2 "Not reached").

## Effort for Haiku (his, 05:36): "but i am thinking, shouldnt the effort for haiku be higher? since it wouldnt make it that much more expensive, and we need it to reason as best as it can"
- Haiku 5.5 takes all five levels, low, medium, high, xhigh, max; medium is the default and the docs' starting point; they advise comparing two or three levels on your own evals (platform.claude.com/docs/en/build-with-claude/effort; prompting-claude-haiku-5-5).
- Cost: effort spends output (thinking) tokens. A 30K-in call is $0.0035 at 1K out, $0.0050 at 4K, $0.0060 at 6K: 57k, 40k, 33k calls per $200. He is right that it barely moves the budget.
- The real cost is time: an automatic trim makes the seat wait on every long Bash result.
- Lean: default high for every Haiku job (low "skip[s] a check", H1 :56). The first live run compares high, xhigh and max on the reader's fixtures for picks and seconds; the best that does not stall the automatic hook is the default. MAX_TOKENS must rise with it, since thinking counts against it.
- Owed to the L395 collation: C's reader has EFFORT 'low' (haiku-reader.js:69, marked a keeper's number pending his word); his word now says higher.
- **His word, 05:37: "high sounds good".** EFFORT = high for every Haiku job (the reader included); the first live run still compares high, xhigh and max, and only his word moves it off high.

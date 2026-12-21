# Hand-back: L395 fixedstart (pane E, 2026-12-21)

VERDICT: GREEN
READ FIRST opened: packet_l395_fixedstart :1-52 · map_token_plumbing :18-62 · research/token_plumbing_claude_code (whole, 142 lines) · research/token_plumbing_measured :1-60 · research/token_plumbing_outside :60-70 · research/token_plumbing_prior :73-106 · handback/p-d737-skills-E_2026-12-19.md :1-40 and its evidence (tool_counts.json, agent_meta_counts.tsv, tool_counts_raw.tsv) · handback/p-d738-floor-C_2026-12-19.md (grep) · main.rs :1484-1499, :6040-6160 · mcp.rs (grep: auth_chair, register_graph) · code.claude.com/docs/en/memory.md (via a web-fetch reader). research/INDEX.md: not opened (listed in the packet; the four token files covered this node).
BASE: C:/consonance-scratch/e-l395-fixedstart 297e4b05caec2318ce53b55db86451291f4bb7c3

**Stop here if you only need the result:**
- A builder's fixed start today is **~29k** (E 28,941; A 29,853, C 30,368, O 28,966, P 28,730). B's 24,738 is not lower: its first request went out before the four listings arrived. Tool schemas are 42% of it, and **PowerShell alone is 3,869 tokens (13%)**.
- Measured from each seat's first usage row after a fresh wake plus the request-shape bytes. Not `/context` (a pane can't run it).
- In 7 days, no builder called: PowerShell, the skills dataviz/update-config/workflow-authoring, the 8 chair-side MCP verbs (each refused from a pane anyway), or LSP/SendToProject/SendToProjectContext. Two counting routes agree.
- **Proposal (settings, his word): deny those, hide those three skills.** Start 28,941 → **~24.8k-25.1k (−13 to −14%)**. Adding his option to exclude his global CLAUDE.md from builders gives **~23.3k-23.7k (−18 to −19%)**. The keys are in `<evidence>/proposed_settings.json`.
- Every agent type, Skill, claude-api and Glob was used in 7 days, so they stay (M6).
- The instructions are already a builder slice: the seat CLAUDE.md is 124 lines, his global file 95. Nothing further is proposed from the core, which is the librarian's and his.
- Said plainly: the fixed start is ~2% of a builder's median request (E 196,107, A 223,046), so this node cannot move the falsifier's 30% by itself. It is cheap and is paid on every request.
- Nothing is installed or changed in any seat. The measured after figure comes from the first fresh wake after he names the change.

## 1. What the ~29k is (method and figures)
Method: `node <evidence>/start.js > <evidence>/start.jsonl`. For each seat's two top-level transcripts (live, and the attic's retired one), it reads the first assistant `message.usage` (input + cache read + cache create), the `api-request-shape` row (system blocks, per-tool schema bytes), and every attachment's `rendered` text before that row. Rows with no `rendered` are records, not sent: `hook_success` (×4), `prompt_snapshot`, `credential_org`. Counting them would have doubled the hook figure, and in my first pass they did. Bytes go to tokens at D737's measured rates (`p-d737-skills-E_2026-12-19.md` §0): schemas 2.51 B/token, listings 2.95, prose 4.23.

E's live start, 2026-12-21T09:31Z, Claude Code 2.1.353, **28,941 tokens**:

| part | bytes | ≈ tokens | share |
|---|---|---|---|
| Tool schemas (12) | 30,335 | 12,086 | 42% |
| · PowerShell 9,711 · Agent 4,874 · Bash 4,150 · Grep 3,401 · Read 2,063 · Skill 1,832 · ToolSearch 1,454 · Edit 993 · Glob 774 · Write 668 · deferred placeholder 204 · advisor 91 | | PS 3,869 · Agent 1,942 · Bash 1,653 · Grep 1,355 | |
| Instructions | 21,170 | 5,005 | 17% |
| · his global `~/.claude/CLAUDE.md` 7,479 B (95 lines) · seat CLAUDE.md 11,964 B (124 lines) · MEMORY.md 565 B · wrappers ~1,162 B | | 1,768 · 2,828 · 134 · 275 | |
| Listings | 10,493 | 3,557 | 12% |
| · agent types 4,249 · skills 3,719 (dataviz 1,459, claude-api 1,196, update-config 707, workflow-authoring 271, header 82) · MCP server instructions 1,755 · deferred names 770 | | 1,440 · 1,261 · 595 · 261 | |
| System prompt | 9,211 | 2,178 | 8% |
| Hook context (SessionStart 4,044; first UserPromptSubmit 2,031 + 165) | 6,240 | 1,475 | 5% |
| Other attachments (environment 1,754, session_context 648, remote_session_change 582, auto_mode 530, model 161, date 64) | 3,739 | 884 | 3% |
| User text | 319 | 75 | — |
| **Unattributed** (message framing, rate error) | | **3,681** | 13% |

- checked: `node start.js` → every 2.1.353 start in all six seats leaves 3,565-4,412 unattributed. The gap is steady across seats, so the split holds.
- checked: B's live first request (24,738 at 11:21:32.338Z) has no listings. Its environment, deferred, agent, MCP and skill rows are written at .656Z, after it, and the next request is 32,354. inferred: a first turn that races the listings. B's real start is the same as the others'.
- The 12-14 starts above 100k in the ledger are compaction drops, not wakes. There are no builder ledger rows on L for 12-17 to 12-20 (inferred: those laps ran on D).

**Back-check, a test that could have failed:** `node backcheck.js start.jsonl O 5def8c85 'projects\8bcb0f46'` asks whether the rates predict the real drop between O's 12-15 start and its 12-21 start (D737 and D738 landed between them). Predicted −9,878, measured −7,885. For A (`1f2077af` → `projects\6fe15f0a`): −10,080 predicted, −8,715 measured. **The rates over-predict a change by 14-25%,** so every after figure below is scaled by 0.80-0.86.

7-day starts, ledger: `node starts7d.js C:/Consonance/data/usage-ledger.jsonl 2026-12-14T11:21:00Z` → `starts7d.json`. Median per seat on 12-15/16: A 37,553/36,893, B 28,610/27,847, C 36,523/35,491, E 35,398/35,079, O 36,021/35,054, P 35,545/34,966. On 12-21: A 30,184, B 24,738, C 30,222, E 28,941, O 28,966, P 28,684 (this is the "before").

## 2. Which tools each seat called, 7 days (since 2026-12-14T11:21Z)
`node tools7d.js 2026-12-14T11:21:00Z > tools7d.json` counts tool_use blocks deduped by id, across live, attic and subagent records. Main calls first, then +subagent calls:
- A: Bash 54, WebFetch 0+24, Read 20+1, Edit 8, Write 7, Grep 5, ToolSearch 2, read_board 1, raise_pull 1, hand_on 1
- B: Bash 77, Read 30, WebFetch 0+13, Edit 6, Write 3, Agent(web-fetch) 2, ToolSearch 1, hand_on 1
- C: Bash 150, Read 14, WebFetch 2+6, Write 8, ToolSearch 4, Edit 3, read_board 2, post_board 1, Skill(claude-api) 1, hand_on 1
- E: Bash 49, Read 33, Edit 11, Grep 9, Write 5, post_board 2, Glob 1, ToolSearch 1, hand_on 1
- O: Bash 51, Read 12, WebFetch 0+4, Write 4, Edit 3, Grep 2, ToolSearch 2, hand_on 2, read_board 1, raise_pull 1, post_board 1
- P: Bash 20, Edit 2, Write 1, ToolSearch 1, hand_on 1
- Agent types, 7 days, from D737's `agent_meta_counts.tsv` (to 12-19) and today's rows: web-fetch (A 12-16/12-19, B 12-21), room-reader (B ×10 and C ×3, 12-19), Explore (C 12-19), claude-code-guide (E 12-19). D737's `tool_counts.json` (to 12-19) adds only Bash, Read, Edit, Write, Glob, Grep, WebFetch and Agent in this window.
- **Coverage, said plainly:** the attic keeps one retired transcript per session, so the transcripts hold about one job per seat (A from 12-16, O from 12-15, B, E and P mostly 12-21). D737's snapshot covers 12-14 to 12-19. Neither shows any call to a tool proposed below. A call made in a lost transcript on 12-20 cannot be ruled out. inferred: unlikely for PowerShell, whose last builder call anywhere is 2026-11-13.
- **Checked by varying the route:** a grep of raw `"type":"tool_use",...,"name":` over every surviving builder record, with no date filter, finds 91 PowerShell calls. My first reading was "it IS used". Located by file: all are in subagents, 2026-07-25 (A, 42) and 2026-11-13 (E 41, C 1). None is in the window. The grep also finds no LSP, SendToProject or SendToProjectContext call at any date.

## 3. The proposal (nothing installed; his word names which rows land)
Keys: `<evidence>/proposed_settings.json`. Each row is an after figure for E's 28,941, at the rate, then ×0.80-0.86:

| row | what | bytes cut | tokens at rate | after, calibrated |
|---|---|---|---|---|
| D1 | deny `PowerShell` | 9,711 (schema) | 9,711/2.51 = 3,869 | 3,095-3,327 off |
| D2 | `skillOverrides` user-invocable-only: dataviz, update-config, workflow-authoring | 1,459+707+271 = 2,437 (listing) | 2,437/2.95 = 826 | 661-710 off |
| D3 | deny the 8 chair-side MCP verbs (chair_decide/inject/phase/scrollback/status, call_chair, call_librarian, register_graph) | 237 + 8 newlines = 245 (deferred names) | 83 | 66-71 off |
| D4 | deny LSP, SendToProject, SendToProjectContext | 36 + 3 = 39 | 13 | 10-11 off |
| **D1-D4** | | | **4,791** | **3,833-4,120 off → 24,821-25,108 (−13.2 to −14.2%)** |
| H1 (his) | `claudeMdExcludes` his global CLAUDE.md, builders only | 7,479 (prose) | 1,768 | 1,414-1,520 off |
| **D1-D4 + H1** | | | 6,559 | **5,247-5,641 off → 23,300-23,694 (−18.1 to −19.5%)** |

- **The builder-only instructions slice:** the seat file is already one (shared core + builder core, 124 lines, under the docs' 200 per file: memory.md, "target under 200 lines per CLAUDE.md file"). The only cut I see in instructions is H1. Many of his global rules are restated or overridden by the core for builders, but which of his rules a builder works under is his call.
  - The docs document `claudeMdExcludes` at every settings layer, matched on absolute paths. They say a managed file cannot be excluded and are silent on the user-level file. **Untested,** because a probe needs a model call.
- **Where it lands (for Harmonia, if he says yes):** main.rs `pane_tools_unused!` (:6106) gains D1, D3 and D4. `artifact_and_synced_skills!` or a new builder macro gains D2. Both FLOOR_LAUNCH_SETTINGS and BUILDER_LAUNCH_SETTINGS take them, and neither reaches the chair, librarian or Harmonia.
  - The D737 comment at :6080 ("Kept on in every seat: workflow-authoring ..., update-config, ..., dataviz") and any seat_launch_floor_tests row that pins it need amending by name: the rule changed.
  - D737 rule 1 (hiding workflow-authoring inlines its reference into the Workflow tool, 5,774 → 23,595 B) does not apply to panes. They deny Workflow (:6115). inferred: the first wake's request shape will show it.
- **Risks, inferred:**
  - With PowerShell denied, Claude Code may change Bash's description or the environment line ("Shell: PowerShell (primary)"). That could give back a few hundred bytes. A builder that needs PowerShell runs `powershell.exe -Command` through Bash. The hooks that gate `Bash|PowerShell` (push, delete, graph-write) are unchanged.
  - Denies apply to a seat's subagents too, which last used PowerShell on 11-13.
  - Removing a tool invalidates the cache only at launch (claude_code research :84), and a builder launches fresh anyway.
- **Not proposed:**
  - Agent and its four types (all used).
  - Monitor, SendMessage, TaskStop, WebSearch: 0 in 7 days but used before, worth ~35 tokens together, and Monitor and TaskStop are how a seat waits on or ends a run.
  - EndConversation and visit_third_place.
  - The MCP server's instructions (1,755 B, ≈595): a per-mount shorter text is code in mcp.rs, not a seat setting. It would be a separate piece.
  - The SessionStart hook prints the ambient block twice (sessionstart-ambient.js, and again inside "# Shell context"). That is about 250 B ≈ 60 tokens, in his hooks, so his call.

## Corrections (mine, this job)
- My first start.js counted attachments with no `rendered` text as sent (hook_success, prompt_snapshot), which would have put ~3.5k of records into the start. Fixed before any figure here.
- My first PowerShell grep read schema rows as calls. The second grep read every call at any date as recent. The 7-day answer stands only after locating each call by date.
- I printed one attachment row's head to my own screen, and it contained his account email (session_context). It is in no file here: start.jsonl holds byte counts only.

## For Harmonia
- No source file is added or changed. The evidence scripts (start.js, tools7d.js, starts7d.js, backcheck.js) are scratch instruments, not product code, and need no MAP.md line.
- This node lands nothing into seat settings. D1-D4 and H1 wait for his word.

## Left on disk
- Worktree `C:/consonance-scratch/e-l395-fixedstart`, branch `l395-fixedstart-E`, pushed, holding this file, the evidence and my map line. Remove it after the land.
- Nothing is running.

NEXT: Harmonia land exo_memory/handback/p-l395-fixedstart-E_2026-12-21.md when the six L395 sinks are green; the D1-D4 and H1 rows wait on his word naming them

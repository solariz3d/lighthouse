# Stall trace: the fixed seats' first fresh request is ~51k against a 40k bar (E, L, 2026-12-15)

Order: `[chair:MAIN] L379 same lap: THE STALL TRACE` (sent 09:44:37Z). It follows the librarian's ruling at `loop/plan_l379_solid_before_the_night_2026-12-15.md:116-126` (fe22166fc). Read only, no code. Base: `C:\Consonance\lighthouse` fe22166fc; HEAD at writing is 476123fe4.
Scratch scripts (read-only, not committed) are in `S = C:/Users/zackn/AppData/Local/Temp/claude/8e9709f509cfea85/a2122153-a37e-41a6-a86f-534267ec0565/scratchpad/`:
- `shape.cjs` prints the transcript's first `api-request-shape` row, with each system block and each tool and its bytes;
- `first.cjs` prints every row up to the first assistant `usage`, in bytes by kind.

## The verdict, first

**(ii). The excess is the tool set, not the start-hook text.**
- The one figure that decides it: the fixed seats' cached prefix is **10,489 tokens** over a builder's (27,718 against 17,229). That alone is about MAIN's whole excess over the bar (50,729 − 40,000 = **10,729**).
- All of MAIN's start-hook text, cut to nothing, is 7,112 B, about 2.4k tokens. That leaves MAIN near 48.4k, still over. A JS cap on the hooks cannot pass check 3.
- **What fills the 10,489:**
  - **the Artifact tool's definition, 26,583 B (about 8.8k tokens);**
  - AskUserQuestion, 4,275 B (about 1.4k);
  - the Artifact guidance block in the system prompt, 676 B (about 0.2k).
- **A floor without the Artifact cut does not pass.** Cutting the skills listing to the builders' budget and dropping AskUserQuestion still leaves MAIN about 45.6k, the librarian 46.6k and Harmonia 46.1k.
- With the whole builder floor, Artifact included, MAIN comes to about 37.9k and Harmonia about 38.4k, both under.
- **While the librarian keeps Artifact, it cannot get under 40k** by any cut traced here.

## How bytes become tokens here

The conversion is measured on these same requests, not taken from a rule of thumb.
- checked: the prefix delta is 10,489 tokens (27,718 − 17,229, from the API's own `cache_read_input_tokens` on the first `usage` row; `node S/first.cjs <transcript>`).
- checked: the bytes that differ in that prefix are 31,534 B (the tools and system blocks below, from `node S/shape.cjs <transcript>`).
- So **0.333 tokens per byte**. L225 measured 0.339 for Artifact on 11-25 (`handback/p-q2-builder-floor-B_2026-11-21.md:142`). Every token figure below is bytes × 0.333 and is marked "about"; the token totals per request are the API's own.

## The split, part by part

Transcripts:
- MAIN `C--Consonance-instances-main/0c0c0c0a-….jsonl` (live, fresh 07:47:12Z);
- LIBRARIAN `C--Consonance-instances-librarian/0c0c0c0b-….jsonl` (live, fresh 07:45:54Z);
- Harmonia `C--Consonance-instances-harmonia/4a000000-….jsonl` (live, fresh 07:45:54Z);
- the builder is E, from the attic `C--Consonance-instances-sibling-07b8a48f/a2122153-….20261215-015101-274.jsonl` (fresh 06:56:18Z).

checked, the API's totals: `node S/first.cjs <each>` gives the first `usage` row:

| | MAIN | LIBRARIAN | Harmonia | E (builder) |
|---|---|---|---|---|
| first request at | 07:50:32Z | 07:48:49Z | 07:59:44Z | 07:46:25Z |
| cache read | 27,718 | 27,718 | 31,397 | 17,229 |
| cache create | 23,009 | 24,084 | 19,830 | 18,247 |
| **total** | **50,729** | **51,804** | **51,229** | **35,478** |

### The prefix: tools and the static system prompt

checked: `node S/shape.cjs <each>`. The request shape is Claude Code 2.1.347's own record of what it sent.

| part | MAIN | LIBRARIAN | Harmonia | E |
|---|---|---|---|---|
| **Artifact** tool | **26,583** | **26,583** | **26,583** | absent |
| **AskUserQuestion** tool | **4,275** | **4,275** | **4,275** | absent |
| the 14 tools all seats share (PowerShell 9,711, Workflow 5,677, Agent 4,874, ScheduleWakeup 4,660, Bash 4,150, Grep 3,401, ReportFindings 2,447, Read 2,063, ListAgents 1,992, Skill 1,832, ToolSearch 1,454, Edit 993, Glob 774, Write 668) + 2 deferred placeholders (295) | 44,991 | 44,991 | 45,319 | 44,991 |
| tools, total | 75,849 | 75,849 | 76,177 | 44,991 |
| system block 0 (header) | 82 | 82 | 82 | 82 |
| system block 1 (static prompt; on fixed seats it carries "To make a small change to an artifact…") | 2,737 | 2,737 | 2,737 | 2,061 |
| **prefix bytes** | **78,668** | **78,668** | **78,996** | **47,134** |

- Fixed minus builder is 31,534 B: Artifact 26,583 + AskUserQuestion 4,275 + system block 1 676. That matches the 10,489-token read gap.
- **The packet's premise, corrected.** The packet puts CLAUDE.md in the cached prefix. It is not there: MAIN and the librarian read exactly 27,718 with different CLAUDE.md files (19,968 B against 24,596 B below). CLAUDE.md rides in the first message as the `instructions` attachment, so it falls in the create.
- inferred: Harmonia's read is 3,679 tokens over MAIN's because its read ran on into its dynamic system block (11,409 B × 0.333 ≈ 3,800). This would be a cache hit on its own pre-retire prefix.
  - The same holds for builder B, whose read is 19,431 = 17,229 + 2,202; its dynamic block is 6,869 B × 0.333 ≈ 2,290.
  - So where the read stops moves the line between read and create. It does not change the total. The bytes per part are the fair comparison.

### The rest: the dynamic system block and the first message (mostly in the create)

checked: `node S/first.cjs <each>` (attachment bytes up to the first `usage`), plus system block 2 from `shape.cjs`.

| part | MAIN | LIBRARIAN | Harmonia | E |
|---|---|---|---|---|
| system block 2 (dynamic: memory, environment, session guidance) | 6,857 | 6,862 | 11,409 | 6,869 |
| `instructions` (the CLAUDE.md files) | 19,968 | 24,596 | 18,731 | 18,953 |
| `skill_listing` | **23,092** | **23,092** | **23,092** | **11,828** |
| `agent_listing_delta` | 5,231 | 5,231 | 5,231 | 5,231 |
| **start-hook text**: `hook_additional_context` + `hook_success` | 3,246 + 3,866 = **7,112** | 3,687 + 2,356 = **6,043** | 3,409 + 2,087 = **5,496** | 3,074 + 2,087 = **5,161** |
| `deferred_tools_delta` + `mcp_instructions_delta` | 3,239 | 3,239 | 3,239 | 3,109 |
| the first message | 740 | 18 ("why is chat empty?") | 1,380 | 2,579 |
| small attachments (environment, session_context, model, remote_session_change, auto_mode, credential_org, date) | 1,629 | 1,634 | 1,450 | 1,641 |

What differs from the builder, in bytes and in about-tokens:
- **skills listing +11,264 B (about 3.75k tokens) on every fixed seat.** This is the floor's other half. Builders get `skillListingBudgetFraction 0.001` and fixed seats do not.
- **start-hook text:** MAIN +1,951 B (about 0.65k), LIBRARIAN +882 (about 0.3k), Harmonia +335 (about 0.1k).
- CLAUDE.md: LIBRARIAN +5,643 B (about 1.9k), MAIN +1,015 (about 0.3k), Harmonia −222.
- Harmonia's dynamic system block +4,540 B (about 1.5k): its two extra blocks, "# Finishing work" 1,579 and "# Memory, notes and feedback" 1,710 (`first.cjs` snapshot, sp14-15).
- The first message is smaller on all three fixed seats than on E's packet.

## The floor: where it is written and why fixed seats skip it

checked, `consonance/src-tauri/src/main.rs` at 476123fe4:
- **The spawn path** is `spawn_claude_pane` (main.rs:1368).
  - It computes `let floor = floor_launch_for(is_managed_cwd(&cwd), is_builder_dir_name(&cwd), raw_config.as_deref());` (**main.rs:1424**).
  - It passes the floor's settings file, `{"permissions":{"denyInsteadOfPrompting":true},"skillListingBudgetFraction":0.001}` (`cat C:/Consonance/data/builder-launch.settings.json`), as `--settings` (**main.rs:1425-1437**, the arg at :1428).
  - It passes `cmd.args(["--disallowedTools", FLOOR_DISALLOWED])` (**main.rs:1440-1443**, the arg at :1441), with `const FLOOR_DISALLOWED: &str = "Artifact";` (**main.rs:5493**).
- **Why fixed seats skip it:**
  - `floor_launch_for` is `managed && builder_name && builder_floor_on_from(...)` (**main.rs:5496-5498**);
  - `is_builder_dir_name` is true only when the cwd's folder name starts with `sibling-` (**main.rs:5628-5630**).
  - MAIN, the librarian and Harmonia live in `instances/main`, `instances/librarian` and `instances/harmonia`, so `builder_name` is false and no floor is passed.
  - This is by design: L225 scoped the floor to builders, and the test at main.rs:5458 asserts `builder_floor_for("instances/main", b) == b` for the brief half.
- **AskUserQuestion: what removes it from builders is not traced.** No flag the app passes names it (FLOOR_DISALLOWED is `Artifact` alone). inferred: the builder settings file's `denyInsteadOfPrompting`, or the no-prompt path, takes it away, since a question nobody answers is the prompt that rule exists to stop. I did not probe this.

## What each fix shape buys (about-tokens, from the bytes above)

| fix | MAIN | LIBRARIAN | Harmonia | passes 40k? |
|---|---|---|---|---|
| today | 50,729 | 51,804 | 51,229 | none |
| (i) all start-hook text cut to zero (JS, no restart) | ~48.4k | ~49.8k | ~49.4k | none |
| (i) hook text cut to a builder's level | ~50.1k | ~51.5k | ~51.1k | none |
| (ii) floor without the Artifact cut (skills listing to 0.001) | ~47.0k | ~48.1k | ~47.5k | none |
| that + AskUserQuestion gone | ~45.6k | ~46.6k | ~46.1k | none |
| (ii) the whole builder floor (Artifact + 0.001 + its system block) | **~37.9k** | (he keeps Artifact) | **~38.4k** | MAIN, Harmonia |

- Arithmetic: "today" minus the bytes × 0.333 of the parts removed. inferred: it assumes nothing else in the request moves. The real check is the first request after the change, read with `node S/firstreq.cjs` (piece 3's script).
- **For the librarian**, keeping Artifact leaves about 8.8k tokens of definition in every request. Its best case here is about 46.6k, or about 44.7k if its CLAUDE.md came down to a builder's size as well.
- L225 once saw Artifact carried as a deferred one-line entry of 215 B, after a compaction (`handback/p-q2-builder-floor-B_2026-11-21.md:142`). That would keep the tool and drop the 8.8k. Whether Claude Code can be made to defer it on purpose is not known, and I did not probe it.

## Where the fix lives (for Step 2)

- The Artifact cut is a launch flag, `--disallowedTools`, written by Rust at spawn (main.rs:1440-1442). So it means a build and a restart: the ruling's (ii).
- inferred, not probed: the skills-listing half is a Claude Code settings key, so it could also ride in a seat's own project settings (`instances/main/.claude/settings.local.json` exists). That would take effect at that seat's next spawn with no Rust change.
  - It alone does not pass the bar (~47.0k above), so it does not change the verdict.
  - That file is the seat's own config, and I did not touch it.

## Corrections, mine

- In piece 3 (`handback/p-l379-read-E_2026-12-15.md`, §b) I put the fixed seats' 10k extra read down to "the larger system prompt and tool set of an unfloored seat". The system prompt part is 676 B of it. The rest is two tools, Artifact and AskUserQuestion, measured above.

## Left out

- **No probe.** A `claude -p` with and without `--disallowedTools Artifact` on a fixed seat's cwd would measure the saving directly. It is a new session and spends tokens, and the order is read only. The request-shape bytes plus the measured 0.333 already decide the verdict.
- **Nothing is running.** Scratch only.

# Token plumbing: what the room already tried (reader 4, 2026-12-21)

A read-only reader's ledger, written on L. Every claim carries a path:line. "checked" means I opened the line or ran the read this turn; "inferred" means my reasoning. Paths are relative to `C:\Consonance\lighthouse` unless they start with `~` or `C:`. Line numbers in the librarian's dated notes were taken from `sed -n` and grep output this turn.

## 0. The one finding every plan since 09-24 agrees on

The cost is **requests × context per request**, and most of that context is conversation built up during the work. It is not the intake.
- 09-24, pane E: the intake was 9-12% of an average call's prompt, so "the lever these numbers point at is CONTEXT LENGTH" (`exo_memory/loop/specialization_tokens_2026-09-24.md:80-85`).
- 11-25, Third Place: CLAUDE.md was 11.9% of cache reads and accumulated conversation about 79% (`exo_memory/research/intake_carry_cost_and_use_2026-11-25.md:26-29`).
- 12-12: "The cost is the conversation riding along on every call" (`exo_memory/loop/plan_usage_rereads_2026-12-12.md:20`).
- 12-14 critique: "Most of the saving comes from smaller contexts, not from the graph" (`exo_memory/research/consonance_as_graph_2026-12-14.md:162`).
- 12-19: "The biggest cost is a pane's growth during its work, not its starting size" (`exo_memory/loop/map_usage_floor_2026-12-19-D.md:13`).
- 12-21: A grew 31k→396k in 52 min inside one job (`exo_memory/librarian/2026-12-21.laptop.md:60`).

## 1. The ledger, in date order

| # | mechanism | when / lap | status | measured effect (file:line) | dropped or why it fell short |
|---|---|---|---|---|---|
| 1 | Intake narrowing as the lever (S1 study) | 09-24, D135 | study, done | intake floor 44-58k against a mean prompt of 477-513k, so 8.7-12.2% (`loop/specialization_tokens_2026-09-24.md:59-64`) | Showed that narrowing the intake moves at most about a tenth (`:80-81`) |
| 2 | `/effort` changed in a warm seat | 11-21 | measured, standing practice | no rewrite: the next call wrote 2k and read 614k from cache (`loop/plan_usage_laps_2026-11-21.md:21-23`) | A model switch still rewrites the whole context (`:23`) |
| 3 | "Compact warm seats" (was "Close for the night"), his click; close-small BIG 300k | 11-21, L212 | landed | first live press cut one seat (`loop/handoff_lighthouse_2026-11-21-L.md:34`) | Manual only; the bar is still 300k (`consonance/src-tauri/src/cut_at_handback.rs:18`) |
| 4 | Usage ledger (5h/7d windows, cache, per seat per turn) | 11-21, L213 | landed | the instrument behind every later figure (`loop/handoff_lighthouse_2026-11-21-L.md:29`) | 12-21 faults: crashes on a transcript over 512 MB, and the per-seat "moved" column sums to +42 against a real +6 (`librarian/2026-12-21.laptop.md:57`) |
| 5 | `room-reader` agent (Sonnet, low effort, `omitClaudeMd`), `CLAUDE_CODE_SUBAGENT_EFFORT=medium`, model-switch note | 11-21, L214 | landed | why: one reader agent of 11-14 cost 5.98 at list over 110 calls, with a largest context of 451k (`loop/packet_l214_spend_less_A_2026-11-21.md:12`); install row (`loop/handoff_lighthouse_2026-11-21-L.md:30`) | See Q1: used by panes, and now denied to the librarian |
| 6 | MCP `alwaysLoad` | 11-21, L215 | dropped | none | It spends context on every call (`loop/plan_usage_laps_2026-11-21.md:35`) |
| 7 | Builder `autoCompactWindow` 300,000 (Claude Code's own cut, mid-lap) | 11-21 06:04, his word | superseded by #9 | pane B was cut by the harness at 406,900, and its next call was 99,141 (`loop/handoff_lighthouse_2026-11-21-L.md:35`) | Sat on the same line as the between-laps dial, so it cut mid-work (`librarian/2026-11-25.laptop.md:802-804`) |
| 8 | `cut_at_handback`: `/compact` a listed pane at its hand-back, or before the next dispatch when cold and large | 11-21, L218 | landed; since 12-16 a fallback behind #20 | why: B was dispatched at 776,800 and worked to 918,178 with no cut, 142.9M cache read in 47 min (`cut_at_handback.rs:4-5`) | DIAL 300k never fired on 12-05, because panes ran at 270-300k (`loop/packet_room_usage_slim_seats_2026-12-05.md:23-24`), so it went to 100k (#13). Graph `hand_on` now tries retire first (`consonance/src-tauri/src/graph.rs:1456-1458`); the cut rows stopped 12-16 11:52Z (`librarian/2026-12-21.laptop.md:60`) |
| 9 | Builder window 300k→600k ("we could try it") | 11-25 03:1x, L235 | landed (A, B, C, E folders) | trial's failure line: over one builder call in five above 300k, or any builder reaching 600k (`loop/packet_no_cut_mid_thread_2026-11-25.md:40-43`) | **Trial never scored** in anything I found (a grep for "600k trial/night" hits only the 11-25 files) |
| 10 | Same-lap exception (skip the cut while the next job continues the lap) + re-read counter | 11-25, L235 | landed | rows in `handback/p-l235-A_2026-11-25.md:8-9`; the exception lives at `cut_at_handback.rs:485-506` | Exception trial unscored (same as #9) |
| 11 | Librarian's own window 600k→450k | 11-25 | superseded by #16 | none | `librarian/2026-11-25.laptop.md:48-49` |
| 12 | Intake shelf that fills to 150k (Third Place, librarian) | built 08-25; read 11-25 | standing then; replaced by cores (#18) | trimming a file only lets the walk carry the next file (`research/intake_carry_cost_and_use_2026-11-25.md:82-86`) | Ceiling question left open (`:102-104`) |
| 13 | L294 slim seats: panes and chair drop BOOT; DIAL 300k→100k | 12-05, L294 | landed | chair 44,170 B; 4 of 6 panes 25-26 KB; A and E 55,506 B, a MISS (`loop/packet_room_usage_slim_seats_2026-12-05.md:65-67`) | Second prediction (pane mean under 120k on run 8, `:48`) still open at `:69`, and no score found |
| 14 | Refusal brake (3 refusals in a row) and goal budget that pauses | approved 12-02; scoped 12-06, L304 | dropped | 25 of 8,414 tool results were refusals, and the longest run was 2 (`handback/p-l304-scope-C_2026-12-06.md:10-11`) | The room already has a pausing breaker, `ceiling_out`, which is unset at every start (`:12`, `:67-83`) |
| 15 | Lever 3/4 packet lines (read by section, background waits, prefer a number) | 12-12 | landed as "USAGE lines", then cut | 0 of 75 hand-backs refer to one (`loop/cut_list_ceremony_2026-12-20-D.md:13`) | Cut as ceremony; it restates the builder core's "Stay small" (same line) |
| 16 | Machine-wide `autoCompactWindow` 400k→250k; librarian 450k→250k | 12-12 02:5x, his yes | landed | not separately measured | Leaves the builders' 600k and the 100k dial alone on purpose (`loop/plan_usage_rereads_2026-12-12.md:65-69`) |
| 17 | L367 sealed probe: small core plus lookup against the long context | 12-14, L367 | done | 15/15 against 10/15; 18,425 against ~187-190k context per request (`handback/p-libcore-probe-E_2026-12-14.md:162`, `:176`) | The 18,425 came from a stripped read-only probe, never a seat's config (`loop/map_usage_floor_2026-12-19-D.md:64`) |
| 18 | L368 one lap: cores under 12 KB, fresh session at a task boundary (retire marker, attic), fanout, `usage-median.js` | 12-14, L368 | landed 12-14 07:02 (`librarian/2026-12-15.laptop.md:59`) | baseline 187,583 all-seat median (`handback/p-l368-median-E_2026-12-14.md:48`); after: −40% on 12-15 (`librarian/2026-12-15.laptop.md:60`), 102,799 on 12-19 (`loop/map_usage_floor_2026-12-19-D.md:50`), −35% on 12-21 (`librarian/2026-12-21.laptop.md:58`) | Halving bar 93,792 never met (Q5) |
| 19 | MAIN/Harmonia floor: deny Artifact + `skillListingBudgetFraction 0.001` | 12-15, L379 | landed | target ~37.9k / ~38.4k at a 40k bar (`librarian/2026-12-15.laptop.md:92`, `:98`) | The librarian was left out and recorded as a FAIL (`:92`) |
| 20 | Fresh at hand-back for panes (`retire_after_ring`) | 12-16 on | landed, live | first "fresh at hand-back" board row 2026-12-16T14:58Z (`handback/p-d745-rust-P_2026-12-19.md:26`); A 223k→31k and 396k→31k (`librarian/2026-12-21.laptop.md:60`) | Works between jobs. It does nothing about growth inside a job (same line) |
| 21 | 150k fresh line for the chair and librarian (L380) + D727 10-min read grace | 12-15 04:xx (commit fabb9b67f) | **removed** 12-19 by D739 | fired on D 12-16 (chair 156k, librarian 175k) (`librarian/2026-12-18.md:16`) | The grace meant a seat in live talk never reset (`librarian/2026-12-18.md:47`). D739 replaced it with the hand-off trigger, "never on a token count" (`consonance/src-tauri/src/retire.rs:140-143`, `:372-373`; `main.rs:12964-12966`) |
| 22 | Graph rule 4 "the chair's turns go down" | 12-15 → D731 | ruled REVERT | MAIN 28→62 requests, each about 40% the size; total −12% (`handback/p-d731-rule4-C_2026-12-16.md:6-14`, `:43`) | More, smaller requests: so falsifiers count total tokens per landed piece, not the median (`loop/map_usage_floor_2026-12-19-D.md:52`) |
| 23 | Launch floor per seat: `skillOverrides`, `syncClaudeAiSkills false`, Agent-type denies, bare-name tool denies | 12-19, D737/D738 | landed | LIB 37,373→31,338 (−16%) in the probe (`handback/p-d737-libfloor-C_2026-12-19.md:31`); ladder 13,321 / 19,793 / 20,541 / 35,672, real pane 41,691 (`handback/p-d737-skills-E_2026-12-19.md` §0) | Panes not measured (`p-d737-libfloor-C:33`). Hiding `workflow-authoring` grows the Workflow schema 5,774→23,595 B, so it is kept (`main.rs:6230-6231`) |
| 24 | `log-trim.js` PostToolUse hook: keep long build/test output out of a pane's context | 12-19, D737 HOLD → D738 GREEN | landed (`dev/shell/install.ps1:226-227`, `:473`) | passing cargo log 28,943→6,621 B (`handback/p-d737-trimlog-review-B_2026-12-19.md:33`) | First cut lost coloured failures (`:15-28`). Reach in surviving history was 1 trimmable call of 181 (`:52`) |
| 25 | Fresh after every hand-off ("THE RULE": chair at dispatch, librarian at its ring) | 12-19 09:42, D738/D739/D740 | landed | not measured apart | `loop/plan_consonance_small_bench_2026-12-19-D.md:42-43`; D740: only after work an app delivery began (`retire.rs:178-181`) |
| 26 | Ceremony cut (SOURCES trailer, USAGE lines, digest block, carry rewrites) | 12-20, D748 | cut list written; build owed | keep-warm: 31 of the chair's 71 graph-lap turns at ~100k (`loop/cut_list_ceremony_2026-12-20-D.md:27`); a fresh chair spent 13 of 104 calls re-learning graph code (`:30`) | Whether keep-warm pays is not settled (`:27`) |
| 27 | Fable→Opus for A and the Third Place | 12-21 | his switch | Fable about 1.5x, not 2x, here; night about −11% (`librarian/2026-12-21.laptop.md:59`) | inferred, list-price proxy |

## 2. The six questions

### Q1. Sub-agents for reading (big reads in a throwaway helper)
Tried, ruled on, adopted on paper, and then in effect undone for the librarian.
- **11-14 lesson:** a reader agent that carries the intake is expensive: 5.98 at list, 110 calls, largest context 451k (`loop/packet_l214_spend_less_A_2026-11-21.md:12`). A subagent loads the intake again, about 85k on its first request, and the ledger does not see it (`research/intake_carry_cost_and_use_2026-11-25.md:31-32`).
- **11-21 L214:** `room-reader` built (Read/Grep/Glob, Sonnet, low effort, `omitClaudeMd: true`; `~/.claude/agents/room-reader.md`, checked; `loop/handoff_lighthouse_2026-11-21-L.md:30`).
- **12-06 his rule:** "even if it would work we shouldnt rely on subagents to guide us". Subagents are for "reading or fetching, never the judgment" (memory `room-catches-itself.md`, its first quote and its "How to apply"; this is the librarian's auto-memory, not a repo file).
- **12-15 04:08 his ask:** "you could spawn in sub agents when they are needed to spread apart the usage". Decided: long seats first (librarian, chair), not builders. A subagent's reads never ride in the parent's window. Builders get it only for wide sweeps (`librarian/2026-12-15.laptop.md:131-133`).
- **12-19:** the small-bench plan puts it as step 2: "Wide reads go to a reader ... measure both and keep it only if the total falls" (`loop/plan_consonance_small_bench_2026-12-19-D.md:22`). **Not built or measured.**
- **12-19 D737/D738, the contradiction:** E's census of surviving subagent files found the librarian never used `room-reader` (`main.rs:6234` LIB_AGENTS_USED: general-purpose, workflow-subagent, researcher, web-fetch, Explore, claude-code-guide). So the librarian's launch now **denies `Agent(room-reader)`** (`main.rs:6190`, test `:6303`). Panes keep it (`main.rs:6233`) and deny general-purpose (`main.rs:6108`).
- **Other in-room evidence:** the 12-19 docs and prior-art reads cost 151,551 + 71,563 subagent tokens (`loop/map_usage_floor_2026-12-19-D.md:36`, `:45`). The 12-14 swarm cost 847,780 (`librarian/2026-12-14.laptop.md:79`). The docs advise a subagent for the noisy build step (`map_usage_floor:40`); the room chose the trim hook instead (#24).

### Q2. A mid-job compaction point for builders
- **Standing:** Claude Code's own `autoCompactWindow` 600,000 in A, B, C, E's folders, set 11-25 at his "we could try it" so a lap is never cut mid-work (`librarian/2026-11-25.laptop.md:800-806`; memory `usage-settings-stay-tight.md`). The app mirrors it as `HARD_WINDOW = 600_000` (`cut_at_handback.rs:440-442`).
- **Before that:** 300,000, his word 11-21 06:04 (`loop/plan_usage_laps_2026-11-21.md:38`).
- **Checked on L today:** `sibling-46981c3e` (O) and `sibling-617f22aa` (P) have **no** `autoCompactWindow`, so they fall to the machine-wide 250,000 (letters from `C:\Consonance\data\panes.json`). D was not checked.
- **The rule that blocks a lower mid-job line:** his 11-03, "no seat's conversation is compacted or cut without his word for that seat" (`loop/map_usage_floor_2026-12-19-D.md:51`; `loop/plan_lean_room_2026-11-14.md:43`). pass 3 ruled "no mid-lap pane cut, by his 11-03 rule" (`librarian/2026-12-18.md:30`).
- **12-21:** "mid-job size is his number (builders 600k)" (`librarian/2026-12-21.laptop.md:60`). The knob exists, `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` or a per-pane `env` (`map_usage_floor:34`), and is unused.
- **Nobody has set a mid-job point below 600k.** The 600k trial's own failure line (`loop/packet_no_cut_mid_thread_2026-11-25.md:40-43`) was never scored that I can find.

### Q3. "Stop when stuck", or a turn/token budget per job
- **12-02:** both were approved from the Codex/xAI read: "A budget that pauses, not kills" and "A refusal brake: stop a seat after 3 refusals in a row" (`loop/handoff_lighthouse_2026-12-02-L.md:36`, `:40`; approval list `:56-57`).
- **12-06 L304 scope:** neither is worth building (`handback/p-l304-scope-C_2026-12-06.md:10-13`). Native `--max-turns` and `--max-budget-usd` are print-mode only and end the run rather than pausing it (`:101-103`).
- **Already in the code:** a per-pane output-token breaker that pauses, `ceiling_out` (`main.rs:1859`, `:3375`). It is unset at every start (`p-l304:82-83`). The suggestion to make it weighted (`p-l304:97-99`) was not built.
- **12-21:** "stop-when-stuck" and "no-op turns" are named from the Toloka harness read (`librarian/2026-12-21.laptop.md:60`). Not planned.

### Q4. The standing per-seat context and compaction setup (checked on L, HEAD 9e95b30f0 tree)
- `~/.claude/settings.json` `autoCompactWindow` 250000. This reaches the chair (`instances/main`), Harmonia, the Third Place, the fresh-* seats, and O and P (none has its own).
- `instances/librarian/.claude/settings.local.json` 250000. A, B, C, E sibling folders 600000.
- `cut_at_handback` DIAL 100,000, COLD_MIN 50, HARD_WINDOW 600,000 (`cut_at_handback.rs:22`, `:24`, `:442`). Listed panes A, B, C, E, O, P (`~/.consonance.json`). It is now the fallback after retire (`graph.rs:1456-1458`).
- Fresh-at-hand-back (attic plus a new session on the same id): panes at `hand_on`, Harmonia at its landing ring, the chair and librarian after their own hand-off (`retire.rs:140-143`). No `"intake"` key in `~/.consonance.json`, so cores and the retire are on (`retire.rs:38-44`).
- **The 150k fresh line is gone from the code** since D739 (fa50c8877, 12-19). See `retire.rs:372-373` and `main.rs:12964-12966`. The memory file `usage-settings-stay-tight.md` still describes it as decided. Not checked: whether L's installed exe predates D739.
- Launch floors: builder `skillListingBudgetFraction 0.001` plus overrides and denies (`main.rs:1484`, `:6106-6108`). Librarian file at `main.rs:6188-6192`. log-trim on PostToolUse (`install.ps1:473`).

### Q5. Predictions that did not come true
- **L368 cost half:** "median tokens per request ... at least halved" (`loop/plan_one_lap_cores_sessions_2026-12-14.md:121`; bar 93,792). Measured −40% on 12-15 (`librarian/2026-12-15.laptop.md:60`) and −35% on 12-21 (121,187 against 187,478; `librarian/2026-12-21.laptop.md:58`). 12-19 pass 1 was 102,799 (`map_usage_floor:50`). Never halved.
- **L368 whole-machine step 2:** "first request is under 40k" (`plan_one_lap:93`). The librarian measured 63,720 and the panes 40,327 / 40,744 (`map_usage_floor:9`). The same bar in `loop/plan_small_start_2026-12-14-D.md:54`.
- **12-12:** "moves a pane's median from ~230k to ~50-100k" (`plan_usage_rereads:26`). On 12-21, A's median is 223k and E's 196k (`librarian/2026-12-21.laptop.md:58`), because the growth is inside the job.
- **12-12:** "under 4% of the week" per comparable two-hour stretch (`plan_usage_rereads:43`). Not scored that I found. On 12-21 the rate was 1.85%/h, about 3.7% per two hours (`librarian/2026-12-21.laptop.md:58`); inferred, and not the registered window.
- **12-14 research:** fresh builders cut 41%, plus the hub 50%, plus the graph 10-15 points more (`research/consonance_as_graph_2026-12-14.md:163-165`). Measured per hour on 12-21: −31%; price-weighted about −27% per request (`librarian/2026-12-21.laptop.md:58`). The critique had warned that the 15k start was not measured (`consonance_as_graph:175-178`).
- **L294:** panes under 40 KB missed for 2 of 6 (`packet_room_usage_slim_seats:67`). Pane mean under 120k on run 8: no score found.
- **Graph rule 4:** the chair's turns would go down. Its requests went up 28→62 (`p-d731-rule4-C:12-14`).
- **Output share** nearly doubled (0.23%→0.41% of cache read), and output does not shrink with context (`librarian/2026-12-21.laptop.md:58`).

### Q6. Mentioned and never built
- The small bench: `room-reader` for the chair and librarian, measured both ways (`plan_consonance_small_bench:22`).
- A token number for a mid-job pane line, or a `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` per pane (`map_usage_floor:34`). His word owed.
- Scoring the 600k trial and the same-lap exception trial (`packet_no_cut_mid_thread:40-46`).
- `/clear` against `/compact` at hand-back, measured (`plan_usage_rereads:77-78`). This was overtaken by the retire, which starts fresh.
- The check for polling in pane transcripts (`plan_usage_rereads:39`).
- A weighted `ceiling_out` and a default cap (`p-l304-scope-C:97-99`, `:82-83`).
- Moving the `Built` stamp below the stable prefix for cache sharing (`plan_small_start_2026-12-14-D.md:61`).
- G2 graph runner "only if hub turns still bind", and G4, the hub's read as a fresh worker (`loop/plan_graph_workchain_2026-12-14.md:110`, `:122`). A `premise_disputed:` back-edge (`consonance_as_graph:183`).
- A graph card in the chair's core to cut re-learning after fresh; keep-warm off for the chair for one lap (`cut_list_ceremony:27`, `:30`).
- The Third Place's 126,157 B CLAUDE.md, about 31k tokens per request: theirs and his (`map_usage_floor:16`, `:28`).
- `usage-ledger.js` fixes for over-512 MB transcripts and the moved column (`librarian/2026-12-21.laptop.md:57`).
- The paired run, plain Claude Code against a Consonance lap (`map_ceremony_cut_2026-12-20-D.md:37`).
- From the 12-21 harness read: no-op turns, stop-when-stuck, cache-stable prompt. A token-plumbing map is owed (`librarian/2026-12-21.laptop.md:60`).
- Outside, not usable as is: clearing old tool results (−84%) is an API feature (`map_usage_floor:39`).

## 3. Absent, said plainly
- How the weekly limit weighs a cache read against input or output: no file has it (`map_usage_floor:56`).
- The memory file holding his 11-03 no-cut rule is not on L's memory dir (listed this turn). I cited it through the room files that quote it.
- I did not read the L214 landing hand-back, so whether a polling loop was replaced by its push form is unverified.

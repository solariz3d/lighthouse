# Token plumbing measured: where a builder job's context goes (reader 3, 2026-12-21)

Read-only measurement. Nothing in the repo or any seat was changed; the only file written is this one (plus the two scripts in the reader's scratch).

## What was parsed

| Job | File | State |
|---|---|---|
| A "drivetest" (08:52:45Z → 09:17:18Z) | `C:\Users\zackn\.claude\consonance-attic\C--Consonance-instances-sibling-3d57124e\6fe15f0a-634b-4a04-b5de-8bd96b6b5a4f.20261221-031719-793.jsonl` (751 lines, 2.97 MB) | retired transcript, complete |
| A "testpiece" (07:47Z → 08:39Z) | **no transcript exists any more** — ledger only: `C:\Consonance\data\usage-ledger.jsonl`, seat `6fe15f0a` | see "Absent" below |
| C "seam → blockout2" (08:53:06Z → 09:42:39Z at time of run) | `C:\Users\zackn\.claude\projects\C--Consonance-instances-sibling-0845a868\0845a868-38f2-4cc2-b45a-431e0c088fb1.jsonl` | LIVE, mid-job; a snapshot at 105 requests / 356,880 tokens |

Where the attic is: `sync_launch.rs:510` `attic_for` → `~/.claude/consonance-attic/<encoded-cwd>/<sid>.<stamp>.jsonl`.

**Absent: the testpiece transcript.** The attic keeps one transcript per session id: `apply_retire` prunes that sid's older attic files once the newer one lands (`sync_launch.rs:503-509`, `:639-643`). A is one sid (`6fe15f0a…`) across both jobs, so the 09:17 retire of drivetest deleted the 08:39 retire of testpiece. Only `6fe15f0a-…20261221-031719-793.jsonl` is in A's attic folder (checked with `ls`). Testpiece is reported from the ledger only (per-request totals; no per-source split possible).

Scripts (in the reader's scratch, not the repo):
```
node C:/Users/zackn/AppData/Local/Temp/claude/0d67fc0e125090b2/0c0c0c0b-0000-4000-8000-00000000115b/scratchpad/ctxmeter.js A-drivetest "C:/Users/zackn/.claude/consonance-attic/C--Consonance-instances-sibling-3d57124e/6fe15f0a-634b-4a04-b5de-8bd96b6b5a4f.20261221-031719-793.jsonl" C-blockout2-live "C:/Users/zackn/.claude/projects/C--Consonance-instances-sibling-0845a868/0845a868-38f2-4cc2-b45a-431e0c088fb1.jsonl"
node C:/Users/zackn/AppData/Local/Temp/claude/0d67fc0e125090b2/0c0c0c0b-0000-4000-8000-00000000115b/scratchpad/ledger.js C:/Consonance/data/usage-ledger.jsonl 6fe15f0a 2026-12-21T07:40:00Z 2026-12-21T08:40:00Z
node C:/Users/zackn/AppData/Local/Temp/claude/0d67fc0e125090b2/0c0c0c0b-0000-4000-8000-00000000115b/scratchpad/ledger.js C:/Consonance/data/usage-ledger.jsonl 6fe15f0a 2026-12-21T08:50:00Z 2026-12-21T09:18:00Z
```

## How tokens were counted (two columns)

- **est** = characters / 4, no usage attached.
- **cal** (calibrated, the column to trust) = from the `usage` field on each API response in the transcript. Context at request *k* = `input_tokens + cache_creation_input_tokens + cache_read_input_tokens`. The growth between request *k-1* and *k* is split as: the previous response's exact `output_tokens` (its `thinking_tokens` to thinking, the rest to text/tool inputs by characters), and the remainder across the tool results, hooks and user text that arrived in that gap, by characters. The calibrated columns sum exactly to the final context (A: 352,689 = 352,689; C: 356,880 = 356,880).
- Measured density of non-assistant content: **~2.1 characters per token** (median per gap: A 2.13, C 2.17), not 4. Code, Windows paths and JSON tokenise densely, so chars/4 **under-states tool results by about half**.
- Cross-check by a different instrument: the ledger, deduplicated to one row per request (it logs a request more than once while output streams), gives drivetest 53 requests, 31,207 → 352,689, output 134,580 — identical to the transcript's own usage.
- Thinking is carried in the context, not stripped: in every gap of both jobs the context grew by at least the previous response's whole output (ledger minimum slack +40 tokens over 86 testpiece requests, +103 over drivetest; transcript: 0 gaps below), and C's context did not drop at any of its four user-turn boundaries. The transcript stores only ~2–6k characters of thinking text, so a characters-only count misses it almost entirely (est 570 vs cal 72,948 for A).

## Totals per job

| | A testpiece (ledger) | A drivetest | C blockout2 (live) |
|---|---|---|---|
| requests | 86 | 53 | 105 |
| context first → last | 30,514 → 395,559 | 31,207 → 352,689 | 30,688 → 356,880 |
| growth | 365,045 | 321,482 | 326,192 |
| model output carried (all) | 182,608 (50%) | 134,580 (42%) | 183,830 (56%) |
| of which thinking | n/a in ledger | 72,948 (23%) | 96,891 (30%) |

## Attribution by source (calibrated tokens; est in brackets)

| Source | A drivetest | C blockout2 (live) |
|---|---|---|
| **Tool results, all** | **184,314** (101,171) | **127,856** (71,677) |
| · Read (n) | 104,454 (17 calls) | 18,109 (7) |
| · Bash | 71,634 (38) | 104,858 (86) |
| · Grep | 4,668 (5) | — |
| · Edit / Write results | 1,950 / 499 | 435 / 419 |
| · MCP (hand_on / read_board) | 191 | 3,951 (one `read_board`, 9.8k chars) |
| · ToolSearch | 919 | 83 |
| · Agent | 0 (not used) | 0 (not used) |
| **Assistant thinking** | **72,948** (570) | **96,392** (1,508) |
| **Assistant tool inputs** | 61,062 (30,673) | 82,288 (37,617) |
| · of which Write bodies | 7 Writes, 65,059 chars ≈ 32k | 7 Writes (09:27–09:39Z), 89,479 chars at the earlier count |
| · of which Bash commands | 38 commands, 50,673 chars ≈ 25k | 80+ commands, 55k chars |
| Assistant prose text | 422 | 3,936 |
| **Initial load** (first request, incl. system prompt + tool schemas not in the transcript) | 31,207 | 30,688 |
| · CLAUDE.md set (user 7.5k + seat 12.0k + MEMORY.md 1.4k chars) | 21,570 chars (5.4k–10k) | 21,768 chars |
| · SessionStart context ([pinned] carry, [body], ambient, shell) | 4,897 chars | 5,383 chars |
| · agent + skill + MCP + deferred-tool listings | 10,451 chars | 10,588 chars |
| · first user message (packet pointer / chair note) | 428 chars | 1,987 chars |
| **Hook-injected per prompt** (UserPromptSubmit) | 2,600 (4 blocks) | 10,653 (24 blocks) |
| · `[panes]` | 2 × ~1,990 chars = 2,406 | 12 × ~1,850 chars = 9,862 |
| · `[pulse]` | 2 × ~160 chars = 195 | 12 × ~150 chars = 791 |
| Harness reminders (silent-turn, edited-file, queued-command) | 1,243 | 3,205 |
| User text (chair injections, interrupts, owner, notifications) | 858 | 4,025 |
| Images | 0 | 0 |

`[panes]` + `[pulse]` cost ~1.0–1.4k tokens on the prompt that carries them and fall to ~0.8k later in the job. They come with every user-side prompt, so each chair interrupt-and-inject also adds one pair.

PostToolUse `log-trim` rewrote 2 Bash outputs in A (hook stdout 7,447 / 7,751 chars; the recorded result is 7,120 / 7,489).

## Ten largest single tool results

**A drivetest**

| Tool | Input | chars | cal tokens |
|---|---|---|---|
| Read | `a-l393-drivetest\src\geom\mesh.js` (whole file) | 41,738 | 19,557 |
| Read | `src\geom\path.js` (whole file) | 38,082 | 17,844 |
| Read | `exo_memory\loop\map_blender_world_2026-12-21-L.md` @20 +290 lines | 39,282 | 15,982 |
| Bash | `sed -n 1,60p src/core/document.js …; sed … fromwords.js …` | 29,576 | 12,848 |
| Read | `blender\testpiece\measure.js` (whole) | 27,018 | 12,660 |
| Read | `exo_memory\handback\p-l393-testpiece-A_2026-12-21.md` (whole) | 23,621 | 9,610 |
| Bash | `sed -n 200,300p src/export/fromwords.js …; sed … fonts.js` | 19,138 | 8,214 |
| Bash | `sed -n 20,106p src/core/README.md …` | 16,501 | 7,298 |
| Read | `test\blender_testpiece_geometry.test.js` (whole) | 14,173 | 6,641 |
| Read | `src\geom\profile.js` +120 | 10,035 | 4,753 |

The top three Reads (two whole source files and one 290-line range of the map) = **53,383 tokens**, 17% of the job's growth, in the first 90 seconds.

**C blockout2 (live)**

| Tool | Input | chars | cal tokens |
|---|---|---|---|
| Bash | `cat` of A's drivetest hand-back `p-l393-drivetest-A_2026-12-21.md` | 26,707 | 11,272 |
| Bash | `sed -n 1,200p blender/drivetest/drivepiece.js …` | 16,077 | 7,199 |
| Read | `exo_memory\briefs\t180_home_launcher.md` @588 +52 | 14,352 | 5,545 |
| Bash | `sed -n 305,360p` of the map file | 11,701 | 4,639 |
| Bash | `git show …:app/home/world/themes/solar_carpark.js \| sed -n 40,135p` | 10,329 | 4,980 |
| MCP read_board | `{"limit":15}` | 9,807 | 3,951 |
| Read | `c-l393-seam\a\blender\testpiece\measure.js` +130 | 9,535 | 4,659 |
| Bash | `cat` of `packet_l393_blockout2_2026-12-21.md` | 8,864 | 3,592 |
| Bash | `git show …:src/geom/path.js \| grep -n …` | 8,267 | 3,987 |
| Bash | `awk` of `packet_l393_blockout_2026-12-21.md` + `sed` | 8,224 | 3,312 |

Room documents (anything under `exo_memory`) vs code, tool results only:
- A: room docs 43,401 tokens (map, prior hand-back, pinned); code/logs 140,913.
- C: room docs 53,983 (packets, map, A's hand-back, briefs); code/logs 73,453.

## Repeated reads (same file opened more than once, any range; Read or `cat`/`sed`/`head`/`tail`/`awk`/`git show` in Bash; a multi-file Bash result is shared equally across its files)

- A: 7 files read twice. Cost of the repeats ≈ **12,089 tokens** (est 6,900). Largest: `src/core/document.js` + `adapter.js` (2,433 each), `fromwords.js` 2,053, a red test log 1,886. Most were different `sed` ranges of the same file, so not all of it was wasted.
- C: 9 files. Cost of the repeats ≈ **28,730 tokens** (est 16,547). Largest: the map `map_blender_world_2026-12-21-L.md` opened **5 times**, 11,097 tokens after the first; `t180-track-builder` `path.js` ×3 (4,964), `profile.js` ×3 (3,268), `mesh.js` ×2 (3,105), seam `measure.js` ×2 (2,891).
- The map was also read in A (15,982 tokens), and A's testpiece hand-back (23.6k chars) was read whole by A at drivetest start. A wrote its drivetest hand-back at 26,105 chars, and C then read all of it with `cat` (11,272 tokens). Hand-backs are written long and then read whole by the next seat.

## No-op turns

A "turn" here is one user-side prompt and everything until the next one.
- A drivetest: 3 turns; 1 no-op (the chair's `[Request interrupted by user]` before its injection). Zero API responses ran no tool and wrote under 200 characters.
- C: 13 turns; 5 no-op: 3 chair interrupts (each immediately followed by a chair injection) and 2 short conversational replies (383 and 205 chars, about 1.0–1.8k tokens each with their hook blocks). Zero responses ran no tool and wrote under 200 characters.
- No-op turns are cheap (~2–3k tokens in all). Each interrupt + inject pair costs one extra `[panes]`/`[pulse]` pair (~1k) plus the injection itself (1.8–3.2k chars).

## Answer: the three things that would have cut the most

1. **Whole source files and wide `sed` ranges read into the context. This is the largest cut.** Tool results are 184k of A drivetest's 321k growth (57%): Read 104k, Bash 72k. Three reads in the first 90 seconds (`mesh.js`, `path.js`, a 290-line map range) cost 53k on their own. In C, tool results are 128k (39%), and 54k of that is room documents (packets, map ×5, A's whole hand-back). Reading a range or grepping first, reading the map and the hand-back's relevant section once, and capping a hand-back's size would cut most of this. Repeats alone cost 12k (A) and 29k (C).
2. **Thinking carried forward: 73k in A drivetest (23%) and 96k in C (30%).** It is invisible in the transcript (about 2–6k characters stored) but measured from `thinking_tokens`, and it is never dropped within a job. The model's whole output, thinking plus inputs, is 42% of drivetest's growth, 50% of testpiece's (182.6k of 365k) and 56% of C's. The levers are the effort level (a usage setting, which moves only at his word) or ending a seat's context sooner. This report recommends neither and only measures.
3. **Large tool inputs, chiefly whole-file `Write` bodies and long Bash commands: 61k in A, 82k in C.** A's 7 Writes were 65k chars (≈32k tokens), and its drivetest hand-back alone was 26.1k chars. C's 7 Writes were ~89k chars, mostly 12–22k-char new files. New code is the deliverable, so only part of this is cuttable: the hand-back's length (which then costs the reader the same again) and the 50–55k chars of Bash command text, many of them multi-file `sed … | cut` chains.

Smaller than any of these: the hook blocks (`[panes]` + `[pulse]`) at 2.6k in A and 10.7k in C (~0.9k per prompt), and the fixed initial load at ~31k per wake, of which the CLAUDE.md set is ~21.6k chars and the agent/skill/MCP listings ~10.5k chars.

## Open and caveats

- Testpiece has no per-source split: its transcript was pruned by the one-per-sid attic rule. To measure the next job, copy the attic file before the seat's next retire, or keep N per sid.
- C is live. Its numbers are a snapshot at 09:42:39Z and will grow.
- Calibration splits each gap's non-output growth across that gap's items by characters. That is exact per gap but assumes uniform density inside a gap. Assistant output is exact per response, and its text/tool-input split is by characters.
- The Write-body token figure for A (≈32k) is that response-split by characters, so approximate.
- The repeated-read detection for Bash is a regex over `cat`/`sed -n`/`head`/`tail`/`awk`/`git show`. Reads through other commands (`grep -n`, `node -e`) are not counted as repeats.

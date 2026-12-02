# What to learn from Codex and Grok Build, combined (2026-12-02, L)

Combined by the librarian from `codex_learn_2026-12-02.md` (Codex 0.173) and `xai_coding_learn_2026-12-02.md` (Grok Build,
version unsettled). Every claim and URL is in those two files. At his 01:29 word: "not a switch, it is just to learn from
them with things we might miss". Rows refer to `room_vs_native_match_2026-12-02.md`. None of this is checked against native
Claude Code yet; check each one before building.

## Side by side, ranked (both platforms first)

| # | Idea | Codex | Grok Build | Ours today | Rows |
|---|---|---|---|---|---|
| 1 | Hand-back a machine checks | `--output-schema` plus a file | `schema` gives a parsed result plus completed/failed/cancelled; persona input/output contracts | a regex over the trailer | 2.20, 3.1 |
| 2 | A non-author decides "done" | review severity P0–P3, only P0/P1 posted | `/goal`: reviewer subagents vote; pauses when stuck on the same gaps | second reader and claim check built, OFF | 3.14, 3.15, 7.17 |
| 3 | Verbatim carry across compaction | pinned history kept outside the summary budget; compaction prompt from a file | compaction mode `summary`/`transcript`/`segments`, verbatim level, PostCompact hook | a prose instruction plus the PreCompact hook | 4.9, 4.10, 6.4 |
| 4 | Budget that pauses, not kills | goal token budget; pauses for a decision | `--agent-budget`, `/goal --budget`; resume with more | none (no cost ceiling) | 2.19, 6.5 |
| 5 | A goal as both prompt and test for done | `/goal` | `/goal` | packet NEXT plus test tier | 2.21, 7.4 |
| 6 | Catch a stuck agent as it happens | refusal brake (3 in a row or 10 of 50 stops the turn) | stuck-loop re-sample; `no_progress` stop reason | stall traces, after the fact | 7.12, 2.19 |
| 7 | Hooks fail safe and are re-approved | `onFailure: block` (0.173); a changed hook skipped until re-trusted | hooks fail OPEN | fail closed; no re-approval | 3.1–3.13, 3.18 |
| 8 | Worktree safety | snapshot before delete; keep 15; never delete a live one | per-agent worktree | delete gate, no snapshot | 5.7, 3.12 |
| 9 | Gate rules that test themselves | allow/prompt/forbid rules with match/not_match examples checked at load | dangerous-command list | gates in code | 3.11, 3.12, 3.20 |
| 10 | Message limits and urgency | (board MCP, 2026-11-02) | 4 in flight per pair; steer/queue/interject | address table; one urgency | 2.10, 2.11 |
| 11 | Interrupted ≠ stale | `Interrupt` hook plus a note the model sees | `StopCancelled` reason | stale stamp only | 2.14, 7.6 |
| 12 | Long hook output to a file | over 2,500 tokens goes to disk with a preview | — | unsettled vs the 10,000-char limit | 4.11–4.13 |
| 13 | Memory resurfaced after compaction; decay | memories generated, single machine | searched again after compaction; 30-day half-life; "dream" consolidation | PreCompact carry; git record | 4.1, 4.20, 4.24 |
| 14 | Intake size shown | AGENTS.md cap 32 KiB | `grok inspect`: each file with its tokens | the stamp; budget lines | 4.1, 4.3 |
| 15 | Cost per turn | — | `grok usage` per turn in USD | usage ledger | 6.5, 6.6 |
| 16 | Scheduled loops expire | — | `/loop` expires after 7 days | — | 1.26 |
| 17 | Sessions served from one host | remote app server, `--remote` | — | git ferry between L and D | 1.20, 4.25 |

## Where we are ahead of both

- The landing train and the heavy-run lock: neither has one (Codex review "doesn't gate merging").
- Moving the room between machines in git: both keep sessions and memory on one machine.
- Stall traces to the cause, seat scoring, the cite and claim checks, and the launch checks.
- Fail-closed gates: Grok fails open; Codex added a block option in 0.173.
- The board with phases, a blind window and an address table: Codex's board (2026-11-02) is newer and simpler.

## Not for us

Cloud VMs, mobile, the bots for mail and calendar, image and video generation, enterprise hosting, and Grok's sandbox (no
Windows support stated).

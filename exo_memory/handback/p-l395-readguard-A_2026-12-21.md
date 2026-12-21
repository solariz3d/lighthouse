# Hand-back L395 readguard (A): the re-read guard (M2) and the wider Bash trim (M3)

VERDICT: GREEN
READ FIRST opened: packet_l395_readguard_2026-12-21.md (whole) · map_token_plumbing_2026-12-21-L.md :18-62 · research/token_plumbing_claude_code_2026-12-21.md :73-80 · research/token_plumbing_outside_2026-12-21.md :24-28, :56-62, :94-100 (by grep, lines read in place) · research/INDEX.md (grep for hook, re-read, transcript: rows 98-99, nothing else touching this node) · consonance/hooks/README.md :47 · code.claude.com/docs/en/hooks (PreToolUse deny JSON, Read's tool_input, `agent_id` in a subagent's hook input; read by a fetch agent, quoted)
BASE: C:/consonance-scratch/a-l395-readguard 297e4b05caec2318ce53b55db86451291f4bb7c3

## The first block (stop here if that is all you need)
- Branch `a-l395-readguard` at 769002f1c, pushed. 6 paths, all in the node's allow: `reread-guard.js` + test (new), `log-trim.js` + test, hooks `README.md`, `install.ps1`.
- **M2 built:** a lettered pane's second whole Read of a file is refused when the size and mtime match what the hook recorded at the first read, and the transcript shows that read succeeded with no compaction after. The refusal names the time of the read and asks for offset and limit. Ranged reads, changed files, reads after compaction, subagents and other seats all pass.
- **M2 fails OPEN** (a transcript it cannot read lets the read through, with a ledger row). Why: a wrong refusal stalls a build; a missed one costs only tokens.
- **M3 built:** log-trim now trims ANY shell output over the cap, not just build and test runners; a command naming `trimlog/` still passes whole. The never-trim-a-failing-run rule is kept, and the first line now says how many lines were cut, of how many. The cap is one constant, `CAP = { lines: 150 }` (the default is unchanged), and it accepts `{ tokens: N }`.
- **Proof (prove it):**
  - Seen red first: guard 6/12 fail with no hook, log-trim 3/27 on base.
  - Green: the smoke passes 39/39.
  - Real payloads: a whole re-read was refused against THIS seat's real transcript, a ranged read passed, and a changed file passed.
- **Proposed cap (his number):** `{ tokens: 2000 }`. On my L393 drivetest transcript it cuts 25.5% of all shell output, against 22.4% for 150 lines; the old runner-only rule cut 0%. See §3.
- **Watch:** all 4 trims at 150 lines on that transcript are `sed`/`grep` FILE READS. A pane that needs a cut line pays a turn to Read the log, and turns drive cost (§5).
- **For Harmonia:** one row in `dream-gate.test.js` (not my file) or that suite goes red. The row is in §6, proven both ways.

## 1. M2, the re-read guard (`consonance/hooks/reread-guard.js`)
- **Rule:** `decide()`. It refuses only when all of these hold: lettered pane (log-trim's rule, copied); no `agent_id`; whole read (no offset, limit or pages); a record in `<data>/reread-guard/<session>.json` with the same size and mtime as now; and the transcript's last error-free whole read of that path is no earlier than the record, with no `compact_boundary` / `isCompactSummary` after it. Otherwise it passes and records the stat.
- **Why a record of its own:** the transcript keeps the text a read returned, not the file's stat. The "no earlier than the record" rule means a read made before the hook was installed is never refused on a stat taken later.
- **Shapes, checked on real transcripts:**
  - checked: a Read `tool_use` input is `{file_path}` or `{file_path, offset, limit}`, and its result carries `toolUseResult.file.totalLines` (this seat's transcript).
  - checked: a too-large Read is `is_error: true` with a string `toolUseResult` ("Error: File content (29003 tokens) exceeds…", the Third Place's transcript).
  - checked: an auto compaction writes `type:"system", subtype:"compact_boundary"` (Harmonia's transcript). It can carry a `preservedSegment`: a read kept through compaction passes anyway, which is safe and only costs tokens.
  - checked: a fresh wake keeps the session id and moves the old transcript to the attic (research/token_plumbing_measured :9), so a new job's first read always passes.
- **Speed:** the transcript is scanned only when the record matches. checked: `scan-time.txt` → 21.6 ms on a 2,970,455-byte builder transcript, and it found the real whole read there (the drivetest packet at 08:52:46Z, 50 lines).

## 2. M3, log-trim widened (`consonance/hooks/log-trim.js`)
- The runner regex (POS, RUNNER, NODE, RUNS, `isRunner`) is gone. `inScope` passes any command but one naming `trimlog/`, and `overCap` reads `CAP` in its own unit (tokens are estimated as characters / `CHARS_PER_TOKEN` = 4). `trimCounted` returns the dropped count for the first line. Exports changed: `isRunner` and `TRIM_OVER` → `inScope`, `overCap`, `trimCounted`, `CAP`, `CHARS_PER_TOKEN`. checked: `grep -rn "TRIM_OVER\|isRunner"` over the repo found no other consumer, only an old evidence probe in `p-d752-logtrim-A_2026-12-20_evidence/`, which uses `decide`.
- **Amended test, because its rule changed:** log-trim.test.js's row "a command that is not a build or test runner is untouched" now asserts that the same four commands are trimmed. A comment there says why.
- **Real payload:** the largest Bash result in the drivetest transcript (`logtrim-payload.json`) was piped through the hook. checked: `logtrim-out.json`. 291 stdout lines / 29,512 chars shown as 12,132 chars; the first line reads "176 of 293 lines cut", and the gap markers sum to the same 176 (58+45+68+5). The full log was written under the evidence scratch `trimlog/`.

## 3. The cap: proposed `{ tokens: 2000 }` (his number; nothing changed)
- **Command:** `node measure.js <log-trim.js> C:/Users/zackn/.claude/consonance-attic/C--Consonance-instances-sibling-3d57124e/6fe15f0a-634b-4a04-b5de-8bd96b6b5a4f.20261221-031719-793.jsonl <ev>` (my L393 drivetest job; evidence `measure.txt`).
- That transcript has 38 successful shell results, 156,410 chars (~39,103 est. tokens):

  | Rule | Results trimmed | Chars cut | Share of shell output |
  |---|---|---|---|
  | 150 lines | 4 of 38 | 35,049 (~8,762 tok) | 22.4% |
  | 2,000 tokens | 5 of 38 | 39,903 (~9,976 tok) | 25.5% |
  | old rule, runners only (`measure-old.txt`, base log-trim) | 0 | 0 | 0% |

- The fifth result, trimmed only under the token cap, is a 4,854-char `heavy-run.js --status`. The outside research's 2,000-token cap is outside :58 (14-26% cost cut in Codex, success unchanged).
- My lean is the token cap. It also catches long-line output that a line count misses (100 lines of 200 chars: the test row "the cap is one constant…"). The difference is small on this job: one result, ~1.2k tokens.

## 4. Fail direction and other choices
- **Open, as the chair leaned.** Every unreadable state (transcript, record, an error) lets the read through, writes `{decision:'open', why}` to `<data>/reread-guard.jsonl` and puts a line on stderr. Each refusal writes `{decision:'refuse', letter, file, bytes, readAt}`, for the falsifier night.
- **A subagent passes** by `agent_id` (the docs say the input carries `agent_id` and `agent_type` inside a subagent). I took the docs' statement for this and did not see it in a real payload.
- **Matcher `^Read$`,** anchored, as send-gate's is.

## 5. Left open, and why
- **The widened trim cuts file reads.** At 150 lines, all 4 trims on the drivetest job were `sed -n`/`grep` reads of source I had asked for. If a pane then Reads the log for a cut line, it pays a turn, and turns explain most of the cost (outside :24-28). Measure on the falsifier night: `<data>/log-trim.jsonl` rows against later Reads of `trimlog/` paths. I did not narrow it: M3 says any Bash output.
- **The real PreToolUse payload was built by `pipe.js` in the documented shape,** not captured from Claude Code firing the hook, because the hook is not installed. Its transcript entry is real: the Read at 11:30:22Z in this session.
- **Not run:** install.ps1 without `-Check` (installing is Harmonia's). checked: `install-check.txt` → exit 1 with only `DRIFT hooks\log-trim.js` and `ABSENT hooks\reread-guard.js`, both expected.

## 6. For Harmonia
- **dream-gate.test.js needs one row.** Registering reread-guard makes that suite refuse it by name. Add it after the `'log-trim.js'` row: `  'reread-guard.js': 'try { main(); }',`.
  - checked: without the row → 0/1, "FAIL reread-guard.js: the guard precedes the entry point — no entry marker registered" (`dream-gate-without-row.txt`).
  - checked: with the row, applied in the worktree and reverted → 1/0 (`dream-gate-with-row.txt`).
- **Install:** `install.ps1 -Only reread-guard.js,log-trim.js`, at the landing.
- **The map gate's glob trap** (for the chair or the librarian, not fixed here): an allow of `consonance/tools/fixtures/<node>/**` matches `<that folder>/MAP.md`, so `may_write_map` (graph_gates.rs:267) says the node owns a MAP.md there. That node goes red unless a MAP.md is in its diff, even when the real code map is Harmonia's. C's reader node went red on exactly this (board, hand_on C, L395). I avoided it by keeping the fixture lines inside the test file (commit 769002f1c), so I created no file under `consonance/tools/`.

## MAP.md lines for Harmonia
- `consonance/hooks/reread-guard.js`: a row in the behaviour table of `consonance/src-tauri/src/MAP.md`, beside the wake gate's row:
  `| **a pane's second whole read of a file it already holds** (the re-read guard, L395 M2) | consonance/hooks/reread-guard.js decide (lastWholeRead: the transcript's last error-free whole read after the last compaction; the size and mtime from its own record) | record <data>/reread-guard/<session>.json; ledger <data>/reread-guard.jsonl; registered by dev/shell/install.ps1 (^Read$) |`
- `consonance/hooks/reread-guard.test.js`: its tests, named in the same row if the table names tests. consonance/hooks/ is not under MAP_GATED (mcp.rs:4943), so no gate requires it.

## Corrections (mine, this job)
- **README edit:** my first README edit used `String.replace` with a replacement string containing `$` followed by a backtick, which pasted the file's head into the new row (+48 lines). checked: `git diff --stat` showed 49 lines changed. I restored the file from HEAD and redid the edit with a split/join; the diff is now 2 lines in, 1 out.
- **Varied-test restore:** I restored a deliberately varied test with `git checkout --`, which put back the COMMITTED file and lost my uncommitted inline-fixture edits. checked: grep found `FIXTURES` back. I redid the three edits and did the next variation from a backup copy.
- **Push refused:** a push chained behind a commit in one command was refused by the push gate (it could not scan), so nothing ran. Commit and push ran as separate commands after that.
- **Fixture shape:** my first fixture wrapped the too-large error in `<tool_use_error>` tags; a real one has none. Fixed before the first commit.

## On disk
- Worktree `C:/consonance-scratch/a-l395-readguard/` (kept until the landing).
- Scratch evidence `C:/consonance-scratch/a-l395-readguard-evidence/`: `probe.md`, a data dir holding a copied `letters.json` (one entry) with the guard's record and ledger, and `scratch/trimlog/` with one full log.
- Loose files in `C:/consonance-scratch/`: `a-l395-readguard-red.txt`, `a-l395-readguard-green1.txt`, `a-l395-logtrim-red.txt`, `a-l395-logtrim-green.txt`, `a-l395-dreamgate*.txt`, `a-l395-install-check.txt`. The ones that matter are copied into this hand-back's evidence folder.
- Nothing of mine is running. No AC, no game, no window. Nothing installed.

SOURCES: exo_memory/loop/packet_l395_readguard_2026-12-21.md · exo_memory/loop/map_token_plumbing_2026-12-21-L.md:18-62 · consonance/hooks/log-trim.js · consonance/hooks/dream-gate.test.js:219-222 · consonance/src-tauri/src/graph_gates.rs:249-326 · consonance/src-tauri/src/mcp.rs:38-62,4943,4988-5031 · exo_memory/handback/p-l395-readguard-A_2026-12-21_evidence/
BASE: C:/consonance-scratch/a-l395-readguard 297e4b05caec2318ce53b55db86451291f4bb7c3
NEXT: Harmonia lands a-l395-readguard (769002f1c plus this hand-back's commit), adds the dream-gate row (§6), runs reread-guard.test.js, log-trim.test.js and dream-gate.test.js, and installs with -Only reread-guard.js,log-trim.js when the app rings [graph:L395 →Harmonia]

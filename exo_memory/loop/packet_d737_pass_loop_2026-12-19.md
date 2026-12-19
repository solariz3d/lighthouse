# Packet D737: the pass loop, pass 3, his usage inquiry (chair, D, 2026-12-19 08:5x)

LAP: D737 (the LAP.md row) · LEDGER ID: D737 · GRAPH: exo_memory/loop/graph_D737.json
TIER: prove it — seen at once: no; cheap to undo: yes
TIER BY NODE: trimlog is prove it (a hook on every pane's shell call); libfloor is prove it (main.rs launch settings); libwake is check it (what a SessionStart prints); fixture is check it (test constants); skills and trimlog-review are reads.
SPLIT: A builds the log trim hook and B reads it adversarially. E reads which skills, plugins and agents each seat has ever used, and C sets the unused ones off per seat in main.rs, with the librarian's own floor. O trims the librarian's SessionStart. P fixes portable-paths at its cause. No pane is idle by accident; nothing outside the scan's vector is routed.

## His words, verbatim, and their source
His 12-19 02:47 D (`exo_memory/loop/scan_D736_2026-12-19.md:8`, `exo_memory/loop/map_usage_floor_2026-12-19-D.md:3`): "lets fix that, but also, why does each seat start with so much context? We still need to fix the core mds? Or llike wtf is the problem, i think we are using too much usage"
02:51: "yes lets use what we seen to optimize our token usage so it was as good as it should be, while not comprimising our quality"
02:51: "we can also research if this has already been done, should be one of the first things we do here"
The loop itself, his 12-18 23:5x D, is quoted in full at `exo_memory/loop/scan_D735_2026-12-19.md:6`.

## Read first
1. The scan's vector: `exo_memory/loop/scan_D736_2026-12-19.md`, "## The tighter vector for pass 3" (:17-25).
2. The map: `exo_memory/loop/map_usage_floor_2026-12-19-D.md`. Read "Prior art in the room" (:47-53) before you build. This has been worked nine times since 11-21. Build on `main.rs` FLOOR_LAUNCH_SETTINGS / BUILDER_LAUNCH_SETTINGS (:5890-5910), `cut_at_handback.rs` and the L379 floor, not beside them.
3. **The quality bar (his):** cut only what a seat loads and never uses, plus a pane's log growth. The packet, the tier line, the briefs read by path, the tests a tier asks for and the verdict gate stay. **No pane is cut or made fresh mid-lap.** His 11-03 rule: no seat is cut without his word for that seat (`cut_at_handback.rs:9-11`).

## What this pass cannot measure itself, said now
The main.rs change reaches the running app only at his relaunch. A new hook reaches a seat only in a session started after Harmonia's install. So pass 3's own window is still the baseline. The measure belongs to the first pass after his relaunch: `usage-median.js`, total context tokens per landed piece against pass 2 (the D731 lesson, `p-d731-rule4-C_2026-12-16.md`), not the median. Each node gives its own direct figure below, so the landing is not plausibility.
Wrong if: a review that should HOLD comes back GREEN, a pane misses a rule or fact a cut removed (read the next pass's hand-backs for it), or the next pass reads as many context tokens per landed piece as pass 2, or more.

## The graph
```
trimlog (A) ──► trimlog-review (B) ─► Harmonia
skills  (E) ──► libfloor (C)       ─► Harmonia
libwake (O)                        ─► Harmonia
fixture (P)                        ─► Harmonia
```
Base for every node: f3464cffd (local main: origin aa9f73746 plus three record commits, which go up with this landing). Every BASE line: `BASE: <your own worktree> f3464cffd`, reads included (map and scope fail closed without one). New worktrees go under `C:/consonance-scratch/<letter>-d737-<node>`, branch `d737-<node>-<letter>`.
No `verdict` gate on edges (not in the running exe until his relaunch). A red this pass rings the chair on today's build. The chair forwards it to Harmonia once every node not downstream of it is in, and does not replan.

## Nodes (disjoint files)

### trimlog, pane A (prove it)
Keep a pane's long build and test output out of its context (map :41, the documented fix; scan :21). O's 239 requests at a 154k mean were 42% of pass 1 (map :8).
- **Docs first.** `claude --version`, then the current Claude Code hooks page for that version: which event and field can shorten what a Bash or PowerShell call returns (PreToolUse `updatedInput` wrapping the command so the full log goes to a file, or a PostToolUse output field if the docs give one for built-in tools). Name the page and the field in your hand-back. Choose one and say why.
- **Rules the hook keeps, every one tested:**
  - Only for a lettered committee pane (find how a pane knows its letter, e.g. `CONSONANCE_PANE`; seal-reminder.js reads it). MAIN, LIB, Harmonia and the Third Place are untouched.
  - Only output over a line threshold you choose and justify (the docs' example keeps the last 100 lines). Short output is untouched.
  - The exit code is the command's own.
  - Every failure line stays (`error`, `error[E`, `FAILED`, `panicked`, `not ok`, assertion diffs, a non-zero exit with no such word), with the summary lines (`test result:`, `# pass`, `# fail`) and the tail.
  - The first line names the full log's path under `C:/consonance-scratch`, so the pane can open it by section.
  - A hook error leaves the output whole and says so on stderr. A trim must never block or eat a command.
- **Tests (red first):** a 5,000-line cargo test log with one `error[E0308]` in the middle keeps it and the summary; a passing run keeps `test result:`; short output unchanged; a non-pane seat unchanged; a failing command whose output has no failure word keeps its exit code and tail; bad JSON in passes the call through untouched. Mutation over the keep-line rule and the pane check.
- **The figure:** on a real `cargo test --lib graph` log from your worktree, bytes before and after the trim.
- **Registration:** in `dev/shell/install.ps1`, following the file's existing pattern (matcher support, `-Check`). You do not install. Harmonia installs at landing.
Allow: `consonance/hooks/log-trim.js`, `consonance/hooks/log-trim.test.js`, `dev/shell/install.ps1`, `consonance/hooks/README.md`. Hand-back: `exo_memory/handback/p-d737-trimlog-A_2026-12-19.md`.

### trimlog-review, pane B (adversarial read; delivered by the app on A's green)
Make the trimmed output lie. A failure line it drops: a doctest panic, a linker error, a `node --test` `not ok` inside a subtest, a compile error printed on stderr only, a PowerShell `Write-Error`. An exit code it changes. A command it breaks: pipes, `&&`, quoting, heredocs, a command that already ends in `| tail`. A seat it reaches that is not a pane. Check it by test where you can. Also: does a pane that reads the full log path still find the failure? `VERDICT: GREEN` or `VERDICT: HOLD` on line 3. Allow: none outside your evidence folder. Hand-back: `exo_memory/handback/p-d737-trimlog-review-B_2026-12-19.md`.

### skills, pane E (read and probe; check it)
What every seat loads and has never used (scan :23, map :32-34).
1. Per seat (MAIN, LIB, Harmonia, the six panes, the Third Place): count every Skill, Agent `subagent_type`, Artifact and plugin-tool call across its transcripts under `~/.claude/projects/` (all history, not one pass). A table: seat, name, calls, last date.
2. Is `anthropic-skills:*` a plugin here, and under which `<plugin>@<marketplace>` name? Check `~/.claude/plugins` and `claude plugin list` (or this version's equivalent).
3. Check the exact keys in the current docs for this Claude Code version: `skillOverrides`, `enabledPlugins`, and agent-type denies. Name each page. Say whether a denied agent leaves the listing.
4. **The probe:** a scratch instance under `C:/consonance-scratch/e-d737-skills/`. Read the first-request `message.usage` (input + cache read + cache create) with and without the settings JSON you propose, `--settings` exactly as main.rs passes it. At most 4 `claude -p` calls, **model claude-opus-5-5** (the panes' model; the global default is fable since 12-18).
5. The output for C: per seat, the exact JSON to merge into that seat's launch settings. Never turn off a name the table shows that seat using. The librarian publishes artifacts for him (memory visuals-as-artifacts): Artifact and the artifact skills stay for LIB.
Allow: none outside `exo_memory/handback/p-d737-skills-E_2026-12-19_evidence/`. Hand-back: `exo_memory/handback/p-d737-skills-E_2026-12-19.md`.

### libfloor, pane C (prove it; delivered by the app on E's green)
1. **The librarian's floor.** It was left out at L379 (map :50, :53). LIB's first request is 63,720 against the panes' ~40k (map :9). Give LIB's launch `skillListingBudgetFraction 0.001`, with Artifact kept. Find LIB's launch path (fixed seat, not `spawn_claude_pane`?) and use the one `--settings` site rule (main.rs :5906, :5975-5977: Claude Code applies only the last `--settings`).
2. **E's JSON**, merged per seat into the launch settings constants, one `--settings` per launch. Only what E's table supports.
3. **Tests:** each seat's launch settings carry its keys, LIB keeps Artifact, the one-site test still holds, and a seat with no E row is unchanged. The `builder_floor` config switch still puts everything back (`"builder_floor": false`). Say whether it covers LIB and the new keys.
4. **The figure:** E's probe numbers for the settings you landed. Run `light_the_librarian_worst_case_intake_is_under_145_000` and keep it green.
Allow: `consonance/src-tauri/src/main.rs`. If MAP.md needs a line, put it in your hand-back under "MAP.md line for Harmonia". Hand-back: `exo_memory/handback/p-d737-libfloor-C_2026-12-19.md`.

### libwake, pane O (check it)
The librarian's SessionStart is about 32k chars (map :32): a list of 48 dreams, plus 32 handoff-check OWED rows, of which 20 or more are archived branches.
1. **The dreams list** ("While you were dark … N dreams landed: <every path>"): find its generator. It is under `dev/shell/hooks/` (session-start.js, maybe built from parts). For the librarian's seat, print the count, the newest three paths and the folder, not every path. Every other seat is unchanged this pass (a wider cut is his call).
2. **The OWED rows:** `consonance/tools/handoff-check.js`. Rows for branches already ruled parked (`archive/`, `held/`, or an OWED.md ruling that parks them) become one count line with the command that lists them. A live OWED row is never folded.
3. **R finding 5** (`exo_memory/handback/p-d736-land-R_2026-12-19.md:72`, from `p-d736-wake-C_2026-12-19.md:44-46`): handoff-check's checkScan keeps the D735 rule for "open since", so check 7 and the chair's wake can disagree. Make checkScan agree with `consonance/hooks/sessionstart-body.js`'s rule (:222-282, read only; nobody owns it this pass). Test: one TIGHTEN scan and one later lap give the same answer from both.
4. **Tests:** `handoff-check.test.js` and `dev/shell/hooks/session-start-light.test.js`, plus new rows for each fold (a live OWED row is never folded; the count matches what was folded; no dreams gives no line).
5. **The figure:** the librarian's SessionStart output in chars, before and after, run with the librarian's cwd. Keep your own build logs out of your context. Write them to a file and read the tail.
Allow: `dev/shell/hooks/session-start.js`, `dev/shell/hooks/session-start-light.test.js`, `consonance/tools/handoff-check.js`, `consonance/tools/handoff-check.test.js`. Hand-back: `exo_memory/handback/p-d737-libwake-O_2026-12-19.md`.

### fixture, pane P (check it)
`portable-paths` is red: 27 sites, 26 of them O's test constant `"C:/wt/exo_memory/handback/h<n>.md"` in `graph.rs` and 1 at `graph_gates.rs:829` (R finding 1, `p-d736-land-R_2026-12-19.md:59-65`). The librarian's ruling (scan :24): change the fixture to a path the tool does not flag (relative, or rooted in the test's temp dir), and **do not run `--update`**. A baseline grown for a test constant hides the next real one.
Done when `node consonance/tools/portable-paths.js` prints GREEN, `git diff --quiet` on its baseline file holds, and the cargo `graph` and `graph_gates` tests pass with the same count before and after (both figures in the hand-back). Write the cargo logs to a file and read the tail.
Allow: `consonance/src-tauri/src/graph.rs`, `consonance/src-tauri/src/graph_gates.rs`. Hand-back: `exo_memory/handback/p-d737-fixture-P_2026-12-19.md`.

## For Harmonia, at the landing
1. Land what the hand-backs say is green, per the 12-16 rule. A held or red node lands its record only, branch kept.
2. Local main holds 70baa8279, 5594f52f9, f3464cffd and this packet's commit, not yet on origin. They go up with this landing.
3. Tests at landing: the named files (`log-trim.test.js`, `handoff-check.test.js`, `session-start-light.test.js`, the cargo `graph`, `graph_gates` and launch-settings rows, the intake row, `portable-paths.js`) and the install hash. No full suite (release only).
4. Install: `dev/shell/install.ps1` registers A's hook only if B is GREEN. Install when the hub is closed. Say in the hand-back what is live at once (the hook, for new sessions) and what waits for his relaunch (main.rs).
5. Then ring the librarian for the scan. The scan file is committed before the lap's `filed` row (F2). The scan names the measure as owed to the first pass after his relaunch.

## Everyone
- Permission to refuse: a node that can't be done as written says so in its hand-back, with why, and hands on. That is a green record, not a failure.
- Map line: one line in `exo_memory/map/<letter>.md`, committed with the hand-back. A source-file change also carries its `consonance/src-tauri/src/MAP.md` line, written in the hand-back for Harmonia (nobody owns MAP.md this pass).
- Hand back with `hand_on` only. The only model calls in this packet are E's, at most 4, model claude-opus-5-5.
- His game never pauses a run. No frame-time figures. Heavy runs go under `heavy-run.js` at BelowNormal (both slots free at 14:5xZ).

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the GPU hold with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.

BASE: C:/Users/nname/Desktop/lighthouse f3464cffd
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/scan_D736_2026-12-19.md · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_usage_floor_2026-12-19-D.md · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/graph_D736.json · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d736_pass_loop_2026-12-19.md · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d736-land-R_2026-12-19.md · C:/Users/nname/Desktop/lighthouse/consonance/src-tauri/src/main.rs · C:/Users/nname/Desktop/lighthouse/consonance/tools/handoff-check.js · C:/Users/nname/Desktop/lighthouse/dev/shell/install.ps1 · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/LAP.md · heavy-run.js --status · chair_status
NEXT: Harmonia land D737 when the last of trimlog-review, libfloor, libwake and fixture is handed on

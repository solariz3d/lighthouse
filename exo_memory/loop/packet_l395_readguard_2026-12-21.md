# Packet L395, node readguard (A, root, sink): the re-read guard and the wider Bash trim

LAP: L395 (LEDGER ID: L395, minted by lap-row). The token plumbing lap. Map: `exo_memory/loop/map_token_plumbing_2026-12-21-L.md`. The librarian's ring opened it at 11:17Z, after L393's all-clear.
TIER: prove it (hooks)
SPLIT (`exo_memory/loop/graph_L395.json`): six roots, each a sink. They are O meter, A readguard, P handbar, E fixedstart, B masking and C reader. Harmonia lands them all (`exo_memory/loop/packet_l395_land_2026-12-21.md`).

## READ FIRST: copied whole from the map, `exo_memory/loop/map_token_plumbing_2026-12-21-L.md` :5-16. Every pane and the landing packet carry it.
His, 2026-12-21, verbatim:
- 03:2x "but wait arent we supposed to be saving like more than half our usage with how we changed things?"
- 03:3x "i wonder if we could some how save even more, lmfao bro we just need to look at hugging face and see the metrics for the best harnesses and then research what they do that saves them tokens to see if we can just STEAL their plumbing instead of our goofy ass shit if it is better of course"
- 03:3x "either way, when it completes its forward motion to harmonia, it should still auto compact after handing off, if it doesnt its bugged, every seat and builder doing the graph needs to compact after"
- 03:38 "yes, once current hub work lands park it and move back to lighthouse work. We have more to do, take the three things to steal and effectively plan out how to execute the build into consonance to help its efficiency. As well, before you do, read into it again even more to find things we missed, spawn in reader agents to help."

Research (all four filed 2026-12-21; every pane opens the ones its piece names, and its hand-back names what it opened):
- `research/token_plumbing_measured_2026-12-21.md` — where a builder job's context goes, measured from per-response usage. Totals :32-40; by source :42-57; ten largest single results :75-87.
- `research/token_plumbing_outside_2026-12-21.md` — what efficient harnesses do. Turn count drives cost :24-28; observation masking :37-54; output caps :56-62; fixed prefix :64-67; sub-agents cost more in total :77-85; execution ledger :94-96; stop-stuck :102-105; AGAINST, lower compaction on Claude Code + Opus 5.5 :162-166; the three candidates in one place :209-212.
- `research/token_plumbing_claude_code_2026-12-21.md` — Claude Code's documented knobs. Window precedence :9-17; compaction :18-35; sub-agents and forks :36-52; output caps :53-63; hooks :73-80; effort :92-99; /context and /usage :100-108.
- `research/token_plumbing_prior_2026-12-21.md` — what the room already tried. The ledger :15-46; sub-agents :49-58; mid-job point :59-66; stop-stuck :67-72; setup now :73-80; misses :81-90; never built :91-106.
- Also `exo_memory/research/INDEX.md` (104 lines). His words, 02:05 L: "just make sure moving forward, all research done gets shared at every seat". Scan it, open anything else that touches your node, and name it on your opened line.
- The map itself, in ranges: the finding :18-22, the three candidates :24-28, the Musts :30-37, the standard way :39-43, the pieces :45-53, his calls :55-59, the falsifier :61-62. Read those ranges. Don't read the map whole twice.

## Standing, every node of L395
- **His standing word for this lap's builds** (core, `## The loop`, last bullet): "Trust the process; build". A forward node builds, runs one smoke of its touched tests, and hands on. The next pass fixes at check it. Prove it applies only on the rows the core names (hooks and gates, installs, credentials, pushes).
- **Your worktree.** Work in your own worktree, `C:/consonance-scratch/<letter>-l395-<node>/`, on a new branch from the graph's base, 297e4b05caec2318ce53b55db86451291f4bb7c3. Push the branch. Never edit C:/Consonance/lighthouse itself. Your hand-back's BASE line names your worktree at that sha, even if you only read: the map and scope gates need it.
- **Disjoint files.** Every other file belongs to another pane or to Harmonia. MAP.md is Harmonia's: put the code-map line for each new source file in your hand-back's "For Harmonia" section. Your own map line goes in `exo_memory/map/<your letter>.md`.
- **Heavy runs.** cargo and any long run go in the background at BelowNormal under `consonance/tools/heavy-run.js`, with an end condition. His game never pauses a run. Take no frame-time figure.
- **Numbers that are his.** No usage number and no seat setting changes without his word naming it (map :55-59; the librarian's ring, 11:17Z). Build the mechanism, put each number in one named constant, and propose the figure in your hand-back with the measurement behind it.
- **No API call and no credential** from any pane in this lap. The credential is his to make.
- **Figures.** Every figure in the hand-back carries the command that printed it.
- **Refusing.** You may refuse. "Don't build this", with a reason, is an allowed answer: `VERDICT: HOLD`.
- **The hand-back's form.** This lap builds the size bar, so practise it now:
  - near the top: the bare line `VERDICT: GREEN`, `VERDICT: HOLD` or `VERDICT: RED` alone on its line; a `READ FIRST opened:` line; and the BASE line;
  - then a first block of at most 15 lines that the next pane can stop at;
  - then detail, cited path:line, never pasted whole.

## The node: readguard (A). Piece 2 (map :47), Musts M2 and M3 (:32-33)
Worktree `C:/consonance-scratch/a-l395-readguard/`, branch `a-l395-readguard`. TIER: prove it. Hooks are on the core's prove-it list. The map says check it, but the core's list rules here, and the chair's reading is stated so you can refuse it. Files you own:
- consonance/hooks/reread-guard.js
- consonance/hooks/reread-guard.test.js
- consonance/hooks/log-trim.js
- consonance/hooks/log-trim.test.js
- consonance/hooks/README.md
- dev/shell/install.ps1
- consonance/tools/fixtures/reread-guard/**

1. **M2, the re-read guard** (new; PreToolUse on Read; lettered builder panes only, like log-trim's scope in README.md :47).
   - It refuses a Read when all of these hold: the file was read whole earlier this session; it is unchanged since (same size and mtime); and there has been no compaction since.
   - The refusal says when the file was read and tells the seat to read a line range.
   - These pass: a changed file, a ranged Read, a read after compaction, and any seat that isn't a lettered pane.
   - Say in the hand-back which way it fails (open or closed) when the transcript can't be read, and why. The chair's lean is open, with a logged row: a wrong refusal stalls a build.
2. **M3, extend log-trim, don't duplicate it.**
   - Today it trims only build and test runner output over 150 lines (README.md :47). Extend it to any Bash output into a builder seat over the cap: keep the head, the tail and every error or fail line, plus a line saying how much was cut and where the full log is.
   - Keep its never-trim-a-failing-run rule and its full log under `<scratch>/trimlog/`.
   - The cap is his number (map :58, lean 2,000 tokens). Put it in one named constant that defaults to today's 150 lines. Then propose 2,000 tokens in the hand-back, with what it would have cut on one real builder transcript (path and command).
3. **Registration.** Register reread-guard in `dev/shell/install.ps1` beside log-trim. log-trim is registered in his `~/.claude/settings.json` (:256). Don't run install.ps1 without `-Check`: installing is Harmonia's. Add the README row.
- **Proof, for prove it:** the hook's tests; plus one real payload piped through each hook as Claude Code would send it, with its output in the hand-back's evidence folder. A re-read must be refused, and a ranged read must pass.
- Smoke: `node --test consonance/hooks/reread-guard.test.js consonance/hooks/log-trim.test.js`.
- Hand-back: `exo_memory/handback/p-l395-readguard-A_2026-12-21.md`. Map line: `exo_memory/map/A.md`. Name reread-guard.js's code-map line for Harmonia.

BASE: C:/Consonance/lighthouse 297e4b05caec2318ce53b55db86451291f4bb7c3 (the graph's base; your BASE line names your worktree at this sha)
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_token_plumbing_2026-12-21-L.md (read whole) · C:/Consonance/lighthouse/consonance/tools/chain-status.js (:1215-1304 read) · C:/Consonance/data/board.jsonl (tail: A's inject and hand_on rows) · C:/Consonance/data/letters.json · `sha256sum C:/consonance-scratch/token-plumbing/ctxmeter.js` (35fe0421…4482) · C:/Consonance/lighthouse/consonance/hooks/README.md (:47) · C:/Users/zackn/.claude/settings.json (:256, log-trim) · C:/Consonance/lighthouse/consonance/src-tauri/src/graph.rs (:1238) · C:/Consonance/lighthouse/consonance/src-tauri/src/mcp.rs (:583)
NEXT: A hand_on exo_memory/handback/p-l395-readguard-A_2026-12-21.md when both hooks' tests are green, the piped payloads are in evidence, and a-l395-readguard is pushed

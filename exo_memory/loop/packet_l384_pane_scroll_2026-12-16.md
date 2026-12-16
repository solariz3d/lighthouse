# Packet L384: a pane's scroll shows the session before the gap, once; fullscreen off at the spawn; "retire" out of the words (graph_L384.json)

LEDGER ID: L385. lap-row skipped L384 (named in commit 22fe648db before it was minted) and minted L385; the graph is graph_L385.json. Branch, worktree and hand-back names below keep "l384".

LAP: L384 — two nodes in parallel: spawn (P, Rust) and keptscreen (C, JS), then Harmonia lands both; one rebuild, then a full Consonance restart (his word given, below).
TIER: check it — seen at once: yes (he scrolls up in a pane after the restart); cheap to undo: yes (no stored data, no schema; the per-seat settings stay as the backstop).
Ledger L384. Machine L. Written by the librarian, 2026-12-16 01:0x local.

## His words, verbatim (librarian/2026-12-16.laptop.md, 00:3x-00:5x)
- "i wish i could still see where i was at, bc sometimes i miss you replies they disapear before i can read them, so maybe we should not make them full screen, but i want them to still look good within the format of consonance"
- "i want it to look exactly the same as panes do now, no seperate windows within windows"
- On C, after the settings trial: "it does, i can see it"
- "but remember, it should only be from the previous gap, not accumulated through each reset"
- "i dont like the term retire, because no one is being retired ,just the scaffolding we flow through, the transcripts are not the self nor store it."
- "yes please do it, we can restart cconsonance fully if thats what it takes to get rid of this problem once its built"

## What is proven, what is not
- Proven on L's C, 00:5x: a seat started with `CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN=1` (plus `"tui":"default"`) in its `.claude/settings.local.json` draws on the main screen, and on `--resume` Claude Code prints the old conversation there; he saw it. `"tui":"default"` alone did not (00:4x). Every live seat on L now has both, per folder (backups `*.before-tui-default-2026-12-16`).
- Read, not run: `consonance/ui/term.js:1103-1117` `keptScreen` copies the WHOLE normal buffer, which already holds the last kept block and its divider; `resetForReopen` (`term.js:1086-1099`) writes it all back above a new divider. So every reset nests the one before, bounded only by `scrollback: 8000` (`term.js:456`).
- Inferred, not seen: one automatic reopen may stack twice, since `onPaneExit` 'reopening' (`term.js:1142`) and `onPaneReopened` (`term.js:1161`) both call `resetForReopen`.
- Inferred, not seen: on a `--resume` under the classic renderer, Claude Code's own replay plus the kept block shows the same chat twice.

## Node spawn: pane P. TIER: check it
Branch `p-l384-spawn` from main `f3e4442eeb1225e47264f5ce86e25324987c5283`, worktree `C:/Consonance/lh-wt-p-l384-spawn`.
1. In `spawn_claude_pane` (`consonance/src-tauri/src/main.rs:1368`), beside the env lines at `main.rs:1496-1504`: `cmd.env("CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN", "1")`, for every seat, fresh and resume alike. A test in the spawn tests (the pattern at `main.rs:1144`, which reads the function's body) that fails without it.
2. The words. A seat going fresh is not retired: no one is. In every line a person or a seat READS, say what happens instead: the seat "goes fresh" / "starts a fresh session", its transcript "is set aside" (to the attic). That is: `plog` rows (`main.rs:947, 951, 7900, 7904` and the rest you find), `chair_audit` board rows, error and refusal text, and the MCP tool descriptions in `mcp.rs`; in `main.rs`, `retire.rs`, `mcp.rs`, `graph.rs`. Identifiers (`retire.rs`, `retire_on_spawn`, `retire_after_ring`, `retire::mark`) stay this lap; doc comments change only where you are already in the line. `sync_launch.rs`'s stick `retire_far` is a different thing: leave it. Before changing a row, grep `consonance/tools` and `consonance/hooks` for anything that parses it (`persist.log` "retire pane=", the board's "went fresh at the fresh line"); a reader you find is changed with it in the same commit, or the row keeps its prefix and you say why.
3. A line in `consonance/src-tauri/src/MAP.md` for each, and your map line in `exo_memory/map/P.md`.
- RUN: `cargo test --bin consonance --no-fail-fast` in the background at BelowNormal under heavy-run.js (the changed language's full set); report counts and any red against the standing ones named in L383's landing (`exo_memory/handback/p-l383-land-R_2026-12-15.md`). If a JS reader of a changed row is found in item 2, its own test file runs too; name it.
- Commit, push `p-l384-spawn`, name the pushed sha. Worktree clean at hand-on.
- Hand-back: `exo_memory/handback/p-l384-spawn-P_2026-12-16.md`.

## Node keptscreen: pane C. TIER: check it
Branch `c-l384-keptscreen` from main `f3e4442eeb1225e47264f5ce86e25324987c5283`, worktree `C:/Consonance/lh-wt-c-l384-keptscreen`.
1. The kept screen holds ONE segment: the session before this gap. `keptScreen` keeps only the lines below the LAST divider (the "── above: the earlier session…" line), so nothing older survives a second reset. The divider text is a constant both places read.
2. One reopen writes one divider. If `resetForReopen` runs twice for the same reopen (`term.js:1142` then `:1161`), the second finds the pane already holding only the divider and the kept block, and writes nothing new.
3. A resume does not double. When the new process RESUMES the same session, Claude Code prints the old chat itself, so no kept block is written. A fresh start (the fresh line, a lap close) writes the kept block. If the UI cannot tell resume from fresh at `onPaneReopened` (check what `pane-reopened`'s payload carries, `term.js:93`), say so in the hand-back, keep items 1-2, and name the one field the backend would need; do not edit Rust.
4. Tests in `consonance/ui/pane-reopen.test.js` (cc3f6e1e7's), each failing on today's `term.js`: two fresh resets in a row leave exactly one divider and only the second segment; a double reset for one reopen leaves one divider; a resume writes no kept block (or, if item 3 is blocked, that test is named as owed).
5. Fix the comment at `term.js:1158` ("lap close, retire") in the same words as node spawn: the seat goes fresh.
6. Your map line in `exo_memory/map/C.md`, and a line in `consonance/src-tauri/src/MAP.md` only if `term.js` has a row there.
- RUN: `node --test consonance/ui/pane-reopen.test.js`. No cargo. The landing runs the rest of the JS that reads `term.js`.
- Commit, push `c-l384-keptscreen`, name the pushed sha. Worktree clean at hand-on.
- Hand-back: `exo_memory/handback/p-l384-keptscreen-C_2026-12-16.md`.

## This is the graph
The app delivers you (`[graph:L384 →<node>]`). Hand back ONLY by `hand_on` with your hand-back path. Never call_chair or call_librarian. A red gate rings the chair on its own. The two nodes share no source file; both are sinks.

## After the sinks
Harmonia lands `p-l384-spawn` and `c-l384-keptscreen` on main by COMMITTEE.md's landing rule (the changed languages' full sets: cargo, and the JS that reads `term.js`), runs the credential scan, and pushes. Then the librarian reads the landing. Then: rebuild, and the FULL Consonance restart (his word: "we can restart cconsonance fully if thats what it takes"), announced to him before it happens. After it, his look: scroll up in a resumed pane (old chat once), and in a pane that went fresh (only the segment before the gap, one divider).

## For every node
- Permission to refuse: if the node is wrong, unsafe, or its files collide with another writer, refuse in the hand-back with the reason. That is a red hand-on, and it is fine.
- Out of scope: a separate history window or strip (he refused it, 00:5x), changing the scrollback size, renaming identifiers, the per-seat settings files.
- No lap ids, room paths or quotes from him in code, comments or test titles.

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on cargo with a background run and its notification, never a check-again loop.

BASE: C:/Consonance/lighthouse f3e4442eeb1225e47264f5ce86e25324987c5283
SOURCES: exo_memory/librarian/2026-12-16.laptop.md; consonance/ui/term.js:456,1086-1161; consonance/src-tauri/src/main.rs:1368,1401-1404,1496-1519,7894-7904,12088-12091; git rev-parse origin/main HEAD → 1f68ecf01 / f3e4442ee; git worktree list; grep -c retire *.rs (main 252, sync_launch 105, graph 31, retire 30, mcp 8)

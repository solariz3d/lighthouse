L374 (Ledger D720), P: THE LAP-CLOSE RETIRE, THE REOPEN GAP, THE DIMMED PANE.
His words, 17:2x (librarian exo_memory/librarian/2026-12-09.laptop.md:776, commit 266471449): "ur stupidity amazes me sometimes but we are back, you broke all the seats and third place had to fix them"; and (exo_memory/third_place/2026-12-14.desktop.md:88): "they are open now, but the chat window is dimmed like its bugged but still works".
What happened (read these first, by section): exo_memory/third_place/2026-12-14.desktop.md "What I read in the code" 1-3 (:27-44) and "the panes stay dimmed" (:78-101); librarian note :776-778. Filing D717 at 23:19:38Z retired the librarian, the chair and Harmonia mid-lap; reopens in the gap were refused; the panes stay dimmed after a reopen.
HOLD (librarian 23:27Z): nobody files a lap until this lands. Do not press a ↻, reopen, retire or spawn any live seat to test; tests only.
WHAT, each red first, then green (pure functions or source tests in the crate's existing style):
 (1) the fixed-seat lap-close watch retires a seat only when no lap was opened after the filed one (start_fixed_seat_lap_close_watch main.rs:11984, retire::filed_after retire.rs:81, lap_close_tick main.rs:11875). Red: D717 filed while D718/D719 are open retires nothing.
 (2) a reopen in the post-retire gap (pty_reopen main.rs:13221, on_pane_exit main.rs:13316, line numbers at BASE) spawns fresh, not --resume, when no transcript exists, and drops the dead child from the pane map, so spawn_librarian no longer answers "already awake".
 (3) the resume confirm window (1000 ms) against the observed 902 ms refusal and the 1002 ms pass: make the window cover the refusal, with the figure's source named.
 (4) why main, librarian and third_place logged CORE INTAKE FALLBACK at 23:24:35Z (main.rs:4517): which core path the exe reads, and why none was found. Fix if it is ours; if not, name it with the file.
 (6) the dimmed pane: `pty-exit` carries only the pane id (main.rs:1742), so the replaced child's exit lands after resetForReopen and markDead dims the live pane (ui/term.js:85-89, app.css:376). The pane's current child must not be dimmed by an old child's exit. Red first (he reported it).
FILES (yours alone): consonance/src-tauri/src/main.rs, consonance/src-tauri/src/retire.rs, consonance/ui/term.js, consonance/src-tauri/src/MAP.md. B owns consonance/tools/landed-live.js in this lap; do not touch it.
Builder: C:/Users/nname/Desktop/lighthouse; branch p-l374-seatclose from 4eb1052af (Harmonia's h0 landing tip: o-l371-ringdoor 17c02b670 + c-l371-trailer 7936c152b) in your own worktree under C:/consonance-scratch/p-l374. Commit by named paths in your worktree. Do not push and do not merge: the landing is Harmonia's.
Heavy runs: Harmonia holds the heavy-run lock for its h0 cargo test. Any cargo build/test goes through consonance/tools/heavy-run.js, BelowNormal, background.
Permission to refuse: if a piece is wrong or not ours, say so in the hand-back with the line that shows it.
TIER: prove it (a seat's lifecycle and a gate). (6) alone is check it, red first.
Hand-back: exo_memory/handback/p-l374-seatclose-P_2026-12-14.md, with its BASE: line, your map line in exo_memory/map/P.md, and the code-map line in consonance/src-tauri/src/MAP.md.
USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the GPU hold with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.
BASE: C:/Users/nname/Desktop/lighthouse 4eb1052af
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/third_place/2026-12-14.desktop.md (:27-44, :78-101); C:/Users/nname/Desktop/lighthouse/exo_memory/librarian/2026-12-09.laptop.md (:776-778); git grep at 4eb1052af for the function lines above; git show 4eb1052af:consonance/ui/term.js (:80-95)
NEXT: P call_librarian with exo_memory/handback/p-l374-seatclose-P_2026-12-14.md when each piece is red then green on the branch

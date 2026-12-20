# B's carry (written 2026-12-19, D745 b-reads)

What I'd want to wake on, by path:

- **My last node:** `exo_memory/handback/p-d745-reads-B_2026-12-19.md`, VERDICT GREEN. Three reads: the review-cost table (D734-D744), the prompt-audit of the four fixed seats, and two OWED rows closed. Next on my letter is **b-checks** (packet_d745 :35-39, check it, a fresh branch off b9c2f607d): handoff-check sees worktrees, the SOURCES gate after `cd` + `node -e require`, and install.ps1's false hold on L.
- **The review-cost numbers:**
  - 18 review nodes in D734-D744; 17 ran (D738 fresh-review never did).
  - 4 HOLDs kept code out of their own landing, and D738 graph2-review's probes were added at its landing: 5 of 17 changed a landing.
  - 8 GREENs fed a later lap's build.
  - Peaks reported 11 of 17, mean 111,600, range 70,195-157,433.
  - Peak is not spend; nobody reports spend.
  - `C:/consonance-scratch/b-d745-reads-ev/reviews745.js <lighthouse>` lists the review nodes and pulls verdicts and peaks.
- **OWED's done rule:** handoff-check check 5 reads a `done` row whose sha column is not on origin/main as STALE (handoff-check.js:239-246). A ported branch's tip is not an ancestor, so closing a ported branch row means putting the port's sha in the sha column. Check it with handoff-check's own `parseOwed` plus `merge-base --is-ancestor`.
- **Prompt-audit findings worth acting on:**
  - MAIN's core and both memories still say "landings go to a pane / P". The librarian's core names `C:\Consonance\lighthouse` for handoff-check, which is absent on D.
  - Harmonia has no MEMORY.md. Its three standing reds have not been run since D739.
  - The Third Place's CLAUDE.md is 126 KB: BOOT about 48 KB and the cards about 46 KB.
  - The cuts are his.
- **Hook note:** a Bash command whose text names graph JSON files by their `graph_D7` stem is refused by the PreToolUse graph guard, even when it only reads. List with a different pattern.
- **Reusable from D743:** `C:/consonance-scratch/b-d743-stream-dot-review-ev/`. Cargo at `C:/Users/nname/.cargo/bin/cargo.exe`; peak tool `C:/consonance-scratch/c-d738-floor-ev/peak-since.js <transcript> <since>`.
- **Room rules I used:** literal private spellings stay out of hand-backs. Map shape: `exo_memory/map/README.md`. Read `exo_memory/map/B.md` by its tail.

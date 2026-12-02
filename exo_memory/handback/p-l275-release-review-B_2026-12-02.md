# L275 release review, pane B (machine L, Opus 5.5): 0.4.42, release commit 8fd2c20

BASE: the builder checkout (t180-track-builder) 8fd2c20 (local landing-0442; 98ff3b0 → 150a6cc → d466fcd → b354083 → 21dd23d → 8fd2c20)
BASE: C:\Consonance\lighthouse b7f97b98
SOURCES: loop/packet_t180_release_0442_on_L_2026-12-02.md "Ruled 04:0x" (:272, it governs); handback/p-l275-landing-P_2026-12-02.md §000 and §7; handback/p-l275-landing-P_2026-12-02_evidence/notes_v0.4.42.md

## 0. Registered before I read the commit, the notes or P's sections (only the ruling has been read)

**Conditions for CLEAN. Each is scored after, as held or failed:**
- **R1, every line is true.**
  - Every line of the CHANGELOG's 0.4.42 section and of the notes is checked against the code at 8fd2c20 (read, or a run where reading cannot settle
    it). The two inferred Known-issues sentences (P §7.5) are settled by the code or by a run, not by P's reasoning.
  - **Fails if** any line states something the code does not do, a number that does not re-derive, or a scope wider than the change (e.g. "every
    track" where only banked or slope-set tracks change).
- **R2, no quote of him, no lap id, no room path** in the five commit messages (150a6cc..8fd2c20), the CHANGELOG section and the notes.
  - Checked by:
    - a grep for `[LD]\d{3}`, `L2\d\d`, `Q\d-`, `pane [A-Z]`, `exo_memory`, `handback`, `lighthouse`, `briefs/`, `librarian`, `chair`, `keeper`;
    - my quote net from the Q4 read (266 quotes, whole or any 8+ character piece);
    - a reading of every line for words that are his and not plain.
  - **Fails if** any one is there.
- **R3, the deviation from the whole suite.**
  - Every file changed from f4df27f to 8fd2c20 is listed. Each change is either covered by what P re-ran (the B4 file and the two timing rows) or is
    not code (CHANGELOG, notes, docs, a version string).
  - **Fails if** any code or test file changed outside the re-run and is not provably inert to the suite.
- **R4, the release is what it says.** The version reads 0.4.42 everywhere the app states it, and the tree at 8fd2c20 holds the four pieces the
  notes name.

**Predictions (scored after):**
- P1: R2 and R3 hold.
- P2: R1 finds at least one line to correct: a number or a scope. A release section is a compression of four hand-backs, and that is where my record
  says the errors sit.
- P3: the two inferred sentences are true, but at least one is true only in a narrower case than worded.

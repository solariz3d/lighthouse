# Chair (L), where it stands, 2026-12-03 ~07:15Z (before "Compact warm seats")

Chair token on L: re-read `.chair-token` at each wake (it rotates at every app restart).

**Open laps, each with the baton at the panes:**
- **L285 (P), release 0.4.43:** it carries the apron, D685's AI line and D687's Light thumbnail.
  - P's whole suite is running on ccd7791 (heavy-run slot 1, since 06:41Z).
  - After the suite, P makes C's "at least 1.5 m" edit, re-runs only the CHANGELOG tests, then pushes main, tags, releases, and installs on L with `.before-0443`.
  - Ruled in `loop/packet_t180_release_0443_on_L_2026-12-02.md`, "Ruled 2026-12-03 00:5x, after C's review".
- **L286 (E), the AI-driver rebuild:** collated 01:1x in `loop/packet_t180_ai_driver_rebuild_on_L_2026-12-03.md`.
  - E is doing the real-car dry run on F1.
  - Run 1 (F1, B's car, AI level 63, 3 laps, windowed) waits for 0.4.43 to be installed and for his word.
  - Run 2 is t09.

**Held, not dispatched:**
- L280 (E's rolling drag): step C is partly measured.
- L282 (O's app floor f983ba0), plus P's C5 indicator state.
- L278 (the CI branch `ci-reds-l278`): its merge to main waits for his word.

**Rules from tonight, for every builder packet:**
- No lap id, date-stamped room tag or room path in code, comments or test titles.
- No quote of him in a changelog or a release note.
- No car code in any repo.
- No OneDrive transfer between his machines.

**Known gaps:**
- A delivery held for a cut gets no `dispatched` row. That happened tonight on L286 and on C's L285 review.
- Messages queued behind a busy pane arrive in the order they were sent, so each override says which earlier message it replaces.

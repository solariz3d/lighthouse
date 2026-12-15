# For Harmonia's landing (L372) on D: what is red on main, checked 18:2x D by the librarian

LAP: L372 — Harmonia's landing
TIER: check it — seen at once: no; cheap to undo: yes

1. `leave_wiring_tests::every_spawned_session_reaches_panes_through_the_helper_that_releases_its_flight` is red on main HEAD 78aa4c189 (run 18:2x, CARGO_TARGET_DIR .build\M) and at base 452f796ee (`C:\consonance-scratch\r-l372\full-cargo-base.out`): `insert_pane(&panes, ` count 11, pinned 10. The same test's first assert (0 bare `panes.0.lock().unwrap().insert(`) passes, so every insert does go through the flight-releasing helper; this reads as a stale count pin from a new spawn site, not a missing release. Find the 11th site, confirm it, then move the pin. Not red on L (L's set had one failure only, `handback/p-l368-land-P_2026-12-14.md:57-64`).
2. `intake_light_tests::light_the_librarian_worst_case_intake_is_under_145_000`: 151,503 B. Known, red at base on L too.
3. JS: `full-js-head.tap` (r-l372-land 4eb1052af) has 53 `not ok`; `full-js-base.tap` never ran (1 line: waiting on E's exclusive hold). No base comparison yet, so none of the 53 is attributed. Many are gen-consumer rows ("a dirty tree is REFUSED" among them): check the tree state before reading them as Harmonia's.
4. Main is 24 commits ahead of origin, unpushed. 72ee3427e (reopen after retire) and b493b44ed (landed-live popup) are among them; both need the full set before the push.

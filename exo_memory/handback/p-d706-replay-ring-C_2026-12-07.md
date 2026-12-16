# Ring pointer, C, D706 replay: the falsifiers scored (untracked; the hand-back is on origin/main)

The hand-back is `exo_memory/handback/p-d706-replay-C_2026-12-07.md` at 02d6010b0a00439dca7d3122e2164c8573378db6 on origin/main, with
its evidence folder and its map line. The registration was pushed first, at 3a1db511d, before any reader ran. Read it with
`git show 02d6010b0:exo_memory/handback/p-d706-replay-C_2026-12-07.md`. Read only, no AC, TIER prove it.

1. **F1 is BROKEN, by its clause (d): there is no single τ_β per band.**
   - The fit itself holds: at 250-320 km/h τ_β 0.194 s, residual p90 2.87°, share 0.91; at 150-250 km/h 0.140 s, 1.31°, 0.57.
   - P §33.1's sign is reproduced.
   - But τ_β follows the law: 0.044-0.277 s across the eleven records.
   - In the turn's rows 200-280 it is 0.19-0.23 s with the drift ask, against 0.13 s without it (car23f-a).
2. **F3 as worded is UNREAD.** His recorder files carry the press but no heading. His replays carry the heading but no clutch.
3. **F3′, the substitute (the car-0 driver on his physics), MOVES β only at 20-80 km/h, and confounded by gas.** Above 80 km/h that
   driver's presses were never on four loaded tyres.
4. **So by the order's rule the two-state model is not built.**
   - inferred: what is refuted is a β mode with r as its only input at press 0. The column moves β too.
5. **The rules are `falsify.js`:** 20 known-answer tests green, 16 of 16 mutants red.

Gates: keyscan hits {}, push-gate allow, privacyScan ok:true; ls-remote = 02d6010b0.

NEXT: librarian call_librarian with handback/p-d706-replay-C_2026-12-07.md when C rings; the model stays unbuilt unless the chair rules on F1's (d) and F3 unread

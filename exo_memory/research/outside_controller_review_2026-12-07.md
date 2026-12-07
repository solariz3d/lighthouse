# Outside controller review, 2026-12-07 ~16:50 D

Written by a fresh general-purpose agent spawned by the librarian at his 11:48 offer ("can use agents if you need help"). It was given the facts and the files, not the room's reading. Read only; no runs. Its reply is kept below verbatim, except that markdown emphasis was dropped. [F] = read from file, [I] = inferred, [F→I] = the agent's arithmetic on numbers in a file.

## Its answer

Rebuild the driver law as two channels: the COLUMN steers the course; the PRESS holds the drift angle. Every law tried so far asked the yaw rate to do both jobs, and the plant doesn't allow it.

1. Why the laws fail
- [F→I] With his servo, body slip is a first-order mode whose steady state ties β to the turn: β ≈ −τ_β·r. On car23e-070 mid-turn β/r = −0.17, −0.21, −0.20 s at rows 305/314/323 (P §33.1), consistent with the fitted course lag 0.29 s (B §10.1). So with no press, the angle follows the turn rate; a β* up to 50° cannot be held by asking yaw without leaving the line. That is why (β*−β)/(12τ) acted as extra turn (+0.42 rad/s at row 305, P §33.1) and why removing it under-turned (P §34.2).
- Disagreements with the room:
  - [I] The lead and size sweeps are confounded: every arm of car23c/d/e ran with the drift term adding 0.27-0.42 rad/s (P §33.1-33.2). "Lead 0 best" and "×0.70" are tunings against that bias; the measured gain k≈1.02 (B §10.1) says the right size is ×1.0. car23c's 0.48 s lead cutting inside (P §30) does not refute a lead for the same reason.
  - [I] B §8.4 ruled the line part's bound out only on the model that failed P2; on the car it binds at both ×0.70 misses (P §33.5, §34.5). A 1 g bound on the correction alone (~0.12 rad/s at 290 km/h) needs 1.4-2 s to take back 10-14° (P §33.3): far too slow.
- The press is the missing input: the column sets equal-and-opposite slip targets front/rear; the press sets the same sign on both axles, a side force not from body slip (C §1.3). His drift comes from the press (C §1.6); he presses ≥0.5 at rows 191-210 (P §21.1). car23 does not use the press for drift (B §1).
- Arm b's outward course on the straight (P §34.3): no cause on disk; the agent's model does not explain it.

2. Architecture [I]
- States: yaw r (dead time 0.03 s, lag 0.16 s, gain G(v)); body slip β. β̇ = −(β − β_p(p))/τ_β(v) − r; course rate χ̇ = r + β̇.
- Path loop → course-rate demand: χ̇_d = V·κ(s + V·0.19 s) + a_c/V, a_c = −ω²·e − 2ζω·V·ψ_e; ω ≈ 1.5 rad/s, ζ 0.8. Bound the TOTAL lateral acceleration V·χ̇_d at the grip budget less a margin, not the correction alone; when it binds, lower the speed target, never clip the correction.
- Feasible angle reference: β_ref = rate-limit(clamp(β*, β_nat ± Δβ_press(v))), β_nat = −τ_β(v)·χ̇_d.
- Column (the decoupling): r_d = χ̇_d − β̇_ref + k_β·(β − β_ref), column = r_d/|G(v)|; −β̇_ref removes the angle's change from the course and inverts the course lag; k_β ≈ 1/τ_β, a weak feedback, not the old drift ask.
- Press (the β channel): p = p_ff(β_ref − β_nat, v) + PI(β_ref − β), clamped 0..1, direction −sig(u) (C §1.3); feed its yaw moment forward into the column (rear press gain 1.6× front, C §1.3) and the burner's thrust into the throttle (C §1.3, §3.3).
- Schedule with speed: |G(v)|, τ_β(v), the press gain, the lateral budget.

3. Smallest offline instrument [I]
A two-state model (FOPDT yaw + the β mode with press), replacing B's first-order course lag. Fit on car23b and car23e-070 driven by their own recorded columns (as B's ol23b.js). Validate held out on car23d-010, car23e-055, car23f-a, and car23f-b for the β mode. Pass: open-loop offset within 1 m at rows 150-350 and β within 2°. Then closed-loop replay of each recorded law's own code on the model must reproduce the lead and size sweep rankings. Fit β_p(p) and its yaw coupling from his own TH laps (P §21); get the press's sign with the row-W stub on his unchanged file (C §3.2). No AC run needed.

4. What proves it wrong (registered before any test)
1. On existing records with press 0 and |ṙ| small, β is not ≈ −τ_β(v)·r (residuals over 3° in any band, or no single τ_β per band): the β-mode model is wrong.
2. The two-state model misses a held-out arm by more than 1 m open loop, or gets a sweep ranking wrong: unusable for tuning.
3. In his laps, at fixed yaw rate, the press does not move β: β* beyond β_nat is unreachable on the line; drop β* to β_nat.
4. In game, press off and β_ref = β_nat, the car tracks r_d within 0.1 rad/s and still builds a course error over 8° by row 350: the β̇ inversion is wrong.
5. Press steps with r_d held move the course more than β: the decoupling fails.

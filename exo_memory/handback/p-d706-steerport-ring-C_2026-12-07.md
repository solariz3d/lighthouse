# Ring pointer, C, D706 steerport (untracked; the hand-back is on origin/main)

The hand-back: `exo_memory/handback/p-d706-steerport-C_2026-12-07.md`, at 8aa482f8ec2309980bec80479257781128ae85a9 on origin/main, with
its map line in `exo_memory/map/C.md`. Read it with `git show 8aa482f8e:exo_memory/handback/p-d706-steerport-C_2026-12-07.md`. Read
only, no AC, TIER check it.

1. **His steering is a yaw-rate command into four slip-angle servos.**
   - The column asks a yaw rate. A P-only loop turns the error into opposite front/rear slip targets, and the clutch press adds a
     same-sign push.
   - Each wheel is servoed on its own slip and slewed at 200°/s.
   - Nothing in it holds a drift angle (§1).
2. **It ports** as one pure function giving four angles to the AI's scripted wheels, proven equal to his unchanged file on the bench
   (row W). The joints, the FFB and the lock buttons do not port. The AI never calls `calculateFFB`, so the port sets `maxSteer`
   itself (§1.1, §3.1).
3. **The rows it must meet:**
   - P §21's yaw per unit 203, his fit ±30%, in 2 of the 3 lower bands;
   - the 0.26-0.60 s course lag.
   - Inferred: both come from each wheel keeping 1/(1+K) of its own velocity angle as slip (§1.6).
4. **The AI's drift target cannot ride the port.** car21's ±10° rows need the law above it to act through the column (recommended
   first) or his press by row (§3.3).
5. **Correction to my a8ec30f65 §0:** the "12 it asks" is per unit u. Per unit column it is 12·2/R (§4).

Gates: keyscan hits {}, push-gate allow, privacyScan ok:true; ls-remote = 8aa482f8e. His setup values stay in scratch.

NEXT: librarian reads handback/p-d706-steerport-C_2026-12-07.md when C rings; B registers the port's rows W, S, Y, C and H before any build if the chair routes the port

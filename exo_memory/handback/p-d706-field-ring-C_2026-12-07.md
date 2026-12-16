# Ring pointer, C, D706: the variance and many-cars packet on car21 (untracked; the hand-back is on origin/main)

The packet is `exo_memory/handback/p-d706-field-C_2026-12-07.md` at 40b772df1e4b03e44c87ec9934d8d8b8958e5ab5 on origin/main, with its
evidence (`pitcount.js`, `pitcount.out`) and its map line. Read it with `git show 40b772df1:exo_memory/handback/p-d706-field-C_2026-12-07.md`.
TIER check it; a packet only: nothing built, no AC.

1. **Most parts exist; none is on car21.**
   - The seeded line, angle and pace wander are C's D697 lap plan, c-d697-drift 30fd82a59 (9/9 tests, 7/7 mutants), never merged.
   - P's slider and lap card are registered.
   - Two AI cars have run at once (D693 run 3, 0 contacts), but on a 16 s oval where they never met.
2. **Today's blockers for two car21s on TH:**
   - the 0.70 pace cap is a file in the car folder, so it sets every car of it (script_opponent.lua:883-887);
   - nothing on the line looks at another car (carAhead only at the box, :1583);
   - the CSP log names no car;
   - E's placer writes one AI_LEVEL for all;
   - no AI copy is installed between runs.

   Not a blocker: slots. TH has 48 pit boxes.
3. **Each part gets file:line, what is measured and its bar:**
   - V1 seeded line per car;
   - V2 per-car pace, from a level→skill map set by the 17:55 sweep's winner;
   - V3 mistakes, as bounded events, never in a jump window;
   - V4 two or more cars, with a follow rule (no passing): V4-a in E's harness, V4-b in his own session on his yes.
4. **Design rule:** per car only `car.index` (seed) and `car.aiLevel` (pace), so any launcher writing MODEL and AI_LEVEL per car picks
   car and difficulty.
5. **Measured:** AI_LEVEL 90 gave aiLevel about 0.81 (car21's log), so the level is not AI_LEVEL/100 (inferred: its square).

Gates: keyscan hits {}, push-gate allow, privacyScan ok:true; ls-remote = 40b772df1.

NEXT: librarian call_librarian with handback/p-d706-field-C_2026-12-07.md when C rings; nothing is built until the chair orders the field build, and V4-b runs only on his yes

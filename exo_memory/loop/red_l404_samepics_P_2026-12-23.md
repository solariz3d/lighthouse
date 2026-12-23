# L404 samepics (P): why the gate said red, and the one-word mend

- Red: 1 of 6 gates, `verdict`. Line 18 of `exo_memory/handback/p-l404-samepics-P_2026-12-23.md` starts `- **Verdict:** ` and explains how the check judges two pictures. The gate reads any such line as the hand-back's own verdict and fails closed.
- Mend: start that bullet with another word, `- **How it judges:** `. Nothing else in the hand-back or the code needs to change: tests 50 of 50, digest, scope, private and lap were green.
- Then commit it and `hand_on` again, before the pass goes to Harmonia.
- The gate is as designed (fail closed); the packet could say that the word opens a line only once. For after the lap.

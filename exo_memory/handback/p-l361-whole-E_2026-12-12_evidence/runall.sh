#!/bin/bash
# before (train 23) and after (the branch's tree), each cold (a fresh profile) and warm (a kept profile, filled by one run first); full cycle
cd C:/consonance-scratch/e-l361-whole/ev
HR=C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js
run () { # name tree profile
  if [ -n "$3" ]; then P="$3"; else P=""; fi
  PROFILE=$P node $HR --run --exclusive --timing --cmd "E L361 whole: startup and switch trace $1, headless, stops for any install" -- node --max-old-space-size=8192 trace.cjs $2 $1.json > $1.out 2>&1; echo "exit $?" >> $1.out
}
export AC_ROOT
B=C:/consonance-scratch/e-l361/base; A=C:/consonance-scratch/e-l361-whole/wt
run before-cold $B; run after-cold $A
run before-fill $B C:/consonance-scratch/e-l361-whole/ev/prof-before; run before-warm $B C:/consonance-scratch/e-l361-whole/ev/prof-before
run after-fill $A C:/consonance-scratch/e-l361-whole/ev/prof-after; run after-warm $A C:/consonance-scratch/e-l361-whole/ev/prof-after

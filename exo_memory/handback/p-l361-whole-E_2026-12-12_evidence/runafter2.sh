#!/bin/bash
cd C:/consonance-scratch/e-l361-whole/ev
HR=C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js; A=C:/consonance-scratch/e-l361-whole/wt
run () { PROFILE=$3 node $HR --run --exclusive --timing --cmd "E L361 whole: startup and switch trace $1, headless, stops for any install" -- node --max-old-space-size=8192 trace.cjs $A $1.json > $1.out 2>&1; echo "exit $?" >> $1.out; }
run after2-cold "" ; run after2-fill C:/consonance-scratch/e-l361-whole/ev/prof-after2 ; run after2-warm C:/consonance-scratch/e-l361-whole/ev/prof-after2

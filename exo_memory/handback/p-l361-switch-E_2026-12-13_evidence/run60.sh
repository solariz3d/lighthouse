#!/bin/bash
# presentation held at 60 Hz (trace.cjs HZ=60), same config as after-settled* (SKIPCYCLE, settled, fresh profile):
# 4 runs on the fix (e-l361-switch 967fd8960, ../wt), then 2 on builder main 2cefe5a71 (trains 26+27, ../main60)
cd C:/consonance-scratch/e-l361-switch/ev
for k in 1 2 3 4; do HZ=60 SKIPCYCLE=1 node trace.cjs ../wt hz60-$k.json > hz60-$k.out 2>&1; echo "fix run $k exit $?"; done
for k in 1 2; do HZ=60 SKIPCYCLE=1 node trace.cjs ../main60 hz60m-$k.json > hz60m-$k.out 2>&1; echo "main run $k exit $?"; done
